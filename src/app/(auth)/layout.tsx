"use client";

import { LangSwitch } from "@/components/LangSwitch";
import { useT } from "@/lib/i18n";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = useT();
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 p-4">
      <div className="w-full max-w-md">
        <div className="mb-2 flex justify-end">
          <LangSwitch />
        </div>
        <div className="mb-6 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-xl font-bold text-white">S</span>
          <h1 className="mt-3 text-2xl font-bold">StockSathi</h1>
          <p className="text-sm text-slate-500">{t("Inventory · Sales · Purchase · Due management")}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">{children}</div>
      </div>
    </div>
  );
}
