"use client";

import { useT } from "@/lib/i18n";

export default function OfflinePage() {
  const t = useT();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/icon-192.png" alt="StockSathi" width={96} height={96} className="rounded-2xl" />
      <h1 className="text-xl font-bold">{t("You are offline")}</h1>
      <p className="max-w-sm text-sm text-slate-600">{t("StockSathi needs the internet to load your shop's data. Check your connection and try again.")}</p>
      <button onClick={() => window.location.reload()} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
        {t("Try again")}
      </button>
    </main>
  );
}
