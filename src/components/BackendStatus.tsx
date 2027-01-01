"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { backend, BackendWakingError, countdown, type BackendSnapshot } from "@/lib/backend";
import { useI18n } from "@/lib/i18n";
import { useToast } from "./Toast";
import { Mascot } from "./Mascot";

const subscribe = (fn: () => void) => backend.subscribe(fn);
const getSnap = () => backend.get();
const SERVER_SNAP: BackendSnapshot = { phase: "unknown", wakingSince: null, readyCount: 0 };

/** The shared backend status (unknown → waking → ready, or down). */
export function useBackendStatus(): BackendSnapshot {
  return useSyncExternalStore(subscribe, getSnap, () => SERVER_SNAP);
}

/** Calls `fn` each time the backend becomes ready after having been asleep (to re-fetch data). */
export function useOnBackendReady(fn: () => void) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    let seen = backend.get().readyCount;
    return backend.subscribe(() => {
      const { readyCount } = backend.get();
      if (readyCount !== seen) {
        seen = readyCount;
        ref.current();
      }
    });
  }, []);
}

/** Milliseconds since the backend started waking, updated every second (0 when not waking). */
export function useWakingElapsed(): number {
  const { phase, wakingSince } = useBackendStatus();
  const [now, setNow] = useState(() => Date.now());
  const active = (phase === "waking" || phase === "down") && wakingSince !== null;
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return active ? Math.max(0, now - (wakingSince as number)) : 0;
}

/** "About 42s left · 18s elapsed", or "Almost there… · 75s elapsed". */
export function WakingCountdown({ className }: { className?: string }) {
  const { t, d } = useI18n();
  const { elapsed, remaining, overdue } = countdown(useWakingElapsed());
  return (
    <span className={className} data-testid="waking-countdown">
      <span className="font-semibold tabular-nums">{overdue ? t("Almost there…") : t("About {s}s left", { s: d(remaining) })}</span>
      <span className="opacity-70"> · {t("{s}s elapsed", { s: d(elapsed) })}</span>
    </span>
  );
}

/**
 * Starts the /health ping as soon as the app loads (every page, logged in or not), shows the
 * waking banner and a "ready ✓" toast. Re-pings when the tab comes back after a long break,
 * since the backend may have gone back to sleep meanwhile. No background keep-alive.
 */
export function BackendWatcher() {
  const { t } = useI18n();
  const { toast } = useToast();
  const hiddenAt = useRef<number | null>(null);

  useEffect(() => {
    backend.start();
    const onVis = () => {
      if (document.visibilityState === "hidden") hiddenAt.current = Date.now();
      else if (hiddenAt.current && Date.now() - hiddenAt.current > 10 * 60_000) {
        hiddenAt.current = null;
        backend.start();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useOnBackendReady(() => toast(t("Server is ready ✓"), "success"));
  return <BackendBanner />;
}

/** Friendly, non-blocking banner while the backend wakes up. Nothing is shown if it answers quickly. */
export function BackendBanner() {
  const { t } = useI18n();
  const { phase } = useBackendStatus();
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    if (phase === "ready") setCollapsed(false);
  }, [phase]);
  if (phase !== "waking" && phase !== "down") return null;
  const down = phase === "down";

  if (collapsed)
    return (
      <button
        onClick={() => setCollapsed(false)}
        className="no-print glass animate-pop fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full border border-amber-200 px-3 py-1.5 text-xs text-slate-700 shadow-pop"
        aria-label={t("Waking up the server…")}
      >
        <Mascot mood="sleepy" size={26} />
        <WakingCountdown />
      </button>
    );

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="backend-banner"
      className="no-print glass animate-pop fixed bottom-3 left-3 right-[4.5rem] z-50 flex items-start gap-3 rounded-2xl border border-amber-200 p-3 text-sm text-slate-700 shadow-pop sm:bottom-4 sm:left-4 sm:right-auto sm:w-[26rem]"
    >
      <Mascot mood={down ? "sad" : "sleepy"} size={56} className="text-slate-900" label={t("Sathi is waking up")} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-900">{down ? t("Server is taking longer than usual") : t("Waking up the server…")}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
          {down
            ? t("Still checking every few seconds. The page will update by itself.")
            : t("Our server is on Render's free plan, so it goes to sleep after 15 minutes without use. It is waking up now, please wait a moment.")}
        </p>
        <WakingCountdown className="mt-1.5 block text-xs text-amber-800" />
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-amber-100" aria-hidden>
          <WakingBar />
        </div>
      </div>
      <button onClick={() => setCollapsed(true)} className="-mr-1 -mt-1 rounded p-1 text-slate-400 hover:text-slate-700" aria-label={t("Hide")}>
        ✕
      </button>
    </div>
  );
}

function WakingBar() {
  const elapsed = useWakingElapsed();
  // Eases towards 95 % over ~60 s, never reaching the end until the server answers.
  const pct = Math.min(95, 100 * (1 - Math.exp(-elapsed / 30_000)));
  return <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-[width] duration-1000" style={{ width: `${pct}%` }} />;
}

/** One line under a loading skeleton while the backend wakes; renders nothing otherwise. */
export function WakingHint() {
  const { t } = useI18n();
  const { phase } = useBackendStatus();
  if (phase !== "waking" && phase !== "down") return null;
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800" data-testid="waking-hint">
      <span>{t("Loading will continue automatically when the server wakes up.")}</span>
      <WakingCountdown />
    </p>
  );
}

/**
 * For forms whose request has not been sent yet (login, register): if the backend is waking,
 * wait until it is ready and then send once. `waiting` drives the button's waiting state.
 */
export function useSendWhenAwake() {
  const [waiting, setWaiting] = useState(false);
  const run = async <T,>(send: () => Promise<T>): Promise<T> => {
    const { phase } = backend.get();
    if (phase === "waking" || phase === "down") {
      setWaiting(true);
      try {
        await backend.whenReady();
      } finally {
        setWaiting(false);
      }
    }
    return send();
  };
  return { waiting, run };
}

/** Shown under a submit button while it waits for the backend. */
export function WaitingForServer() {
  const { t } = useI18n();
  return (
    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs text-amber-800" role="status" data-testid="waiting-for-server">
      {t("Your request will be sent as soon as the server is ready.")} <WakingCountdown className="block" />
    </p>
  );
}

/** Translated message for errors from a sleeping backend (falls back to the error's own message). */
export function useWakingMessage() {
  const { t } = useI18n();
  return (e: unknown): string | null => (e instanceof BackendWakingError ? t(e.message) : null);
}
