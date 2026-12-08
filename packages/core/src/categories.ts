/**
 * HMRC UK property categories, as used in SA105 and MTD for Income Tax updates.
 * Keys are stable identifiers stored in the database; labels are for display.
 */
export const INCOME_CATEGORIES = {
  rentIncome: "Total rental income",
  premiumsOfLeaseGrant: "Premiums for the grant of a lease",
  reversePremiums: "Reverse premiums and inducements",
  otherIncome: "Other rental income",
  rentARoomIncome: "Rent a Room income",
} as const;

export const EXPENSE_CATEGORIES = {
  premisesRunningCosts: "Rent, rates, insurance and ground rents",
  repairsAndMaintenance: "Property repairs and maintenance",
  financialCosts: "Non-residential property finance costs",
  professionalFees: "Legal, management and other professional fees",
  costOfServices: "Costs of services provided, including wages",
  travelCosts: "Travelling costs",
  other: "Other allowable property expenses",
  residentialFinancialCost: "Residential property finance costs (Section 24)",
  rentARoomExpenses: "Rent a Room expenses",
} as const;

export type IncomeCategory = keyof typeof INCOME_CATEGORIES;
export type ExpenseCategory = keyof typeof EXPENSE_CATEGORIES;

export const INCOME_CATEGORY_KEYS = Object.keys(INCOME_CATEGORIES) as [IncomeCategory, ...IncomeCategory[]];
export const EXPENSE_CATEGORY_KEYS = Object.keys(EXPENSE_CATEGORIES) as [ExpenseCategory, ...ExpenseCategory[]];

/** Residential finance costs are not deducted from profit; they give a tax reduction instead. */
export const isDeductibleExpense = (c: ExpenseCategory) =>
  c !== "residentialFinancialCost" && c !== "rentARoomExpenses";
