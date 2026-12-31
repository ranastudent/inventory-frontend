"use client";

import { useT } from "@/lib/i18n";
import { useTheme, type ThemePref } from "@/lib/theme";
import { cn } from "./ui";

const ICONS: Record<ThemePref, React.ReactNode> = {
  light: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  ),
  dark: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  ),
  system: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  )
};

const LABELS: Record<ThemePref, string> = { light: "Light", dark: "Dark", system: "System" };

/** Three-way theme switch: light / dark / follow the device. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const t = useT();
  return (
    <div role="group" aria-label={t("Theme")} className={cn("inline-flex items-center rounded-full border border-slate-200 bg-surface/60 p-0.5", className)}>
      {(["light", "dark", "system"] as const).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => setTheme(v)}
          aria-pressed={theme === v}
          aria-label={t(LABELS[v])}
          title={t(LABELS[v])}
          className={cn(
            "press flex h-7 w-7 items-center justify-center rounded-full transition-colors",
            theme === v ? "bg-brand text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
          )}
        >
          {ICONS[v]}
        </button>
      ))}
    </div>
  );
}
