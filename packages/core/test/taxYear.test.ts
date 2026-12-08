import { describe, expect, it } from "vitest";
import { taxYearFor } from "../src/index.js";

describe("taxYearFor", () => {
  it("splits on 6 April", () => {
    expect(taxYearFor("2027-04-05")).toBe("2026-27");
    expect(taxYearFor("2027-04-06")).toBe("2027-28");
  });
});
