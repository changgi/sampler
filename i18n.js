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
"01 — 설계": "01 — Design",
"02 — 판정": "02 — Verdict",
"03 — 정밀도": "03 — Precision",
"04 — 층": "04 — Strata",
"05 — 추출": "05 — Draw",
"06 — 할 일": "06 — To do",
"07 — 보고서": "07 — Report",
"08 — 규칙": "08 — Rules",
"5계열 · N 3,300": "5 strata · N 3,300",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Sampler 홈": "Sampler home",
"n₀ = z²·p(1−p)/e²이고, 모집단이 유한하면 n = n₀ / (1 + (n₀−1)/N)로 고칩니다. 신뢰수준 95%는 z=1.96, 99%는 z=2.576입니다. 기대비율을 모르면 가장 보수적인 50%를 씁니다.": "n₀ = z²·p(1−p)/e², corrected for a finite population as n = n₀ / (1 + (n₀−1)/N). Confidence 95% uses z = 1.96 and 99% uses z = 2.576. When the expected proportion is unknown, the conservative 50% is used.",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"— 뽑힌번호는": "— Drawn IDs may be written as",
"같은 씨앗이면 같은 표본": "The same seed, the same sample",
"계산 규칙": "Calculation rules",
"계열": "Stratum",
"계획 250 / 필요 345": "planned 250 / required 345",
"계획 표본": "Planned sample",
"계획한 표본 수만큼 각 층에서 번호를 뽑습니다. 씨앗을 적어 두면 누구든 같은 표본을 다시 만들 수 있고, 그래야 표본이 검증됩니다. 뽑힌 번호가 이미 있으면 그 번호를 그대로 씁니다.": "The tool draws as many numbers in each stratum as planned. With the seed written down, anyone can reproduce the same sample, and that is what makes it verifiable. If numbers are already recorded, they are shown as they are.",
"권장 추출": "Suggested draw",
"권장 추출(앞 8개)": "Suggested draw (first 8)",
"규칙": "Rules",
"기대비율(%)": "Expected proportion (%)",
"기록물 평가·폐기와 공공 조사의 표본 설계를 그대로 넣으면, 신뢰수준과 허용오차로 필요한 표본을 다시 세고, 층마다 계획한 표본이 모집단 비중과 맞는지, 뽑힌 번호가 범위 안에서 겹치지 않고 다시 재현되는지를 견줍니다. 표본이 작거나 한 층에 몰리면 그 표본으로 말할 수 있는 범위가 줄어듭니다. 설계는 저장되지도 전송되지도 않습니다.": "Paste an appraisal or survey sample design as it is and Sampler recounts the required sample from the confidence level and margin of error, checks whether each stratum's planned sample matches its population share, and tests the drawn numbers for range, duplicates and reproducibility. A sample that is too small, or gathered in one stratum, narrows what it can say. The design is neither stored nor sent.",
"낮음": "Low",
"내 설계 넣기": "Use my own design",
"네 축": "Four axes",
"높음": "High",
"달성 오차": "Achieved error",
"대표를 증명한다": "proves it represents",
"만든 사람": "Made by",
"머리글": "Header",
"모집단": "Population",
"모집단 비중만큼 뽑혔나": "Drawn in proportion to the population",
"목표": "Target",
"목표 오차": "Target error",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(신뢰수준·허용오차·기대비율·모집단·배분 방식)을 함께 적습니다. 이 보고서는 모집단 명부의 정확성과 무응답을 판정하지 않고, 설계의 상태만 남깁니다.": "Every sentence carries the conditions that produced the number — confidence, error, expected proportion, population, allocation. This report does not judge the accuracy of the frame or the non-response; it leaves the state of the design.",
"민원": "Civil petitions",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"배분 방식": "Allocation",
"버전": "Version",
"번호 중복": "Repeated numbers",
"번호(앞 12개)": "Numbers (first 12)",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 설계는 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 설계입니다.": "A pasted design is read in the browser only, and nothing is kept once the verdict is done. The report and CSV are made only when the user saves them. Every sample is invented, from an invented institution.",
"비우기": "Clear",
"비중": "Share",
"뽑을 수": "Draw count",
"사용": "On",
"사용 안 함": "Off",
"사용 안내": "User guide",
"선은 허용오차마다 필요한 표본 수입니다. 지금 계획한 표본이 어느 지점에 서 있는지, 목표 오차에 닿았는지 보여 줍니다. 모집단이 유한하면 표본을 늘려도 오차가 0에 가까워지지 않습니다.": "The line is the sample required at each margin of error. It shows where the planned sample stands and whether it reaches the target error. With a finite population the error never approaches zero however large the sample.",
"설계": "Design",
"설계 기록": "Design record",
"설계 넣기로 바로 가기": "Skip to the design input",
"설계 파일 고르기": "Choose a design file",
"설계는 남지 않는다": "The design does not stay",
"설계효과": "Design effect",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"시설": "Facilities",
"신뢰수준": "Confidence",
"심각도 필터": "Filter by severity",
"씨앗": "Seed",
"어느 오차까지 말할 수 있나": "Down to what error can it speak",
"옅은 막대는 모집단 비중, 진한 막대는 표본 비중입니다. 표본이 모집단보다 크게 기울면 그 층의 사정이 전체를 덮거나 가립니다. 회색 눈금은 목표 비중입니다.": "The pale bar is the population share, the dark bar the sample share. When the sample leans far from the population, that stratum covers or hides the rest. The grey tick is the target share.",
"유한모집단 보정": "Finite population correction",
"이 도구는 모집단 명부가 실제로 빠짐없이 맞는지, 무응답·결측이 얼마인지, 조사원·질문지 편향이 있는지를 보지 못합니다. 층 안의 이질성과 층 구분의 타당성도 설계자가 정한 것을 그대로 받습니다. 표본을 뽑은 뒤에는 명부 대조와 무응답 점검을 따로 하세요.": "This tool cannot see whether the frame is complete, how large the non-response and missing values are, or whether interviewers and questionnaires bias the result. It also takes the within-stratum spread and the stratum definition as the designer set them. After the draw, check the frame and the non-response separately.",
"이 도구는 브라우저에서 표본을 셉니다. JavaScript를 켜 주세요.": "This tool counts the sample in your browser. Please turn on JavaScript.",
"이 설계": "This design",
"이 표본으로 무엇을 말할 수 있나": "What this sample can say",
"이번 주에 고칠 세 가지": "Three things to fix this week",
"인쇄 · PDF": "Print · PDF",
"전송": "sent",
"전체": "All",
"점수는 네 축의 합입니다. 점수와 별도로, 이 설계로는 알 수 없는 것(모집단 명부의 정확성, 무응답, 조사원 편향)을 늘 함께 적습니다.": "The score is the sum of four axes. Apart from the score, the page always says what this design cannot tell — whether the frame is accurate, the non-response, and interviewer bias.",
"점수를 가장 많이 잃은 축부터 정합니다. 고친 뒤에는 같은 씨앗으로 다시 뽑아 표본을 바꾸지 않고 설계만 바꿉니다.": "They start from the axis that lost the most points. After a fix, draw again with the same seed so the design changes and the sample does not.",
"정밀도": "Precision",
"주요 섹션": "Main sections",
"차이": "Gap",
"처럼 범위로 적어도 됩니다. 기대비율·표준편차는 층별 최적 배분에만 씁니다.": " ranges. The expected proportion and standard deviation are used only for optimal allocation.",
"총무": "Head office",
"최소 셀": "Minimum cell",
"추출": "Draw",
"추출 번호 CSV": "Draw numbers CSV",
"추출 씨앗": "Draw seed",
"추출 재현성": "Draw reproducibility",
"층": "Strata",
"층 배분": "Stratum allocation",
"층, 모집단수, 표본수, 기대비율, 표준편차, 뽑힌번호, 비고": "stratum, population, sample, expected proportion, std. dev., drawn IDs, note",
"층별 모집단과 표본에서 필요 표본·층 배분·추출 재현성을 가려 표본 설계의 상태와 보고 문장을 만드는 정적 페이지입니다. 설계를 저장하거나 어디로 보내지 않습니다.": "A static page that reads population and sample by stratum for the requirement, allocation and draw reproducibility, and turns them into the state of the design and report sentences. It neither stores nor sends the design.",
"층별 모집단과 표본을 그대로 넣으세요": "Paste the population and sample by stratum",
"층별 배분": "Allocation by stratum",
"층별 비례": "Proportional",
"층별 비례 배분은 모집단 비중대로 표본을 나누고, 최적(Neyman) 배분은 층의 표준편차가 큰 곳에 더 줍니다. 어느 쪽이든 표본이 5건도 안 되는 층은 그 층을 대표한다고 말하기 어렵습니다.": "Proportional allocation splits the sample by population share; optimal (Neyman) allocation gives more to strata with a larger standard deviation. Either way, a stratum with fewer than five records cannot claim to represent itself.",
"층별 최적(Neyman)": "Optimal (Neyman)",
"층별 표본 설계": "Sample design by stratum",
"층은 비중대로, 필요하면 편차대로": "Strata by share, or by spread where needed",
"판정": "Verdict",
"판정 점수": "Verdict score",
"판정하기": "Judge",
"표본": "Sample",
"표본 · 한빛기록원 2026 평가 표본": "Sample · Hanbit Archives 2026 appraisal sample",
"표본 — 다시 짤 설계": "Sample — a design to rework",
"표본 — 잘 짠 설계": "Sample — a well-built design",
"표본 설계": "Sample design",
"표본 설계 판정": "Sample design review",
"표본 설계 판정 요약": "Sample design verdict summary",
"표본 수와 오차": "Sample size and error",
"표본 크기": "Sample size",
"표본은": "A sample",
"필요 표본": "Required sample",
"필요 표본은 식으로 센다": "The required sample comes from a formula",
"한 행이 한 층입니다. 모집단 수와 계획한 표본 수만 있으면 필요 표본과 목표 배분을 다시 세고, 뽑힌 번호가 있으면 중복·범위·개수까지 확인합니다. 엑셀에서 복사한 표를 붙여넣어도 됩니다.": "One row is one stratum. A population and a planned sample are enough to recount the requirement and the target allocation; with drawn numbers the tool also checks duplicates, range and count. A table copied from a spreadsheet can be pasted as is.",
"할 일": "To do",
"허용오차": "Margin of error",
"허용오차(%)": "Margin of error (%)",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Sampler — A sample proves it represents";
  var META_EN = {"og:locale": "en_US", "og:title": "A sample proves it represents", "og:description": "Set confidence and error, and Sampler recounts the required sample, checks each stratum's share and the drawn numbers, and judges the design out of 100. The design never leaves the browser.", "twitter:title": "Sampler — A sample proves it represents", "twitter:description": "Required sample, stratum allocation and draw reproducibility on one screen. In the browser only.", "description": "Review an appraisal or survey sample design: recompute the required sample from confidence and error, compare each stratum's planned share with the population, and check drawn numbers for range, duplicates and reproducibility. The design never leaves the browser."};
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
