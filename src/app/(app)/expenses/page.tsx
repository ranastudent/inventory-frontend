"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { daysAgoBd, todayBd } from "@/lib/calc";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { pick, rowsOf } from "@/lib/pick";
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/types";
import { ExportButtons } from "@/components/ExportButtons";
import { Alert, Button, Card, ErrorBox, Input, Modal, PageHeader, Pagination, Select, Spinner, Stat, Table, Td } from "@/components/ui";

const SUGGESTED = ["Rent", "Salary", "Electricity", "Internet", "Transport", "Snacks / tea", "Maintenance", "Marketing", "Other"];

function ExpenseForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const { t } = useI18n();
  const [f, setF] = useState({ category: "", amount: "", method: "CASH" as PaymentMethod, date: todayBd(), note: "" });
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setSaving(true);
    try {
      await api("/api/expenses", { body: { ...f, note: f.note || null } });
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
      <Input label={t("Expense category")} name="category" required list="expense-cats" value={f.category} onChange={set("category")} autoFocus />
      <datalist id="expense-cats">
        {SUGGESTED.map((c) => (
          <option key={c} value={t(c)} />
        ))}
      </datalist>
      <div className="grid grid-cols-2 gap-3">
        <Input label={t("Amount")} name="amount" type="number" step="0.01" min="0.01" required value={f.amount} onChange={set("amount")} />
        <Input label={t("Date")} name="date" type="date" required value={f.date} onChange={set("date")} />
      </div>
      <Select label={t("Payment method")} name="method" value={f.method} onChange={set("method")}>
        {PAYMENT_METHODS.filter((m) => m !== "DUE").map((m) => (
          <option key={m} value={m}>
            {t(m)}
          </option>
        ))}
      </Select>
      <Input label={t("Note")} name="note" value={f.note} onChange={set("note")} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t("Cancel")}
        </Button>
        <Button type="submit" loading={saving}>
          {t("Save")}
        </Button>
      </div>
    </form>
  );
}

export default function ExpensesPage() {
  const { t, money, date } = useI18n();
  const { can } = useAuth();
  const [from, setFrom] = useState(daysAgoBd(29));
  const [to, setTo] = useState(todayBd());
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<any>("/api/expenses", { from, to, page, pageSize: 20 });
  const rows = rowsOf<any>(data);
  const [adding, setAdding] = useState(false);
  const [err, setErr] = useState("");

  async function remove(id: string) {
    if (!confirm(t("Delete this expense?"))) return;
    try {
      await api(`/api/expenses/${id}`, { method: "DELETE" });
      reload();
    } catch (e) {
      setErr(errorMessage(e));
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title={t("Expenses")} actions={<Button onClick={() => setAdding(true)}>+ {t("Add expense")}</Button>} />
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label className="flex items-center gap-1">
          {t("From")} <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1.5" />
        </label>
        <label className="flex items-center gap-1">
          {t("To")} <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1.5" />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={t("Total expenses")} value={money(pick(data, "sum", "totalAmount", "summary.total") ?? rows.reduce((s, r) => s + Number(r.amount), 0))} tone="rose" />
      </div>
      <Card
        actions={
          <ExportButtons
            filename={`expenses-${from}-${to}`}
            title={t("Expenses")}
            build={() => ({ head: [t("Date"), t("Category"), t("Method"), t("Amount"), t("Note")], rows: rows.map((r) => [date(r.date), r.category, t(r.method ?? ""), String(r.amount), r.note ?? ""]) })}
          />
        }
      >
        {err && <Alert>{err}</Alert>}
        <ErrorBox error={error} onRetry={reload} />
        {loading && !data ? (
          <Spinner />
        ) : (
          <>
            <Table head={[t("Date"), t("Category"), t("Method"), t("Amount"), t("Note"), ""]} empty={rows.length === 0}>
              {rows.map((r) => (
                <tr key={r.id}>
                  <Td>{date(r.date)}</Td>
                  <Td>{r.category}</Td>
                  <Td>{r.method ? t(r.method) : ""}</Td>
                  <Td className="tabular-nums">{money(r.amount)}</Td>
                  <Td className="text-slate-600">{r.note ?? ""}</Td>
                  <Td className="text-right">
                    {can("OWNER", "MANAGER") && (
                      <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => remove(r.id)}>
                        {t("Delete")}
                      </Button>
                    )}
                  </Td>
                </tr>
              ))}
            </Table>
            {data?.total !== undefined && <Pagination page={page} pageSize={data.pageSize ?? 20} total={data.total} onPage={setPage} />}
          </>
        )}
      </Card>
      <Modal open={adding} onClose={() => setAdding(false)} title={t("Add expense")}>
        {adding && (
          <ExpenseForm
            onCancel={() => setAdding(false)}
            onDone={() => {
              setAdding(false);
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
