import { describe, expect, it } from "vitest";
import { createLandlordStore, setTaxYear } from "../src/index.js";

describe("store", () => {
  it("tracks the selected tax year", () => {
    const store = createLandlordStore({ baseUrl: "http://localhost", getAccessToken: async () => null });
    store.dispatch(setTaxYear("2027-28"));
    expect(store.getState().ui.selectedTaxYear).toBe("2027-28");
  });
});
