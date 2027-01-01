import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, OPTIONS } from "@/app/api/ping/route";

afterEach(() => vi.unstubAllGlobals());

describe("/api/ping", () => {
  it("answers ok with open CORS and no caching, for the home site's wake-up check", async () => {
    const res = await GET(new Request("http://x/api/ping"));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("ok");
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(OPTIONS().status).toBe(204);
  });

  it("with ?api=1 also reports whether the backend answers", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 200 })));
    expect(await (await GET(new Request("http://x/api/ping?api=1"))).json()).toEqual({ web: true, api: true });
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("asleep"))));
    const res = await GET(new Request("http://x/api/ping?api=1"));
    expect(await res.json()).toEqual({ web: true, api: false });
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
  });
});
