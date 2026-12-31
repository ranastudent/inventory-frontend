export const LIMIT_KEYS = ["products", "users", "warehouses", "salesPerMonth", "aiPerDay", "smsPerMonth", "shipmentsPerMonth", "chatMessagesPerMonth"] as const;
export type LimitKey = (typeof LIMIT_KEYS)[number];
export type Limits = Partial<Record<LimitKey, number | null>>;

export const LIMIT_LABEL: Record<LimitKey, string> = {
  products: "Products",
  users: "Users",
  warehouses: "Warehouses",
  salesPerMonth: "Sales per month",
  aiPerDay: "AI requests per day",
  smsPerMonth: "SMS per month",
  shipmentsPerMonth: "Courier bookings per month",
  chatMessagesPerMonth: "Chatbot messages per month"
};

export interface PlanInfo {
  id: string;
  name: string;
  priceBdtPerMonth: number;
  limits: Limits;
  features?: string[];
}

export const FEATURE_LABEL: Record<string, string> = {
  shareLinks: "Invoice & statement links",
  stockCount: "Stock count",
  cashbook: "Cashbook",
  labels: "Barcode labels",
  purchaseOrders: "Purchase orders",
  priceLists: "Price lists",
  loyalty: "Coupons & loyalty",
  installments: "Installments",
  advancedReports: "Advanced reports",
  apiAccess: "API keys & webhooks"
};

export interface MyPlan {
  plan: string;
  effectivePlan: string;
  planExpiresAt: string | null;
  expired: boolean;
  limits: Limits;
  features?: string[];
  usage: Partial<Record<LimitKey | "aiToday", number>>;
  upgradeContact?: string | { phone?: string; email?: string; whatsapp?: string; text?: string } | null;
}

/** usage key for a limit key (the API reports AI usage as aiToday). */
export function usageOf(p: MyPlan, key: LimitKey): number {
  return Number((key === "aiPerDay" ? p.usage.aiToday : p.usage[key]) ?? 0);
}

/** 0..1 share of a limit used; null when unlimited. */
export function usedShare(used: number, limit: number | null | undefined): number | null {
  if (limit === null || limit === undefined) return null;
  if (limit <= 0) return 1;
  return Math.min(1, used / limit);
}
