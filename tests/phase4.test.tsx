import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { ApiError } from "@/lib/api";
import { errorMessage } from "@/lib/hooks";
import { usageOf, usedShare, type MyPlan } from "@/lib/plan";
import { visibleNav } from "@/components/nav";
import { ForecastChart } from "@/components/ForecastChart";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("plan helpers", () => {
  const p: MyPlan = { plan: "FREE", effectivePlan: "FREE", planExpiresAt: null, expired: false, limits: { products: 100, aiPerDay: 5, users: null }, usage: { products: 25, aiToday: 5 } };
  it("reads usage, mapping the AI limit to today's AI count", () => {
    expect(usageOf(p, "products")).toBe(25);
    expect(usageOf(p, "aiPerDay")).toBe(5);
    expect(usageOf(p, "warehouses")).toBe(0);
  });
  it("computes the share used, null for unlimited", () => {
    expect(usedShare(25, 100)).toBe(0.25);
    expect(usedShare(150, 100)).toBe(1);
    expect(usedShare(3, null)).toBeNull();
  });
});

describe("plan limit errors", () => {
  it("explains a 402 with the numbers and where to upgrade", () => {
    const msg = errorMessage(new ApiError(402, "Product limit reached", { plan: "FREE", limit: 100, used: 100, key: "products" }));
    expect(msg).toContain("(100/100)");
    expect(msg).toContain("Subscription");
  });
});

describe("super admin navigation", () => {
  it("is hidden unless the server confirms super admin access", () => {
    expect(visibleNav("OWNER").some((i) => i.href === "/admin")).toBe(false);
    expect(visibleNav("OWNER", undefined, { superadmin: true }).some((i) => i.href === "/admin")).toBe(true);
    expect(visibleNav("STAFF").map((i) => i.href)).toEqual(expect.arrayContaining(["/shipments", "/chat", "/forecast"]));
    expect(visibleNav("STAFF").some((i) => i.href === "/plan")).toBe(false);
  });
});

describe("ForecastChart", () => {
  it("draws history, forecast and the likely range", () => {
    const { container } = render(
      <ForecastChart
        history={[
          { date: "2026-12-01", units: 2 },
          { date: "2026-12-02", units: 4 }
        ]}
        days={[
          { date: "2026-12-03", units: 3, low: 1, high: 5 },
          { date: "2026-12-04", units: 3.5, low: 1.5, high: 5.5 }
        ]}
      />
    );
    expect(container.querySelectorAll("path").length).toBe(3);
    expect(container.textContent).toContain("2026-12-04");
  });
});
