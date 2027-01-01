"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { cn } from "./ui";
import { Mascot, MascotMessage } from "./Mascot";
import { ThemeToggle } from "./ThemeToggle";
import { navItems, visibleNav } from "./nav";
import { useI18n } from "@/lib/i18n";
import { LangSwitch } from "./LangSwitch";
import { AssistantPanel } from "./ai";
import { WarehouseSelect } from "./WarehouseSelect";
import { useApi } from "@/lib/hooks";
import { WakingHint } from "./BackendStatus";
import { HelpButton } from "./HelpButton";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, business, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { t, dateTime } = useI18n();
  const isManager = user?.role === "OWNER" || user?.role === "MANAGER";
  const { data: alerts, reload: reloadAlerts } = useApi<{ unread?: number }>(isManager ? "/api/alerts" : null, { unread: true, pageSize: 1 });
  useEffect(() => {
    if (isManager) reloadAlerts();
  }, [pathname]);
  const unread = Number(alerts?.unread ?? 0);
  // Super admins are configured on the server; everyone else gets 403 here
  const { data: adminStats } = useApi<{ businesses?: number }>(user ? "/api/admin/stats" : null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (loading || !user)
    return (
      <div className="flex min-h-screen items-center justify-center">
        <MascotMessage mood="think" title={t("Loading…")}>
          <WakingHint />
        </MascotMessage>
      </div>
    );

  const items = visibleNav(user.role, undefined, { superadmin: !!adminStats, pharmacy: business?.businessType === "PHARMACY" });
  // Section headings: carry the last heading forward so a hidden first item does not drop it
  let lastSection = "";
  const sectionOf = new Map<string, string>();
  for (const i of navItems) {
    if (i.section) lastSection = i.section;
    sectionOf.set(i.href, lastSection);
  }

  return (
    <div className="flex min-h-screen">
      <aside
        className={cn(
          "no-print fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 transform flex-col border-r border-slate-200 bg-white transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 md:bg-white/70 md:backdrop-blur-xl",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-slate-100 px-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-amber-100">
            <Mascot mood="idle" size={34} label="StockSathi" />
          </span>
          <div className="min-w-0">
            <p className="text-gradient truncate text-base font-extrabold tracking-tight">StockSathi</p>
            <p className="truncate text-xs text-slate-500">{business?.name}</p>
          </div>
        </div>
        <div className="shrink-0 pt-2">
          <WarehouseSelect />
        </div>
        <nav className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2">
          {items.map((item, idx) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const section = sectionOf.get(item.href) ?? "";
            const heading = section && (idx === 0 || sectionOf.get(items[idx - 1].href) !== section) ? section : "";
            return (
              <div key={item.href}>
                {heading && <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 first:pt-1">{t(heading)}</p>}
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors",
                  active ? "bg-gradient-to-r from-emerald-50 to-teal-50/40 font-semibold text-emerald-800" : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
                )}
              >
                {active && <span aria-hidden className="absolute inset-y-1.5 left-0 w-1 rounded-full bg-brand" />}
                <span aria-hidden className="w-5 text-center transition-transform group-hover:scale-110">{item.icon}</span>
                <span className="flex-1">{t(item.label)}</span>
                {item.href === "/alerts" && unread > 0 && <span aria-hidden className="rounded-full bg-rose-600 px-1.5 text-[10px] font-semibold text-white">{unread}</span>}
              </Link>
              </div>
            );
          })}
        </nav>
        <div className="shrink-0 px-2 pb-1 md:hidden">
          <HelpButton variant="menu" onOpened={() => setOpen(false)} />
        </div>
        <div className="shrink-0 border-t border-slate-100 p-3">
          <p className="truncate text-xs text-slate-500">
            {user.name} · {t(user.role)}
          </p>
          <button onClick={logout} className="mt-1 text-xs font-medium text-rose-600 hover:underline">
            {t("Logout")}
          </button>
        </div>
      </aside>
      {open && <div className="animate-fade fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass no-print sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-slate-200/70 px-3 sm:px-4 md:px-6">
          <button onClick={() => setOpen(true)} className="press rounded-lg p-1.5 text-lg hover:bg-slate-100 md:hidden" aria-label={t("Open menu")}>
            ☰
          </button>
          <span className="text-gradient flex-1 truncate font-extrabold md:hidden">StockSathi</span>
          <span className="hidden flex-1 truncate text-sm text-slate-500 md:block">{business?.name}</span>
          <HelpButton />
          <ThemeToggle />
          <LangSwitch />
        </header>
        {business?.isDemo && (
          <div className="no-print flex flex-wrap items-center justify-center gap-2 bg-gradient-to-r from-amber-100 via-amber-50 to-emerald-50 px-4 py-1.5 text-center text-xs text-amber-900">
            <span>🧪 {t("Demo shop with sample data")}</span>
            {business.demoExpiresAt && <span>· {t("deleted on {date}", { date: dateTime(business.demoExpiresAt) })}</span>}
            <Link href="/register" className="font-semibold underline">
              {t("Create your own free account")}
            </Link>
          </div>
        )}
        <main className="flex-1 p-4 md:p-6">
          <div key={pathname} className="page-enter">
            {children}
          </div>
        </main>
        <AssistantPanel />
      </div>
    </div>
  );
}
