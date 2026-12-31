import type { Role } from "@/lib/auth";

export interface NavItem {
  href: string;
  label: string;
  icon: string;
  roles?: Role[];
}

// Navigation grows phase by phase.
export const navItems: NavItem[] = [{ href: "/dashboard", label: "Dashboard", icon: "📊" }];
