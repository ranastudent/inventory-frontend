import { num } from "./format";

export interface DraftLine {
  key: string;
  productId: string;
  name: string;
  unit: string;
  quantity: string;
  price: string;
  stock?: number;
  trackBatch?: boolean;
  trackSerial?: boolean;
  batchNo?: string;
  expiryDate?: string;
  /** Serial/IMEI numbers, one per line or comma separated */
  serials?: string;
}

/** Splits a serial/IMEI text box into unique, trimmed values. */
export function parseSerials(text: string | undefined): string[] {
  if (!text) return [];
  return [...new Set(text.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean))];
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function lineTotal(l: Pick<DraftLine, "quantity" | "price">): number {
  return round2(num(l.quantity) * num(l.price));
}

export interface Totals {
  subtotal: number;
  discount: number;
  vat: number;
  total: number;
  paid: number;
  due: number;
  change: number;
}

/**
 * Mirrors the backend: total = subtotal - discount + vat; paid is capped at total
 * (anything above is change to hand back), due = total - paid.
 * VAT may be given as an amount or as a percent of (subtotal - discount).
 */
export function computeTotals(
  lines: Pick<DraftLine, "quantity" | "price">[],
  opts: { discount?: string | number; vat?: string | number; vatPercent?: boolean; paid?: string | number | null }
): Totals {
  const subtotal = round2(lines.reduce((s, l) => s + lineTotal(l), 0));
  const discount = Math.min(round2(Math.max(0, num(opts.discount))), subtotal);
  const base = subtotal - discount;
  const vatRaw = Math.max(0, num(opts.vat));
  const vat = round2(opts.vatPercent ? (base * vatRaw) / 100 : vatRaw);
  const total = round2(base + vat);
  const tendered = opts.paid === null || opts.paid === undefined || opts.paid === "" ? total : Math.max(0, num(opts.paid));
  const paid = round2(Math.min(tendered, total));
  return { subtotal, discount, vat, total, paid, due: round2(total - paid), change: round2(tendered - paid) };
}

/** Adds a product to a cart, or bumps its quantity when already present. */
export function addOrBump(
  lines: DraftLine[],
  p: { id: string; name: string; unit: string; price: number; stock?: number; trackBatch?: boolean; trackSerial?: boolean },
  qty = 1
): DraftLine[] {
  const i = lines.findIndex((l) => l.productId === p.id);
  if (i >= 0) {
    const copy = [...lines];
    copy[i] = { ...copy[i], quantity: String(round3(num(copy[i].quantity) + qty)) };
    return copy;
  }
  return [
    ...lines,
    {
      key: `${p.id}-${Date.now()}-${Math.random()}`,
      productId: p.id,
      name: p.name,
      unit: p.unit,
      quantity: String(qty),
      price: String(p.price),
      stock: p.stock,
      trackBatch: p.trackBatch,
      trackSerial: p.trackSerial
    }
  ];
}

export function round3(n: number): number {
  return Math.round((n + Number.EPSILON) * 1000) / 1000;
}

/** Ensures every line has a product and a positive quantity; returns an error message key or null. */
export function validateLines(lines: DraftLine[]): string | null {
  if (!lines.length) return "Add at least one item";
  for (const l of lines) {
    if (!(num(l.quantity) > 0)) return "Quantity must be greater than zero";
    if (num(l.price) < 0) return "Price must not be negative";
    if (l.trackSerial && parseSerials(l.serials).length !== num(l.quantity)) return "Enter one serial/IMEI per unit";
  }
  return null;
}

/** Last N calendar days (YYYY-MM-DD, Asia/Dhaka) ending today, oldest first. */
export function lastNDays(n: number, now = new Date()): string[] {
  const out: string[] = [];
  const bd = new Date(now.getTime() + 6 * 3600 * 1000);
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(bd.getTime() - i * 86400000);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

export function todayBd(now = new Date()): string {
  return lastNDays(1, now)[0];
}

export function daysAgoBd(days: number, now = new Date()): string {
  return lastNDays(days + 1, now)[0];
}

/** Fills missing days with zero so a chart always shows N bars. */
export function fillSeries(points: { date: string; total: Dec }[], days: string[]): { date: string; total: number }[] {
  const map = new Map(points.map((p) => [String(p.date).slice(0, 10), num(p.total)]));
  return days.map((d) => ({ date: d, total: map.get(d) ?? 0 }));
}

type Dec = string | number;
