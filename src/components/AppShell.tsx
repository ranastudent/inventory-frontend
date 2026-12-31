"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { cn, Spinner } from "./ui";
import { visibleNav } from "./nav";
import { useI18n } from "@/lib/i18n";
import { LangSwitch } from "./LangSwitch";
import { AssistantPanel } from "./ai";
import { WarehouseSelect } from "./WarehouseSelect";
import { useApi } from "@/lib/hooks";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, business, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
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

  if (loading || !user) return <Spinner />;

  const items = visibleNav(user.role, undefined, { superadmin: !!adminStats });

  return (
    <div className="flex min-h-screen">
      <aside
        className={cn(
          "no-print fixed inset-y-0 left-0 z-40 flex w-60 shrink-0 transform flex-col border-r border-slate-200 bg-white transition md:sticky md:top-0 md:h-screen md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-slate-100 px-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 font-bold text-white">S</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">StockSathi</p>
            <p className="truncate text-xs text-slate-500">{business?.name}</p>
          </div>
        </div>
        <div className="shrink-0 pt-2">
          <WarehouseSelect />
        </div>
        <nav className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2">
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm",
                  active ? "bg-emerald-50 font-medium text-emerald-700" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                <span aria-hidden className="w-5 text-center">{item.icon}</span>
                <span className="flex-1">{t(item.label)}</span>
                {item.href === "/alerts" && unread > 0 && <span aria-hidden className="rounded-full bg-rose-600 px-1.5 text-[10px] font-semibold text-white">{unread}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="shrink-0 border-t border-slate-100 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs text-slate-500">
              {user.name} · {t(user.role)}
            </p>
            <LangSwitch />
          </div>
          <button onClick={logout} className="mt-1 text-xs font-medium text-rose-600 hover:underline">
            {t("Logout")}
          </button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/30 md:hidden" onClick={() => setOpen(false)} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4 md:hidden">
          <button onClick={() => setOpen(true)} className="rounded p-1.5 hover:bg-slate-100" aria-label={t("Open menu")}>
            ☰
          </button>
          <span className="flex-1 font-semibold">StockSathi</span>
          <LangSwitch />
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
        <AssistantPanel />
      </div>
    </div>
  );
}
