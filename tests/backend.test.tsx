import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { BackendWakingError, countdown, createBackendStore } from "@/lib/backend";

const ok = () => new Response('{"status":"ok"}', { status: 200 });
const gateway = () => new Response("<html>starting</html>", { status: 503 });
/** A fetch that never settles unless aborted (Render holding the request while it boots). */
const hang = (_url: RequestInfo | URL, init?: RequestInit) =>
  new Promise<Response>((_, reject) => init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError"))));

describe("backend status store", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("goes straight to ready (no waking) when /health answers fast", async () => {
    const fetchImpl = vi.fn(async () => ok());
    const s = createBackendStore({ healthUrl: "/health", fetchImpl, now: () => Date.now() });
    s.start();
    await vi.advanceTimersByTimeAsync(0);
    expect(s.get()).toEqual({ phase: "ready", wakingSince: null, readyCount: 0 });
    expect(fetchImpl).toHaveBeenCalledWith("/health", expect.objectContaining({ cache: "no-store" }));
    s.stop();
  });

  it("unknown → waking after a 2.5 s timeout, retries every 3 s, then ready", async () => {
    let n = 0;
    const fetchImpl = vi.fn((u: RequestInfo | URL, i?: RequestInit) => (++n < 3 ? hang(u, i) : Promise.resolve(ok())));
    const s = createBackendStore({ healthUrl: "/health", fetchImpl: fetchImpl as typeof fetch, now: () => Date.now() });
    const seen: string[] = [];
    s.subscribe(() => seen.push(s.get().phase));
    s.start();
    await vi.advanceTimersByTimeAsync(2499);
    expect(s.get().phase).toBe("unknown");
    await vi.advanceTimersByTimeAsync(1);
    expect(s.get().phase).toBe("waking");
    expect(s.get().wakingSince).not.toBeNull();
    await vi.advanceTimersByTimeAsync(3000 + 2500); // second ping times out too
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(3000); // third ping answers
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(s.get()).toMatchObject({ phase: "ready", wakingSince: null, readyCount: 1 });
    expect(seen).toEqual(["waking", "ready"]);
    s.stop();
  });

  it("treats 502/503/504 and network errors as asleep", async () => {
    const replies: (() => Response | Promise<Response>)[] = [gateway, () => Promise.reject(new TypeError("Failed to fetch")), () => new Response("", { status: 502 }), ok];
    const fetchImpl = vi.fn(async () => replies.shift()!());
    const s = createBackendStore({ healthUrl: "/health", fetchImpl, now: () => Date.now() });
    s.start();
    await vi.advanceTimersByTimeAsync(0);
    expect(s.get().phase).toBe("waking");
    await vi.advanceTimersByTimeAsync(9000);
    expect(s.get().phase).toBe("ready");
    expect(fetchImpl).toHaveBeenCalledTimes(4);
    s.stop();
  });

  it("marks down after 120 s, rejects waiters, and recovers to ready later", async () => {
    let up = false;
    const fetchImpl = vi.fn(async () => (up ? ok() : gateway()));
    const s = createBackendStore({ healthUrl: "/health", fetchImpl, now: () => Date.now() });
    s.start();
    await vi.advanceTimersByTimeAsync(0);
    const waiting = s.whenReady();
    const caught = waiting.catch((e) => e);
    await vi.advanceTimersByTimeAsync(120_000);
    expect(s.get().phase).toBe("down");
    expect(await caught).toBeInstanceOf(BackendWakingError);
    up = true;
    await vi.advanceTimersByTimeAsync(10_000);
    expect(s.get()).toMatchObject({ phase: "ready", readyCount: 1 });
    s.stop();
  });

  it("markWaking from an API failure starts pinging; whenReady resolves on 200", async () => {
    let up = false;
    const fetchImpl = vi.fn(async () => (up ? ok() : gateway()));
    const s = createBackendStore({ healthUrl: "/health", fetchImpl, now: () => Date.now() });
    s.markReady();
    expect(s.get().phase).toBe("ready");
    s.markWaking();
    expect(s.get().phase).toBe("waking");
    const done = vi.fn();
    s.whenReady().then(done);
    await vi.advanceTimersByTimeAsync(0);
    expect(done).not.toHaveBeenCalled();
    up = true;
    await vi.advanceTimersByTimeAsync(3000);
    expect(done).toHaveBeenCalled();
    expect(s.get().readyCount).toBe(1);
    s.stop();
  });
});

describe("countdown", () => {
  it("counts down from 60 s and then says overdue while elapsed keeps counting", () => {
    expect(countdown(0)).toEqual({ elapsed: 0, remaining: 60, overdue: false });
    expect(countdown(18_400)).toEqual({ elapsed: 18, remaining: 42, overdue: false });
    expect(countdown(60_000)).toEqual({ elapsed: 60, remaining: 0, overdue: true });
    expect(countdown(75_900)).toEqual({ elapsed: 75, remaining: 0, overdue: true });
  });
});

describe("api() while the backend wakes", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  async function setup(apiReplies: (() => Response | Promise<Response>)[]) {
    let healthUp = false;
    const calls: string[] = [];
    const fetchMock = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      const u = String(url);
      if (u.endsWith("/health")) return healthUp ? ok() : gateway();
      calls.push(`${init?.method ?? "GET"} ${u}`);
      return apiReplies.shift()!();
    });
    vi.stubGlobal("fetch", fetchMock);
    const { api } = await import("@/lib/api");
    const { backend, BackendWakingError: WakingError } = await import("@/lib/backend");
    return { api, backend, calls, WakingError, wake: () => (healthUp = true) };
  }

  it("retries a GET once the backend is ready", async () => {
    const { api, backend, calls, wake } = await setup([() => Promise.reject(new TypeError("Failed to fetch")), () => new Response('{"items":[1]}', { status: 200 })]);
    const p = api<{ items: number[] }>("/api/products");
    await vi.advanceTimersByTimeAsync(0);
    expect(backend.get().phase).toBe("waking");
    expect(calls).toHaveLength(1);
    wake();
    await vi.advanceTimersByTimeAsync(3000);
    await expect(p).resolves.toEqual({ items: [1] });
    expect(calls).toHaveLength(2);
    expect(backend.get().phase).toBe("ready");
    backend.stop();
  });

  it("holds a GET made during waking until ready, then sends it once", async () => {
    const { api, backend, calls, wake } = await setup([() => new Response('{"ok":true}', { status: 200 })]);
    backend.markWaking();
    const p = api("/api/dashboard");
    await vi.advanceTimersByTimeAsync(0);
    expect(calls).toHaveLength(0);
    wake();
    await vi.advanceTimersByTimeAsync(3000);
    await expect(p).resolves.toEqual({ ok: true });
    expect(calls).toHaveLength(1);
    backend.stop();
  });

  it("does not resend a POST; throws BackendWakingError instead", async () => {
    const { api, backend, calls, WakingError } = await setup([() => new Response("<html>502</html>", { status: 502 })]);
    const p = api("/api/sales", { body: { x: 1 } });
    const caught = p.catch((e) => e);
    await vi.advanceTimersByTimeAsync(0);
    expect(await caught).toBeInstanceOf(WakingError);
    expect(calls).toEqual([expect.stringMatching(/^POST .*\/api\/sales$/)]);
    expect(backend.get().phase).toBe("waking");
    backend.stop();
  });

  it("a JSON 503 from the app itself is a normal error, not a cold start", async () => {
    const { api, backend } = await setup([() => new Response('{"error":"AI is unavailable"}', { status: 503 })]);
    await expect(api("/api/ai/ask", { body: {} })).rejects.toMatchObject({ status: 503, message: "AI is unavailable" });
    expect(backend.get().phase).toBe("ready");
    backend.stop();
  });
});

describe("waking banner", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  it("shows nothing until waking, then the explanation and a live countdown, in Bangla too", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn(async () => gateway()));
    const { backend } = await import("@/lib/backend");
    const { BackendBanner } = await import("@/components/BackendStatus");
    const { I18nProvider } = await import("@/lib/i18n");
    window.localStorage.setItem("inv_lang", "bn");
    const { container } = render(
      <I18nProvider>
        <BackendBanner />
      </I18nProvider>
    );
    expect(container.textContent).toBe("");
    await act(async () => backend.markWaking());
    expect(screen.getByTestId("backend-banner").textContent).toContain("Render-এর ফ্রি প্ল্যানে");
    await act(async () => vi.advanceTimersByTime(5000));
    expect(screen.getByTestId("waking-countdown").textContent).toMatch(/আর প্রায় 5\d সেকেন্ড/);
    await act(async () => backend.markReady());
    expect(container.textContent).toBe("");
    backend.stop();
    window.localStorage.clear();
    vi.useRealTimers();
  });
});
