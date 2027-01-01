"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "./api";
import { backend, BackendWakingError } from "./backend";
import { translate, type Lang } from "./i18n";

type Query = Record<string, string | number | boolean | undefined | null>;

/** Loads a GET endpoint; reloads when path or query changes. `path = null` skips loading. */
export function useApi<T>(path: string | null, query?: Query) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | Error | null>(null);
  const [loading, setLoading] = useState<boolean>(!!path);
  const key = path ? `${path}?${JSON.stringify(query ?? {})}` : null;
  const seq = useRef(0);

  const load = useCallback(async () => {
    if (!path) return;
    const id = ++seq.current;
    setLoading(true);
    try {
      const res = await api<T>(path, { query });
      if (id === seq.current) {
        setData(res);
        setError(null);
      }
    } catch (e) {
      if (id === seq.current) setError(e as Error);
    } finally {
      if (id === seq.current) setLoading(false);
    }
  }, [key]);

  useEffect(() => {
    load();
  }, [load]);

  // When the backend wakes up after a cold start, load again if this load failed meanwhile
  // (GETs already wait for the backend, so this only covers requests that gave up).
  const errorRef = useRef(error);
  useEffect(() => {
    errorRef.current = error;
  }, [error]);
  useEffect(() => {
    let seen = backend.get().readyCount;
    return backend.subscribe(() => {
      const { readyCount } = backend.get();
      if (readyCount !== seen) {
        seen = readyCount;
        if (errorRef.current) load();
      }
    });
  }, [load]);

  return { data, error, loading, reload: load, setData };
}

export function useDebounced<T>(value: T, ms = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function errorMessage(e: unknown): string {
  if (!e) return "";
  if (e instanceof BackendWakingError) {
    const lang: Lang = typeof document !== "undefined" && document.documentElement.lang === "bn" ? "bn" : "en";
    return translate(lang, e.message);
  }
  if (e instanceof ApiError) {
    const d = e.details as any;
    if (e.status === 402) {
      const used = d && d.limit != null ? ` (${d.used ?? "?"}/${d.limit})` : "";
      return `${e.message}${used}. Upgrade the plan on the Subscription page.`;
    }
    if (Array.isArray(d) && d.length) {
      return `${e.message}: ${d.map((x: any) => (x.path ? `${[].concat(x.path).join(".")}: ${x.message}` : x.message ?? String(x))).join(", ")}`;
    }
    if (d && typeof d === "object" && !Array.isArray(d) && d.fieldErrors) {
      const parts = Object.entries(d.fieldErrors as Record<string, string[]>).map(([k, v]) => `${k}: ${v.join(", ")}`);
      if (parts.length) return `${e.message}: ${parts.join("; ")}`;
    }
    return e.message;
  }
  if (e instanceof Error) return e.message;
  return String(e);
}
