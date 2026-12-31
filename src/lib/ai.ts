import { ApiError } from "./api";
import { num } from "./format";
import { pick, rowsOf } from "./pick";

/** The backend answers 503 for AI endpoints when no AI key is configured. */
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
}

export function normalizeSuggestions(data: unknown): Suggestion[] {
  return rowsOf<any>(data, "suggestions").map((r) => ({
    productId: r.productId ?? r.product?.id ?? r.id,
    name: r.name ?? r.productName ?? r.product?.name ?? "",
    unit: r.unit ?? r.product?.unit,
    stock: num(pick(r, "stock", "currentStock", "product.stock")),
    suggestedQty: num(pick(r, "suggestedQty", "suggestedQuantity", "quantity", "qty")),
    unitCost: num(pick(r, "unitCost", "costPrice", "product.costPrice")),
    reason: pick<string>(r, "reason", "explanation"),
    supplierId: pick<string>(r, "supplierId", "supplier.id") ?? null,
    supplierName: pick<string>(r, "supplierName", "supplier.name") ?? null
  }));
}

