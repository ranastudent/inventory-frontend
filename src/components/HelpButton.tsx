"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { loadSupportWidget, openSupportChat, setSupportTheme, supportWidgetConfig } from "@/lib/support";
import { useToast } from "./Toast";
import { cn } from "./ui";

/**
 * "Help / সাহায্য": opens the StockSathi help desk chat. The widget script is loaded on the first
 * click only, never on page load. Renders nothing when the widget is not configured.
 */
export function HelpButton({ variant = "header", onOpened }: { variant?: "header" | "menu"; onOpened?: () => void }) {
  const { t } = useI18n();
  const { resolved } = useTheme();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const cfg = supportWidgetConfig();

  // Keep an already loaded chat in the app's light/dark theme.
  useEffect(() => {
    if (loaded) setSupportTheme(resolved);
  }, [loaded, resolved]);

  if (!cfg) return null;

  async function open() {
    if (busy || !cfg) return;
    setBusy(true);
    try {
      await loadSupportWidget(cfg, resolved);
      setLoaded(true);
      openSupportChat();
      onOpened?.();
    } catch {
      toast(t("Help could not be opened. Check your internet and try again."), "error");
    } finally {
      setBusy(false);
    }
  }

  if (variant === "menu")
    return (
      <button
        type="button"
        onClick={open}
        disabled={busy}
        data-testid="help-menu"
        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100/70 hover:text-slate-900 disabled:opacity-60"
      >
        <span aria-hidden className="w-5 text-center">
          🛟
        </span>
        <span className="flex-1 text-left">{busy ? t("Opening help…") : t("Help")}</span>
      </button>
    );

  return (
    <button
      type="button"
      onClick={open}
      disabled={busy}
      aria-label={t("Help")}
      title={t("Help: ask how to use StockSathi")}
      data-testid="help-button"
      className={cn(
        "press inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 bg-surface/60 px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:text-slate-900 disabled:opacity-60"
      )}
    >
      <span aria-hidden>{busy ? "…" : "?"}</span>
      <span className="hidden sm:inline">{t("Help")}</span>
    </button>
  );
}
