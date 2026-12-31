import type { Role } from "@/lib/auth";

export interface NavItem {
  href: string;
  label: string;
  icon: string;
  roles?: Role[];
  /** Minimum backend phase that serves this page */
  phase?: number;
  /** Only for platform super admins */
  superadmin?: boolean;
  /** Only for businesses in pharmacy mode */
  pharmacy?: boolean;
  /** Heading shown above this item in the sidebar */
  section?: string;
}

// Labels are English keys translated with t() in the sidebar. `section` starts a new group.
export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "📊", section: "Overview" },
  { href: "/pos", label: "POS", icon: "🧮" },
  { href: "/sales", label: "Sales", icon: "🧾", section: "Sell" },
  { href: "/returns", label: "Returns", icon: "↩️" },
  { href: "/customers", label: "Customers", icon: "👥" },
  { href: "/payments", label: "Payments / Due", icon: "💳" },
  { href: "/installments", label: "Installments", icon: "🗓️" },
  { href: "/coupons", label: "Coupons & loyalty", icon: "🎟️" },
  { href: "/price-lists", label: "Price lists", icon: "💲" },
  { href: "/shipments", label: "Courier / delivery", icon: "🛵" },
  { href: "/chat", label: "Chatbot inbox", icon: "💬" },
  { href: "/products", label: "Products", icon: "📦", section: "Stock" },
  { href: "/import", label: "Import products", icon: "📥", roles: ["OWNER", "MANAGER"] },
  { href: "/categories", label: "Categories", icon: "🏷️" },
  { href: "/pharmacy", label: "Pharmacy", icon: "💊", pharmacy: true },
  { href: "/warehouses", label: "Warehouses", icon: "🏬" },
  { href: "/transfers", label: "Stock transfers", icon: "🔁", roles: ["OWNER", "MANAGER"] },
  { href: "/stock-counts", label: "Stock count", icon: "📋" },
  { href: "/expiry", label: "Near expiry", icon: "⏳" },
  { href: "/serials", label: "Serial / IMEI", icon: "🔢" },
  { href: "/labels", label: "Barcode labels", icon: "🏷" },
  { href: "/suppliers", label: "Suppliers", icon: "🚚", section: "Buy" },
  { href: "/purchases", label: "Purchases", icon: "🛒", roles: ["OWNER", "MANAGER"] },
  { href: "/purchase-orders", label: "Purchase orders", icon: "📝", roles: ["OWNER", "MANAGER"] },
  { href: "/scan-invoice", label: "Scan memo (AI)", icon: "📷", roles: ["OWNER", "MANAGER"] },
  { href: "/reorder", label: "Reorder (AI)", icon: "✨", roles: ["OWNER", "MANAGER"] },
  { href: "/cashbook", label: "Cashbook", icon: "📒", section: "Money" },
  { href: "/expenses", label: "Expenses", icon: "💸", roles: ["OWNER", "MANAGER"] },
  { href: "/reports", label: "Reports", icon: "📈", roles: ["OWNER", "MANAGER"] },
  { href: "/forecast", label: "Demand forecast", icon: "🔮" },
  { href: "/alerts", label: "Alerts", icon: "🔔", roles: ["OWNER", "MANAGER"], section: "Business" },
  { href: "/users", label: "Users", icon: "🔐", roles: ["OWNER"] },
  { href: "/activity", label: "Activity", icon: "🕘", roles: ["OWNER", "MANAGER"] },
  { href: "/security", label: "Security & devices", icon: "🛡" },
  { href: "/developer", label: "API, webhooks & backup", icon: "🧩", roles: ["OWNER"] },
  { href: "/plan", label: "Subscription", icon: "⭐", roles: ["OWNER", "MANAGER"] },
  { href: "/settings", label: "Settings", icon: "⚙️" },
  { href: "/admin", label: "Super admin", icon: "🛡️", superadmin: true }
];

export function visibleNav(role: Role | undefined, items: NavItem[] = navItems, opts: { superadmin?: boolean; pharmacy?: boolean } = {}): NavItem[] {
  if (!role) return [];
  return items.filter((i) => (!i.roles || i.roles.includes(role)) && (!i.superadmin || opts.superadmin) && (!i.pharmacy || opts.pharmacy));
}
