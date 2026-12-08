import { z } from "zod";
import { EXPENSE_CATEGORY_KEYS, INCOME_CATEGORY_KEYS } from "./categories.js";

/** Shared validation used by the API (request bodies) and the apps (forms). */

const pence = z.number().int().nonnegative();
const isoDate = z.iso.date();
const objectId = z.string().regex(/^[a-f0-9]{24}$/, "Invalid id");

export const nationSchema = z.enum(["england", "wales", "northern-ireland", "scotland"]);
export type Nation = z.infer<typeof nationSchema>;

export const addressSchema = z.object({
  line1: z.string().min(1).max(200),
  line2: z.string().max(200).optional(),
  town: z.string().min(1).max(100),
  postcode: z.string().regex(/^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i, "Enter a UK postcode"),
});

export const propertyInputSchema = z.object({
  nickname: z.string().min(1).max(80),
  address: addressSchema,
  nation: nationSchema,
  type: z.enum(["residential", "furnished", "hmo", "commercial"]),
  owners: z
    .array(z.object({ landlordId: objectId, sharePct: z.number().gt(0).max(100) }))
    .min(1)
    .refine((o) => Math.abs(o.reduce((s, x) => s + x.sharePct, 0) - 100) < 0.001, "Ownership shares must add up to 100%"),
  purchasedOn: isoDate.optional(),
});
export type PropertyInput = z.infer<typeof propertyInputSchema>;

const transactionBase = {
  propertyId: objectId,
  date: isoDate,
  amountPence: pence.positive(),
  description: z.string().max(500).optional(),
  status: z.enum(["expected", "paid"]).default("paid"),
};

export const transactionInputSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("income"), category: z.enum(INCOME_CATEGORY_KEYS), ...transactionBase }),
  z.object({ kind: z.literal("expense"), category: z.enum(EXPENSE_CATEGORY_KEYS), ...transactionBase }),
]);
export type TransactionInput = z.infer<typeof transactionInputSchema>;

export const tenancyInputSchema = z.object({
  propertyId: objectId,
  tenants: z.array(z.string().min(1).max(120)).min(1),
  rentPence: pence.positive(),
  frequency: z.enum(["weekly", "fortnightly", "four-weekly", "monthly", "quarterly", "annually"]),
  startDate: isoDate,
  endDate: isoDate.optional(),
  deposit: z.object({ pence, scheme: z.string().max(80), reference: z.string().max(80) }).optional(),
});
export type TenancyInput = z.infer<typeof tenancyInputSchema>;

export const taxEstimateQuerySchema = z.object({
  taxYear: z.string().regex(/^\d{4}-\d{2}$/, "Use a tax year like 2026-27"),
  landlordId: objectId,
});
