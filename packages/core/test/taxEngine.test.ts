import { describe, expect, it } from "vitest";
import { estimateTax, getTaxRules, isMtdRequired, pounds, type TaxRules } from "../src/index.js";

const rules2026 = getTaxRules("2026-27", "england");

describe("estimateTax", () => {
  it("matches HMRC's 2027-28 worked example (technical note, 22% property rates)", () => {
    // Technical note annex: £30,000 employment, £3,000 property profit, £1,000 finance costs.
    const technicalNoteRules: TaxRules = {
      ...getTaxRules("2027-28", "england"),
      propertyRates: { basic: 0.22, higher: 0.42, additional: 0.47 },
      financeCostReliefRate: 0.22,
    };
    const result = estimateTax(
      {
        nonPropertyIncome: pounds(30_000),
        propertyIncome: pounds(3_000),
        propertyExpenses: 0,
        residentialFinanceCosts: pounds(1_000),
        method: "expenses",
      },
      technicalNoteRules,
    );
    expect(result.taxBeforeReliefs).toBe(pounds(4_146));
    expect(result.financeCostReduction).toBe(pounds(220));
    expect(result.totalTax).toBe(pounds(3_926));
  });

  it("restricts Section 24 relief to property profit and carries the rest forward", () => {
    const result = estimateTax(
      {
        nonPropertyIncome: pounds(40_000),
        propertyIncome: pounds(12_000),
        propertyExpenses: pounds(4_000),
        residentialFinanceCosts: pounds(10_000),
        method: "expenses",
      },
      rules2026,
    );
    expect(result.propertyProfit).toBe(pounds(8_000));
    expect(result.financeCostReduction).toBe(pounds(1_600)); // 20% of £8,000
    expect(result.financeCostsCarriedForward).toBe(pounds(2_000));
  });

  it("picks the £1,000 property allowance when it beats small actual expenses", () => {
    const result = estimateTax(
      { nonPropertyIncome: pounds(25_000), propertyIncome: pounds(3_000), propertyExpenses: pounds(200), residentialFinanceCosts: 0 },
      rules2026,
    );
    expect(result.method).toBe("propertyAllowance");
    expect(result.propertyProfit).toBe(pounds(2_000));
    expect(result.alternative?.method).toBe("expenses");
  });

  it("carries a property loss forward", () => {
    const result = estimateTax(
      { nonPropertyIncome: pounds(20_000), propertyIncome: pounds(5_000), propertyExpenses: pounds(8_000), residentialFinanceCosts: 0, method: "expenses" },
      rules2026,
    );
    expect(result.propertyProfit).toBe(0);
    expect(result.propertyLossCarriedForward).toBe(pounds(3_000));
  });

  it("tapers the personal allowance above £100,000", () => {
    const result = estimateTax(
      { nonPropertyIncome: pounds(90_000), propertyIncome: pounds(30_000), propertyExpenses: 0, residentialFinanceCosts: 0, method: "expenses" },
      rules2026,
    );
    expect(result.personalAllowance).toBe(pounds(2_570));
  });

  it("taxes property at the higher 2027-28 property rates", () => {
    const rules2027 = getTaxRules("2027-28", "england");
    const input = { nonPropertyIncome: pounds(60_000), propertyIncome: pounds(10_000), propertyExpenses: 0, residentialFinanceCosts: 0, method: "expenses" as const };
    const before = estimateTax(input, rules2026);
    const after = estimateTax(input, rules2027);
    expect(before.taxDueToProperty).toBe(pounds(4_000)); // 40%
    expect(after.taxDueToProperty).toBe(pounds(4_400)); // 44%
  });

  it("refuses Scotland until Scottish rates are added", () => {
    expect(() => getTaxRules("2026-27", "scotland")).toThrow(/Scottish/);
  });
});

describe("isMtdRequired", () => {
  it("uses gross income against the threshold", () => {
    expect(isMtdRequired(0, pounds(50_001), rules2026)).toBe(true);
    expect(isMtdRequired(0, pounds(50_000), rules2026)).toBe(false);
  });
});
