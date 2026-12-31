import { describe, expect, it } from "vitest";
import { toCsv } from "@/lib/download";
import { pick, rowsOf } from "@/lib/pick";
import { visibleNav } from "@/components/nav";
import { errorMessage } from "@/lib/hooks";
import { ApiError } from "@/lib/api";

describe("csv", () => {
  it("quotes commas, quotes and newlines and adds a BOM", () => {
    const csv = toCsv([["a", 'he said "hi"', "x,y"], [1, null, "line\nbreak"]]);
    expect(csv).toBe('\uFEFFa,"he said ""hi""","x,y"\r\n1,,"line\nbreak"');
  });
});

describe("pick / rowsOf", () => {
  it("reads the first defined path", () => {
    expect(pick({ today: { sales: "5" } }, "todaySales", "today.sales")).toBe("5");
    expect(pick({}, "a.b")).toBeUndefined();
  });
  it("finds rows in arrays or common keys", () => {
    expect(rowsOf([1, 2])).toEqual([1, 2]);
    expect(rowsOf({ items: [3] })).toEqual([3]);
    expect(rowsOf({ daily: [4] }, "daily")).toEqual([4]);
    expect(rowsOf(null)).toEqual([]);
  });
});

describe("navigation", () => {
  it("hides owner-only and manager pages from staff", () => {
    const staff = visibleNav("STAFF").map((i) => i.href);
    expect(staff).toContain("/sales");
    expect(staff).not.toContain("/users");
    expect(staff).not.toContain("/purchases");
    expect(visibleNav("MANAGER").map((i) => i.href)).toContain("/activity");
    expect(visibleNav("MANAGER").map((i) => i.href)).not.toContain("/users");
    expect(visibleNav("OWNER").map((i) => i.href)).toContain("/users");
  });
});

describe("errorMessage", () => {
  it("includes zod-style validation details", () => {
    const e = new ApiError(400, "Validation failed", [{ path: ["items", 0, "quantity"], message: "Must be greater than zero" }]);
    expect(errorMessage(e)).toBe("Validation failed: items.0.quantity: Must be greater than zero");
  });
});
