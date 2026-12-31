"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { PAYMENT_METHODS, type Paged, type Party } from "@/lib/types";
import { InstallmentForm } from "@/components/InstallmentForm";
import { STATUS_TONE, Tabs, useAction } from "@/components/kit";
import { Badge, Button, Card, ErrorBox, Input, Modal, PageHeader, Pagination, Select, Spinner, Stat, Table, Td } from "@/components/ui";

interface Inst {
  seq: number;
  dueDate: string;
  amount: string;
  paidAmount: string;
  status: string;
  overdue: boolean;
  remaining: string;
}
interface Plan {
  id: string;
  status: string;
  customer: Party;
  totalAmount: string;
  count: number;
  frequency: string;
  installments: Inst[];
  paidAmount: string;
  remainingAmount: string;
  nextDue?: { dueDate: string; remaining: string } | null;
  overdueCount: number;
  overdueAmount: string;
}

function PayForm({ plan, onDone }: { plan: Plan; onDone: () => void }) {
  const { t } = useI18n();
  const [amount, setAmount] = useState(plan.nextDue?.remaining ?? "");
  const [method, setMethod] = useState("CASH");
  const { run, busy } = useAction();
  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const r = await run("pay", () => api(`/api/installments/${plan.id}/pay`, { body: { amount, method } }), t("Payment received"));
        if (r) onDone();
      }}
    >
      <Input label={t("Amount")} type="number" step="0.01" min="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
      <Select label={t("Payment method")} value={method} onChange={(e) => setMethod(e.target.value)}>
        {PAYMENT_METHODS.filter((m) => m !== "DUE").map((m) => (
          <option key={m} value={m}>
            {t(m)}
          </option>
        ))}
      </Select>
      <div className="flex justify-end">
        <Button type="submit" loading={busy === "pay"}>
          {t("Receive payment")}
        </Button>
      </div>
    </form>
  );
}

export default function InstallmentsPage() {
  const { t, money, date } = useI18n();
  const { can } = useAuth();
  const [tab, setTab] = useState<"due" | "ACTIVE" | "COMPLETED" | "CANCELLED">("due");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<Paged<Plan>>(tab === "due" ? null : "/api/installments", { status: tab, page, pageSize: 20 });
  const { data: due, reload: reloadDue } = useApi<{
    items: { installmentId: string; planId: string; customer: Party; seq: number; dueDate: string; remaining: string; overdue: boolean; daysLate: number }[];
    overdueTotal: string;
  }>("/api/installments/due", { days: 7 });
  const [creating, setCreating] = useState(false);
  const [paying, setPaying] = useState<Plan | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const { run } = useAction();
  const refresh = () => (reload(), reloadDue());

  const payFromDue = async (planId: string) => setPaying(await api<Plan>(`/api/installments/${planId}`));

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Installments")}
        subtitle={t("Split big dues into weekly or monthly installments and track who is late")}
        actions={can("OWNER", "MANAGER") && <Button onClick={() => setCreating(true)}>+ {t("New installment plan")}</Button>}
      />
      <Tabs
        value={tab}
        onChange={(v) => (setTab(v), setPage(1))}
        tabs={[
          { id: "due", label: t("Due this week") },
          { id: "ACTIVE", label: t("Active plans") },
          { id: "COMPLETED", label: t("Completed") },
          { id: "CANCELLED", label: t("Cancelled") }
        ]}
      />
      {tab === "due" ? (
        <Card>
          {due && (
            <div className="mb-3 grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label={t("Overdue total")} value={money(due.overdueTotal)} tone="rose" />
              <Stat label={t("Installments due")} value={due.items.length} tone="amber" />
            </div>
          )}
          <Table head={[t("Customer"), t("No."), t("Due date"), t("Amount"), ""]} empty={!due || due.items.length === 0} emptyText={t("Nothing due this week")}>
            {(due?.items ?? []).map((d) => (
              <tr key={d.installmentId}>
                <Td>
                  <Link href={`/customers/${d.customer.id}`} className="text-emerald-700 hover:underline">
                    {d.customer.name}
                  </Link>
                </Td>
                <Td>#{d.seq}</Td>
                <Td>
                  {date(d.dueDate)} {d.overdue && <Badge tone="rose">{t("{n} days late", { n: d.daysLate })}</Badge>}
                </Td>
                <Td className="tabular-nums">{money(d.remaining)}</Td>
                <Td className="text-right">
                  <Button size="sm" onClick={() => payFromDue(d.planId)}>
                    {t("Take payment")}
                  </Button>
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
      ) : (
        <Card>
          <ErrorBox error={error} onRetry={reload} />
          {loading && !data ? (
            <Spinner />
          ) : (
            <>
              <Table head={[t("Customer"), t("Total"), t("Paid"), t("Remaining"), t("Next due"), t("Status"), ""]} empty={!data?.items.length}>
                {(data?.items ?? []).flatMap((p) => [
                  <tr key={p.id} className="cursor-pointer" onClick={() => setExpanded(expanded === p.id ? null : p.id)}>
                    <Td>{p.customer?.name}</Td>
                    <Td className="tabular-nums">{money(p.totalAmount)}</Td>
                    <Td className="tabular-nums text-emerald-700">{money(p.paidAmount)}</Td>
                    <Td className="tabular-nums">{money(p.remainingAmount)}</Td>
                    <Td>
                      {p.nextDue ? date(p.nextDue.dueDate) : "—"} {p.overdueCount > 0 && <Badge tone="rose">{t("{n} overdue", { n: p.overdueCount })}</Badge>}
                    </Td>
                    <Td>
                      <Badge tone={STATUS_TONE[p.status]}>{t(p.status)}</Badge>
                    </Td>
                    <Td className="text-right" >
                      {p.status === "ACTIVE" && (
                        <span className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                          <Button size="sm" onClick={() => setPaying(p)}>
                            {t("Take payment")}
                          </Button>
                          {can("OWNER", "MANAGER") && (
                            <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => confirm(t("Cancel this plan? The due stays on the customer.")) && run("c", () => api(`/api/installments/${p.id}/cancel`, { method: "POST" }), t("Cancelled")).then(refresh)}>
                              {t("Cancel")}
                            </Button>
                          )}
                        </span>
                      )}
                    </Td>
                  </tr>,
                  expanded === p.id ? (
                    <tr key={p.id + "-x"}>
                      <td colSpan={7} className="bg-slate-50 px-3 py-2">
                        <div className="flex flex-wrap gap-2">
                          {p.installments.map((i) => (
                            <span key={i.seq} className={`rounded-lg border px-2 py-1 text-xs ${i.status === "PAID" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : i.overdue ? "border-rose-200 bg-rose-50 text-rose-700" : "border-slate-200 bg-white text-slate-700"}`}>
                              #{i.seq} · {date(i.dueDate)} · {money(i.amount)}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ) : null
                ])}
              </Table>
              {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
            </>
          )}
        </Card>
      )}
      <Modal open={creating} onClose={() => setCreating(false)} title={t("New installment plan")}>
        {creating && <InstallmentForm onDone={() => (setCreating(false), refresh())} />}
      </Modal>
      <Modal open={!!paying} onClose={() => setPaying(null)} title={paying ? `${t("Take payment")} · ${paying.customer?.name}` : ""}>
        {paying && <PayForm plan={paying} onDone={() => (setPaying(null), refresh())} />}
      </Modal>
    </div>
  );
}
