"use client";

import { useI18n, type Lang } from "@/lib/i18n";
import { cn } from "./ui";

const OPTIONS: { lang: Lang; text: string; aria: string }[] = [
  { lang: "bn", text: "বাংলা", aria: "বাংলায় দেখুন" },
  { lang: "en", text: "EN", aria: "Switch to English" }
];

/** বাংলা / English switch. The choice is saved in localStorage and set on <html lang>. */
export function LangSwitch({ className }: { className?: string }) {
  const { lang, setLang } = useI18n();
  return (
    <div role="group" aria-label="Language / ভাষা" className={cn("inline-flex items-center rounded-full border border-slate-200 bg-surface/60 p-0.5 text-xs font-semibold", className)}>
      {OPTIONS.map((o) => (
        <button
          key={o.lang}
          type="button"
          lang={o.lang}
          onClick={() => setLang(o.lang)}
          aria-pressed={lang === o.lang}
          aria-label={o.aria}
          title={o.aria}
          className={cn("press h-7 rounded-full px-2.5 transition-colors", lang === o.lang ? "bg-brand text-white shadow-sm" : "text-slate-500 hover:text-slate-800")}
        >
          {o.text}
        </button>
      ))}
    </div>
  );
}
