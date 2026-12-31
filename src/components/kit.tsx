"use client";

import { useCallback, useState } from "react";
import { errorMessage } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "./Toast";
import { cn } from "./ui";

/** Runs an async action with a busy flag; shows a success toast or the error as a toast. */
export function useAction() {
  const { toast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const run = useCallback(
    async <T,>(key: string, fn: () => Promise<T>, success?: string): Promise<T | undefined> => {
      setBusy(key);
      try {
        const r = await fn();
        if (success) toast(success, "success");
        return r;
      } catch (e) {
        toast(errorMessage(e), "error");
        return undefined;
      } finally {
        setBusy(null);
      }
    },
    [toast]
  );
  return { run, busy };
}

export function Tabs<T extends string>({ value, onChange, tabs, className }: { value: T; onChange: (v: T) => void; tabs: { id: T; label: string }[]; className?: string }) {
  return (
    <div role="tablist" className={cn("no-print flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={value === tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "press whitespace-nowrap rounded-lg px-3 py-1.5 text-sm transition-colors",
            value === tab.id ? "bg-brand font-semibold text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function DateRange({ from, to, setFrom, setTo }: { from: string; to: string; setFrom: (v: string) => void; setTo: (v: string) => void }) {
  const { t } = useI18n();
  const cls = "rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-slate-900";
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <label className="flex items-center gap-1">
        {t("From")} <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={cls} />
      </label>
      <label className="flex items-center gap-1">
        {t("To")} <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={cls} />
      </label>
    </div>
  );
}

/** Shows a secret once with a copy button (API keys, webhook secrets, recovery codes). */
export function SecretBox({ value, note }: { value: string; note?: string }) {
  const { t } = useI18n();
  const { toast } = useToast();
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm">
      {note && <p className="mb-2 font-medium text-amber-800">{note}</p>}
      <div className="flex items-start gap-2">
        <code className="min-w-0 flex-1 break-all whitespace-pre-wrap rounded bg-white px-2 py-1 font-mono text-xs text-slate-900">{value}</code>
        <button
          type="button"
          className="press rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
          onClick={() => navigator.clipboard?.writeText(value).then(() => toast(t("Copied")), () => {})}
        >
          {t("Copy")}
        </button>
      </div>
    </div>
  );
}

export const STATUS_TONE: Record<string, "slate" | "emerald" | "amber" | "rose" | "sky"> = {
  DRAFT: "slate",
  APPROVED: "sky",
  SENT: "sky",
  PARTIAL: "amber",
  RECEIVED: "emerald",
  CANCELLED: "rose",
  OPEN: "amber",
  COMPLETED: "emerald",
  ACTIVE: "emerald",
  PENDING: "amber",
  PAID: "emerald",
  FAILED: "rose",
  DELIVERED: "emerald",
  SENDING: "sky",
  active: "emerald",
  inactive: "slate",
  scheduled: "sky",
  expired: "rose",
  used_up: "amber",
  matched: "emerald",
  short: "rose",
  over: "amber"
};
