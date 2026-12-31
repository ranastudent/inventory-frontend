import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ApiError } from "@/lib/api";
import { groupBySupplier, isAiLimit, isAiNotConfigured, normalizeSuggestions } from "@/lib/ai";
import { saveDraftPurchase, takeDraftPurchase, toDraftLines } from "@/lib/drafts";
import { exportPdf } from "@/lib/export";
import { AiSummaryCard, AssistantPanel } from "@/components/ai";
import { ReturnForm } from "@/components/ReturnForm";
import type { Sale } from "@/lib/types";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function respond(status: number, body: unknown) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
}

describe("AI helpers", () => {
  it("detects the 503 'not configured' answer", () => {
    expect(isAiNotConfigured(new ApiError(503, "AI is not configured"))).toBe(true);
    expect(isAiNotConfigured(new ApiError(500, "boom"))).toBe(false);
    expect(isAiLimit(new ApiError(429, "limit"))).toBe(true);
  });

  it("flattens backend reorder drafts and regroups them by supplier", () => {
    const rows = normalizeSuggestions({
      drafts: [
        { supplierId: "s1", supplierName: "Rahman", lines: [{ productId: "p1", name: "Sugar", unit: "kg", stock: "2", quantity: "18", unitCost: "110", daysOfStockLeft: "1.5", reason: "low" }] },
        { supplierId: null, supplierName: null, lines: [{ productId: "p2", name: "Salt", stock: "0", quantity: "10", unitCost: "40" }] }
      ]
    });
    expect(rows[0]).toMatchObject({ productId: "p1", supplierId: "s1", supplierName: "Rahman", suggestedQty: 18, daysLeft: 1.5 });
    const groups = groupBySupplier(rows);
    expect(groups.map((g) => [g.supplierId, g.lines.length])).toEqual([["s1", 1], [null, 1]]);
  });

  it("normalizes reorder suggestions from different shapes", () => {
    const rows = normalizeSuggestions({
      items: [
        { productId: "p1", name: "Sugar", stock: "2.000", suggestedQty: "20", unitCost: "110.00", reason: "Sells 3/day" },
        { product: { id: "p2", name: "Salt", stock: "1", costPrice: "40" }, quantity: 5 }
      ]
    });
    expect(rows).toEqual([
      expect.objectContaining({ productId: "p1", name: "Sugar", stock: 2, suggestedQty: 20, unitCost: 110, reason: "Sells 3/day" }),
      expect.objectContaining({ productId: "p2", name: "Salt", stock: 1, suggestedQty: 5, unitCost: 40 })
    ]);
  });
});

describe("draft purchase hand-off", () => {
  it("is read once", () => {
    saveDraftPurchase({ supplierId: "s1", lines: [{ productId: "p1", name: "Sugar", unit: "kg", quantity: "20", price: "110" }] });
    const d = takeDraftPurchase();
    expect(d?.supplierId).toBe("s1");
    expect(toDraftLines(d!)[0]).toMatchObject({ productId: "p1", quantity: "20" });
    expect(takeDraftPurchase()).toBeNull();
  });
});

describe("PDF export", () => {
  it("writes an escaped print page", () => {
    const write = vi.fn();
    vi.spyOn(window, "open").mockReturnValue({ document: { open: vi.fn(), write, close: vi.fn() } } as unknown as Window);
    expect(exportPdf("Report <1>", ["Name"], [["চাল & ডাল"]])).toBe(true);
    const html = write.mock.calls[0][0] as string;
    expect(html).toContain("Report &lt;1&gt;");
    expect(html).toContain("চাল &amp; ডাল");
    expect(html).toContain("window.print()");
  });
});

describe("AI components", () => {
  it("assistant shows a friendly message when AI is not configured", async () => {
    respond(503, { error: "AI is not configured" });
    render(<AssistantPanel />);
    fireEvent.click(screen.getByRole("button", { name: "AI assistant" }));
    fireEvent.change(screen.getByLabelText("Type your question…"), { target: { value: "আজ কত বিক্রি?" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send" }));
    });
    expect(await screen.findByText("AI not configured")).toBeTruthy();
  });

  it("assistant shows the reply", async () => {
    respond(200, { reply: "আজ ৳৫,০০০ বিক্রি হয়েছে" });
    render(<AssistantPanel />);
    fireEvent.click(screen.getByRole("button", { name: "AI assistant" }));
    fireEvent.change(screen.getByLabelText("Type your question…"), { target: { value: "sales today?" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send" }));
    });
    expect(await screen.findByText("আজ ৳৫,০০০ বিক্রি হয়েছে")).toBeTruthy();
  });

  it("daily summary card renders the summary", async () => {
    respond(200, { summary: "Good day: 12 sales." });
    render(<AiSummaryCard />);
    expect(await screen.findByText("Good day: 12 sales.")).toBeTruthy();
  });
});

describe("ReturnForm", () => {
  const sale: Sale = {
    id: "s1",
    invoiceNo: "INV-1",
    date: "2026-12-31T00:00:00Z",
    subtotal: "160",
    discount: "0",
    vat: "0",
    total: "160",
    paid: "160",
    due: "0",
    paymentMethod: "CASH",
    items: [{ id: "i1", productId: "p1", product: { id: "p1", name: "Rice", sku: "S1", unit: "pcs" }, quantity: "2", unitPrice: "80", total: "160" }]
  };

  it("blocks returning more than sold and posts valid returns", async () => {
    const fetchMock = respond(201, { id: "r1" });
    const onDone = vi.fn();
    render(<ReturnForm kind="sale" doc={sale} onDone={onDone} onCancel={() => {}} />);
    const input = screen.getByLabelText("Return qty Rice");
    fireEvent.change(input, { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Save return" }));
    expect(await screen.findByText("Cannot return more than was sold")).toBeTruthy();
    fireEvent.change(input, { target: { value: "1" } });
    expect(screen.getByText("৳80.00")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save return" }));
    });
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/api/sale-returns");
    expect(JSON.parse(String(init.body))).toEqual({ saleId: "s1", items: [{ saleItemId: "i1", quantity: "1" }], refundMethod: "CASH", note: null });
  });
});
