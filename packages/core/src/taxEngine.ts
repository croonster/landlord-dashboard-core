import { applyRate, type Pence } from "./money.js";
import type { RateSet, TaxRules } from "./rules/index.js";

/**
 * Estimates one individual's Income Tax for a tax year, focused on UK property income.
 *
 * Pure function: same inputs give the same answer on the server, web and mobile.
 * Scope (MVP): England, Wales and NI rates; employment/trading/pension income plus
 * UK property income. Savings and dividend income are not modelled yet.
 *
 * This is an estimate, not tax advice.
 */
export interface TaxEstimateInput {
  /** Employment, self-employment and pension income for the year (this person's share). */
  nonPropertyIncome: Pence;
  /** Gross property income (this person's share). */
  propertyIncome: Pence;
  /** Allowable property expenses, excluding residential finance costs. */
  propertyExpenses: Pence;
  /** Residential mortgage interest and finance fees for the year (Section 24). */
  residentialFinanceCosts: Pence;
  financeCostsBroughtForward?: Pence;
  propertyLossesBroughtForward?: Pence;
  /** "auto" compares actual expenses with the £1,000 property allowance and picks the lower tax. */
  method?: "auto" | "expenses" | "propertyAllowance";
}

export interface BandSlice {
  source: "nonProperty" | "property";
  band: keyof RateSet;
  amount: Pence;
  rate: number;
  tax: Pence;
}

export interface TaxEstimate {
  taxYear: string;
  method: "expenses" | "propertyAllowance";
  propertyProfit: Pence;
  propertyLossCarriedForward: Pence;
  personalAllowance: Pence;
  taxableNonProperty: Pence;
  taxableProperty: Pence;
  slices: BandSlice[];
  taxBeforeReliefs: Pence;
  financeCostReduction: Pence;
  financeCostsCarriedForward: Pence;
  totalTax: Pence;
  /** Extra tax caused by property income, compared with having no property income. */
  taxDueToProperty: Pence;
  /** The other method's total, when method was "auto". */
  alternative?: { method: "expenses" | "propertyAllowance"; totalTax: Pence };
}

const BANDS: (keyof RateSet)[] = ["basic", "higher", "additional"];

const bandLimits = (rules: TaxRules): Record<keyof RateSet, [number, number]> => ({
  basic: [0, rules.basicBandWidth],
  higher: [rules.basicBandWidth, rules.additionalRateThreshold],
  additional: [rules.additionalRateThreshold, Number.POSITIVE_INFINITY],
});

/** Tax a slice of taxable income that sits between `from` and `from + amount` in the bands. */
const taxSlice = (
  source: BandSlice["source"],
  from: Pence,
  amount: Pence,
  rates: RateSet,
  rules: TaxRules,
): BandSlice[] => {
  const limits = bandLimits(rules);
  const to = from + amount;
  const out: BandSlice[] = [];
  for (const band of BANDS) {
    const [lo, hi] = limits[band];
    const inBand = Math.max(0, Math.min(to, hi) - Math.max(from, lo));
    if (inBand > 0) {
      out.push({ source, band, amount: inBand, rate: rates[band], tax: applyRate(inBand, rates[band]) });
    }
  }
  return out;
};

const personalAllowanceFor = (adjustedNetIncome: Pence, rules: TaxRules): Pence => {
  const excess = Math.max(0, adjustedNetIncome - rules.personalAllowanceTaperFrom);
  return Math.max(0, rules.personalAllowance - Math.floor(excess / 2));
};

const sum = (xs: BandSlice[]) => xs.reduce((s, x) => s + x.tax, 0);

const incomeTaxOnly = (nonProperty: Pence, rules: TaxRules): Pence => {
  const pa = personalAllowanceFor(nonProperty, rules);
  return sum(taxSlice("nonProperty", 0, Math.max(0, nonProperty - pa), rules.standardRates, rules));
};

const estimateWith = (
  input: TaxEstimateInput,
  rules: TaxRules,
  method: "expenses" | "propertyAllowance",
): TaxEstimate => {
  const lossesBf = input.propertyLossesBroughtForward ?? 0;
  const financeBf = input.financeCostsBroughtForward ?? 0;

  const rawProfit =
    method === "expenses"
      ? input.propertyIncome - input.propertyExpenses
      : Math.max(0, input.propertyIncome - rules.propertyAllowance);

  const lossThisYear = Math.max(0, -rawProfit);
  const profitBeforeLosses = Math.max(0, rawProfit);
  const lossesUsed = Math.min(lossesBf, profitBeforeLosses);
  const propertyProfit = profitBeforeLosses - lossesUsed;
  const propertyLossCarriedForward = lossesBf - lossesUsed + lossThisYear;

  const totalIncome = input.nonPropertyIncome + propertyProfit;
  const personalAllowance = personalAllowanceFor(totalIncome, rules);

  // From 2027-28 the personal allowance is set against non-property income first.
  const paOnNonProperty = Math.min(personalAllowance, input.nonPropertyIncome);
  const paOnProperty = Math.min(personalAllowance - paOnNonProperty, propertyProfit);
  const taxableNonProperty = input.nonPropertyIncome - paOnNonProperty;
  const taxableProperty = propertyProfit - paOnProperty;

  const slices = [
    ...taxSlice("nonProperty", 0, taxableNonProperty, rules.standardRates, rules),
    ...taxSlice("property", taxableNonProperty, taxableProperty, rules.propertyRates, rules),
  ];
  const taxBeforeReliefs = sum(slices);

  // Section 24: relief on the lowest of finance costs, property profit and income above the allowance.
  // Finance costs cannot be claimed in a year the property allowance is used; they carry forward.
  const financeAvailable = input.residentialFinanceCosts + financeBf;
  const financeEligible =
    method === "expenses"
      ? Math.min(financeAvailable, propertyProfit, taxableNonProperty + taxableProperty)
      : 0;
  const financeCostReduction = Math.min(taxBeforeReliefs, applyRate(financeEligible, rules.financeCostReliefRate));
  const financeCostsCarriedForward = financeAvailable - financeEligible;

  const totalTax = taxBeforeReliefs - financeCostReduction;

  return {
    taxYear: rules.taxYear,
    method,
    propertyProfit,
    propertyLossCarriedForward,
    personalAllowance,
    taxableNonProperty,
    taxableProperty,
    slices,
    taxBeforeReliefs,
    financeCostReduction,
    financeCostsCarriedForward,
    totalTax,
    taxDueToProperty: Math.max(0, totalTax - incomeTaxOnly(input.nonPropertyIncome, rules)),
  };
};

export const estimateTax = (input: TaxEstimateInput, rules: TaxRules): TaxEstimate => {
  const method = input.method ?? "auto";
  if (method !== "auto") return estimateWith(input, rules, method);

  const withExpenses = estimateWith(input, rules, "expenses");
  const withAllowance = estimateWith(input, rules, "propertyAllowance");
  const [best, other] =
    withAllowance.totalTax < withExpenses.totalTax ? [withAllowance, withExpenses] : [withExpenses, withAllowance];
  return { ...best, alternative: { method: other.method, totalTax: other.totalTax } };
};

/** Qualifying income for MTD: gross self-employment plus gross property income, before expenses. */
export const isMtdRequired = (grossSelfEmployment: Pence, grossProperty: Pence, rules: TaxRules) =>
  grossSelfEmployment + grossProperty > rules.mtdThreshold;
