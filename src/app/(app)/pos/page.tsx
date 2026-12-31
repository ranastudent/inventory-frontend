"use client";

import { useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { addOrBump, computeTotals, lineTotal, parseSerials, round3, validateLines, type DraftLine } from "@/lib/calc";
import { useWarehouse } from "@/lib/warehouse";
import { errorMessage } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { num } from "@/lib/format";
import { PAYMENT_METHODS, type Paged, type Party, type PaymentMethod, type Product, type Sale } from "@/lib/types";
import { PartyPicker, ProductPicker, type PickerHandle } from "@/components/pickers";
import { CameraScanner } from "@/components/CameraScanner";
import { VoiceSaleButton } from "@/components/VoiceSale";
import { Invoice, printReceipt, usePrintPaper } from "@/components/Invoice";
import { Alert, Button, cn, Modal } from "@/components/ui";
import { Confetti, Mascot } from "@/components/Mascot";
import { useToast } from "@/components/Toast";
import { CouponBox, PrescriptionSelect, quotePrices, useCustomerPoints, type AppliedCoupon } from "@/components/PosExtras";
import { useAuth } from "@/lib/auth";

export default function PosPage() {
  const { t, money } = useI18n();
  const { toast } = useToast();
  const { business } = useAuth();
  const pharmacy = business?.businessType === "PHARMACY";
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [redeem, setRedeem] = useState(false);
  const [rxId, setRxId] = useState("");
  const [lines, setLines] = useState<DraftLine[]>([]);
  const [customer, setCustomer] = useState<Party | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [tendered, setTendered] = useState("");
  const [discount, setDiscount] = useState("");
  const [err, setErr] = useState("");
  const [voiceMsg, setVoiceMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [receipt, setReceipt] = useState<Sale | null>(null);
  const [quick, setQuick] = useState<Product[]>([]);
  const pickerRef = useRef<PickerHandle>(null);
  usePrintPaper("thermal");
  const { warehouseId, current: warehouse } = useWarehouse();

  useEffect(() => {
    api<Paged<Product>>("/api/products", { query: { pageSize: 12 } })
      .then((r) => setQuick(r.items))
      .catch(() => {});
  }, []);

  const points = useCustomerPoints(customer);
  const manualDiscount = num(discount);
  const subtotal = lines.reduce((s, l) => s + lineTotal(l), 0);
  const couponDiscount = coupon?.discount ?? 0;
  const canRedeem = !!points && points.points >= points.minRedeem;
  const pointsDiscount = redeem && canRedeem && points ? Math.min(points.value, Math.max(0, subtotal - manualDiscount - couponDiscount)) : 0;
  // The server applies coupon and points itself; they are added here only to show the right total
  const totals = computeTotals(lines, { discount: manualDiscount + couponDiscount + pointsDiscount, paid: method === "DUE" ? "0" : tendered === "" ? null : tendered });

  // Customers on a price list get their list prices (one quote request per cart change, only for them)
  const priceListId = (customer as (Party & { priceListId?: string | null }) | null)?.priceListId;
  const cartKey = lines.map((l) => `${l.productId}:${l.quantity}`).join("|");
  useEffect(() => {
    if (!customer || !priceListId || !lines.length) return;
    const tm = setTimeout(() => {
      quotePrices(customer.id, lines.map((l) => ({ productId: l.productId, quantity: l.quantity })))
        .then((prices) => prices.size && setLines((ls) => ls.map((l) => (prices.has(l.productId) ? { ...l, price: String(prices.get(l.productId)) } : l))))
        .catch(() => {});
    }, 300);
    return () => clearTimeout(tm);
  }, [customer?.id, priceListId, cartKey]);

  const add = (p: Product, qty = 1) => {
    setErr("");
    setLines((ls) => addOrBump(ls, { id: p.id, name: p.name, unit: p.unit, price: num(p.salePrice), stock: num(p.stock), trackSerial: p.trackSerial }, qty));
  };
  const setQty = (key: string, q: number) => setLines((ls) => (q <= 0 ? ls.filter((l) => l.key !== key) : ls.map((l) => (l.key === key ? { ...l, quantity: String(round3(q)) } : l))));

  const onScan = async (code: string) => {
    try {
      add(await api<Product>("/api/products/lookup", { query: { barcode: code } }));
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) setErr(t("No product with barcode {code}", { code }));
      else setErr(errorMessage(e));
    }
  };

  async function checkout() {
    if (!lines.length) return;
    setErr("");
    if (totals.due > 0 && !customer) return setErr(t("Select a customer for a sale with due (baki)"));
    const v = validateLines(lines);
    if (v) return setErr(t(v));
    setSaving(true);
    try {
      const sale = await api<Sale>("/api/sales", {
        body: {
          customerId: customer?.id ?? null,
          items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity, unitPrice: l.price, ...(l.trackSerial ? { serials: parseSerials(l.serials) } : {}) })),
          ...(warehouseId ? { warehouseId } : {}),
          discount: String(Math.min(manualDiscount, subtotal)),
          ...(coupon ? { couponCode: coupon.code } : {}),
          ...(pointsDiscount > 0 && points ? { redeemPoints: points.points } : {}),
          ...(rxId ? { prescriptionId: rxId } : {}),
          paid: String(totals.paid + totals.change),
          paymentMethod: totals.paid === 0 ? "DUE" : method
        }
      });
      setReceipt(sale);
      toast(t("Sale {no} saved", { no: sale.invoiceNo ?? "" }));
      setLines([]);
      setCustomer(null);
      setTendered("");
      setDiscount("");
      setMethod("CASH");
      setCoupon(null);
      setRedeem(false);
      setRxId("");
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        pickerRef.current?.focus();
      } else if (e.key === "F9") {
        e.preventDefault();
        checkout();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const quickCash = [totals.total, 100, 200, 500, 1000].filter((v, i, a) => v > 0 && a.indexOf(v) === i && v >= totals.total);

  return (
    <div className="-m-4 grid min-h-[calc(100vh-3.5rem)] gap-0 md:-m-6 md:min-h-screen lg:grid-cols-[1fr_380px]">
      <section className="flex flex-col p-4">
        <div className="mb-3 flex items-center gap-2">
          <h1 className="text-lg font-bold">{t("POS")}</h1>
          <span className="hidden text-xs text-slate-500 md:inline">{t("F2: search · F9: checkout")}</span>
          {warehouse && warehouseId && <span className="text-xs text-slate-500">🏬 {warehouse.name}</span>}
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <ProductPicker ref={pickerRef} onPick={(p) => add(p)} autoFocus placeholder={t("Scan barcode or type product name")} />
          </div>
          <Button variant="secondary" onClick={() => setScanOpen(true)} aria-label={t("Scan with camera")}>
            📷
          </Button>
          <VoiceSaleButton
            onAdd={(p, q) => add(p, q)}
            onApply={(a) => {
              if (a.customer) setCustomer(a.customer as Party);
              if (a.method) setMethod(a.method);
              if (a.paid !== undefined) setTendered(String(a.paid));
            }}
            onMessage={(text, ok) => {
              setVoiceMsg(ok ? text : "");
              setErr(ok ? "" : text);
            }}
          />
        </div>
        {voiceMsg && <p className="mt-2 text-xs text-emerald-700">{voiceMsg}</p>}
        {err && (
          <div className="mt-2">
            <Alert>{err}</Alert>
          </div>
        )}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
          {quick.map((p) => (
            <button
              key={p.id}
              onClick={() => add(p)}
              className="rounded-lg border border-slate-200 bg-white p-3 text-left shadow-sm hover:border-emerald-400 active:scale-[0.98]"
            >
              <span className="line-clamp-2 text-sm font-medium">{p.name}</span>
              <span className="mt-1 block text-sm text-emerald-700">{money(p.salePrice)}</span>
            </button>
          ))}
        </div>
      </section>
      <aside className="flex flex-col border-l border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-3">
          <PartyPicker kind="customers" value={customer} onChange={setCustomer} />
        </div>
        <ul className="flex-1 divide-y divide-slate-100 overflow-y-auto" aria-label={t("Cart")}>
          {lines.map((l) => (
            <li key={l.key} className="flex items-center gap-2 px-3 py-2 text-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{l.name}</p>
                <p className="text-xs text-slate-500">
                  {money(l.price)} × {l.quantity}
                </p>
                {l.trackSerial && (
                  <input
                    value={l.serials ?? ""}
                    onChange={(e) => setLines((ls) => ls.map((x) => (x.key === l.key ? { ...x, serials: e.target.value } : x)))}
                    placeholder={t("Serial / IMEI numbers, one per line")}
                    aria-label={`${t("Serial / IMEI")} ${l.name}`}
                    className="mt-1 w-full rounded border border-slate-300 px-1 py-0.5 text-xs"
                  />
                )}
              </div>
              <div className="flex items-center gap-1">
                <button className="h-7 w-7 rounded border border-slate-300" onClick={() => setQty(l.key, num(l.quantity) - 1)} aria-label={t("Decrease")}>
                  −
                </button>
                <input
                  value={l.quantity}
                  onChange={(e) => setLines((ls) => ls.map((x) => (x.key === l.key ? { ...x, quantity: e.target.value } : x)))}
                  className="w-12 rounded border border-slate-300 px-1 py-0.5 text-center tabular-nums"
                  aria-label={t("Qty")}
                  inputMode="decimal"
                />
                <button className="h-7 w-7 rounded border border-slate-300" onClick={() => setQty(l.key, num(l.quantity) + 1)} aria-label={t("Increase")}>
                  +
                </button>
              </div>
              <span className="w-20 text-right tabular-nums">{money(lineTotal(l))}</span>
            </li>
          ))}
          {lines.length === 0 && <li className="p-6 text-center text-sm text-slate-500">{t("Cart is empty")}</li>}
        </ul>
        <div className="space-y-2 border-t border-slate-200 p-3 text-sm">
          <div className="flex items-center justify-between">
            <span>{t("Discount")}</span>
            <input value={discount} onChange={(e) => setDiscount(e.target.value)} inputMode="decimal" aria-label={t("Discount")} className="w-24 rounded border border-slate-300 px-2 py-1 text-right" />
          </div>
          <CouponBox amount={Math.max(0, subtotal - manualDiscount)} coupon={coupon} setCoupon={setCoupon} />
          {canRedeem && points && (
            <label className="flex items-center justify-between gap-2 text-amber-700">
              <span className="flex items-center gap-2">
                <input type="checkbox" checked={redeem} onChange={(e) => setRedeem(e.target.checked)} />⭐ {t("Use {n} points", { n: points.points })}
              </span>
              {pointsDiscount > 0 && <span className="tabular-nums">−{money(pointsDiscount)}</span>}
            </label>
          )}
          {pharmacy && <PrescriptionSelect value={rxId} onChange={setRxId} />}
          <div className="flex justify-between text-xl font-bold">
            <span>{t("Total")}</span>
            <span className="tabular-nums">{money(totals.total)}</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {PAYMENT_METHODS.map((m) => (
              <button
                key={m}
                onClick={() => setMethod(m)}
                className={cn("rounded-md border px-2 py-1.5 text-xs font-medium", method === m ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 text-slate-700")}
              >
                {t(m)}
              </button>
            ))}
          </div>
          {method !== "DUE" && (
            <>
              <div className="flex items-center justify-between">
                <span>{t("Cash received")}</span>
                <input
                  value={tendered}
                  onChange={(e) => setTendered(e.target.value)}
                  placeholder={String(totals.total)}
                  inputMode="decimal"
                  aria-label={t("Cash received")}
                  className="w-28 rounded border border-slate-300 px-2 py-1 text-right"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {quickCash.map((v) => (
                  <button key={v} onClick={() => setTendered(String(v))} className="rounded border border-slate-300 px-2 py-0.5 text-xs">
                    {money(v)}
                  </button>
                ))}
              </div>
            </>
          )}
          {totals.change > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>{t("Change to return")}</span>
              <span className="font-semibold tabular-nums">{money(totals.change)}</span>
            </div>
          )}
          {totals.due > 0 && (
            <div className="flex justify-between text-rose-600">
              <span>{t("Due")}</span>
              <span className="font-semibold tabular-nums">{money(totals.due)}</span>
            </div>
          )}
          <Button className="w-full py-3 text-base" onClick={checkout} loading={saving} disabled={!lines.length}>
            {t("Checkout")} · {money(totals.total)}
          </Button>
        </div>
      </aside>
      <CameraScanner open={scanOpen} onClose={() => setScanOpen(false)} onCode={onScan} />
      <Modal open={!!receipt} onClose={() => setReceipt(null)} title={t("Sale complete")}>
        {receipt && (
          <div>
            <div className="no-print relative mb-3 flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-emerald-50 to-amber-50 py-2">
              <Confetti />
              <Mascot mood="celebrate" size={72} label={t("Sathi celebrates the sale")} className="text-slate-900" />
              <p className="text-lg font-bold text-emerald-800">{t("Sale complete")} 🎉</p>
            </div>
            <div className="receipt-print">
              <Invoice doc={receipt} kind="sale" size="thermal" />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setReceipt(null)}>
                {t("New sale")}
              </Button>
              <Button onClick={printReceipt}>🖨️ {t("Print receipt")}</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
