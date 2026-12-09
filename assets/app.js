/*!
 * app.js — Sampler 화면. 셈은 sampler.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, methodName, requiredSample, VERSION, RULE_DATE } from "./sampler.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const AXES = [
  { key: "size", max: 35 },
  { key: "allocation", max: 25 },
  { key: "draw", max: 20 },
  { key: "record", max: 20 },
];

const T = {
  ko: {
    ready: (s) => `모집단 ${NF.format(s.totalN)} · ${NF.format(s.strata)}계열 · 계획 ${NF.format(s.planned)} / 필요 ${NF.format(s.required)} · 달성 오차 ${s.achievedError == null ? "—" : "±" + (s.achievedError * 100).toFixed(2) + "%"}`,
    empty: "설계를 기다리는 중입니다.",
    noDoc: "판정할 설계가 없습니다.",
    badHeader: (h) => `머리글에서 모집단수 열을 찾지 못했습니다. 지금 머리글: ${h || "없음"}`,
    noN: "모집단 수가 양수인 행이 없습니다.",
    emptyTable: "표에 읽을 행이 없습니다.",
    band: {
      ready: "이 표본으로 목표한 오차까지 말할 수 있음 — 남은 것은 명부 확인",
      partial: "말할 수 있는 범위가 줄어듦 — 표본을 늘리거나 층을 고르게",
      poor: "먼저 볼 자리 많음 — 표본 크기·층 배분부터",
    },
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 4 축`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "설계에서 걸리는 자리를 찾지 못했습니다. 남은 것은 명부와 무응답을 사람이 확인할 몫입니다.",
    axes: { size: "표본 크기", allocation: "층 배분", draw: "추출 재현성", record: "설계 기록" },
    code: {
      bad_N: {
        title: (d) => `모집단 수가 없거나 0인 행 ${NF.format(d.n)}건`,
        text: () => "모집단 수가 없으면 필요한 표본도, 층의 비중도 셀 수 없습니다. 명부의 실제 건수를 적으세요.",
      },
      under_sample: {
        title: (d) => `계획 표본이 필요 표본보다 ${NF.format(d.short)}건 적음`,
        text: (d) => `계획 ${NF.format(d.planned)}건, 필요 ${NF.format(d.required)}건입니다. 이대로면 목표한 신뢰수준·허용오차를 말할 수 없습니다.`,
      },
      stratum_short: {
        title: (d) => `목표보다 적게 뽑힌 층 ${NF.format(d.n)}곳`,
        text: (d) => `${d.names.join(", ")} — 모집단 비중에 견주어 표본이 모자랍니다. 그 층의 사정이 전체 결과에서 과소평가됩니다.`,
      },
      stratum_over: {
        title: (d) => `목표보다 많이 뽑힌 층 ${NF.format(d.n)}곳`,
        text: (d) => `${d.names.join(", ")} — 그 층이 전체를 덮지 않도록 목표에 맞추세요.`,
      },
      empty_stratum: {
        title: (d) => `표본이 한 건도 없는 층 ${NF.format(d.n)}곳`,
        text: (d) => `${d.names.join(", ")} — 모집단이 있는데 표본이 없으면 그 층은 조사에서 빠진 것과 같습니다.`,
      },
      n_gt_N: {
        title: (d) => `표본이 모집단보다 큰 행 ${NF.format(d.n)}건`,
        text: () => "뽑을 수 있는 수보다 많이 계획했습니다. 모집단 수나 표본 수를 확인하세요.",
      },
      no_n: {
        title: (d) => `표본 수가 비어 있는 행 ${NF.format(d.n)}건`,
        text: () => "표본 수가 비면 0으로 세어 표본 크기 축이 0이 됩니다. 계획한 수를 적으세요.",
      },
      no_name: {
        title: (d) => `층 이름이 없는 행 ${NF.format(d.n)}건`,
        text: () => "이름이 없으면 어느 층이 모자란지 보고서에서 가리킬 수 없습니다.",
      },
      dup_stratum: {
        title: (d) => `층 이름이 겹치는 행 ${NF.format(d.n)}건`,
        text: (d) => `${d.names.join(", ")} — 같은 이름이 두 번 있습니다. 한 층을 둘로 나눈 것인지, 한 층을 두 번 적은 것인지 확인하세요.`,
      },
      no_draw: {
        title: () => "뽑힌 번호가 없음",
        text: () => "표본을 뽑은 기록이 없으면 그 표본이 무작위였는지, 다시 만들 수 있는지 확인할 수 없습니다. 번호와 씨앗을 남기세요.",
      },
      id_missing: {
        title: (d) => `뽑힌 번호가 비어 있는 층 ${NF.format(d.n)}곳`,
        text: (d) => `${d.names.join(", ")} — 표본 수는 있는데 번호가 없습니다.`,
      },
      id_dup: {
        title: (d) => `같은 번호가 두 번 뽑힌 층 ${NF.format(d.n)}곳`,
        text: () => "한 기록을 두 번 센 것과 같습니다. 중복을 지우면 그 층의 표본은 계획보다 작아집니다.",
      },
      id_out: {
        title: (d) => `모집단 범위를 벗어난 번호가 있는 층 ${NF.format(d.n)}곳`,
        text: () => "모집단 수보다 큰 번호는 실제 기록이 아닙니다. 명부 번호 체계를 확인하세요.",
      },
      id_count: {
        title: (d) => `번호 개수와 표본 수가 다른 층 ${NF.format(d.n)}곳`,
        text: () => "적어 둔 번호 수와 계획한 표본 수가 다릅니다. 뽑힌 번호를 빠짐없이 적으세요.",
      },
      p_extreme: {
        title: (d) => `기대비율 ${d.p}% — 표본이 민감한 구간`,
        text: () => "기대비율이 10% 아래나 90% 위면 같은 오차라도 필요한 표본이 줄지만, 실제 비율이 조금만 달라져도 오차가 커집니다. 모르면 50%가 안전합니다.",
      },
      error_extreme: {
        title: (d) => `허용오차 ${d.e}% — 확인이 필요한 설정`,
        text: () => "1% 아래는 표본이 급격히 커지고, 10% 위는 대부분의 판단에 너무 거칩니다.",
      },
    },
    fixLost: (v) => `−${v.toFixed(1)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 명부와 무응답을 사람이 확인할 몫입니다.",
    fixNote: (n) => `확인 ${NF.format(n)}건`,
    next: {
      size: "필요 표본까지 모자란 수를 채우세요. 모집단이 유한하면 표본을 늘려도 오차가 0에 가까워지지 않으니, 목표 오차를 다시 정하는 것도 방법입니다.",
      allocation: "층마다 목표 표본을 다시 계산해 비중대로 나누고, 5건도 안 되는 층은 합치거나 전수로 바꾸세요.",
      draw: "층마다 뽑힌 번호를 빠짐없이 적고, 같은 씨앗으로 다시 뽑아 같은 번호가 나오는지 확인하세요.",
      record: "모집단 수·층 이름·표본 수를 빠짐없이 채우고, 층 이름이 겹치지 않게 하세요.",
    },
    report: (r, extra) => {
      const L = [];
      L.push(`모집단 ${NF.format(r.stats.totalN)}건(${NF.format(r.stats.strata)}계열)을 신뢰수준 ${r.stats.confidence}% · 허용오차 ±${(r.stats.error * 100).toFixed(1)}% · 기대비율 ${Math.round(r.stats.p * 100)}% · ${methodName(r.stats.method)} 배분으로 판정했습니다.`);
      L.push(`필요 표본은 ${NF.format(r.stats.required)}건이고 계획 표본은 ${NF.format(r.stats.planned)}건입니다(${r.stats.short > 0 ? `${NF.format(r.stats.short)}건 부족` : `${NF.format(-r.stats.short)}건 여유`}).`);
      L.push(`계획 표본으로 달성하는 오차는 ${r.stats.achievedError == null ? "—" : "±" + (r.stats.achievedError * 100).toFixed(2) + "%"}이고, 설계효과는 ${r.stats.designEffect == null ? "—" : r.stats.designEffect}입니다.`);
      const gaps = [...r.strata].sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap)).slice(0, 3).map((h) => `${h.name} ${h.planned}/${h.target.toFixed(1)}`).join(", ");
      L.push(`목표와 가장 크게 벌어진 층은 ${gaps}입니다.`);
      L.push(`뽑힌 번호는 ${NF.format(r.stats.drawTotal)}개이며, 씨앗 ${r.stats.seed}로 같은 표본을 다시 만들 수 있습니다.`);
      L.push(`판정은 ${r.score.toFixed(1)}점 ${r.grade}이며, 네 축은 표본 크기 ${r.axes.size}/35 · 층 배분 ${r.axes.allocation}/25 · 추출 재현성 ${r.axes.draw}/20 · 설계 기록 ${r.axes.record}/20입니다.`);
      L.push("이 판정은 모집단 명부의 정확성, 무응답·결측, 조사원·질문지 편향을 보지 못합니다. 표본을 뽑은 뒤에는 명부 대조와 무응답 점검을 따로 하세요.");
      return L;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    savedDraw: "추출 번호 CSV를 저장했습니다.",
    fileBig: "파일이 5MB보다 큽니다. 필요한 부분만 잘라 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    precisionNote: (e) => `목표 ±${e}%`,
    strataNote: (n) => `${NF.format(n)}계열`,
    drawNote: (n) => `${NF.format(n)}건`,
    emptyDraw: "뽑을 표본이 없습니다.",
    more: (n) => `외 ${n}`,
  },
  en: {
    ready: (s) => `Population ${NF.format(s.totalN)} · ${NF.format(s.strata)} strata · planned ${NF.format(s.planned)} / required ${NF.format(s.required)} · achieved ${s.achievedError == null ? "—" : "±" + (s.achievedError * 100).toFixed(2) + "%"}`,
    empty: "Waiting for a design.",
    noDoc: "No design to judge.",
    badHeader: (h) => `No population column in the header. Header now: ${h || "none"}`,
    noN: "No row has a positive population.",
    emptyTable: "The table has no rows to read.",
    band: {
      ready: "This sample can speak to the target error — what remains is the frame check",
      partial: "The claim is narrower than planned — add sample or level the strata",
      poor: "Many places to look first — sample size and allocation before the score",
    },
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 4 axes`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was caught in the design. What remains is for a person to check the frame and non-response.",
    axes: { size: "Sample size", allocation: "Stratum allocation", draw: "Draw reproducibility", record: "Design record" },
    code: {
      bad_N: {
        title: (d) => `${NF.format(d.n)} rows with no usable population`,
        text: () => "Without a population neither the required sample nor the stratum share can be counted. Enter the actual frame size.",
      },
      under_sample: {
        title: (d) => `Planned sample is ${NF.format(d.short)} short of the requirement`,
        text: (d) => `Planned ${NF.format(d.planned)}, required ${NF.format(d.required)}. At this size the target confidence and error cannot be claimed.`,
      },
      stratum_short: {
        title: (d) => `${NF.format(d.n)} strata below their target`,
        text: (d) => `${d.names.join(", ")} — too few against the population share, so that stratum is underweighted in the whole result.`,
      },
      stratum_over: {
        title: (d) => `${NF.format(d.n)} strata above their target`,
        text: (d) => `${d.names.join(", ")} — bring them back to target so one stratum does not cover the rest.`,
      },
      empty_stratum: {
        title: (d) => `${NF.format(d.n)} strata with no sample at all`,
        text: (d) => `${d.names.join(", ")} — a population with no sample is effectively left out of the survey.`,
      },
      n_gt_N: {
        title: (d) => `${NF.format(d.n)} rows with more sample than population`,
        text: () => "More were planned than exist. Check the population and sample figures.",
      },
      no_n: {
        title: (d) => `${NF.format(d.n)} rows with no sample figure`,
        text: () => "A blank sample counts as zero and drives the size axis to zero. Enter the planned number.",
      },
      no_name: {
        title: (d) => `${NF.format(d.n)} rows with no stratum name`,
        text: () => "Without a name the report cannot point to the stratum that is short.",
      },
      dup_stratum: {
        title: (d) => `${NF.format(d.n)} rows share a stratum name`,
        text: (d) => `${d.names.join(", ")} — the same name appears twice. Decide whether one stratum was split or entered twice.`,
      },
      no_draw: {
        title: () => "No drawn numbers recorded",
        text: () => "Without a draw record there is no way to tell whether the sample was random or can be reproduced. Record the numbers and the seed.",
      },
      id_missing: {
        title: (d) => `${NF.format(d.n)} strata with no drawn numbers`,
        text: (d) => `${d.names.join(", ")} — a sample size but no numbers.`,
      },
      id_dup: {
        title: (d) => `${NF.format(d.n)} strata with a repeated number`,
        text: () => "One record counted twice. Removing the duplicate leaves that stratum smaller than planned.",
      },
      id_out: {
        title: (d) => `${NF.format(d.n)} strata with numbers outside the frame`,
        text: () => "A number above the population is not a real record. Check the frame numbering.",
      },
      id_count: {
        title: (d) => `${NF.format(d.n)} strata where the number count differs from the sample`,
        text: () => "The numbers recorded do not match the planned sample. Record every drawn number.",
      },
      p_extreme: {
        title: (d) => `Expected proportion ${d.p}% — a sensitive range`,
        text: () => "Below 10% or above 90% needs a smaller sample for the same error, but a small change in the true rate widens the error. When unsure, 50% is safer.",
      },
      error_extreme: {
        title: (d) => `Margin of error ${d.e}% — worth checking`,
        text: () => "Below 1% the sample grows sharply; above 10% it is too coarse for most decisions.",
      },
    },
    fixLost: (v) => `−${v.toFixed(1)} pts`,
    fixEmpty: "No points lost. What remains is for a person to check the frame and non-response.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      size: "Fill the gap to the required sample. With a finite population the error never reaches zero, so revisiting the target error is also a legitimate route.",
      allocation: "Recalculate each stratum's target, split by share, and merge or take a census of strata that cannot reach five.",
      draw: "Record every drawn number, then draw again with the same seed and confirm the same numbers come back.",
      record: "Fill the population, stratum names and sample figures, and keep stratum names unique.",
    },
    report: (r, extra) => {
      const L = [];
      L.push(`${NF.format(r.stats.totalN)} records (${NF.format(r.stats.strata)} strata) were judged at ${r.stats.confidence}% confidence, ±${(r.stats.error * 100).toFixed(1)}% error, expected proportion ${Math.round(r.stats.p * 100)}%, ${methodName(r.stats.method, "en")} allocation.`);
      L.push(`The required sample is ${NF.format(r.stats.required)} and the planned sample ${NF.format(r.stats.planned)} (${r.stats.short > 0 ? `${NF.format(r.stats.short)} short` : `${NF.format(-r.stats.short)} to spare`}).`);
      L.push(`At the planned size the achieved error is ${r.stats.achievedError == null ? "—" : "±" + (r.stats.achievedError * 100).toFixed(2) + "%"} and the design effect ${r.stats.designEffect == null ? "—" : r.stats.designEffect}.`);
      const gaps = [...r.strata].sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap)).slice(0, 3).map((h) => `${h.name} ${h.planned}/${h.target.toFixed(1)}`).join(", ");
      L.push(`The widest gaps from target are ${gaps}.`);
      L.push(`${NF.format(r.stats.drawTotal)} numbers are recorded; seed ${r.stats.seed} reproduces the same sample.`);
      L.push(`The verdict is ${r.score.toFixed(1)} ${r.grade}: sample size ${r.axes.size}/35, allocation ${r.axes.allocation}/25, draw reproducibility ${r.axes.draw}/20, design record ${r.axes.record}/20.`);
      L.push("This verdict does not see whether the frame is complete, the non-response and missing values, or interviewer and questionnaire bias. After the draw, check the frame and the non-response separately.");
      return L;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    savedDraw: "Draw CSV saved.",
    fileBig: "The file is over 5 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    precisionNote: (e) => `target ±${e}%`,
    strataNote: (n) => `${NF.format(n)} strata`,
    drawNote: (n) => `${NF.format(n)} numbers`,
    emptyDraw: "No sample to draw.",
    more: (n) => `+${n}`,
  },
};

const t = T[EN ? "en" : "ko"];
const sevCount = (r, sev) => r.findings.filter((f) => f.severity === sev).length;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "\u2014";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#precision-chart", "#strata-bars", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#strata-table tbody").innerHTML = "";
  $("#draw-table tbody").innerHTML = "";
  for (const id of ["#k-n", "#k-planned", "#k-required"]) $(id).textContent = "0";
  for (const id of ["#k-error", "#k-deff"]) $(id).textContent = "\u2014";
  for (const id of ["#precision-note", "#strata-note", "#draw-note"]) $(id).textContent = "\u2014";
}

function options() {
  return {
    confidence: Number($("#confidence-select").value) || 95,
    error: (Number($("#error-input").value) || 5) / 100,
    p: (Number($("#p-input").value) || 50) / 100,
    method: $("#method-select").value,
    minCell: Number($("#mincell-input").value) || 5,
    seed: Number($("#seed-input").value) || 20261209,
    fpc: $("#fpc-select").value !== "off",
  };
}

function run() {
  state = analyze($("#doc-text").value, options());
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader(r.header ? r.header.join(", ") : "");
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    else if (r && r.error === "norows") $("#input-status").textContent = t.emptyTable;
    else if (r && r.error === "noN") $("#input-status").textContent = t.noN;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const passed = AXES.filter((a) => r.axes[a.key] >= a.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(passed);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(sevCount(r, "high"));
  $("#c-med").textContent = String(sevCount(r, "med"));
  $("#c-low").textContent = String(sevCount(r, "low"));

  $("#k-n").textContent = NF.format(r.stats.totalN);
  $("#k-planned").textContent = NF.format(r.stats.planned);
  $("#k-required").textContent = NF.format(r.stats.required);
  $("#k-error").textContent = r.stats.achievedError == null ? "\u2014" : `±${(r.stats.achievedError * 100).toFixed(2)}%`;
  $("#k-deff").textContent = r.stats.designEffect == null ? "\u2014" : String(r.stats.designEffect);

  renderAxes(r);
  renderFindings(r);
  renderPrecision(r);
  renderStrata(r);
  renderDraw(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const a of AXES) {
    const v = r.axes[a.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= a.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.axes[a.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / a.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${a.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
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
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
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
    h.textContent = c.title(f.data);
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}행` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = c.text(f.data);
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderPrecision(r) {
  const box = $("#precision-chart");
  box.innerHTML = "";
  const W = 720;
  const H = 280;
  const L = 58;
  const R = 18;
  const TP = 18;
  const B = 40;
  const errs = [];
  for (let e = 2; e <= 10; e += 0.5) errs.push(e / 100);
  const reqs = errs.map((e) => requiredSample(r.stats.totalN, { confidence: r.stats.confidence, error: e, p: r.stats.p, fpc: r.stats.fpc }));
  const maxN = Math.max(...reqs, r.stats.planned, 10);
  const x = (e) => L + ((e - 0.02) / (0.10 - 0.02)) * (W - L - R);
  const y = (n) => TP + (1 - n / maxN) * (H - TP - B);

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("class", "precision-svg");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", EN ? "Required sample by margin of error" : "허용오차별 필요 표본");

  for (let i = 0; i <= 4; i++) {
    const n = (maxN * i) / 4;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", L);
    line.setAttribute("x2", W - R);
    line.setAttribute("y1", y(n));
    line.setAttribute("y2", y(n));
    line.setAttribute("class", "pr-grid");
    svg.appendChild(line);
    const tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
    tx.setAttribute("x", L - 6);
    tx.setAttribute("y", y(n) + 4);
    tx.setAttribute("text-anchor", "end");
    tx.setAttribute("class", "pr-label");
    tx.textContent = NF.format(Math.round(n));
    svg.appendChild(tx);
  }
  for (const e of [0.02, 0.04, 0.06, 0.08, 0.1]) {
    const tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
    tx.setAttribute("x", x(e));
    tx.setAttribute("y", H - 18);
    tx.setAttribute("text-anchor", "middle");
    tx.setAttribute("class", "pr-label");
    tx.textContent = `±${Math.round(e * 100)}%`;
    svg.appendChild(tx);
  }

  const pts = errs.map((e, i) => `${x(e).toFixed(1)},${y(reqs[i]).toFixed(1)}`).join(" ");
  const pl = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
  pl.setAttribute("points", pts);
  pl.setAttribute("class", "pr-curve");
  svg.appendChild(pl);

  const plannedY = y(r.stats.planned);
  const planLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
  planLine.setAttribute("x1", L);
  planLine.setAttribute("x2", W - R);
  planLine.setAttribute("y1", plannedY);
  planLine.setAttribute("y2", plannedY);
  planLine.setAttribute("class", "pr-now");
  svg.appendChild(planLine);
  const planLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
  planLabel.setAttribute("x", L + 4);
  planLabel.setAttribute("y", plannedY - 5);
  planLabel.setAttribute("class", "pr-label now");
  planLabel.textContent = EN ? `planned ${NF.format(r.stats.planned)}` : `계획 ${NF.format(r.stats.planned)}`;
  svg.appendChild(planLabel);

  const goalX = x(Math.max(0.02, Math.min(0.1, r.stats.error)));
  const goal = document.createElementNS("http://www.w3.org/2000/svg", "line");
  goal.setAttribute("x1", goalX);
  goal.setAttribute("x2", goalX);
  goal.setAttribute("y1", TP);
  goal.setAttribute("y2", H - B);
  goal.setAttribute("class", "pr-goal");
  svg.appendChild(goal);

  const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  dot.setAttribute("cx", goalX);
  dot.setAttribute("cy", y(r.stats.required));
  dot.setAttribute("r", 5);
  dot.setAttribute("class", "pr-dot");
  svg.appendChild(dot);
  const dotLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
  dotLabel.setAttribute("x", goalX + 8);
  dotLabel.setAttribute("y", y(r.stats.required) + 4);
  dotLabel.setAttribute("class", "pr-label");
  dotLabel.textContent = EN ? `need ${NF.format(r.stats.required)}` : `필요 ${NF.format(r.stats.required)}`;
  svg.appendChild(dotLabel);

  box.appendChild(svg);
  $("#precision-note").textContent = t.precisionNote((r.stats.error * 100).toFixed(1));
}

function renderStrata(r) {
  const box = $("#strata-bars");
  box.innerHTML = "";
  const maxShare = Math.max(0.01, ...r.strata.map((h) => Math.max(h.share, h.planned / Math.max(1, r.stats.planned))));
  for (const h of r.strata) {
    const row = document.createElement("div");
    row.className = "stratum-row";
    const name = document.createElement("span");
    name.className = "stratum-row__name";
    name.textContent = h.name;
    const tracks = document.createElement("span");
    tracks.className = "stratum-row__tracks";
    const pop = document.createElement("i");
    pop.className = "stratum-pop";
    pop.style.width = `${(h.share / maxShare) * 100}%`;
    const smp = document.createElement("i");
    smp.className = "stratum-smp";
    smp.style.width = `${((h.planned / Math.max(1, r.stats.planned)) / maxShare) * 100}%`;
    const tick = document.createElement("b");
    tick.className = "stratum-tick";
    tick.style.left = `${(h.share / maxShare) * 100}%`;
    tracks.append(pop, smp, tick);
    const val = document.createElement("span");
    val.className = "stratum-row__val";
    val.textContent = `${NF.format(h.planned)} / ${NF.format(h.N)}`;
    row.append(name, tracks, val);
    box.appendChild(row);
  }
  $("#strata-note").textContent = t.strataNote(r.strata.length);

  const tb = $("#strata-table tbody");
  tb.innerHTML = "";
  for (const h of r.strata) {
    const tr = document.createElement("tr");
    const cells = [h.name, NF.format(h.N), NF.format(h.planned), h.target.toFixed(1), `${h.gap > 0 ? "+" : ""}${h.gap.toFixed(1)}`, `${(h.share * 100).toFixed(1)}%`];
    cells.forEach((v, i) => {
      const td = document.createElement("td");
      td.textContent = v;
      if (i === 0) td.className = "name";
      if (i > 0) td.className = "num";
      tr.appendChild(td);
    });
    const ids = document.createElement("td");
    ids.className = "ids";
    const list = h.ids.length ? h.ids : h.draw;
    ids.textContent = list.slice(0, 8).join(", ") + (list.length > 8 ? ` ${t.more(list.length - 8)}` : "");
    tr.appendChild(ids);
    tb.appendChild(tr);
  }
}

function renderDraw(r) {
  const tb = $("#draw-table tbody");
  tb.innerHTML = "";
  if (!r.strata.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.emptyDraw;
    tr.appendChild(td);
    tb.appendChild(tr);
  }
  r.strata.forEach((h, i) => {
    const tr = document.createElement("tr");
    const cells = [h.name, NF.format(h.N), NF.format(h.draw.length), String(r.stats.seed + i * 7919)];
    cells.forEach((v, k) => {
      const td = document.createElement("td");
      td.textContent = v;
      if (k > 0) td.className = "num";
      tr.appendChild(td);
    });
    const ids = document.createElement("td");
    ids.className = "ids";
    ids.textContent = h.draw.slice(0, 12).join(", ") + (h.draw.length > 12 ? ` ${t.more(h.draw.length - 12)}` : "");
    tr.appendChild(ids);
    tb.appendChild(tr);
  });
  $("#draw-note").textContent = t.drawNote(r.stats.drawTotal);
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((a) => ({ a, lost: Math.round((a.max - r.axes[a.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ a, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = t.axes[a.key];
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[a.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.textContent = `${c.title(f.data)} — ${c.text(f.data)}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function reportLines(r) {
  return t.report(r, {});
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of reportLines(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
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

function drawCsv(r) {
  const head = EN ? ["Stratum", "Population", "Draw count", "Seed", "Drawn numbers"] : ["층", "모집단수", "뽑을 수", "씨앗", "뽑힌번호"];
  const esc = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
  const lines = [head.join(",")];
  r.strata.forEach((h, i) => {
    lines.push([h.name, h.N, h.draw.length, r.stats.seed + i * 7919, h.draw.join(" ")].map(esc).join(","));
  });
  return "\uFEFF" + lines.join("\n") + "\n";
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  for (const id of ["#confidence-select", "#error-input", "#p-input", "#method-select", "#mincell-input", "#seed-input", "#fpc-select"]) {
    $(id).addEventListener("change", run);
  }
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-busy").addEventListener("click", () => useSample("busy"));
  $("#sample-busy-2").addEventListener("click", () => useSample("busy"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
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

  $("#copy-report").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    copyText(reportLines(state).map((l, i) => `${i + 1}. ${l}`).join("\n"), $("#report-status"));
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Sample design review" : "표본 설계 판정"}\n\n` + reportLines(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("sampler-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("sampler-strata.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#export-draw").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("sampler-draw.csv", drawCsv(state), "text/csv;charset=utf-8");
    $("#draw-status").textContent = t.savedDraw;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("busy", false);
