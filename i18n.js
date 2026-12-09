/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Ledger",
"02 — 판정": "02 — Verdict",
"03 — 구술": "03 — Interviews",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"10행 · 22열": "10 rows · 22 columns",
"75–90점": "75–90",
"75점 미만": "below 75",
"90점 미만": "below 90",
"90점 이상": "90 and above",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT License",
"Markdown 저장": "Save Markdown",
"Oralline 홈": "Oralline home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data processed",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"가장 낮은 행": "Lowest row",
"공개": "Access",
"공개 가능": "Open",
"공개 미정": "Access unset",
"구술": "Interviews",
"구술 대장 넣기로 바로 가기": "Skip to the ledger input",
"구술 수": "Interviews",
"구술 한 편마다 한 줄이면 됩니다": "One line per interview is enough",
"구술기록은 원본 영상·음성과 녹취록, 동의서, 관리조건 협의서를 함께 관리합니다. 열람할 때는 영상과 녹취록을 함께 제공하고, 누가 한 말인지와 어느 시점인지가 표시되어야 합니다. 이 도구는 원본 파일명과 길이, 백업, 전사 상태, 전사본 파일, 검토 흔적, 화자 표시, 타임코드를 셉니다.": "An oral history is managed together with its master video or audio, its transcript, the consent form and the management-conditions agreement. A reading room serves the recording and the transcript together, and the transcript must show who spoke and at which moment. This tool counts the master file name and length, the backup, the transcript status and file, the review trail, the speaker labels and the timecodes.",
"구술마다 그 숫자가 나온 조건(구술 편수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 구술의 내용을 판정하지 않고, 사람이 다시 볼 구술과 자리를 정리할 뿐입니다.": "Each row carries the conditions under which its number was reached — how many interviews, which rules and their basis. This report does not judge the content of the interviews; it only lists what a person should look at again and in what order.",
"구술별": "By interview",
"구술은 동의에서 시작한다": "Oral history starts with consent",
"구술자": "Narrator",
"구술채록 대장": "Oral history ledger",
"구술채록 대장의 구술마다 구술자·채록 정보, 동의·권리, 원본·기술, 전사, 화자·시간, 사실 확인, 이용 조건, 보존·연계를 여덟 신호로 판정하고, 동의서 없는 녹음과 끝나지 않은 전사를 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "Oralline judges each interview in an oral history ledger on narrator and session, consent and rights, master and technical state, transcript, speaker and timecode, narrator check, access terms, and preservation — and points out recordings without consent and unfinished transcripts. It never stores or sends the ledger.",
"구술채록 대장의 구술마다 구술자·채록 정보, 동의·권리, 원본·기술, 전사, 화자·시간, 사실 확인, 이용 조건, 보존·연계를 여덟 신호로 판정합니다. 구두 동의로만 남은 인터뷰, 끝나지 않은 전사, 화자 표시가 없는 전사본, 공개 등급이 정해지지 않은 구술을 행 번호로 짚고 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "For every interview in an oral history ledger, Oralline judges eight signals: narrator and session, consent and rights, master and technical state, transcript, speaker and timecode, narrator check, access terms, and preservation. Interviews resting on oral consent, transcripts that never finished, transcripts with no speaker labels, and interviews with no access grade are listed with row numbers and an order to fix. The ledger is neither stored nor sent.",
"구술채록 판정": "Oral history verdict",
"구술채록을 하려면 구술에 응하는 사람과 구술기록의 사용 권한과 제한 사항을 협의하고, 구술동의 및 이용허가를 받아야 합니다. 이 도구는 동의가 서면으로 남았는지, 동의일과 동의 범위(전체·부분·비공개)가 적혔는지를 봅니다. 동의가 없거나 구두로만 남은 구술은 다른 신호가 갖춰져도 낮게 봅니다.": "Before recording, the archive must agree with the narrator on the use and limits of the record and take consent and a use permit. This tool reads whether consent is written, and whether its date and scope (full, partial, closed) are recorded. An interview with no consent, or with oral consent only, stays low even when every other signal is complete.",
"규칙": "Rules",
"기록으로 남길 수 있나": "be kept as a record",
"김재순": "Kim Jae-sun",
"낮음": "Low",
"내 대장 넣기": "Try my own ledger",
"높음": "High",
"대장": "Ledger",
"대장 파일 고르기": "Choose a ledger file",
"대장은 남지 않는다": "The ledger is not kept",
"동의": "Consent",
"동의 미비": "Consent gap",
"동의·권리": "Consent & rights",
"동의·전사·공개": "Consent · transcript · access",
"막대 하나가 구술 한 편이고, 길이는 그 행의 점수입니다. 점수가 낮은 구술부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "Each bar is one interview and its length is that row's score. Fixing the lowest-scoring interviews first raises the whole ledger fastest. Rows below 90 are marked.",
"만든 사람": "Made by",
"머리글 예 — 구술ID, 구술자, 채록일, 채록자, 동의, 동의일, 동의범위, 원본파일, 길이, 백업, 전사상태, 전사본, 전사검토, 화자표시, 타임코드, 구술자확인, 공개등급, 이용조건, 출처표기, 보존기간, 등록번호, 색인어. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — interview ID, narrator, interview date, interviewer, consent, consent date, scope, master, duration, backup, transcript, transcript file, reviewed, speaker, timecode, narrator check, access, terms, credit, retention, register no, keywords. Slightly different column names are recognised, and missing columns are skipped.",
"머리글 한 줄과 구술 한 편마다 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 동의는 서면·구두·없음·미정 가운데 하나로, 전사 상태는 완료·진행·미착수 가운데 하나로, 공개 등급은 공개·부분공개·비공개 가운데 하나로 적어 주세요. 백업·화자표시·출처표기는 예 또는 아니오로 적습니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per interview. Commas and tabs are both accepted, and a table copied from a spreadsheet can be pasted in. Write consent as written, oral, none or unset; transcript status as done, ongoing or not started; access as public, partial or closed. Backup, speaker and credit take yes or no. The ledger is read inside the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문제 유형 필터": "Issue filter",
"미착수": "not started",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"배순임": "Bae Sun-im",
"버전": "Version",
"보고서": "Report",
"보류": "hold",
"보존·연계": "Preservation & links",
"보통": "Medium",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛기록문화원)의 가상 대장이며, 실제 구술자나 사업과 관계가 없습니다.": "A pasted ledger is read only inside the browser, and nothing is stored when the check finishes. A report or CSV is created only when you save it yourself. Every sample belongs to a fictional institution (the Hanbit Oral History Archive); no real narrator or project is involved.",
"비우기": "Clear",
"사용 안내": "How to use",
"서면": "written",
"서면 동의": "Written consent",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"심각도 필터": "Severity filter",
"어느 구술부터 다시 볼까": "Which interview to revisit first",
"없음": "none",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"완료": "done",
"원본·전사·화자가 있어야 인용된다": "Master, transcript and speaker make it citable",
"이 구술,": "This interview,",
"이 대장은 구술을 기록으로 남겼나": "Did this ledger keep its interviews as records",
"이 도구는 대장에 적힌 글자만 셉니다. 원본 파일과 전사본이 실제로 있는지, 동의서에 서명이 있는지, 구술 내용이 공개에 적합한지 열어 보지 않습니다. 기관이 정한 구술채록 지침과 이용 허가 조건에 따라 달리 판단할 수 있으므로, 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts only what the ledger says. It does not open the master files or transcripts, check whether the consent form is signed, or judge whether the content is fit to publish. An institution's own oral history guideline and use permit may lead to a different view, so a low score means “a person should look again”, not “this is wrong”. This page is not an audit or legal advice.",
"이 도구는 브라우저에서 대장을 판정합니다. JavaScript를 켜 주세요.": "This tool checks the ledger in your browser. Please turn on JavaScript.",
"이번에 고칠 세 가지": "Three things to fix now",
"이용 조건": "Access terms",
"인쇄 · PDF": "Print · PDF",
"전사": "Transcript",
"전사 미완": "Transcript open",
"전사 완료": "Transcribed",
"전송": "sent",
"전체": "All",
"점수는 여덟 신호의 합입니다. 신호마다 그 신호가 걸리는 구술만 분모로 셉니다. 전사가 끝난 구술에게 전사본을 묻고, 구두 동의만 있는 구술에게 서면 동의서를 묻는 식이며, 해당되는 구술 가운데 몇 편이 갖춰졌는지를 봅니다.": "The score is the sum of eight signals. Each signal counts only the interviews it applies to: a finished transcript is asked for its file, an oral-consent interview is asked for a signed form, and the score looks at how many of the applicable interviews are complete.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, put the same ledger back in and note how the score and the number of flagged rows moved.",
"조건부": "conditional",
"주요 섹션": "Main sections",
"지적": "findings",
"지적 18건": "18 findings",
"채록 점수": "Interview score",
"최영자": "Choi Yeong-ja",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Run the check",
"표본 · 한빛기록문화원 2026년 구술채록 대장": "Sample · Hanbit Oral History Archive, 2026 ledger",
"표본 — 갖춘 대장": "Sample — a complete ledger",
"표본 — 동의·전사가 빠진 대장": "Sample — consent and transcript gaps",
"표본 구술": "sample interviews",
"표본 구술채록 대장 판정 요약": "Sample oral history ledger verdict summary",
"할 일": "To do",
"행 평균": "Row average",
"행별 점수": "Score by row",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Oralline — can this interview be kept as a record";
  var META_EN = {"og:locale": "en_US", "og:title": "Can this interview be kept as a record", "og:description": "Consent, master, transcript, speaker, narrator check, access and preservation in eight signals. The ledger is never sent.", "twitter:title": "Oralline — can this interview be kept as a record", "twitter:description": "Interviews with oral consent only, transcripts that never finished, and ledgers with no access grade, caught interview by interview.", "description": "Judge an oral history ledger on narrator and session, consent and rights, master and technical state, transcript, speaker and timecode, narrator check, access terms and preservation in eight signals, and see which interviews were never completed as records. The ledger never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
