"use client";

import { usePathname } from "next/navigation";
import { LangSwitch } from "@/components/LangSwitch";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Mascot } from "@/components/Mascot";
import { useT } from "@/lib/i18n";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = useT();
  const pathname = usePathname();
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-300/30 blur-3xl dark:bg-emerald-500/15" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-amber-300/30 blur-3xl dark:bg-amber-500/10" />
      <div className="relative w-full max-w-md">
        <div className="mb-3 flex items-center justify-end gap-2">
          <ThemeToggle />
          <LangSwitch />
        </div>
        <div className="mb-5 flex flex-col items-center text-center">
          <Mascot mood="wave" size={112} label={t("Sathi says hello")} className="text-slate-900" />
          <h1 className="text-gradient mt-1 text-3xl font-extrabold tracking-tight">StockSathi</h1>
          <p className="text-sm text-slate-500">{t("Inventory · Sales · Purchase · Due management")}</p>
        </div>
        <div key={pathname} className="surface page-enter rounded-2xl border p-6">
          {children}
        </div>
      </div>
    </div>
  );
}
