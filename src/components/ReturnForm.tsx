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
  const [method, setMethod] = useState<PaymentMethod>(Number(doc.due) > 0 ? "DUE" : "CASH");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const keyOf = (i: number) => items[i].id ?? `${items[i].productId}-${i}`;
  const price = (i: number) => num(kind === "sale" ? items[i].unitPrice : items[i].unitCost);
  const total = round2(items.reduce((s, _it, i) => s + num(q[keyOf(i)]) * price(i), 0));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const lines = items
      .map((it, i) => ({ saleItemId: it.id, productId: it.productId, quantity: q[keyOf(i)] }))
      .filter((l) => num(l.quantity) > 0);
    if (!lines.length) return setErr(t("Enter a quantity to return"));
    for (const [i, it] of items.entries()) {
      if (num(q[keyOf(i)]) > num(it.quantity)) return setErr(t("Cannot return more than was sold"));
    }
    setSaving(true);
    try {
      await api(`/api/${kind === "sale" ? "sales" : "purchases"}/${doc.id}/return`, {
        body: { items: lines.map(({ productId, quantity }) => ({ productId, quantity })), refundMethod: method, note: note || null }
      });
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
                  max={num(it.quantity)}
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
      <Select label={kind === "sale" ? t("Refund method") : t("Refund received as")} name="refundMethod" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
        {PAYMENT_METHODS.map((m) => (
          <option key={m} value={m}>
            {m === "DUE" ? t("Adjust against due") : t(m)}
          </option>
        ))}
      </Select>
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
