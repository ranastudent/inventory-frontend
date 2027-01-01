/**
 * Backend wake-up status.
 *
 * The API runs on Render's free plan, which puts it to sleep after 15 minutes without traffic and
 * takes ~30–60 s to wake. As soon as the app loads we ping `GET /health`; if it does not answer
 * within ~2.5 s (or answers 502/503/504, or the network fails) we call the backend "waking", keep
 * pinging every 3 s, and show a friendly banner. When `/health` answers 200 the status becomes
 * "ready", listeners are told, and GET requests that were waiting are sent.
 *
 * Framework-free on purpose (a tiny store) so `api()` and React can share it; React reads it with
 * `useBackendStatus()` in components/BackendStatus.tsx.
 */

export type BackendPhase = "unknown" | "waking" | "ready" | "down";

export interface BackendSnapshot {
  phase: BackendPhase;
  /** When the backend was first seen asleep in this wake-up (ms since epoch), else null. */
  wakingSince: number | null;
  /** Increments every time the backend becomes ready after waking; pages re-fetch when it changes. */
  readyCount: number;
}

export interface BackendOptions {
  healthUrl: string;
  fetchImpl?: typeof fetch;
  now?: () => number;
  /** Abort a /health ping after this long and treat the backend as asleep. */
  pingTimeoutMs?: number;
  /** Pause between pings while waking. */
  retryMs?: number;
  /** Give up ("down") after waking for this long; pings continue, more slowly. */
  downAfterMs?: number;
  /** Ping interval once "down". */
  downRetryMs?: number;
}

/** HTTP statuses Render's proxy returns while a free service is still starting. */
export const WAKING_STATUSES = new Set([502, 503, 504]);

/** Thrown for a request that could not reach a sleeping backend and was not retried. */
export class BackendWakingError extends Error {
  readonly status = 503;
  constructor(message = "The server is waking up. Please try again in a moment.") {
    super(message);
    this.name = "BackendWakingError";
  }
}

export interface BackendStore {
  get(): BackendSnapshot;
  subscribe(fn: () => void): () => void;
  /** Starts pinging /health now (no-op while a ping loop is already running). */
  start(): void;
  /** An API call hit a network error or 502/503/504: the backend is (probably) asleep. */
  markWaking(): void;
  /** An API call succeeded: the backend is up. */
  markReady(): void;
  /** Resolves once the backend is ready (at once if it already is); rejects if it is marked down. */
  whenReady(): Promise<void>;
  /** Stops timers (tests). */
  stop(): void;
}

export function createBackendStore(opts: BackendOptions): BackendStore {
  const now = opts.now ?? (() => Date.now());
  const pingTimeoutMs = opts.pingTimeoutMs ?? 2500;
  const retryMs = opts.retryMs ?? 3000;
  const downAfterMs = opts.downAfterMs ?? 120_000;
  const downRetryMs = opts.downRetryMs ?? 10_000;

  let snap: BackendSnapshot = { phase: "unknown", wakingSince: null, readyCount: 0 };
  const listeners = new Set<() => void>();
  let waiters: { resolve: () => void; reject: (e: Error) => void }[] = [];
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pinging = false;
  let stopped = false;

  const set = (next: Partial<BackendSnapshot>) => {
    snap = { ...snap, ...next };
    listeners.forEach((fn) => fn());
  };

  const flush = (err?: Error) => {
    const ws = waiters;
    waiters = [];
    ws.forEach((w) => (err ? w.reject(err) : w.resolve()));
  };

  const markReady = () => {
    if (snap.phase === "ready") return;
    const woke = snap.phase === "waking" || snap.phase === "down";
    set({ phase: "ready", wakingSince: null, readyCount: woke ? snap.readyCount + 1 : snap.readyCount });
    if (timer) clearTimeout(timer);
    timer = null;
    flush();
  };

  const schedule = (ms: number) => {
    if (stopped) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      void ping();
    }, ms);
  };

  const enterWaking = () => {
    if (snap.phase === "waking" || snap.phase === "down") return;
    set({ phase: "waking", wakingSince: now() });
  };

  const checkDown = () => {
    if (snap.phase === "waking" && snap.wakingSince !== null && now() - snap.wakingSince >= downAfterMs) {
      set({ phase: "down" });
      flush(new BackendWakingError("The server is not answering. Please try again later."));
    }
  };

  async function ping(): Promise<void> {
    if (pinging || stopped) return;
    pinging = true;
    const fetchImpl = opts.fetchImpl ?? fetch;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const abort = setTimeout(() => ctrl?.abort(), pingTimeoutMs);
    let ok = false;
    try {
      const res = await fetchImpl(opts.healthUrl, { cache: "no-store", signal: ctrl?.signal, credentials: "omit" });
      ok = res.ok;
    } catch {
      ok = false;
    } finally {
      clearTimeout(abort);
      pinging = false;
    }
    if (stopped) return;
    if (ok) {
      markReady();
      return;
    }
    enterWaking();
    checkDown();
    schedule(snap.phase === "down" ? downRetryMs : retryMs);
  }

  return {
    get: () => snap,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    start() {
      stopped = false;
      if (!pinging && !timer) void ping();
    },
    markWaking() {
      if (snap.phase === "ready" || snap.phase === "unknown") enterWaking();
      if (!pinging && !timer) schedule(0);
    },
    markReady,
    whenReady() {
      if (snap.phase === "ready") return Promise.resolve();
      if (snap.phase === "down") return Promise.reject(new BackendWakingError("The server is not answering. Please try again later."));
      return new Promise((resolve, reject) => waiters.push({ resolve, reject }));
    },
    stop() {
      stopped = true;
      if (timer) clearTimeout(timer);
      timer = null;
    }
  };
}

/** Countdown text parts for the waking banner: an estimated ~60 s wake, then "almost there". */
export function countdown(elapsedMs: number, expectedMs = 60_000): { elapsed: number; remaining: number; overdue: boolean } {
  const elapsed = Math.max(0, Math.floor(elapsedMs / 1000));
  const total = Math.round(expectedMs / 1000);
  return { elapsed, remaining: Math.max(0, total - elapsed), overdue: elapsed >= total };
}

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

/** The app-wide store. */
export const backend: BackendStore = createBackendStore({ healthUrl: `${BASE}/health` });
