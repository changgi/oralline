#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""라이브 실조작 검증 — https://changgi.github.io/oralline/ 에서 직접 눌러 확인한다.

사용법: python3 scripts/live_check.py [URL] [--shots 폴더]
"""
from __future__ import annotations

import argparse
import os
import pathlib
import re
import sys

for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("url", nargs="?", default="https://changgi.github.io/oralline/")
    ap.add_argument("--shots", default="")
    a = ap.parse_args()
    url = a.url.rstrip("/") + "/"
    shots = pathlib.Path(a.shots) if a.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name, ok, detail=""):
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        b = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx = b.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        resp = page.goto(url, wait_until="load")
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)

        check("HTTP 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("h1 하나", page.locator("h1").count() == 1)
        check("표본 점수 73.6", page.inner_text("#score") == "73.6", page.inner_text("#score"))
        check("등급 C", page.inner_text("#grade") == "C", page.inner_text("#grade"))
        check("입력 상태", "구술 10편" in page.inner_text("#input-status"), page.inner_text("#input-status"))
        check("발견 18건", page.locator("#findings li").count() == 18, str(page.locator("#findings li").count()))
        check("여덟 신호 막대", page.locator("#axis-bars .axis").count() == 8)
        check("행 막대 10", page.locator("#row-chart .srow").count() == 10)
        check("표 10행", page.locator("#ident-table tbody tr").count() == 10)
        check("가장 낮은 행 44.0", page.inner_text("#k-worst") == "44.0", page.inner_text("#k-worst"))
        check("90점 미만 4", page.inner_text("#k-flagged") == "4", page.inner_text("#k-flagged"))
        if shots:
            page.screenshot(path=str(shots / "oralline-live-ko-1920.png"), full_page=True)
        page.click('.seg2[data-code="consent"]')
        page.wait_for_timeout(200)
        check("동의 미비 필터 2행", page.locator("#ident-table tbody tr").count() == 2, str(page.locator("#ident-table tbody tr").count()))
        page.click('.seg2[data-code="all"]')
        page.wait_for_timeout(200)
        page.click('.seg[data-sev="high"]')
        check("높음 필터 5건", page.locator("#findings li").count() == 5, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="all"]')
        with page.expect_download(timeout=20000) as dl:
            page.click("#export-csv")
        check("CSV 내려받기", dl.value.suggested_filename == "oralline-ledger.csv", dl.value.suggested_filename)
        page.click("#sample-clean")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '100.0'", timeout=20000)
        page.wait_for_selector("#findings .finding--empty", timeout=10000)
        check("갖춘 표본 100.0", page.inner_text("#score") == "100.0", page.inner_text("#score"))
        check("A+ 등급", page.inner_text("#grade") == "A+")
        check("지적 0건", page.locator("#findings .finding--empty").count() == 1)

        err2: list[str] = []
        page2 = ctx.new_page()
        page2.on("console", lambda m: err2.append(m.text) if m.type == "error" else None)
        page2.on("pageerror", lambda e: err2.append(str(e)))
        page2.goto(url + "?lang=en", wait_until="load")
        page2.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)
        body = page2.inner_text("body")
        ratio = len(HANGUL.findall(body)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", body)))
        check("영문판 한글 0.001 미만", ratio < 0.001, f"{ratio:.4f}")
        check("영문 표본 점수 73.6", page2.inner_text("#score") == "73.6", page2.inner_text("#score"))
        check("영문판 lang=en", page2.evaluate("document.documentElement.lang") == "en")
        if shots:
            page2.screenshot(path=str(shots / "oralline-live-en-1920.png"), full_page=True)

        m = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mp = m.new_page()
        mp.goto(url, wait_until="load")
        mp.wait_for_timeout(1200)
        over = mp.evaluate("() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("390px 넘침 0", over <= 0, f"{over}px")
        if shots:
            mp.screenshot(path=str(shots / "oralline-live-ko-390.png"), full_page=True)
        b.close()

    check("콘솔 오류 0", len([e for e in errors if "favicon" not in e.lower()]) == 0, "; ".join(errors[:3]))
    ok = sum(1 for _, passed, _ in results if passed)
    print(f"\n{ok}/{len(results)} 통과")
    return 0 if ok == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
