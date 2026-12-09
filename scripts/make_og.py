#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Oralline 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (244, 242, 234)
CARD = (255, 254, 250)
INK = (26, 28, 20)
INK2 = (38, 42, 28)
MUT = (75, 80, 68)
FAINT = (91, 97, 83)
RULE = (213, 210, 192)
TEAL = (31, 69, 71)
TEAL2 = (46, 99, 101)
RUST = (138, 59, 42)
GREEN = (47, 90, 52)
TRACK = (231, 227, 212)
CREAM = (238, 246, 245)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Oralline">\n'
    '<rect width="64" height="64" rx="13" fill="#1f4547"/>\n'
    '<path d="M14 32h4M22 24v16M30 18v28M38 22v20M46 28v8M52 32h2" stroke="#eef6f5" stroke-width="3.4" stroke-linecap="round"/>\n'
    '<circle cx="30" cy="46" r="5" fill="#8a3b2a"/>\n'
    '<path d="M27.6 46l1.8 1.8 3.4-3.8" stroke="#eef6f5" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '</svg>\n'
)


def waveform(d, s, cx, cy, paper):
    """파형 — 구술 녹음의 표시."""
    heights = (4, 9, 14, 9, 5, 11, 6)
    x = cx - 17 * s
    for h in heights:
        d.rounded_rectangle([x, cy - h * s / 2, x + 2.6 * s, cy + h * s / 2], radius=max(1, int(1.3 * s)), fill=paper)
        x += 5 * s


def seal(d, s, cx, cy, fill, paper):
    """동의 표시 — 서명·확인."""
    r = 7 * s
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill)
    d.line([cx - 3 * s, cy, cx - 0.8 * s, cy + 2.4 * s], fill=paper, width=max(1, int(1.9 * s)))
    d.line([cx - 0.8 * s, cy + 2.4 * s, cx + 3.4 * s, cy - 2.6 * s], fill=paper, width=max(1, int(1.9 * s)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=TEAL)
        waveform(d, s * 1.02, 30 * s, 28 * s, CREAM)
        seal(d, s * 1.0, 45 * s, 45 * s, RUST, CREAM)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(236, 233, 220), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(236, 233, 220), width=1)
    d.rectangle([0, 0, W, 10], fill=TEAL)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=TEAL)
    waveform(d, 1.45, 82, 78, CREAM)
    seal(d, 1.35, 104, 98, RUST, CREAM)
    d.text((136, 50), "Oralline", font=serif_b(40), fill=INK)
    d.text((138, 106), "구술채록 판정 · can this interview be a record", font=sans(17), fill=MUT)

    d.text((64, 172), "이 구술,", font=serif_b(52), fill=INK)
    d.text((64, 238), "기록으로 남길 수 있나", font=serif_b(52), fill=INK)
    d.text((64, 334), "동의·원본·전사·화자·사실 확인·이용 조건·보존을", font=sans(21), fill=INK2)
    d.text((64, 370), "여덟 신호로 구술마다 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛기록문화원 구술채록 대장", font=sans_b(17), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(246, 227, 221), outline=RUST, width=2)
    d.text((798, 198), "C", font=serif_b(40), fill=RUST)
    d.text((866, 190), "73.6", font=serif_b(50), fill=TEAL)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    bars = [("구술자·채록", 0.60), ("동의·권리", 0.60), ("원본·기술", 0.70), ("전사", 0.70),
            ("화자·시간", 0.60), ("사실 확인", 0.60), ("이용 조건", 0.60), ("보존·연계", 0.90)]
    y = 292
    for name, ratio in bars:
        d.text((770, y - 2), name, font=sans(12), fill=MUT)
        L, R = 856, 1112
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = RUST if ratio < 0.7 else (GREEN if ratio >= 0.8 else (78, 110, 108))
        d.rounded_rectangle([L, y, L + int((R - L) * ratio), y + 8], radius=4, fill=col)
        y += 23
    d.text((770, 482), "구술 10편 · 지적 18건 · 전송 0", font=sans(15), fill=MUT)
    d.text((64, 540), "changgi.github.io/oralline · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
