"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { Party } from "@/lib/types";
import { PartyPicker } from "./pickers";
import { useAction } from "./kit";
import { Button, Input, Select } from "./ui";

/** Split a customer's due into installments. Used here and from the customer page. */
export function InstallmentForm({ customer: initial, onDone }: { customer?: Party | null; onDone: () => void }) {
  const { t, money } = useI18n();
  const [customer, setCustomer] = useState<Party | null>(initial ?? null);
  const [f, setF] = useState({ totalAmount: "", count: "3", frequency: "MONTHLY", startDate: "", note: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const { run, busy } = useAction();
  const amount = Number(f.totalAmount || customer?.balanceDue || 0);
  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!customer) return;
        const r = await run(
          "save",
          () =>
            api("/api/installments", {
              body: { customerId: customer.id, totalAmount: f.totalAmount || undefined, count: Number(f.count), frequency: f.frequency, startDate: f.startDate || undefined, note: f.note || undefined }
            }),
          t("Installment plan created")
        );
        if (r) onDone();
      }}
    >
      {!initial && <PartyPicker kind="customers" value={customer} onChange={setCustomer} label={t("Customer")} />}
      {customer && (
        <p className="text-sm text-slate-600">
          {t("Current due")}: <b className="text-rose-600">{money(customer.balanceDue)}</b>
        </p>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Input label={t("Amount (default: full due)")} type="number" step="0.01" min="1" value={f.totalAmount} onChange={set("totalAmount")} />
        <Input label={t("Number of installments")} type="number" min="2" max="60" required value={f.count} onChange={set("count")} />
        <Select label={t("Every")} value={f.frequency} onChange={set("frequency")}>
          <option value="MONTHLY">{t("Month")}</option>
          <option value="BIWEEKLY">{t("2 weeks")}</option>
          <option value="WEEKLY">{t("Week")}</option>
          <option value="DAILY">{t("Day")}</option>
        </Select>
        <Input label={t("First due date")} type="date" value={f.startDate} onChange={set("startDate")} />
      </div>
      {amount > 0 && Number(f.count) >= 2 && (
        <p className="rounded-lg bg-emerald-50 p-2 text-sm text-emerald-800">{t("About {amount} each", { amount: money(amount / Number(f.count)) })}</p>
      )}
      <Input label={t("Note")} value={f.note} onChange={set("note")} />
      <div className="flex justify-end">
        <Button type="submit" loading={busy === "save"} disabled={!customer}>
          {t("Create plan")}
        </Button>
      </div>
    </form>
  );
}

