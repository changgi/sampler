import { describe, it, expect } from "vitest";
import {
  analyze, parsePlan, parseIds, requiredSample, marginFor, drawSample,
  toCsv, methodName, VERSION, RULE_DATE,
} from "../assets/sampler.js";
import { SAMPLE_BUSY_KO, SAMPLE_CLEAN_KO, SAMPLE_BUSY_EN, SAMPLE_CLEAN_EN, sample } from "../data/samples.js";

const codes = (r) => r.findings.map((f) => f.code);
const h = (r, name) => r.strata.find((x) => x.name === name);

describe("설계 읽기", () => {
  it("한국어 머리글을 읽는다", () => {
    const p = parsePlan("층,모집단수,표본수\n총무,1200,100");
    expect(p.ok).toBe(true);
    expect(p.rows[0].stratum).toBe("총무");
    expect(p.rows[0].NRaw).toBe("1200");
  });

  it("영문 머리글과 탭을 읽는다", () => {
    const p = parsePlan("Stratum\tPopulation\tSample\nHR\t800\t70");
    expect(p.ok).toBe(true);
    expect(p.delim).toBe("\t");
    expect(p.rows[0].nRaw).toBe("70");
  });

  it("따옴표 안의 쉼표를 지킨다", () => {
    const p = parsePlan('층,모집단수,표본수,뽑힌번호,비고\nA,10,3,"1,2,3","가, 나"');
    expect(p.rows[0].idsRaw).toBe("1,2,3");
    expect(p.rows[0].note).toBe("가, 나");
  });

  it("모집단 열이 없으면 header 오류", () => {
    expect(parsePlan("층,표본수\nA,3").error).toBe("header");
  });

  it("빈 입력은 empty", () => {
    expect(parsePlan(" \n").error).toBe("empty");
  });

  it("번호 범위와 목록을 편다", () => {
    expect(parseIds("1-5, 7, 9-10")).toEqual([1, 2, 3, 4, 5, 7, 9, 10]);
    expect(parseIds("")).toEqual([]);
  });
});

describe("표본 계산", () => {
  it("유한모집단 보정 — N 3,300, ±5%, 95%", () => {
    expect(requiredSample(3300, { confidence: 95, error: 0.05, p: 0.5, fpc: true })).toBeCloseTo(344.18, 1);
    expect(requiredSample(3300, { confidence: 95, error: 0.05, p: 0.5, fpc: false })).toBeCloseTo(384.15, 1);
  });

  it("표본 350의 오차는 ±4.95%", () => {
    expect(marginFor(350, 3300, { confidence: 95, p: 0.5 }) * 100).toBeCloseTo(4.95, 1);
  });

  it("추출은 같은 씨앗이면 같은 번호", () => {
    const a = drawSample(100, 10, 42);
    const b = drawSample(100, 10, 42);
    expect(a).toEqual(b);
    expect(a.length).toBe(10);
    expect(new Set(a).size).toBe(10);
    expect(Math.min(...a)).toBeGreaterThanOrEqual(1);
    expect(Math.max(...a)).toBeLessThanOrEqual(100);
  });
});

describe("표본 판정", () => {
  const busy = analyze(SAMPLE_BUSY_KO, {});
  const clean = analyze(SAMPLE_CLEAN_KO, {});

  it("손볼 곳이 있는 설계 — 73.5 C", () => {
    expect(busy.ok).toBe(true);
    expect(busy.score).toBe(73.5);
    expect(busy.grade).toBe("C");
    expect(busy.axes).toEqual({ size: 25.4, allocation: 18.1, draw: 10, record: 20 });
  });

  it("모집단 3,300 · 계획 250 · 필요 345 · 오차 6.26%", () => {
    expect(busy.stats.totalN).toBe(3300);
    expect(busy.stats.planned).toBe(250);
    expect(busy.stats.required).toBe(345);
    expect(busy.stats.achievedError * 100).toBeCloseTo(6.26, 1);
    expect(busy.stats.designEffect).toBeCloseTo(1.1, 1);
  });

  it("발견 항목이 모두 잡힌다", () => {
    expect(codes(busy)).toEqual(expect.arrayContaining([
      "under_sample", "stratum_short", "id_dup", "id_out", "id_count",
    ]));
  });

  it("층별 목표와 차이", () => {
    expect(h(busy, "총무계열").target).toBeCloseTo(125.5, 0);
    expect(h(busy, "총무계열").gap).toBeLessThan(0);
    expect(h(busy, "시설계열").ids.length).toBe(12);
    expect(h(busy, "시설계열").ids.some((x) => x > 300)).toBe(true);
  });

  it("잘 짠 설계 — 99.6 A+ · 발견 0", () => {
    expect(clean.score).toBe(99.6);
    expect(clean.grade).toBe("A+");
    expect(clean.findings.length).toBe(0);
    expect(clean.stats.achievedError * 100).toBeCloseTo(4.95, 1);
  });

  it("영문 표본도 같은 점수", () => {
    expect(analyze(SAMPLE_BUSY_EN, {}).score).toBe(73.5);
    expect(analyze(SAMPLE_CLEAN_EN, {}).score).toBe(99.6);
    expect(analyze(sample("busy", "en"), {}).score).toBe(73.5);
  });
});

describe("개별 규칙", () => {
  const head = "층,모집단수,표본수,뽑힌번호\n";

  it("표본이 모집단보다 크면 n_gt_N", () => {
    const r = analyze(head + "A,10,12,1-12", {});
    expect(r.strata[0].flags).toContain("nGtN");
    expect(codes(r)).toContain("n_gt_N");
  });

  it("표본이 없는 층은 empty_stratum", () => {
    const r = analyze(head + "A,100,10,1-10\nB,100,0,", {});
    expect(codes(r)).toContain("empty_stratum");
  });

  it("최소 셀 5보다 작으면 배분 점수를 깎는다", () => {
    const r = analyze(head + "A,100,3,1-3", {});
    expect(r.axes.allocation).toBeLessThan(25);
    expect(codes(r)).toContain("stratum_short");
  });

  it("Neyman 배분은 표준편차가 큰 층에 더 준다", () => {
    const text = "층,모집단수,표본수,표준편차\nA,100,50,1\nB,100,50,3";
    const prop = analyze(text, { method: "proportional" });
    const ney = analyze(text, { method: "neyman" });
    expect(h(ney, "B").target).toBeGreaterThan(h(prop, "B").target);
  });

  it("신뢰수준을 올리면 필요한 표본이 는다", () => {
    const a = analyze(SAMPLE_CLEAN_KO, { confidence: 95 });
    const b = analyze(SAMPLE_CLEAN_KO, { confidence: 99 });
    expect(b.stats.required).toBeGreaterThan(a.stats.required);
    expect(b.score).toBeLessThan(a.score);
  });
});

describe("내보내기", () => {
  it("CSV 에 BOM 과 머리글", () => {
    const r = analyze(SAMPLE_BUSY_KO, {});
    const csv = toCsv(r, "ko");
    expect(csv.charCodeAt(0)).toBe(0xFEFF);
    expect(csv.split("\n")[0]).toContain("층");
    expect(csv.split("\n").length).toBe(7);
  });

  it("버전과 규칙 날짜", () => {
    expect(VERSION).toBe("1.0.0");
    expect(RULE_DATE).toBe("2026-12-09");
    expect(methodName("proportional", "en")).toBe("Proportional");
  });
});
