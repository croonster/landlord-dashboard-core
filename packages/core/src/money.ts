/**
 * Money is always held as integer pence to avoid floating point rounding.
 */
export type Pence = number;

export const pounds = (value: number): Pence => Math.round(value * 100);

export const toPounds = (pence: Pence): number => pence / 100;

export const formatGBP = (pence: Pence): string =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100);

/** Multiply an amount by a rate and round down to whole pence, as HMRC does for tax. */
export const applyRate = (pence: Pence, rate: number): Pence => Math.floor(pence * rate + 1e-9);
