import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { PropertyInput, TransactionInput } from "@croonster/landlord-core";
import type { Me, Property, TaxEstimate, Transaction } from "./types.js";

/**
 * The app supplies these when it builds the store: web and mobile get tokens differently
 * (Cognito in memory on web, expo-secure-store on mobile).
 */
export interface ApiConfig {
  baseUrl: string;
  getAccessToken: () => Promise<string | null>;
}

let config: ApiConfig = { baseUrl: "", getAccessToken: async () => null };
export const configureApi = (c: ApiConfig) => {
  config = c;
};

const baseQuery = fetchBaseQuery({
  baseUrl: "/",
  prepareHeaders: async (headers) => {
    const token = await config.getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

export const landlordApi = createApi({
  reducerPath: "landlordApi",
  baseQuery: (args, api, extra) => {
    const withBase = typeof args === "string" ? `${config.baseUrl}${args}` : { ...args, url: `${config.baseUrl}${args.url}` };
    return baseQuery(withBase, api, extra);
  },
  tagTypes: ["Me", "Property", "Transaction", "TaxEstimate"],
  endpoints: (build) => ({
    getMe: build.query<Me, void>({ query: () => "/me", providesTags: ["Me"] }),

    listProperties: build.query<Property[], void>({
      query: () => "/properties",
      providesTags: (result) => [
        { type: "Property" as const, id: "LIST" },
        ...(result ?? []).map((p) => ({ type: "Property" as const, id: p.id })),
      ],
    }),
    createProperty: build.mutation<Property, PropertyInput>({
      query: (body) => ({ url: "/properties", method: "POST", body }),
      invalidatesTags: [{ type: "Property", id: "LIST" }],
    }),

    listTransactions: build.query<Transaction[], { taxYear: string; propertyId?: string }>({
      query: (params) => ({ url: "/transactions", params }),
      providesTags: [{ type: "Transaction", id: "LIST" }],
    }),
    createTransaction: build.mutation<Transaction, TransactionInput>({
      query: (body) => ({ url: "/transactions", method: "POST", body }),
      invalidatesTags: [{ type: "Transaction", id: "LIST" }, "TaxEstimate"],
    }),

    getTaxEstimate: build.query<TaxEstimate, { taxYear: string; landlordId: string }>({
      query: (params) => ({ url: "/tax/estimate", params }),
      providesTags: ["TaxEstimate"],
    }),
  }),
});

export const {
  useGetMeQuery,
  useListPropertiesQuery,
  useCreatePropertyMutation,
  useListTransactionsQuery,
  useCreateTransactionMutation,
  useGetTaxEstimateQuery,
} = landlordApi;
