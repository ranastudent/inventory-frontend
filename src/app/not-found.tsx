"use client";

import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { useT } from "@/lib/i18n";

export default function NotFound() {
  const t = useT();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <div className="relative">
        <span aria-hidden className="text-gradient absolute -top-6 left-1/2 -translate-x-1/2 text-7xl font-black opacity-20">
          404
        </span>
        <Mascot mood="sad" size={150} className="relative text-slate-900" label={t("Sathi looks puzzled")} />
      </div>
      <h1 className="text-2xl font-bold">{t("Page not found")}</h1>
      <p className="max-w-sm text-sm text-slate-500">{t("Sathi searched every shelf but could not find this page.")}</p>
      <Link href="/dashboard" className="press bg-brand rounded-lg px-4 py-2 text-sm font-medium shadow-sm hover:brightness-110">
        {t("Back to dashboard")}
      </Link>
    </main>
  );
}
