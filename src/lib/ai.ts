import { ApiError } from "./api";
import { num } from "./format";
import { pick, rowsOf } from "./pick";

/** The backend answers 503 for AI endpoints when no AI key is configured. */
/** 429: the business used up its daily AI quota. */
export function isAiLimit(e: unknown): boolean {
  return e instanceof ApiError && e.status === 429;
}

export function isAiNotConfigured(e: unknown): boolean {
  return e instanceof ApiError && e.status === 503;
}

export interface Suggestion {
  productId: string;
  name: string;
  unit?: string;
  stock: number;
  suggestedQty: number;
  unitCost: number;
  reason?: string;
  supplierId?: string | null;
  supplierName?: string | null;
  daysLeft?: number;
  avgDailySales?: number;
}

/** Groups suggestions by supplier: each group becomes one draft purchase. */
export function groupBySupplier(rows: Suggestion[]): { supplierId: string | null; supplierName: string | null; lines: Suggestion[] }[] {
  const map = new Map<string, { supplierId: string | null; supplierName: string | null; lines: Suggestion[] }>();
  for (const r of rows) {
    const k = r.supplierId ?? "";
    if (!map.has(k)) map.set(k, { supplierId: r.supplierId ?? null, supplierName: r.supplierName ?? null, lines: [] });
    map.get(k)!.lines.push(r);
  }
  return [...map.values()];
}

export function normalizeSuggestions(data: unknown): Suggestion[] {
  // Backend shape: { drafts: [{ supplierId, supplierName, lines: [...] }] }; older/simple shapes: a flat list
  const drafts = rowsOf<any>((data as any)?.drafts ?? []);
  const flat = drafts.length
    ? drafts.flatMap((d) => rowsOf<any>(d.lines).map((l) => ({ ...l, supplierId: l.supplierId ?? d.supplierId, supplierName: l.supplierName ?? d.supplierName })))
    : rowsOf<any>(data, "suggestions");
  return flat.map((r) => ({
    productId: r.productId ?? r.product?.id ?? r.id,
    name: r.name ?? r.productName ?? r.product?.name ?? "",
    unit: r.unit ?? r.product?.unit,
    stock: num(pick(r, "stock", "currentStock", "product.stock")),
    suggestedQty: num(pick(r, "quantity", "suggestedQty", "suggestedQuantity", "qty")),
    daysLeft: pick<number | string>(r, "daysOfStockLeft") !== undefined ? num(pick(r, "daysOfStockLeft")) : undefined,
    avgDailySales: pick<number | string>(r, "avgDailySales") !== undefined ? num(pick(r, "avgDailySales")) : undefined,
    unitCost: num(pick(r, "unitCost", "costPrice", "product.costPrice")),
    reason: pick<string>(r, "reason", "explanation"),
    supplierId: pick<string>(r, "supplierId", "supplier.id") ?? null,
    supplierName: pick<string>(r, "supplierName", "supplier.name") ?? null
  }));
}

