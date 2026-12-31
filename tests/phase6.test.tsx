import { describe, expect, it } from "vitest";
import { navItems, visibleNav } from "@/components/nav";
import { FEATURE_LABEL } from "@/lib/plan";
import { bn, dynamicKeys } from "@/lib/bn";

describe("backend phase 5-6 screens", () => {
  it("adds the new pages to the menu with the right roles", () => {
    const owner = visibleNav("OWNER").map((i) => i.href);
    for (const href of ["/purchase-orders", "/stock-counts", "/cashbook", "/installments", "/coupons", "/price-lists", "/labels", "/security", "/developer"]) {
      expect(owner).toContain(href);
    }
    const staff = visibleNav("STAFF").map((i) => i.href);
    expect(staff).not.toContain("/purchase-orders");
    expect(staff).not.toContain("/developer");
    expect(staff).toContain("/security");
    expect(staff).toContain("/stock-counts");
  });

  it("shows the pharmacy page only in pharmacy mode", () => {
    expect(visibleNav("OWNER").some((i) => i.href === "/pharmacy")).toBe(false);
    expect(visibleNav("OWNER", undefined, { pharmacy: true }).some((i) => i.href === "/pharmacy")).toBe(true);
  });

  it("every menu section and plan feature has a Bangla label", () => {
    const sections = navItems.map((i) => i.section).filter(Boolean) as string[];
    for (const k of [...sections, ...Object.values(FEATURE_LABEL)]) {
      expect(dynamicKeys).toContain(k);
      expect(bn[k]).toBeTruthy();
    }
  });
});
