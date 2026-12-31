import { describe, expect, it } from "vitest";
import { addOrBump, computeTotals, fillSeries, lastNDays, lineTotal, validateLines, type DraftLine } from "@/lib/calc";

const line = (quantity: string, price: string): DraftLine => ({ key: quantity + price, productId: "p", name: "x", unit: "pcs", quantity, price });

describe("calc", () => {
  it("computes a line total rounded to paisa", () => {
    expect(lineTotal({ quantity: "3", price: "33.333" })).toBe(100);
    expect(lineTotal({ quantity: "0.5", price: "10.15" })).toBe(5.08);
  });

  it("computes totals with discount and percent VAT, fully paid by default", () => {
    const t = computeTotals([line("2", "100"), line("1", "50")], { discount: "50", vat: "5", vatPercent: true });
    expect(t).toEqual({ subtotal: 250, discount: 50, vat: 10, total: 210, paid: 210, due: 0, change: 0 });
  });

  it("treats VAT as an amount when not a percent", () => {
    expect(computeTotals([line("1", "100")], { vat: "7.5" }).total).toBe(107.5);
  });

  it("caps discount at subtotal", () => {
    expect(computeTotals([line("1", "100")], { discount: "500" }).total).toBe(0);
  });

  it("puts partial payment on due and overpayment on change", () => {
    expect(computeTotals([line("1", "100")], { paid: "40" })).toMatchObject({ paid: 40, due: 60, change: 0 });
    expect(computeTotals([line("1", "100")], { paid: "500" })).toMatchObject({ paid: 100, due: 0, change: 400 });
    expect(computeTotals([line("1", "100")], { paid: "0" })).toMatchObject({ paid: 0, due: 100 });
  });

  it("adds a new product or bumps quantity of an existing one", () => {
    let ls = addOrBump([], { id: "a", name: "A", unit: "pcs", price: 10 });
    ls = addOrBump(ls, { id: "a", name: "A", unit: "pcs", price: 10 });
    ls = addOrBump(ls, { id: "b", name: "B", unit: "kg", price: 5 }, 0.5);
    expect(ls.map((l) => [l.productId, l.quantity])).toEqual([["a", "2"], ["b", "0.5"]]);
  });

  it("validates lines", () => {
    expect(validateLines([])).toBe("Add at least one item");
    expect(validateLines([line("0", "1")])).toBe("Quantity must be greater than zero");
    expect(validateLines([line("1", "-1")])).toBe("Price must not be negative");
    expect(validateLines([line("1", "1")])).toBeNull();
  });

  it("builds the last 7 Bangladesh days and fills gaps", () => {
    const now = new Date("2026-12-31T20:00:00Z"); // already Jan 1 in Dhaka
    const days = lastNDays(7, now);
    expect(days[6]).toBe("2027-01-01");
    expect(days[0]).toBe("2026-12-26");
    const s = fillSeries([{ date: "2026-12-30T00:00:00.000Z", total: "120.50" }], days);
    expect(s).toHaveLength(7);
    expect(s.find((p) => p.date === "2026-12-30")?.total).toBe(120.5);
    expect(s[0].total).toBe(0);
  });
});
