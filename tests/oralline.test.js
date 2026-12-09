import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseDate, consentKind, scopeKind, transcriptKind,
  gradeKind, confirmed, classify, rowVerdict, gradeOf, bandOf, toCsv, AXES, VERSION, RULE_DATE, PENALTY,
} from "../assets/oralline.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const run = (t) => analyze(t);
const row = (t, i = 0) => parseTable(t).rows[i];

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"가족사, 비공개",OI-03,완료', ",")).toEqual(["가족사, 비공개", "OI-03", "완료"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("구술자\t구술ID\n김재순\tOI-01");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].id).toBe("OI-01");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("구술번호,화자,구술일,면담자,동의서,동의일자,사용범위,원본,재생시간,이중보관,전사,녹취록,검토자,화자구분,시간코드,사실확인,공개여부,이용제한,출처,보존,관리번호,주제어\nOI-09,서말녀,2026-07-01,박면담,서면,2026-07-01,전체,OI-09.mp4,96분,있음,완료,OI-09_전사.pdf,검토 완료,예,예,2026-07-20,공개,교육·연구,예,영구,OI-2026-0019,보건진료");
    expect(t.rows[0].id).toBe("OI-09");
    expect(t.rows[0].personRaw).toBe("서말녀");
    expect(t.rows[0].confirmRaw).toBe("2026-07-20");
    expect(t.rows[0].keywordsRaw).toBe("보건진료");
  });
});

describe("값 해석", () => {
  it("동의 형태를 가른다", () => {
    expect(consentKind("서면")).toBe("written");
    expect(consentKind("서면 동의")).toBe("written");
    expect(consentKind("구두")).toBe("oral");
    expect(consentKind("없음")).toBe("none");
    expect(consentKind("미정")).toBe("unset");
    expect(consentKind("")).toBeNull();
    expect(consentKind("Written")).toBe("written");
    expect(consentKind("Pending")).toBe("unset");
  });
  it("동의 범위를 가른다", () => {
    expect(scopeKind("전체")).toBe("full");
    expect(scopeKind("부분")).toBe("partial");
    expect(scopeKind("비공개")).toBe("closed");
    expect(scopeKind("미정")).toBe("unset");
    expect(scopeKind("")).toBeNull();
  });
  it("전사 상태를 가른다", () => {
    expect(transcriptKind("완료")).toBe("done");
    expect(transcriptKind("진행 중")).toBe("partial");
    expect(transcriptKind("미착수")).toBe("none");
    expect(transcriptKind("Done")).toBe("done");
    expect(transcriptKind("Ongoing")).toBe("partial");
    expect(transcriptKind("Not started")).toBe("none");
    expect(transcriptKind("")).toBeNull();
  });
  it("공개 등급을 가른다", () => {
    expect(gradeKind("공개")).toBe("public");
    expect(gradeKind("부분공개")).toBe("partial");
    expect(gradeKind("비공개")).toBe("closed");
    expect(gradeKind("미정")).toBe("unset");
    expect(gradeKind("Unset")).toBeNull();
  });
  it("구술자 확인을 읽는다", () => {
    expect(confirmed("2026-07-11")).toBe(true);
    expect(confirmed("확인")).toBe(true);
    expect(confirmed("예")).toBe(true);
    expect(confirmed("아니오")).toBe(false);
    expect(confirmed("미확인")).toBe(false);
    expect(confirmed("")).toBe(false);
    expect(confirmed("Yes")).toBe(true);
  });
  it("날짜를 UTC로 읽는다", () => {
    expect(parseDate("2026-03-04").getUTCDate()).toBe(4);
    expect(parseDate("2026년 3월 4일")).not.toBeNull();
    expect(parseDate("2026-02-30")).toBeNull();
  });
});

describe("구술 상태", () => {
  it("서면 동의·전사 완료·공개 등급을 함께 본다", () => {
    const r = row("구술ID,구술자,동의,동의일,동의범위,전사상태,공개등급,등록번호\nOI-1,김재순,서면,2026-03-04,전체,완료,공개,OI-2026-0001");
    const c = classify(r);
    expect(c.consentOk).toBe(true);
    expect(c.transcript).toBe("done");
    expect(c.grade).toBe("public");
    expect(c.registered).toBe(true);
  });
  it("구두 동의는 서면 동의로 보지 않는다", () => {
    const c = classify(row("구술ID,구술자,동의\nOI-1,이만수,구두"));
    expect(c.consent).toBe("oral");
    expect(c.consentOk).toBe(false);
  });
});

describe("점수와 등급", () => {
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59)).toBe("D");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(70)).toBe("partial");
    expect(bandOf(69)).toBe("poor");
  });
  it("신호 여덟의 합이 100점", () => {
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(AXES).toHaveLength(8);
    expect(Object.keys(PENALTY).length).toBeGreaterThanOrEqual(20);
  });
  it("갖춘 표본은 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings).toHaveLength(0);
    expect(r.stats.rows).toBe(9);
    expect(r.stats.written).toBe(9);
    expect(r.stats.transcribed).toBe(9);
    expect(r.stats.registered).toBe(9);
  });
  it("손본 표본은 동의·전사·공개를 짚는다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.score).toBe(73.6);
    expect(r.grade).toBe("C");
    expect(r.findings).toHaveLength(18);
    expect(r.stats.highCount).toBe(5);
    expect(r.stats.medCount).toBe(10);
    expect(r.stats.lowCount).toBe(3);
    const codes = r.findings.map((f) => f.code);
    for (const code of [
      "consent_missing", "consent_oral", "consent_nodate", "scope_unset",
      "master_missing", "backup_missing", "transcript_missing", "transcript_partial",
      "review_missing", "speaker_missing", "timecode_missing", "confirm_missing",
      "grade_unset", "terms_missing", "retention_missing", "date_missing", "keywords_missing",
    ]) expect(codes).toContain(code);
    expect(r.findings.find((f) => f.code === "consent_missing").rows).toEqual([3]);
    expect(r.findings.find((f) => f.code === "transcript_missing").rows).toEqual([3]);
    expect(r.findings.find((f) => f.code === "grade_unset").rows).toEqual([2, 3, 7]);
    expect(r.findings.find((f) => f.code === "backup_missing").rows).toEqual([2, 4]);
    expect(r.stats.noConsent).toBe(1);
    expect(r.stats.oral).toBe(1);
    expect(r.stats.written).toBe(8);
    expect(r.stats.transcribed).toBe(8);
    expect(r.stats.avgRow).toBe(84.5);
    expect(r.stats.worst.score).toBe(44);
  });
  it("영문 표본도 같은 구조로 판정된다", () => {
    const bad = run(SAMPLE_BAD_EN);
    const clean = run(SAMPLE_CLEAN_EN);
    expect(bad.score).toBe(run(SAMPLE_BAD_KO).score);
    expect(bad.findings.length).toBe(18);
    expect(clean.score).toBe(100);
  });
  it("동의가 없으면 다른 신호가 갖춰져도 동의 축이 깎인다", () => {
    const t = "구술ID,구술자,채록일,채록자,동의,동의일,동의범위,원본파일,길이,백업,전사상태,전사본,전사검토,화자표시,타임코드,구술자확인,공개등급,이용조건,출처표기,보존기간,등록번호,색인어\nOI-1,김재순,2026-03-04,박면담,없음,,전체,OI-1.mxf,92분,있음,완료,OI-1.pdf,검토 완료,예,예,2026-05-12,공개,교육·연구,예,영구,OI-2026-0001,섬마을";
    const r = run(t);
    expect(r.axes.consent).toBe(0);
    expect(r.axes.transcript).toBe(16);
    expect(r.findings.map((f) => f.code)).toContain("consent_missing");
  });
  it("전사가 끝나지 않으면 전사본을 묻지 않는다", () => {
    const t = "구술ID,구술자,전사상태\nOI-1,김재순,진행";
    const codes = run(t).findings.map((f) => f.code);
    expect(codes).toContain("transcript_partial");
    expect(codes).not.toContain("tfile_missing");
    expect(codes).not.toContain("review_missing");
  });
  it("구술ID가 겹치면 짚는다", () => {
    const t = "구술ID,구술자,동의,전사상태,공개등급\nOI-1,김재순,서면,완료,공개\nOI-1,이만수,서면,완료,공개";
    const f = run(t).findings.find((x) => x.code === "id_dup");
    expect(f).toBeTruthy();
    expect(f.rows).toEqual([1, 2]);
  });
});

describe("행 판정과 내보내기", () => {
  it("행 판정 이름", () => {
    expect(rowVerdict(row("구술ID,구술자,동의,동의일,동의범위,전사상태,공개등급\nOI-1,김재순,서면,2026-03-04,전체,완료,공개"))).toBe("open");
    expect(rowVerdict(row("구술ID,구술자,동의,동의일,동의범위,전사상태,공개등급\nOI-1,김재순,서면,2026-03-04,부분,완료,부분공개"))).toBe("conditional");
    expect(rowVerdict(row("구술ID,구술자,동의,동의일,동의범위,전사상태,공개등급\nOI-1,김재순,서면,2026-03-04,전체,완료,비공개"))).toBe("closed");
    expect(rowVerdict(row("구술ID,구술자,동의,전사상태,공개등급\nOI-1,김재순,없음,완료,공개"))).toBe("hold");
    expect(rowVerdict(row("구술ID,구술자,동의,동의일,동의범위,전사상태,공개등급\nOI-1,김재순,서면,2026-03-04,전체,미착수,공개"))).toBe("hold");
  });
  it("CSV로 다시 낸다", () => {
    const r = run(SAMPLE_BAD_KO);
    const csv = toCsv(r);
    expect(csv.split("\n")[0]).toContain("구술ID");
    expect(csv.trim().split("\n")).toHaveLength(11);
    expect(toCsv(r, "en").split("\n")[0]).toContain("Interview ID");
    expect(toCsv(r).split("\n")[1]).toContain("김재순");
  });
  it("버전과 규칙 날짜", () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(RULE_DATE).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
