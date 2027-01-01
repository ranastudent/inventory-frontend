import { backend, BackendWakingError, WAKING_STATUSES } from "./backend";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

const TOKEN_KEY = "inv_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown
  ) {
    super(message);
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

export function buildUrl(path: string, query?: Query): string {
  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

export async function api<T = any>(
  path: string,
  options: { method?: string; body?: unknown; query?: Query; raw?: boolean } = {},
  /** Internal: true for the one automatic retry of a GET after the backend woke up. */
  retried = false
): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  const method = (options.method ?? (options.body !== undefined ? "POST" : "GET")).toUpperCase();
  const isGet = method === "GET";

  // While the backend is known to be waking, hold GETs until it is ready instead of piling up requests.
  if (isGet && !retried && backend.get().phase === "waking") await backend.whenReady();

  // The backend looks asleep (Render free plan): GETs wait for it and retry once; writes are not
  // resent automatically because we cannot know whether they reached the server.
  const asleep = async (): Promise<T> => {
    backend.markWaking();
    if (isGet && !retried) {
      await backend.whenReady();
      return api<T>(path, options, true);
    }
    throw new BackendWakingError();
  };

  let res: Response;
  try {
    res = await fetch(buildUrl(path, options.query), {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined
    });
  } catch (e) {
    if ((e as Error)?.name === "AbortError") throw e;
    return asleep();
  }

  if (res.status === 401 && token && typeof window !== "undefined" && !path.startsWith("/api/auth/login") && !path.startsWith("/api/auth/google")) {
    setToken(null);
    if (!window.location.pathname.startsWith("/login")) window.location.href = "/login";
  }
  const text = options.raw ? "" : await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  // Render's proxy answers 502/503/504 with its own page while the service starts; our API always
  // sends JSON with an `error` field, so a JSON error is a real answer from the app.
  if (WAKING_STATUSES.has(res.status) && !(data && typeof data === "object" && "error" in data)) {
    if (options.raw) backend.markWaking();
    else return asleep();
  } else {
    backend.markReady();
  }
  if (options.raw) return res as unknown as T;
  if (text && data === null) throw new ApiError(res.status, `Request failed (${res.status})`);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `Request failed (${res.status})`, data?.details);
  return data as T;
}

/** Downloads a file endpoint (CSV/PDF) with the auth header and saves it. */
export async function downloadApi(path: string, query?: Query, fallbackName = "download") {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(buildUrl(path, query), { headers });
  if (!res.ok) {
    let msg = `Download failed (${res.status})`;
    try {
      msg = (await res.json()).error ?? msg;
    } catch {
      /* not JSON */
    }
    throw new ApiError(res.status, msg);
  }
  const cd = res.headers.get("Content-Disposition") ?? "";
  const name = /filename="?([^";]+)"?/.exec(cd)?.[1] ?? fallbackName;
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** POSTs JSON to a file endpoint (e.g. a label PDF) and saves the response. */
export async function downloadPost(path: string, body: unknown, fallbackName = "download"): Promise<Response> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(buildUrl(path), { method: "POST", headers, body: JSON.stringify(body) });
  if (!res.ok) {
    let msg = `Download failed (${res.status})`;
    try {
      msg = (await res.json()).error ?? msg;
    } catch {
      /* not JSON */
    }
    throw new ApiError(res.status, msg);
  }
  const cd = res.headers.get("Content-Disposition") ?? "";
  const name = /filename="?([^";]+)"?/.exec(cd)?.[1] ?? fallbackName;
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return res;
}
