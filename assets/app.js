/*!
 * app.js — Oralline 화면. 셈은 oralline.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, classify, rowVerdict, parseDate, consentKind, transcriptKind } from "./oralline.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `구술 ${NF.format(s.stats.rows)}편 · 서면 동의 ${NF.format(s.stats.written)} · 전사 완료 ${NF.format(s.stats.transcribed)} · 공개 가능 ${NF.format(s.stats.publicOpen)} · 미등록 ${NF.format(s.stats.rows - s.stats.registered)} · 규칙 ${s.ruleDate}`,
    empty: "구술 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 구술자(또는 구술ID) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 원본 파일과 전사본, 동의서가 실제로 있는지 사람이 대조하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      id_missing: { title: () => "구술ID가 없습니다", text: (d) => `${NF.format(d.n)}편에 구술ID가 없습니다. 지적과 구술을 맞추려면 관리번호가 필요합니다.` },
      person_missing: { title: () => "구술자가 없습니다", text: (d) => `${NF.format(d.n)}편에 구술자 이름이나 코드가 없습니다. 누구의 기억인지 밝혀지지 않은 구술은 인용할 수 없습니다.` },
      date_missing: { title: () => "채록일이 없습니다", text: (d) => `${NF.format(d.n)}편에 채록일이 없습니다. 언제 들은 이야기인지가 기록의 맥락을 이룹니다.` },
      interviewer_missing: { title: () => "채록자가 없습니다", text: (d) => `${NF.format(d.n)}편에 채록자(면담자)가 없습니다. 누가 어떤 질문으로 이끌었는지가 구술의 해석을 좌우합니다.` },
      consent_missing: { title: () => "동의가 없습니다", text: (d) => `${NF.format(d.n)}편에 구술 동의가 없거나 미정입니다${d.sample ? ` (“${d.sample}”)` : ""}. 채록 전에 구술동의 및 이용허가를 받아야 합니다.` },
      consent_oral: { title: () => "구두 동의만 있습니다", text: (d) => `${NF.format(d.n)}편이 구두 동의로만 남아 있습니다. 서면 동의서가 있어야 보존·활용의 근거가 남습니다.` },
      consent_nodate: { title: () => "동의일이 없습니다", text: (d) => `${NF.format(d.n)}편에 동의일이 없습니다. 언제 동의를 받았는지가 이용 범위 해석의 기준이 됩니다.` },
      scope_unset: { title: () => "동의 범위가 정해지지 않았습니다", text: (d) => `${NF.format(d.n)}편의 동의 범위가 비었거나 미정입니다. 전체·부분·비공개 가운데 어디까지 공개하는지 정하지 않으면 공개 판단을 할 수 없습니다.` },
      master_missing: { title: () => "원본 파일이 없습니다", text: (d) => `${NF.format(d.n)}편에 원본 파일명이 없습니다. 원본이 어느 매체에 있는지 모르면 전사본만 남고 구술 자체는 사라집니다.` },
      duration_missing: { title: () => "길이가 없습니다", text: (d) => `${NF.format(d.n)}편에 재생 길이가 없습니다. 길이는 원본과 전사본이 같은 분량인지 대조하는 기준입니다.` },
      backup_missing: { title: () => "백업이 없습니다", text: (d) => `${NF.format(d.n)}편에 백업이나 이중 보관이 없습니다. 매체 하나가 상하면 구술 한 편이 통째로 사라집니다.` },
      transcript_missing: { title: () => "전사가 시작되지 않았습니다", text: (d) => `${NF.format(d.n)}편이 전사 미착수이거나 상태가 비어 있습니다. 전사본이 없으면 검 색도 인용도 되지 않습니다.` },
      transcript_partial: { title: () => "전사가 끝나지 않았습니다", text: (d) => `${NF.format(d.n)}편이 전사 진행 중입니다. 분량의 어디까지 옮겼는지 남기고 마무리 일정을 정하세요.` },
      tfile_missing: { title: () => "전사본 파일이 없습니다", text: (d) => `${NF.format(d.n)}편은 전사 완료인데 전사본 파일명이 없습니다. 완료로 적었으면 파일이 있어야 합니다.` },
      review_missing: { title: () => "전사 검토가 없습니다", text: (d) => `${NF.format(d.n)}편은 전사 완료인데 검토 흔적이 없습니다. 받아쓰기 오류는 고유명사와 숫자에서 가장 많이 생깁니다.` },
      speaker_missing: { title: () => "화자 표시가 없습니다", text: (d) => `${NF.format(d.n)}편에 화자 구분이 없습니다. 누가 한 말인지 표시되지 않은 전사본은 그대로 인용할 수 없습니다.` },
      timecode_missing: { title: () => "타임코드가 없습니다", text: (d) => `${NF.format(d.n)}편에 타임코드가 없습니다. 타임코드가 있어야 전사본 문장과 원본 영상의 자리를 오갈 수 있습니다.` },
      confirm_missing: { title: () => "구술자 확인이 없습니다", text: (d) => `${NF.format(d.n)}편에 구술자 확인(사실 확인)이 없습니다. 고유명사·연도·지명은 구술자에게 한 번 더 확인해야 합니다.` },
      confirm_nodate: { title: () => "확인 날짜가 없습니다", text: (d) => `${NF.format(d.n)}편은 구술자 확인이 있다고만 적혀 있습니다. 언제 확인했는지 남겨야 이후 수정과 구분됩니다.` },
      grade_unset: { title: () => "공개 등급이 정해지지 않았습니다", text: (d) => `${NF.format(d.n)}편의 공개 등급이 비었거나 미정입니다${d.sample ? ` (“${d.sample}”)` : ""}. 공개·부분공개·비공개 가운데 하나를 정해야 열람과 활용을 판단할 수 있습니다.` },
      terms_missing: { title: () => "이용 조건이 없습니다", text: (d) => `${NF.format(d.n)}편에 이용 조건이 없습니다. 교육·연구, 전시, 출판 가운데 어디까지 허용하는지 적어 두세요.` },
      credit_missing: { title: () => "출처 표기가 없습니다", text: (d) => `${NF.format(d.n)}편에 출처 표기 여부가 없습니다. 인용할 때 구술자와 소장처를 밝히도록 정해야 합니다.` },
      retention_missing: { title: () => "보존기간이 없습니다", text: (d) => `${NF.format(d.n)}편에 보존기간이 없습니다. 구술기록은 원본과 전사본의 보존기간을 함께 정합니다.` },
      regno_missing: { title: () => "등록번호가 없습니다", text: (d) => `${NF.format(d.n)}편이 등록되지 않았습니다. 등록번호가 없으면 소장 목록에서 찾을 수 없는 구술이 됩니다.` },
      keywords_missing: { title: () => "색인어가 없습니다", text: (d) => `${NF.format(d.n)}편에 색인어가 없습니다. 색인어가 없으면 전사본이 있어도 검색으로 닿지 않습니다.` },
      id_dup: { title: () => "구술ID가 겹칩니다", text: (d) => `${NF.format(d.n)}편이 같은 ID를 씁니다. 구술마다 하나씩 부여하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 원본·전사본·동의서를 사람이 대조하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      who: "구술ID·구술자·채록일·채록자를 빠짐없이 적습니다.",
      consent: "채록 전에 서면 동의를 받고 동의일과 동의 범위(전체·부분·비공개)를 함께 적습니다.",
      master: "원본 파일명과 길이를 적고, 매체를 하나 더 두어 이중으로 보관합니다.",
      transcript: "전사를 끝내고 전사본 파일과 검토 흔적을 남깁니다.",
      speaker: "전사본에 화자를 구분해 표시하고 문단마다 타임코드를 답니다.",
      fact: "고유명사·연도·지명을 구술자에게 확인하고 확인 날짜를 남깁니다.",
      terms: "공개 등급과 이용 조건을 정하고, 인용할 때의 출처 표기 원칙을 함께 적습니다.",
      keep: "보존기간과 등록번호를 부여하고 검색될 색인어를 답니다.",
    },
    report: (r) => [
      `구술 ${NF.format(r.stats.rows)}편의 구술자·채록 정보, 동의·권리, 원본·기술, 전사, 화자·시간, 사실 확인, 이용 조건, 보존·연계를 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `서면 동의는 ${NF.format(r.stats.written)}편, 구두 동의만 있는 편은 ${NF.format(r.stats.oral)}편, 동의가 없거나 미정인 편은 ${NF.format(r.stats.noConsent)}편입니다. 전사 완료는 ${NF.format(r.stats.transcribed)}편이고 ${NF.format(r.stats.transcriptOpen)}편은 끝나지 않았습니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 글자만 셉니다. 원본 파일과 전사본이 실제로 있는지, 동의서에 서명이 있는지, 구술 내용이 공개에 적합한지는 판정하지 못합니다. 기준은 「민간기록물 수집 및 관리 등에 관한 규정」 제26조(구술채록), 「대통령기록관 구술채록 관리 지침」 제6조·제8조·제10조·제11조·제15조, 「공공기록물 관리에 관한 법률」 제17조·제19조입니다. 이 페이지는 감사나 법률 자문이 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “동의 미비”는 서면 동의가 없거나 구두 동의만 있는 구술이고, “전사 미완”은 전사가 끝나지 않은 구술입니다.` : "—"),
    band: {
      ready: "그대로 두어도 되는 대장 — 남은 것은 원본과 대조",
      partial: "동의·전사가 빠진 구술이 있는 대장 — 낮은 점수부터",
      poor: "먼저 동의와 전사를 다시 볼 구술이 많은 대장",
    },
    headers: { row: "행", who: "구술자", consent: "동의", transcript: "전사", access: "공개", verdict: "판정" },
    verdict: { open: "공개 가능", conditional: "조건부", hold: "보류", closed: "비공개" },
    consentLabel: { written: "서면", oral: "구두", none: "없음", unset: "미정", null: "—" },
    transcriptLabel: { done: "완료", partial: "진행", none: "미착수", null: "—" },
    accessLabel: { public: "공개", partial: "부분공개", closed: "비공개", unset: "미정", null: "—" },
    noDate: "—",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} interviews · written consent ${NF.format(s.stats.written)} · transcribed ${NF.format(s.stats.transcribed)} · open ${NF.format(s.stats.publicOpen)} · unregistered ${NF.format(s.stats.rows - s.stats.registered)} · rules ${s.ruleDate}`,
    empty: "Waiting for an oral history ledger.",
    noDoc: "No ledger to check.",
    badHeader: "No narrator (or interview ID) column was found in the header. Put the column names on the first line.",
    emptyTable: "The ledger has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is a person checking the master files, transcripts and consent forms.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      id_missing: { title: () => "No interview ID", text: (d) => `${NF.format(d.n)} interviews have no ID. A number is needed to line findings up with interviews.` },
      person_missing: { title: () => "No narrator", text: (d) => `${NF.format(d.n)} interviews name no narrator. An account with no one behind it cannot be cited.` },
      date_missing: { title: () => "No interview date", text: (d) => `${NF.format(d.n)} interviews give no date. When the story was told is part of its context.` },
      interviewer_missing: { title: () => "No interviewer", text: (d) => `${NF.format(d.n)} interviews name no interviewer. Who asked what shapes how the account is read.` },
      consent_missing: { title: () => "No consent", text: (d) => `${NF.format(d.n)} interviews have no consent or an unset one${d.sample ? ` (“${d.sample}”)` : ""}. Consent and an use permit must be taken before recording.` },
      consent_oral: { title: () => "Oral consent only", text: (d) => `${NF.format(d.n)} interviews rest on oral consent alone. A signed form is what grounds preservation and use.` },
      consent_nodate: { title: () => "No consent date", text: (d) => `${NF.format(d.n)} interviews give no date for consent. That date is the reference for how far the material may be used.` },
      scope_unset: { title: () => "Scope not set", text: (d) => `${NF.format(d.n)} interviews leave the consent scope empty or unset. Until full, partial or closed is decided, access cannot be judged.` },
      master_missing: { title: () => "No master file", text: (d) => `${NF.format(d.n)} interviews name no master file. Without knowing which medium holds the original, only the transcript survives.` },
      duration_missing: { title: () => "No duration", text: (d) => `${NF.format(d.n)} interviews give no running length. Length is how a transcript is checked against the recording.` },
      backup_missing: { title: () => "No backup", text: (d) => `${NF.format(d.n)} interviews have no backup or second copy. One failed medium erases a whole interview.` },
      transcript_missing: { title: () => "Transcription not started", text: (d) => `${NF.format(d.n)} interviews are not transcribed, or the status is empty. Without a transcript the interview is neither searchable nor citable.` },
      transcript_partial: { title: () => "Transcription unfinished", text: (d) => `${NF.format(d.n)} interviews are still being transcribed. Record how far it went and when it will finish.` },
      tfile_missing: { title: () => "No transcript file", text: (d) => `${NF.format(d.n)} interviews are marked done without a transcript file. Done means a file exists.` },
      review_missing: { title: () => "No transcript review", text: (d) => `${NF.format(d.n)} interviews are transcribed but never reviewed. Most transcription errors sit in names and numbers.` },
      speaker_missing: { title: () => "No speaker labels", text: (d) => `${NF.format(d.n)} interviews do not separate speakers. A transcript that does not say who spoke cannot be quoted.` },
      timecode_missing: { title: () => "No timecode", text: (d) => `${NF.format(d.n)} interviews give no timecode. Timecodes are what let a transcript line and a video moment meet.` },
      confirm_missing: { title: () => "No narrator check", text: (d) => `${NF.format(d.n)} interviews were never checked with the narrator. Names, years and places need one more pass with them.` },
      confirm_nodate: { title: () => "No check date", text: (d) => `${NF.format(d.n)} interviews say the narrator checked but not when. Without a date, later edits cannot be told apart.` },
      grade_unset: { title: () => "Access grade not set", text: (d) => `${NF.format(d.n)} interviews have no access grade${d.sample ? ` (“${d.sample}”)` : ""}. Public, partial or closed must be decided before access and use can be judged.` },
      terms_missing: { title: () => "No terms of use", text: (d) => `${NF.format(d.n)} interviews state no terms. Say whether education, research, exhibition or publication is allowed.` },
      credit_missing: { title: () => "No credit rule", text: (d) => `${NF.format(d.n)} interviews say nothing about credit. Citations should name the narrator and the holding archive.` },
      retention_missing: { title: () => "No retention period", text: (d) => `${NF.format(d.n)} interviews have no retention period. Master and transcript are given one together.` },
      regno_missing: { title: () => "Not registered", text: (d) => `${NF.format(d.n)} interviews have no register number. Without one they cannot be found in the holdings.` },
      keywords_missing: { title: () => "No keywords", text: (d) => `${NF.format(d.n)} interviews have no keywords. A transcript without keywords is reached by no search.` },
      id_dup: { title: () => "Interview IDs overlap", text: (d) => `${NF.format(d.n)} interviews share one ID. Give each its own.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is a person checking master, transcript and consent.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      who: "Fill in interview ID, narrator, date and interviewer.",
      consent: "Take written consent before recording, with the date and the scope (full, partial, closed).",
      master: "Name the master file and its length, and keep a second copy on another medium.",
      transcript: "Finish the transcript and leave the file and the review trail.",
      speaker: "Separate speakers in the transcript and add a timecode to each passage.",
      fact: "Check names, years and places with the narrator and record the date.",
      terms: "Set the access grade and terms of use, and the credit rule for citations.",
      keep: "Assign a retention period and register number, and add searchable keywords.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} interviews were judged on narrator and session, consent and rights, master and technical state, transcript, speaker and timecode, narrator check, access terms, and preservation against eight signals, rules ${r.ruleDate}.`,
      `Written consent covers ${NF.format(r.stats.written)} interviews, oral consent alone ${NF.format(r.stats.oral)}, and no or unset consent ${NF.format(r.stats.noConsent)}. ${NF.format(r.stats.transcribed)} are fully transcribed and ${NF.format(r.stats.transcriptOpen)} are not.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts what the ledger says. It cannot judge whether the master and transcript exist, whether the consent form is signed, or whether the content is fit to publish. The basis is Article 26 (oral history) of the National Archives' regulation on private records, Articles 6, 8, 10, 11 and 15 of the Presidential Archives' oral history guideline, and Articles 17 and 19 of the Public Records Management Act. This page is not an audit or legal advice.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Consent gap” means no written consent; “transcript open” means transcription is unfinished.` : "—"),
    band: {
      ready: "A ledger fit to leave as it is — what remains is checking the masters",
      partial: "Interviews missing consent or transcript — start with the lowest score",
      poor: "Many interviews need consent and transcription again",
    },
    headers: { row: "Row", who: "Narrator", consent: "Consent", transcript: "Transcript", access: "Access", verdict: "Verdict" },
    verdict: { open: "open", conditional: "conditional", hold: "hold", closed: "closed" },
    consentLabel: { written: "written", oral: "oral", none: "none", unset: "unset", null: "—" },
    transcriptLabel: { done: "done", partial: "ongoing", none: "not started", null: "—" },
    accessLabel: { public: "public", partial: "partial", closed: "closed", unset: "unset", null: "—" },
    noDate: "—",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function flagsOf(row) {
  const c = classify(row);
  return {
    consent: c.consent !== "written",
    transcript: c.transcript !== "done",
    access: c.grade === null || c.grade === "unset",
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const c = classify(row);
    const verdict = rowVerdict(row);
    const whoText = row.personRaw ? (row.personRaw.length > 22 ? row.personRaw.slice(0, 22) + "…" : row.personRaw) : "—";
    const consentText = t.consentLabel[String(c.consent)];
    const transcriptText = t.transcriptLabel[String(c.transcript)];
    const accessText = t.accessLabel[String(c.grade)];
    const cells = [
      [`${row.i}. ${whoText}`, ""],
      [consentText, c.consent === "written" ? "" : "bad"],
      [transcriptText, c.transcript === "done" ? "" : "bad"],
      [accessText, c.grade === "public" || c.grade === "partial" || c.grade === "closed" ? "" : "bad"],
      [t.verdict[verdict] || verdict, verdict === "hold" ? "bad" : verdict === "open" ? "ok" : ""],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Oral history ledger — Oralline" : "구술채록 대장 — Oralline"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("oralline-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("oralline-ledger.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
