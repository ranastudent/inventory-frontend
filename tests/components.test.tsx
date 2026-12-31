import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ProductPicker } from "@/components/pickers";
import { Invoice } from "@/components/Invoice";
import { TradeForm } from "@/components/TradeForm";
import type { Sale } from "@/lib/types";
import { AuthProvider } from "@/lib/auth";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const product = { id: "p1", name: "Rice 1kg", sku: "SKU-1", barcode: "8901234", unit: "pcs", salePrice: "80.00", costPrice: "70.00", stock: "10", reorderLevel: "2", active: true, lowStock: false };

function mockFetch(handler: (url: string, init?: RequestInit) => unknown) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input: any, init?: any) => {
    const body = handler(String(input), init);
    return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
  });
}

describe("ProductPicker", () => {
  it("adds a product immediately when a scanner types its barcode and presses Enter", async () => {
    mockFetch((url) => (url.includes("q=8901234") ? { items: [product], total: 1, page: 1, pageSize: 10 } : { items: [], total: 0, page: 1, pageSize: 10 }));
    const onPick = vi.fn();
    render(<ProductPicker onPick={onPick} />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "8901234" } });
    await act(async () => {
      fireEvent.keyDown(input, { key: "Enter" });
    });
    await waitFor(() => expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ id: "p1" })));
    expect((input as HTMLInputElement).value).toBe("");
  });
});

describe("TradeForm", () => {
  it("builds a sale request with items, VAT and payment", async () => {
    const calls: { url: string; body?: any }[] = [];
    mockFetch((url, init) => {
      calls.push({ url, body: init?.body ? JSON.parse(String(init.body)) : undefined });
      if (url.includes("/api/products")) return { items: [product], total: 1, page: 1, pageSize: 10 };
      if (url.includes("/api/sales")) return { id: "s1" };
      return { items: [], total: 0, page: 1, pageSize: 10 };
    });
    const onSaved = vi.fn();
    render(<TradeForm<Sale> mode="sale" onSaved={onSaved} />);
    const search = screen.getByRole("textbox", { name: "Search product" });
    fireEvent.change(search, { target: { value: "8901234" } });
    await act(async () => {
      fireEvent.keyDown(search, { key: "Enter" });
    });
    await screen.findByText("Rice 1kg");
    fireEvent.change(screen.getByLabelText("Qty"), { target: { value: "2" } });
    fireEvent.change(screen.getByLabelText("VAT (%)"), { target: { value: "5" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Complete sale" }));
    });
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    const post = calls.find((c) => c.url.endsWith("/api/sales"));
    expect(post?.body).toMatchObject({ customerId: null, items: [{ productId: "p1", quantity: "2", unitPrice: "80" }], vat: "8", paid: "168", paymentMethod: "CASH" });
  });

  it("requires a customer when the sale has due", async () => {
    mockFetch(() => ({ items: [product], total: 1, page: 1, pageSize: 10 }));
    render(<TradeForm<Sale> mode="sale" onSaved={() => {}} />);
    const search = screen.getByRole("textbox", { name: "Search product" });
    fireEvent.change(search, { target: { value: "8901234" } });
    await act(async () => {
      fireEvent.keyDown(search, { key: "Enter" });
    });
    await screen.findByText("Rice 1kg");
    fireEvent.change(screen.getByLabelText("Paid"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Complete sale" }));
    expect(await screen.findByText("Select a customer for a sale with due (baki)")).toBeTruthy();
  });
});

describe("Invoice", () => {
  it("renders sale lines and totals", () => {
    const sale: Sale = {
      id: "s1",
      invoiceNo: "INV-000001",
      date: "2026-12-31T10:00:00.000Z",
      subtotal: "160.00",
      discount: "0",
      vat: "8.00",
      total: "168.00",
      paid: "100.00",
      due: "68.00",
      paymentMethod: "BKASH",
      customer: { id: "c1", name: "Karim", balanceDue: "68" },
      items: [{ productId: "p1", product: { id: "p1", name: "Rice 1kg", sku: "SKU-1", unit: "pcs" }, quantity: "2", unitPrice: "80.00", total: "160.00" }],
      business: { name: "Rahim Store", phone: "01700000000" }
    };
    render(
      <AuthProvider>
        <Invoice doc={sale} kind="sale" size="thermal" />
      </AuthProvider>
    );
    expect(screen.getByText("Rahim Store")).toBeTruthy();
    expect(screen.getByText("#INV-000001")).toBeTruthy();
    expect(screen.getByText("Paid (BKASH)")).toBeTruthy();
    expect(screen.getByText("৳68.00")).toBeTruthy();
  });
});
