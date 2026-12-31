"use client";

import { useI18n } from "@/lib/i18n";

export function LangSwitch() {
  const { lang, setLang } = useI18n();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "en" ? "bn" : "en")}
      className="rounded-md border border-slate-300 px-2 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
      aria-label={lang === "en" ? "বাংলায় দেখুন" : "Switch to English"}
      title={lang === "en" ? "বাংলা" : "English"}
    >
      {lang === "en" ? "বাংলা" : "EN"}
    </button>
  );
}
