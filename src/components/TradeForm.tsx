"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { computeTotals, lineTotal, validateLines, addOrBump, parseSerials, type DraftLine } from "@/lib/calc";
import { useWarehouse } from "@/lib/warehouse";
import { errorMessage } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { num } from "@/lib/format";
import { PAYMENT_METHODS, type Party, type PaymentMethod, type Product } from "@/lib/types";
import { PartyPicker, ProductPicker, type PickerHandle } from "./pickers";
import { Alert, Button, Card, Input, Select } from "./ui";

/**
 * Multi-line sale or purchase entry: product search (keyboard-wedge barcode scanners work),
 * quantities, prices, discount, VAT (sales), paid/due and payment method.
 */
export function TradeForm<T extends { id: string }>({
  mode,
  onSaved,
  initialLines,
  initialNote,
  initialParty,
  headerExtra
}: {
  mode: "sale" | "purchase";
  onSaved: (doc: T) => void;
  initialLines?: DraftLine[];
  initialNote?: string | null;
  initialParty?: Party | null;
  headerExtra?: React.ReactNode;
}) {
  const { t, money } = useI18n();
  const sale = mode === "sale";
  const [lines, setLines] = useState<DraftLine[]>(initialLines ?? []);
  const [party, setParty] = useState<Party | null>(initialParty ?? null);
  const [discount, setDiscount] = useState("");
  const [vat, setVat] = useState("");
  const [vatPercent, setVatPercent] = useState(true);
  const [paid, setPaid] = useState<string>("");
  const [paidTouched, setPaidTouched] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [note, setNote] = useState(initialNote ?? "");
  const [date, setDate] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const pickerRef = useRef<PickerHandle>(null);
  const { warehouseId, current: warehouse } = useWarehouse();

  // Default VAT % from business settings (Phase 2)
  useEffect(() => {
    if (!sale) return;
    api<{ vatPercent?: string | number | null }>("/api/settings")
      .then((s) => {
        if (s?.vatPercent && num(s.vatPercent) > 0) setVat((v) => (v === "" ? String(num(s.vatPercent)) : v));
      })
      .catch(() => {});
  }, []);

  const effectivePaid = method === "DUE" ? "0" : paidTouched ? paid : null;
  const totals = computeTotals(lines, { discount, vat: sale ? vat : 0, vatPercent, paid: effectivePaid });

  const onPick = (p: Product) =>
    setLines((ls) =>
      addOrBump(ls, { id: p.id, name: p.name, unit: p.unit, price: num(sale ? p.salePrice : p.costPrice), stock: num(p.stock), trackBatch: p.trackBatch, trackSerial: p.trackSerial })
    );
  const update = (key: string, patch: Partial<DraftLine>) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const remove = (key: string) => setLines((ls) => ls.filter((l) => l.key !== key));

  async function submit() {
    setErr("");
    const v = validateLines(lines);
    if (v) return setErr(t(v));
    if (totals.due > 0 && !party) return setErr(sale ? t("Select a customer for a sale with due (baki)") : t("Select a supplier for a purchase with due"));
    setSaving(true);
    try {
      const body = sale
        ? {
            customerId: party?.id ?? null,
            items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity, unitPrice: l.price, ...(l.trackSerial ? { serials: parseSerials(l.serials) } : {}) })),
            ...(warehouseId ? { warehouseId } : {}),
            discount: String(totals.discount),
            vat: String(totals.vat),
            paid: String(totals.paid),
            paymentMethod: totals.paid === 0 ? "DUE" : method,
            note: note || null
          }
        : {
            supplierId: party?.id ?? null,
            items: lines.map((l) => ({
              productId: l.productId,
              quantity: l.quantity,
              unitCost: l.price,
              ...(l.trackBatch && l.batchNo ? { batchNo: l.batchNo } : {}),
              ...(l.trackBatch && l.expiryDate ? { expiryDate: l.expiryDate } : {}),
              ...(l.trackSerial ? { serials: parseSerials(l.serials) } : {})
            })),
            ...(warehouseId ? { warehouseId } : {}),
            discount: String(totals.discount),
            paid: String(totals.paid),
            method: totals.paid === 0 ? "DUE" : method,
            note: note || null,
            ...(date ? { date } : {})
          };
      const doc = await api<T>(sale ? "/api/sales" : "/api/purchases", { body });
      onSaved(doc);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <Card title={t("Items")} actions={warehouse && warehouseId ? <span className="text-xs text-slate-500">🏬 {warehouse.name}</span> : undefined}>
        {headerExtra}
        <ProductPicker ref={pickerRef} onPick={onPick} autoFocus showCost={!sale} />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-2 py-2">{t("Product")}</th>
                <th className="w-24 px-2 py-2">{t("Qty")}</th>
                <th className="w-28 px-2 py-2">{sale ? t("Unit price") : t("Unit cost")}</th>
                <th className="w-28 px-2 py-2 text-right">{t("Total")}</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lines.map((l) => (
                <tr key={l.key}>
                  <td className="px-2 py-2">
                    <div className="font-medium">{l.name}</div>
                    {sale && l.stock !== undefined && num(l.quantity) > l.stock && (
                      <div className="text-xs text-amber-700">{t("Only {n} in stock", { n: l.stock })}</div>
                    )}
                    {!sale && l.trackBatch && (
                      <div className="mt-1 flex gap-1">
                        <input
                          value={l.batchNo ?? ""}
                          onChange={(e) => update(l.key, { batchNo: e.target.value })}
                          placeholder={t("Batch no.")}
                          aria-label={`${t("Batch no.")} ${l.name}`}
                          className="w-24 rounded border border-slate-300 px-2 py-0.5 text-xs"
                        />
                        <input
                          type="date"
                          value={l.expiryDate ?? ""}
                          onChange={(e) => update(l.key, { expiryDate: e.target.value })}
                          aria-label={`${t("Expiry date")} ${l.name}`}
                          className="rounded border border-slate-300 px-2 py-0.5 text-xs"
                        />
                      </div>
                    )}
                    {l.trackSerial && (
                      <div className="mt-1">
                        <textarea
                          value={l.serials ?? ""}
                          onChange={(e) => update(l.key, { serials: e.target.value })}
                          placeholder={t("Serial / IMEI numbers, one per line")}
                          aria-label={`${t("Serial / IMEI")} ${l.name}`}
                          rows={2}
                          className="w-full rounded border border-slate-300 px-2 py-0.5 text-xs"
                        />
                        <span className={parseSerials(l.serials).length === num(l.quantity) ? "text-[10px] text-emerald-700" : "text-[10px] text-amber-700"}>
                          {t("{n} of {q} serials", { n: parseSerials(l.serials).length, q: num(l.quantity) })}
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={l.quantity}
                      onChange={(e) => update(l.key, { quantity: e.target.value })}
                      aria-label={t("Qty")}
                      className="w-full rounded border border-slate-300 px-2 py-1 tabular-nums"
                    />
                    <span className="text-[10px] text-slate-500">{l.unit}</span>
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={l.price}
                      onChange={(e) => update(l.key, { price: e.target.value })}
                      aria-label={sale ? t("Unit price") : t("Unit cost")}
                      className="w-full rounded border border-slate-300 px-2 py-1 tabular-nums"
                    />
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">{money(lineTotal(l))}</td>
                  <td className="px-2 py-2 text-right">
                    <button onClick={() => remove(l.key)} className="text-slate-400 hover:text-rose-600" aria-label={t("Remove")}>
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {lines.length === 0 && <p className="py-6 text-center text-sm text-slate-500">{t("Search above or scan a barcode to add items")}</p>}
        </div>
      </Card>
      <Card title={t("Summary")}>
        <div className="space-y-3">
          <PartyPicker kind={sale ? "customers" : "suppliers"} value={party} onChange={setParty} label={sale ? t("Customer") : t("Supplier")} />
          {!sale && <Input label={t("Date")} type="date" name="date" value={date} onChange={(e) => setDate(e.target.value)} />}
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between">
              <dt>{t("Subtotal")}</dt>
              <dd className="tabular-nums">{money(totals.subtotal)}</dd>
            </div>
          </dl>
          <Input label={t("Discount")} name="discount" type="number" min="0" step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} />
          {sale && (
            <div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input label={vatPercent ? t("VAT (%)") : t("VAT (amount)")} name="vat" type="number" min="0" step="0.01" value={vat} onChange={(e) => setVat(e.target.value)} />
                </div>
                <Button type="button" size="sm" variant="secondary" className="mb-1" onClick={() => setVatPercent((v) => !v)}>
                  {vatPercent ? "%" : "৳"}
                </Button>
              </div>
              {totals.vat > 0 && <p className="mt-1 text-xs text-slate-500">{t("VAT")}: {money(totals.vat)}</p>}
            </div>
          )}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold">
            <span>{t("Total")}</span>
            <span className="tabular-nums">{money(totals.total)}</span>
          </div>
          <Select label={t("Payment method")} name="method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {t(m)}
              </option>
            ))}
          </Select>
          {method !== "DUE" && (
            <Input
              label={t("Paid")}
              name="paid"
              type="number"
              min="0"
              step="0.01"
              value={paidTouched ? paid : String(totals.total)}
              onChange={(e) => {
                setPaidTouched(true);
                setPaid(e.target.value);
              }}
            />
          )}
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between">
              <dt>{t("Due")}</dt>
              <dd className={totals.due > 0 ? "font-semibold tabular-nums text-rose-600" : "tabular-nums"}>{money(totals.due)}</dd>
            </div>
            {sale && totals.change > 0 && (
              <div className="flex justify-between">
                <dt>{t("Change to return")}</dt>
                <dd className="tabular-nums">{money(totals.change)}</dd>
              </div>
            )}
          </dl>
          <Input label={t("Note")} name="note" value={note} onChange={(e) => setNote(e.target.value)} />
          {err && <Alert>{err}</Alert>}
          <Button className="w-full" onClick={submit} loading={saving} disabled={!lines.length}>
            {sale ? t("Complete sale") : t("Save purchase")}
          </Button>
        </div>
      </Card>
    </div>
  );
}
