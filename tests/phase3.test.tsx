import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { parseSerials, validateLines, type DraftLine } from "@/lib/calc";
import { cleanMapping } from "@/lib/files";
import { navItems, visibleNav } from "@/components/nav";
import { DueReminderButton } from "@/components/SmsSettings";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const line = (p: Partial<DraftLine>): DraftLine => ({ key: "k", productId: "p", name: "Phone", unit: "pcs", quantity: "2", price: "100", ...p });

describe("serial helpers", () => {
  it("splits serials on newlines, commas and spaces and removes duplicates", () => {
    expect(parseSerials("A1\nA2, A3;A1  A4")).toEqual(["A1", "A2", "A3", "A4"]);
    expect(parseSerials(undefined)).toEqual([]);
  });

  it("requires one serial per unit for serial-tracked lines", () => {
    expect(validateLines([line({ trackSerial: true, serials: "X1" })])).toBe("Enter one serial/IMEI per unit");
    expect(validateLines([line({ trackSerial: true, serials: "X1\nX2" })])).toBeNull();
    expect(validateLines([line({})])).toBeNull();
  });
});

describe("import mapping", () => {
  it("drops unmapped columns before sending", () => {
    expect(cleanMapping({ name: "Item", sku: "", salePrice: "MRP" })).toEqual({ name: "Item", salePrice: "MRP" });
  });
});

describe("phase 3 navigation", () => {
  it("shows warehouse and expiry pages to staff but keeps manager tools hidden", () => {
    const staff = visibleNav("STAFF").map((i) => i.href);
    expect(staff).toContain("/warehouses");
    expect(staff).toContain("/expiry");
    expect(staff).not.toContain("/alerts");
    expect(staff).not.toContain("/import");
    const manager = visibleNav("MANAGER", navItems).map((i) => i.href);
    expect(manager).toEqual(expect.arrayContaining(["/transfers", "/alerts", "/scan-invoice", "/import", "/serials"]));
  });
});

describe("DueReminderButton", () => {
  it("explains when the SMS was only logged because no gateway is set up", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async () => new Response(JSON.stringify({ to: "017", message: "x", provider: "log", delivered: false }), { status: 201, headers: { "Content-Type": "application/json" } }));
    render(<DueReminderButton customerId="c1" />);
    fireEvent.click(screen.getByRole("button", { name: /Send due reminder/ }));
    await waitFor(() => expect(screen.getByText(/SMS gateway not set up yet/)).toBeTruthy());
    expect(String(fetchMock.mock.calls[0][0])).toContain("/api/sms/due-reminder/c1");
  });
});

import { parseVoiceSale } from "@/lib/voice";

describe("voice sale parsing", () => {
  it("reads Bangla number words, Bangla digits and units", () => {
    expect(parseVoiceSale("দুইটা মিনিকেট চাল")).toEqual([{ query: "মিনিকেট চাল", quantity: 2 }]);
    expect(parseVoiceSale("চিনি ২ কেজি আর ডাল ১")).toEqual([
      { query: "চিনি", quantity: 2 },
      { query: "ডাল", quantity: 1 }
    ]);
    expect(parseVoiceSale("৩টা সাবান")).toEqual([{ query: "সাবান", quantity: 3 }]);
    expect(parseVoiceSale("3kg sugar, two soap")).toEqual([
      { query: "sugar", quantity: 3 },
      { query: "soap", quantity: 2 }
    ]);
    expect(parseVoiceSale("আধা কেজি পেঁয়াজ")).toEqual([{ query: "পেঁয়াজ", quantity: 0.5 }]);
    expect(parseVoiceSale("ডিম")).toEqual([{ query: "ডিম", quantity: 1 }]);
  });
});
