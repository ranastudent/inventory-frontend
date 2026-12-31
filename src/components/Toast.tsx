"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { cn } from "./ui";
import { useT } from "@/lib/i18n";

export type ToastTone = "success" | "error" | "info";
interface ToastItem {
  id: number;
  message: React.ReactNode;
  tone: ToastTone;
  leaving?: boolean;
}

interface ToastApi {
  toast: (message: React.ReactNode, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastApi | null>(null);
const ICON: Record<ToastTone, string> = { success: "✓", error: "!", info: "i" };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const t = useT();
  const seq = useRef(0);

  const dismiss = useCallback((id: number) => {
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, leaving: true } : x)));
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 220);
  }, []);

  const toast = useCallback(
    (message: React.ReactNode, tone: ToastTone = "success") => {
      const id = ++seq.current;
      setItems((xs) => [...xs.slice(-3), { id, message, tone }]);
      setTimeout(() => dismiss(id), tone === "error" ? 6000 : 3500);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ toast }), [toast]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="no-print pointer-events-none fixed inset-x-3 top-3 z-[60] flex flex-col items-end gap-2 sm:left-auto sm:right-4 sm:top-4 sm:w-96" aria-live="polite" role="status">
        {items.map((x) => (
          <div
            key={x.id}
            className={cn(
              "glass pointer-events-auto flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-sm shadow-pop",
              x.leaving ? "toast-out" : "toast-in",
              x.tone === "success" && "border-emerald-200 text-emerald-800",
              x.tone === "error" && "border-rose-200 text-rose-700",
              x.tone === "info" && "border-sky-200 text-sky-800"
            )}
          >
            <span
              aria-hidden
              className={cn(
                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white",
                x.tone === "success" ? "bg-emerald-600" : x.tone === "error" ? "bg-rose-600" : "bg-sky-600"
              )}
            >
              {ICON[x.tone]}
            </span>
            <div className="min-w-0 flex-1 text-slate-800">{x.message}</div>
            <button onClick={() => dismiss(x.id)} className="text-slate-400 hover:text-slate-700" aria-label={t("Close")}>
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  return useContext(ToastContext) ?? { toast: () => {} };
}
