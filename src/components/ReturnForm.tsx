"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { round2 } from "@/lib/calc";
import { errorMessage } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { num } from "@/lib/format";
import { PAYMENT_METHODS, type PaymentMethod, type Purchase, type Sale } from "@/lib/types";
import { Alert, Button, Input, Select } from "./ui";

/** Return some or all items of a sale (customer brings goods back) or a purchase (we send goods back to the supplier). */
export function ReturnForm({ kind, doc, onDone, onCancel }: { kind: "sale" | "purchase"; doc: Sale | Purchase; onDone: () => void; onCancel: () => void }) {
  const { t, money, qty } = useI18n();
  const items = doc.items ?? [];
  const [q, setQ] = useState<Record<string, string>>({});
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const keyOf = (i: number) => items[i].id ?? `${items[i].productId}-${i}`;
  const price = (i: number) => num(kind === "sale" ? items[i].unitPrice : items[i].unitCost);
  // Approximate: the server also applies the invoice's share of discount/VAT
  const total = round2(items.reduce((s, _it, i) => s + num(q[keyOf(i)]) * price(i), 0));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const lines = items
      .map((it, i) => ({ itemId: it.id, productId: it.productId, quantity: q[keyOf(i)] }))
      .filter((l) => num(l.quantity) > 0);
    if (!lines.length) return setErr(t("Enter a quantity to return"));
    for (const [i, it] of items.entries()) {
      if (num(q[keyOf(i)]) > num(it.quantity)) return setErr(t("Cannot return more than was sold"));
    }
    setSaving(true);
    try {
      const items = lines.map((l) => (l.itemId ? { [kind === "sale" ? "saleItemId" : "purchaseItemId"]: l.itemId, quantity: l.quantity } : { productId: l.productId, quantity: l.quantity }));
      if (kind === "sale") await api("/api/sale-returns", { body: { saleId: doc.id, items, refundMethod: method, note: note || null } });
      else await api("/api/purchase-returns", { body: { purchaseId: doc.id, items, note: note || null } });
      onDone();
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {err && <Alert>{err}</Alert>}
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase text-slate-500">
          <tr>
            <th className="py-1">{t("Item")}</th>
            <th className="py-1">{kind === "sale" ? t("Sold") : t("Bought")}</th>
            <th className="w-28 py-1">{t("Return qty")}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, i) => (
            <tr key={keyOf(i)}>
              <td className="py-1">{it.product?.name}</td>
              <td className="py-1 tabular-nums">{qty(it.quantity)}</td>
              <td className="py-1">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={q[keyOf(i)] ?? ""}
                  onChange={(e) => setQ({ ...q, [keyOf(i)]: e.target.value })}
                  aria-label={`${t("Return qty")} ${it.product?.name ?? ""}`}
                  className="w-full rounded border border-slate-300 px-2 py-1"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-right text-sm">
        {t("Return value")}: <b>{money(total)}</b>
      </p>
      <p className="text-xs text-slate-500">
        {kind === "sale" ? t("The return first reduces the customer's due; any remainder is refunded.") : t("The return first reduces what you owe the supplier; any remainder is received back.")}
      </p>
      {kind === "sale" && (
        <Select label={t("Refund method")} name="refundMethod" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
          {PAYMENT_METHODS.filter((m) => m !== "DUE").map((m) => (
            <option key={m} value={m}>
              {t(m)}
            </option>
          ))}
        </Select>
      )}
      <Input label={t("Reason / note")} name="note" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t("Cancel")}
        </Button>
        <Button type="submit" variant="danger" loading={saving}>
          {t("Save return")}
        </Button>
      </div>
    </form>
  );
}
