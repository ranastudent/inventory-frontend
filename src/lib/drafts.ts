import type { DraftLine } from "./calc";

export interface DraftPurchase {
  supplierId?: string | null;
  supplierName?: string | null;
  note?: string | null;
  lines: Omit<DraftLine, "key">[];
}

const KEY = "inv_draft_purchase";

/** Hands a prepared purchase (from AI reorder or invoice scan) to the purchase form. */
export function saveDraftPurchase(d: DraftPurchase) {
  window.sessionStorage.setItem(KEY, JSON.stringify(d));
}

export function takeDraftPurchase(): DraftPurchase | null {
  const s = window.sessionStorage.getItem(KEY);
  if (!s) return null;
  window.sessionStorage.removeItem(KEY);
  try {
    return JSON.parse(s) as DraftPurchase;
  } catch {
    return null;
  }
}

export function toDraftLines(d: DraftPurchase): DraftLine[] {
  return d.lines.map((l, i) => ({ ...l, key: `${l.productId}-${i}-${Date.now()}` }));
}
