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
}

// Labels are English keys translated with t() in the sidebar.
export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/pos", label: "POS", icon: "🧮" },
  { href: "/products", label: "Products", icon: "📦" },
  { href: "/import", label: "Import products", icon: "📥", roles: ["OWNER", "MANAGER"] },
  { href: "/categories", label: "Categories", icon: "🏷️" },
  { href: "/suppliers", label: "Suppliers", icon: "🚚" },
  { href: "/customers", label: "Customers", icon: "👥" },
  { href: "/purchases", label: "Purchases", icon: "🛒", roles: ["OWNER", "MANAGER"] },
  { href: "/scan-invoice", label: "Scan memo (AI)", icon: "📷", roles: ["OWNER", "MANAGER"] },
  { href: "/sales", label: "Sales", icon: "🧾" },
  { href: "/payments", label: "Payments / Due", icon: "💳" },
  { href: "/shipments", label: "Courier / delivery", icon: "🛵" },
  { href: "/chat", label: "Chatbot inbox", icon: "💬" },
  { href: "/returns", label: "Returns", icon: "↩️" },
  { href: "/expenses", label: "Expenses", icon: "💸", roles: ["OWNER", "MANAGER"] },
  { href: "/warehouses", label: "Warehouses", icon: "🏬" },
  { href: "/transfers", label: "Stock transfers", icon: "🔁", roles: ["OWNER", "MANAGER"] },
  { href: "/expiry", label: "Near expiry", icon: "⏳" },
  { href: "/serials", label: "Serial / IMEI", icon: "🔢" },
  { href: "/reports", label: "Reports", icon: "📈", roles: ["OWNER", "MANAGER"] },
  { href: "/alerts", label: "Alerts", icon: "🔔", roles: ["OWNER", "MANAGER"] },
  { href: "/reorder", label: "Reorder (AI)", icon: "✨", roles: ["OWNER", "MANAGER"] },
  { href: "/forecast", label: "Demand forecast", icon: "🔮" },
  { href: "/users", label: "Users", icon: "🔐", roles: ["OWNER"] },
  { href: "/activity", label: "Activity", icon: "🕘", roles: ["OWNER", "MANAGER"] },
  { href: "/plan", label: "Subscription", icon: "⭐", roles: ["OWNER", "MANAGER"] },
  { href: "/settings", label: "Settings", icon: "⚙️" },
  { href: "/admin", label: "Super admin", icon: "🛡️", superadmin: true }
];

export function visibleNav(role: Role | undefined, items: NavItem[] = navItems, opts: { superadmin?: boolean } = {}): NavItem[] {
  if (!role) return [];
  return items.filter((i) => (!i.roles || i.roles.includes(role)) && (!i.superadmin || opts.superadmin));
}
