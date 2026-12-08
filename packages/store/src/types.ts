import type { PropertyInput, TaxEstimate, TransactionInput } from "@croonster/landlord-core";

export type Property = PropertyInput & { id: string; archivedAt?: string };
export type Transaction = TransactionInput & { id: string; taxYear: string; landlordId: string };
export interface Me {
  id: string;
  email: string;
  landlords: { id: string; name: string }[];
}
export type { TaxEstimate };
