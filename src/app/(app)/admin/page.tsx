"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { errorMessage, useApi, useDebounced } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged } from "@/lib/types";
import { Alert, Badge, Button, Card, ErrorBox, Input, Modal, PageHeader, Pagination, Select, Spinner, Stat, Table, Td } from "@/components/ui";

interface Stats {
  businesses: number;
  suspended: number;
  users: number;
  salesThisMonth: number;
  activeLast7Days: number;
  byPlan: Record<string, number>;
  payingBusinesses: number;
  estimatedMrrBdt: number;
}

interface Biz {
  id: string;
  name: string;
  plan: string;
  effectivePlan: string;
  planExpiresAt: string | null;
  suspended: boolean;
  aiDailyLimit?: number;
  owner: { name: string; email: string } | null;
  counts: { users: number; products: number; sales: number };
  createdAt?: string;
}

export default function AdminPage() {
  const { t, d, money, date } = useI18n();
  const { data: stats, error } = useApi<Stats>("/api/admin/stats");
  const [q, setQ] = useState("");
  const [plan, setPlan] = useState("");
  const [page, setPage] = useState(1);
  const dq = useDebounced(q, 300);
  const { data, reload } = useApi<Paged<Biz>>(stats ? "/api/admin/businesses" : null, { q: dq || undefined, plan: plan || undefined, page, pageSize: 20 });
  const [edit, setEdit] = useState<Biz | null>(null);

  if (error) return <ErrorBox error={error} />;
  if (!stats) return <Spinner />;

  return (
    <div className="space-y-4">
      <PageHeader title={t("Super admin")} subtitle={t("All businesses on StockSathi")} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={t("Businesses")} value={d(stats.businesses)} hint={`${t("Suspended")}: ${d(stats.suspended)}`} />
        <Stat label={t("Users")} value={d(stats.users)} />
        <Stat label={t("Active last 7 days")} value={d(stats.activeLast7Days)} tone="sky" />
        <Stat label={t("Estimated MRR")} value={money(stats.estimatedMrrBdt)} tone="emerald" hint={`${t("Paying")}: ${d(stats.payingBusinesses)}`} />
      </div>
      <p className="text-sm text-slate-600">
        {Object.entries(stats.byPlan).map(([k, v]) => `${k}: ${d(v)}`).join(" · ")} · {t("Sales this month")}: {d(stats.salesThisMonth)}
      </p>
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder={t("Search by business name or e-mail")}
            aria-label={t("Search by business name or e-mail")}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <Select aria-label={t("Plan")} name="planFilter" value={plan} onChange={(e) => setPlan(e.target.value)}>
            <option value="">{t("All plans")}</option>
            {["FREE", "BASIC", "PRO"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        </div>
        {!data ? (
          <Spinner />
        ) : (
          <>
            <Table head={[t("Business"), t("Owner"), t("Plan"), t("Users"), t("Products"), t("Sales"), ""]} empty={data.items.length === 0}>
              {data.items.map((b) => (
                <tr key={b.id}>
                  <Td>
                    {b.name} {b.suspended && <Badge tone="rose">{t("Suspended")}</Badge>}
                  </Td>
                  <Td className="text-slate-600">{b.owner ? `${b.owner.name} · ${b.owner.email}` : "—"}</Td>
                  <Td>
                    <Badge tone={b.effectivePlan === "FREE" ? "slate" : "emerald"}>{b.effectivePlan}</Badge>
                    {b.planExpiresAt && <span className="ml-1 text-xs text-slate-500">→ {date(b.planExpiresAt)}</span>}
                  </Td>
                  <Td className="tabular-nums">{d(b.counts.users)}</Td>
                  <Td className="tabular-nums">{d(b.counts.products)}</Td>
                  <Td className="tabular-nums">{d(b.counts.sales)}</Td>
                  <Td>
                    <Button size="sm" variant="secondary" onClick={() => setEdit(b)}>
                      {t("Manage")}
                    </Button>
                  </Td>
                </tr>
              ))}
            </Table>
            <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
          </>
        )}
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.name ?? ""}>
        {edit && (
          <BusinessForm
            biz={edit}
            onDone={() => {
              setEdit(null);
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}

function BusinessForm({ biz, onDone }: { biz: Biz; onDone: () => void }) {
  const { t } = useI18n();
  const [plan, setPlan] = useState(biz.plan);
  const [expires, setExpires] = useState(biz.planExpiresAt?.slice(0, 10) ?? "");
  const [suspended, setSuspended] = useState(biz.suspended);
  const [ai, setAi] = useState(biz.aiDailyLimit !== undefined ? String(biz.aiDailyLimit) : "");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setSaving(true);
    try {
      await api(`/api/admin/businesses/${biz.id}`, {
        method: "PUT",
        body: {
          plan,
          planExpiresAt: expires ? new Date(`${expires}T23:59:59+06:00`).toISOString() : null,
          suspended,
          ...(ai !== "" ? { aiDailyLimit: Number(ai) } : {})
        }
      });
      onDone();
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-3">
      {err && <Alert>{err}</Alert>}
      <Select label={t("Plan")} name="bizPlan" value={plan} onChange={(e) => setPlan(e.target.value)}>
        {["FREE", "BASIC", "PRO"].map((p) => (
          <option key={p}>{p}</option>
        ))}
      </Select>
      <Input label={t("Plan valid until")} name="bizExpires" type="date" value={expires} onChange={(e) => setExpires(e.target.value)} hint={t("Empty = no expiry")} />
      <Input label={t("AI requests per day")} name="bizAi" type="number" min="0" value={ai} onChange={(e) => setAi(e.target.value)} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={suspended} onChange={(e) => setSuspended(e.target.checked)} /> {t("Suspended (users cannot use the app)")}
      </label>
      <div className="flex justify-end">
        <Button type="submit" loading={saving}>
          {t("Save")}
        </Button>
      </div>
    </form>
  );
}
