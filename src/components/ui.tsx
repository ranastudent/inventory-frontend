"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { Mascot, type MascotMood } from "./Mascot";
import { WakingHint } from "./BackendStatus";
import { errorMessage } from "@/lib/hooks";

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md";
  loading?: boolean;
};

export function Button({ variant = "primary", size = "md", loading, className, children, disabled, ...rest }: ButtonProps) {
  const styles = {
    primary: "bg-brand text-white shadow-sm shadow-emerald-900/10 hover:brightness-110",
    secondary: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 hover:border-slate-400",
    danger: "bg-rose-600 text-white hover:brightness-110",
    ghost: "text-slate-600 hover:bg-slate-100"
  }[variant];
  return (
    <button
      className={cn(
        "press inline-flex items-center justify-center gap-2 rounded-lg font-medium disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100",
        size === "sm" ? "px-2.5 py-1.5 text-xs" : "px-4 py-2 text-sm",
        styles,
        className
      )}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string }>(
  function Input({ label, hint, className, id, ...rest }, ref) {
    const inputId = id ?? rest.name;
    return (
      <label className="block text-sm" htmlFor={inputId}>
        {label && <span className="mb-1 block font-medium text-slate-700">{label}</span>}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-emerald-500 focus:ring-3 focus:ring-emerald-100",
            className
          )}
          {...rest}
        />
        {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
      </label>
    );
  }
);

export function Select({
  label,
  className,
  children,
  id,
  ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  const selectId = id ?? rest.name;
  return (
    <label className="block text-sm" htmlFor={selectId}>
      {label && <span className="mb-1 block font-medium text-slate-700">{label}</span>}
      <select
        id={selectId}
        className={cn(
          "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-emerald-500 focus:ring-3 focus:ring-emerald-100",
          className
        )}
        {...rest}
      >
        {children}
      </select>
    </label>
  );
}

export function Textarea({ label, id, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  const tid = id ?? rest.name;
  return (
    <label className="block text-sm" htmlFor={tid}>
      {label && <span className="mb-1 block font-medium text-slate-700">{label}</span>}
      <textarea
        id={tid}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-emerald-500 focus:ring-3 focus:ring-emerald-100"
        {...rest}
      />
    </label>
  );
}

export function Card({ className, children, title, actions }: { className?: string; children: React.ReactNode; title?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className={cn("surface rounded-2xl border", className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
          {actions}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const STAT_BAR = {
  slate: "from-slate-300 to-slate-400",
  emerald: "from-emerald-500 to-teal-500",
  amber: "from-amber-400 to-orange-500",
  rose: "from-rose-400 to-rose-600",
  sky: "from-sky-400 to-teal-500"
};

export function Stat({ label, value, tone = "slate", hint }: { label: string; value: React.ReactNode; tone?: "slate" | "emerald" | "amber" | "rose" | "sky"; hint?: string }) {
  const toneCls = {
    slate: "text-slate-900",
    emerald: "text-emerald-700",
    amber: "text-amber-700",
    rose: "text-rose-700",
    sky: "text-sky-700"
  }[tone];
  return (
    <div className="surface lift relative overflow-hidden rounded-2xl border p-4">
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", STAT_BAR[tone])} />
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={cn("mt-1 text-2xl font-bold tabular-nums", toneCls)}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "emerald" | "amber" | "rose" | "sky" }) {
  const toneCls = {
    slate: "bg-slate-100 text-slate-700",
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
    sky: "bg-sky-50 text-sky-700"
  }[tone];
  return <span className={cn("inline-flex rounded-full px-2 py-0.5 text-xs font-medium", toneCls)}>{children}</span>;
}

export function Table({ head, children, empty, emptyText }: { head: React.ReactNode[]; children: React.ReactNode; empty?: boolean; emptyText?: string }) {
  const t = useT();
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50/70 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            {head.map((h, i) => (
              <th key={i} className="whitespace-nowrap px-3 py-2 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 [&>tr]:transition-colors [&>tr:hover]:bg-slate-50/80">{children}</tbody>
      </table>
      {empty && <EmptyState>{emptyText ?? t("No records yet")}</EmptyState>}
    </div>
  );
}

export function Td({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <td className={cn("whitespace-nowrap px-3 py-2", className)}>{children}</td>;
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  const t = useT();
  if (!open) return null;
  return (
    <div className="animate-fade fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label={title}>
      <div className={cn("animate-pop mt-6 w-full rounded-2xl border border-slate-200 bg-white shadow-pop md:mt-10", wide ? "max-w-3xl" : "max-w-lg")}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h3 className="font-semibold">{title}</h3>
          <button onClick={onClose} className="rounded p-1 text-slate-500 hover:bg-slate-100" aria-label={t("Close")}>
            ✕
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Alert({ children, tone = "rose" }: { children: React.ReactNode; tone?: "rose" | "emerald" | "amber" | "sky" }) {
  const toneCls = {
    rose: "border-rose-200 bg-rose-50 text-rose-700",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
    amber: "border-amber-200 bg-amber-50 text-amber-800",
    sky: "border-sky-200 bg-sky-50 text-sky-800"
  }[tone];
  return <div className={cn("rounded-lg border px-3 py-2 text-sm", toneCls)}>{children}</div>;
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skeleton", className)} />;
}

/** Loading placeholder shaped like a list of rows (used while a page's data loads). */
export function Spinner({ rows = 5 }: { rows?: number }) {
  const t = useT();
  return (
    <div className="space-y-3 py-4" role="status" aria-label={t("Loading…")}>
      <WakingHint />
      <Skeleton className="h-5 w-40" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="hidden h-4 w-24 sm:block" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonStats({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3">
      <WakingHint />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-hidden>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="surface rounded-2xl border p-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-7 w-32" />
          </div>
        ))}
      </div>
    </div>
  );
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Counts up from the previous value to `value` (instant with reduced motion). */
export function CountUp({ value, format = (v) => String(Math.round(v)), duration = 700 }: { value: number; format?: (v: number) => string; duration?: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(0);
  useEffect(() => {
    if (prefersReducedMotion() || typeof requestAnimationFrame !== "function") {
      setShown(value);
      from.current = value;
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(a + (value - a) * eased);
      if (p < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <span className="tabular-nums">{format(shown)}</span>;
}

export function Pagination({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const t = useT();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;
  return (
    <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
      <span>{t("Page {page} of {pages} · {total} records", { page, pages, total })}</span>
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          {t("Previous")}
        </Button>
        <Button size="sm" variant="secondary" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          {t("Next")}
        </Button>
      </div>
    </div>
  );
}

export function ErrorBox({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const t = useT();
  if (!error) return null;
  const msg = errorMessage(error);
  return (
    <Alert>
      <span>{msg}</span>
      {onRetry && (
        <button onClick={onRetry} className="ml-2 font-medium underline">
          {t("Retry")}
        </button>
      )}
    </Alert>
  );
}

/** Simple dependency-free bar chart (SVG) for small series like last-7-days sales. */
export function BarChart({ data, format, height = 160 }: { data: { label: string; value: number }[]; format?: (v: number) => string; height?: number }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const w = 100 / Math.max(1, data.length);
  return (
    <div>
      <svg viewBox={`0 0 100 ${height / 2}`} className="w-full" style={{ height }} preserveAspectRatio="none" role="img" aria-label="chart">
        <defs>
          <linearGradient id="bar-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14b8a6" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
        {data.map((d, i) => {
          const h = (d.value / max) * (height / 2 - 4);
          return (
            <rect
              key={i}
              x={i * w + w * 0.15}
              y={height / 2 - h}
              width={w * 0.7}
              height={Math.max(h, 0.5)}
              rx={1}
              fill="url(#bar-grad)"
              className="origin-bottom [transform-box:fill-box] motion-safe:animate-[grow_.6s_cubic-bezier(.2,.8,.2,1)_both]"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <title>{`${d.label}: ${format ? format(d.value) : d.value}`}</title>
            </rect>
          );
        })}
      </svg>
      <div className="mt-1 flex text-[10px] text-slate-500">
        {data.map((d, i) => (
          <div key={i} className="truncate text-center" style={{ width: `${w}%` }} title={format ? format(d.value) : String(d.value)}>
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Friendly empty screen: the mascot plus a line of text (and optional action). */
export function EmptyState({ children, action, mood = "idle" }: { children: React.ReactNode; action?: React.ReactNode; mood?: MascotMood }) {
  return (
    <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-slate-500 animate-pop">
      <Mascot mood={mood} size={72} className="text-slate-900" />
      <p>{children}</p>
      {action}
    </div>
  );
}
