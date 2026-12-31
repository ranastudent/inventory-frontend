import type { Role } from "@/lib/auth";

export interface NavItem {
  href: string;
  label: string;
  icon: string;
  roles?: Role[];
  /** Minimum backend phase that serves this page */
  phase?: number;
}

// Labels are English keys translated with t() in the sidebar.
export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/products", label: "Products", icon: "📦" },
  { href: "/categories", label: "Categories", icon: "🏷️" },
  { href: "/suppliers", label: "Suppliers", icon: "🚚" },
  { href: "/customers", label: "Customers", icon: "👥" },
  { href: "/purchases", label: "Purchases", icon: "🛒", roles: ["OWNER", "MANAGER"] },
  { href: "/sales", label: "Sales", icon: "🧾" },
  { href: "/payments", label: "Payments / Due", icon: "💳" },
  { href: "/reports", label: "Reports", icon: "📈", roles: ["OWNER", "MANAGER"] },
  { href: "/users", label: "Users", icon: "🔐", roles: ["OWNER"] },
  { href: "/activity", label: "Activity", icon: "🕘", roles: ["OWNER", "MANAGER"] }
];

export function visibleNav(role: Role | undefined, items: NavItem[] = navItems): NavItem[] {
  if (!role) return [];
  return items.filter((i) => !i.roles || i.roles.includes(role));
}
