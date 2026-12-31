import { describe, expect, it } from "vitest";
import { money, num, qty, toBanglaDigits } from "@/lib/format";
import { buildUrl } from "@/lib/api";

describe("format helpers", () => {
  it("parses numbers and decimal strings", () => {
    expect(num("12.50")).toBe(12.5);
    expect(num(undefined)).toBe(0);
    expect(num("abc")).toBe(0);
  });
  it("formats money in taka", () => {
    expect(money("1234.5")).toBe("৳1,234.50");
  });
  it("formats quantities", () => {
    expect(qty("2.500")).toBe("2.5");
  });
  it("converts to Bangla digits", () => {
    expect(toBanglaDigits(2026)).toBe("২০২৬");
  });
});

describe("api url builder", () => {
  it("adds only non-empty query params", () => {
    expect(buildUrl("/api/products", { q: "soap", page: 1, empty: "" })).toBe("http://localhost:4000/api/products?q=soap&page=1");
  });
});
