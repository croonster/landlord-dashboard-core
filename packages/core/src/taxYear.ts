/** UK tax years run 6 April to 5 April. Labelled like "2026-27". */
export type TaxYear = `${number}-${number}`;

export const taxYearFor = (date: Date | string): TaxYear => {
  const d = typeof date === "string" ? new Date(date) : date;
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth(); // 0 = January
  const day = d.getUTCDate();
  const startYear = m > 3 || (m === 3 && day >= 6) ? y : y - 1;
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}` as TaxYear;
};

export const taxYearBounds = (taxYear: TaxYear): { start: string; end: string } => {
  const startYear = Number(taxYear.slice(0, 4));
  return { start: `${startYear}-04-06`, end: `${startYear + 1}-04-05` };
};

/** MTD standard quarterly periods (calendar quarters can be elected instead). */
export const mtdQuarters = (taxYear: TaxYear) => {
  const y = Number(taxYear.slice(0, 4));
  return [
    { quarter: 1, start: `${y}-04-06`, end: `${y}-07-05` },
    { quarter: 2, start: `${y}-07-06`, end: `${y}-10-05` },
    { quarter: 3, start: `${y}-10-06`, end: `${y + 1}-01-05` },
    { quarter: 4, start: `${y + 1}-01-06`, end: `${y + 1}-04-05` },
  ];
};
