"use client";

import { useT } from "@/lib/i18n";
import { Mascot } from "@/components/Mascot";

export default function OfflinePage() {
  const t = useT();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <Mascot mood="sad" size={140} className="text-slate-900" label="StockSathi" />
      <h1 className="text-xl font-bold">{t("You are offline")}</h1>
      <p className="max-w-sm text-sm text-slate-600">{t("StockSathi needs the internet to load your shop's data. Check your connection and try again.")}</p>
      <button onClick={() => window.location.reload()} className="press bg-brand rounded-lg px-4 py-2 text-sm font-medium text-white hover:brightness-110">
        {t("Try again")}
      </button>
    </main>
  );
}
