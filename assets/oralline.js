/*!
 * oralline.js — 구술채록 대장 판정의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「민간기록물 수집 및 관리 등에 관한 규정」(국가기록원 훈령) 제26조(구술채록) —
 *    구술에 응하는 자와 구술기록의 사용권한 및 제한사항 등을 협의하고
 *    별지 제17호 서식의 구술동의 및 이용허가서를 제출받아야 한다.
 *  · 「대통령기록관 구술채록 관리 지침」(대통령기록관예규 제67호) 제6조(구술 동의),
 *    제8조(관리조건 협의 — 비공개 사항 등), 제10조(등록관리), 제11조(정리·기술),
 *    제14조(열람 — 동영상과 녹취록을 함께 제공), 제15조(비공개 내역서).
 *  · 「공공기록물 관리에 관한 법률」 제17조(주요 기록물의 생산의무 — 주요 업무의
 *    시청각 기록물), 제19조(기록물의 관리 — 보존기간·공개 여부·접근권한).
 *  · 「개인정보 보호법」 제15조(개인정보의 수집·이용), 제17조(개인정보의 제공).
 *
 * 이 도구는 대장에 적힌 사실만 센다. 구술의 내용이나 기록의 진위를 열어 보지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "who", ko: "구술자·채록 정보", en: "Narrator & session", max: 10 },
  { key: "consent", ko: "동의·권리", en: "Consent & rights", max: 16 },
  { key: "master", ko: "원본·기술", en: "Master & technical", max: 12 },
  { key: "transcript", ko: "전사", en: "Transcript", max: 16 },
  { key: "speaker", ko: "화자·시간", en: "Speaker & timecode", max: 12 },
  { key: "fact", ko: "사실 확인", en: "Fact check", max: 12 },
  { key: "terms", ko: "이용 조건", en: "Access terms", max: 12 },
  { key: "keep", ko: "보존·연계", en: "Preservation & links", max: 10 },
];

const NONE = /^(없음|없|무|미기재|미정|해당\s*없음|해당없음|미해당|비해당|no|none|n|-|—|na|n\/a|not set)$/i;

const COLS = {
  id: ["구술id", "구술번호", "인터뷰id", "면담id", "id", "interview id"],
  person: ["구술자", "구술자명", "성명", "화자", "narrator", "interviewee"],
  date: ["채록일", "채록일자", "구술일", "면담일", "interview date"],
  interviewer: ["채록자", "면담자", "조사자", "채록담당", "interviewer"],
  consent: ["동의", "동의형태", "구술동의", "동의서", "consent"],
  consentdate: ["동의일", "동의일자", "동의날짜", "consent date"],
  scope: ["동의범위", "이용범위", "사용범위", "공개범위", "scope"],
  master: ["원본파일", "원본", "원본매체", "파일명", "master"],
  duration: ["길이", "재생시간", "분량", "채록시간", "duration", "length"],
  backup: ["백업", "사본", "이중보관", "backup"],
  transcript: ["전사상태", "전사", "녹취록상태", "전사여부", "transcript"],
  tfile: ["전사본", "녹취록", "전사파일", "transcript file"],
  review: ["전사검토", "검토", "검토자", "reviewed"],
  speaker: ["화자표시", "화자구분", "화자분리", "speaker"],
  timecode: ["타임코드", "시간코드", "시간표시", "timecode"],
  confirm: ["구술자확인", "사실확인", "확인", "확인일", "confirmed", "narrator check", "check"],
  grade: ["공개등급", "공개여부", "공개", "access"],
  terms: ["이용조건", "이용제한", "이용조건협의", "terms"],
  credit: ["출처표기", "출처", "credit"],
  retention: ["보존기간", "보존", "retention"],
  regno: ["등록번호", "관리번호", "등록", "register no"],
  keywords: ["색인어", "키워드", "주제어", "keywords"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.person === undefined && map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      personRaw: pick("person"),
      dateRaw: pick("date"),
      interviewerRaw: pick("interviewer"),
      consentRaw: pick("consent"),
      consentdateRaw: pick("consentdate"),
      scopeRaw: pick("scope"),
      masterRaw: pick("master"),
      durationRaw: pick("duration"),
      backupRaw: pick("backup"),
      transcriptRaw: pick("transcript"),
      tfileRaw: pick("tfile"),
      reviewRaw: pick("review"),
      speakerRaw: pick("speaker"),
      timecodeRaw: pick("timecode"),
      confirmRaw: pick("confirm"),
      gradeRaw: pick("grade"),
      termsRaw: pick("terms"),
      creditRaw: pick("credit"),
      retentionRaw: pick("retention"),
      regnoRaw: pick("regno"),
      keywordsRaw: pick("keywords"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
const has = (raw) => Boolean(raw && !NONE.test(low(raw)));

export function consentKind(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/미정|미확인|확인\s*중|예정|pending|tbd|unset/.test(s)) return "unset";
  if (/^(없음|미동의|거부|no|none|n)$/i.test(s) || NONE.test(s)) return "none";
  if (/서면|문서|서명|written|signed/.test(s)) return "written";
  if (/구두|말|전화|oral|verbal/.test(s)) return "oral";
  if (/^(예|유|있음|동의|yes|y|o)$/i.test(s)) return "written";
  return null;
}

export function scopeKind(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/비공개|closed|private/.test(s)) return "closed";
  if (/부분|일부|발췌|partial|excerpt/.test(s)) return "partial";
  if (/전체|전부|full|all/.test(s)) return "full";
  if (NONE.test(s) || /미정|미확인|없음/.test(s)) return "unset";
  return null;
}

export function transcriptKind(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/완료|완성|끝|done|complete/.test(s)) return "done";
  if (/진행|부분|일부|중|partial|progress|ongoing/.test(s)) return "partial";
  if (/미착수|예정|없음|미시작|none|not started/.test(s) || NONE.test(s)) return "none";
  return null;
}

export function gradeKind(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/부분|일부|partial/.test(s)) return "partial";
  if (/비공개|closed|private|제한/.test(s)) return "closed";
  if (/공개|public|open/.test(s)) return "public";
  if (NONE.test(s) || /미정|미확인/.test(s)) return "unset";
  return null;
}

export function confirmed(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return false;
  if (/^(아니오|미확인|미회신|거부|no|none|n)$/i.test(s)) return false;
  if (parseDate(raw)) return true;
  return /예|확인|회신|동의|완료|yes|y|done/.test(s);
}

export function parseDate(raw) {
  const s = norm(raw).replace(/\([^)]*\)/g, "").trim();
  if (!s || NONE.test(s)) return null;
  let m = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (!m) m = s.match(/(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

/* 구술 한 편의 상태 — 점수와 판정의 바탕 */
export function classify(row) {
  const consent = consentKind(row.consentRaw);
  const scope = scopeKind(row.scopeRaw);
  const transcript = transcriptKind(row.transcriptRaw);
  const grade = gradeKind(row.gradeRaw);
  const registered = has(row.regnoRaw);
  const consentOk = consent === "written";
  const openOk = grade === "public" || grade === "partial";
  return { consent, scope, transcript, grade, registered, consentOk, openOk };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export const PENALTY = {
  person_missing: 8, id_missing: 2, date_missing: 4, interviewer_missing: 3,
  consent_missing: 22, consent_oral: 8, consent_nodate: 3, scope_unset: 4,
  master_missing: 10, duration_missing: 3, backup_missing: 6,
  transcript_missing: 18, transcript_partial: 8, tfile_missing: 4, review_missing: 4,
  speaker_missing: 6, timecode_missing: 3,
  confirm_missing: 6, confirm_nodate: 2,
  grade_unset: 10, terms_missing: 5, credit_missing: 3,
  retention_missing: 8, regno_missing: 4, keywords_missing: 2,
};

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const applicable = Object.fromEntries(AXES.map((a) => [a.key, 0]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classify(r);
    for (const a of AXES) applicable[a.key]++;

    /* 1 — 구술자·채록 정보 */
    if (!r.id) { flag("who", r.i); add("id_missing", "low", r.i); }
    if (!has(r.personRaw)) { flag("who", r.i); add("person_missing", "high", r.i); }
    if (!parseDate(r.dateRaw)) { flag("who", r.i); add("date_missing", "med", r.i); }
    if (!has(r.interviewerRaw)) { flag("who", r.i); add("interviewer_missing", "low", r.i); }

    /* 2 — 동의·권리 */
    if (c.consent === null || c.consent === "none" || c.consent === "unset") {
      flag("consent", r.i);
      add("consent_missing", "high", r.i, { sample: r.consentRaw });
    } else {
      if (c.consent === "oral") { flag("consent", r.i); add("consent_oral", "med", r.i); }
      if (!parseDate(r.consentdateRaw)) { flag("consent", r.i); add("consent_nodate", "med", r.i); }
      if (c.scope === null || c.scope === "unset") { flag("consent", r.i); add("scope_unset", "med", r.i, { sample: r.scopeRaw }); }
    }

    /* 3 — 원본·기술 */
    if (!has(r.masterRaw)) { flag("master", r.i); add("master_missing", "high", r.i); }
    if (!has(r.durationRaw)) { flag("master", r.i); add("duration_missing", "low", r.i); }
    if (!has(r.backupRaw) || /없|미|no|none/i.test(low(r.backupRaw))) { flag("master", r.i); add("backup_missing", "med", r.i); }

    /* 4 — 전사 */
    if (c.transcript === null || c.transcript === "none") {
      flag("transcript", r.i);
      add("transcript_missing", "high", r.i, { sample: r.transcriptRaw });
    } else if (c.transcript === "partial") {
      flag("transcript", r.i);
      add("transcript_partial", "med", r.i);
    } else {
      if (!has(r.tfileRaw)) { flag("transcript", r.i); add("tfile_missing", "med", r.i); }
      if (!has(r.reviewRaw) || /아니오|미검토|no/i.test(low(r.reviewRaw))) { flag("transcript", r.i); add("review_missing", "med", r.i); }
    }

    /* 5 — 화자·시간 */
    if (!has(r.speakerRaw) || /아니오|미표시|no/i.test(low(r.speakerRaw))) { flag("speaker", r.i); add("speaker_missing", "med", r.i); }
    if (!has(r.timecodeRaw) || /아니오|없|no/i.test(low(r.timecodeRaw))) { flag("speaker", r.i); add("timecode_missing", "low", r.i); }

    /* 6 — 사실 확인 */
    if (!confirmed(r.confirmRaw)) { flag("fact", r.i); add("confirm_missing", "med", r.i, { sample: r.confirmRaw }); }
    else if (!parseDate(r.confirmRaw)) { flag("fact", r.i); add("confirm_nodate", "low", r.i); }

    /* 7 — 이용 조건 */
    if (c.grade === null || c.grade === "unset") { flag("terms", r.i); add("grade_unset", "high", r.i, { sample: r.gradeRaw }); }
    if (!has(r.termsRaw)) { flag("terms", r.i); add("terms_missing", "med", r.i); }
    if (!has(r.creditRaw) || /아니오|no/i.test(low(r.creditRaw))) { flag("terms", r.i); add("credit_missing", "low", r.i); }

    /* 8 — 보존·연계 */
    if (!has(r.retentionRaw)) { flag("keep", r.i); add("retention_missing", "high", r.i); }
    if (!c.registered) { flag("keep", r.i); add("regno_missing", "med", r.i); }
    if (!has(r.keywordsRaw)) { flag("keep", r.i); add("keywords_missing", "low", r.i); }
  }

  /* 식별자 중복 */
  const ids = new Map();
  for (const r of rows) {
    if (!r.id) continue;
    const key = low(r.id);
    if (!ids.has(key)) ids.set(key, []);
    ids.get(key).push(r.i);
  }
  for (const [, list] of ids) {
    if (list.length > 1) for (const i of list) { flag("who", i); add("id_dup", "med", i); }
  }

  const axes = {};
  for (const a of AXES) {
    const den = applicable[a.key];
    const ratio = den > 0 ? Math.min(1, flags[a.key].size / den) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  const codes = Object.keys(PENALTY);
  for (const r of rows) {
    let lost = 0;
    for (const f of findings) {
      if (!f.rows.includes(r.i)) continue;
      if (codes.includes(f.code)) lost += PENALTY[f.code];
      if (f.code === "id_dup") lost += 3;
    }
    rowScore.push({
      i: r.i,
      title: r.personRaw ? r.personRaw.slice(0, 24) : (r.id || `#${r.i}`),
      verdict: rowVerdict(r),
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      consent: classify(r).consent,
      transcript: classify(r).transcript,
      grade: classify(r).grade,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const classes = rows.map(classify);
  const stats = {
    rows: rows.length,
    written: classes.filter((c) => c.consent === "written").length,
    noConsent: classes.filter((c) => c.consent === null || c.consent === "none").length,
    oral: classes.filter((c) => c.consent === "oral").length,
    transcribed: classes.filter((c) => c.transcript === "done").length,
    transcriptOpen: classes.filter((c) => c.transcript !== "done").length,
    publicOpen: classes.filter((c) => c.grade === "public" || c.grade === "partial").length,
    closed: classes.filter((c) => c.grade === "closed").length,
    registered: classes.filter((c) => c.registered).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row) {
  const c = classify(row);
  if (c.consent !== "written" || c.transcript !== "done") return "hold";
  if (c.grade === "closed") return "closed";
  if (c.grade === "partial" || c.scope === "partial" || c.scope === "closed") return "conditional";
  if (c.grade === "public" && c.scope === "full") return "open";
  return "conditional";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Interview ID", "Narrator", "Interview date", "Interviewer", "Consent", "Consent date", "Scope", "Master", "Duration", "Backup", "Transcript", "Transcript file", "Reviewed", "Speaker", "Timecode", "Narrator check", "Access", "Terms", "Credit", "Retention", "Register no", "Keywords", "Verdict", "Row score"]
    : ["행", "구술ID", "구술자", "채록일", "채록자", "동의", "동의일", "동의범위", "원본파일", "길이", "백업", "전사상태", "전사본", "전사검토", "화자표시", "타임코드", "구술자확인", "공개등급", "이용조건", "출처표기", "보존기간", "등록번호", "색인어", "판정", "행 점수"];
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0, verdict: "hold" };
    const cells = [
      String(row.i), row.id, row.personRaw, row.dateRaw, row.interviewerRaw, row.consentRaw,
      row.consentdateRaw, row.scopeRaw, row.masterRaw, row.durationRaw, row.backupRaw,
      row.transcriptRaw, row.tfileRaw, row.reviewRaw, row.speakerRaw, row.timecodeRaw,
      row.confirmRaw, row.gradeRaw, row.termsRaw, row.creditRaw, row.retentionRaw,
      row.regnoRaw, row.keywordsRaw, rs.verdict, rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
