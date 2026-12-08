import rUK2026 from "./rUK-2026-27.json" with { type: "json" };
import rUK2027 from "./rUK-2027-28.json" with { type: "json" };

export interface RateSet {
  basic: number;
  higher: number;
  additional: number;
}

/** One tax year's rules for one region. All money values in pence. */
export interface TaxRules {
  taxYear: string;
  region: "rUK" | "scotland";
  personalAllowance: number;
  personalAllowanceTaperFrom: number;
  /** Width of the basic rate band, in taxable income. */
  basicBandWidth: number;
  /** Taxable income above which the additional rate applies. */
  additionalRateThreshold: number;
  standardRates: RateSet;
  propertyRates: RateSet;
  financeCostReliefRate: number;
  propertyAllowance: number;
  mtdThreshold: number;
  sources: string[];
  notes?: string;
}

const RULES: TaxRules[] = [rUK2026 as TaxRules, rUK2027 as TaxRules];

export const getTaxRules = (taxYear: string, nation: string): TaxRules => {
  if (nation === "scotland") {
    throw new Error("Scottish income tax rates are not supported yet");
  }
  const rules = RULES.find((r) => r.taxYear === taxYear && r.region === "rUK");
  if (!rules) throw new Error(`No tax rules loaded for ${taxYear}`);
  return rules;
};

export const supportedTaxYears = () => RULES.map((r) => r.taxYear);
