"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged } from "@/lib/types";
import { STATUS_TONE, Tabs, useAction } from "@/components/kit";
import { Badge, Button, Card, ErrorBox, Input, Modal, PageHeader, Pagination, Select, Spinner, Table, Td } from "@/components/ui";

interface Coupon {
  id: string;
  code: string;
  description?: string | null;
  type: "PERCENT" | "FIXED";
  value: string;
  minAmount?: string | null;
  maxDiscount?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  usageLimit?: number | null;
  usedCount?: number;
  active: boolean;
  status: string;
}

function CouponForm({ coupon, onDone }: { coupon?: Coupon | null; onDone: () => void }) {
  const { t } = useI18n();
  const d = (v?: string | null) => (v ? v.slice(0, 10) : "");
  const [f, setF] = useState({
    code: coupon?.code ?? "",
    description: coupon?.description ?? "",
    type: coupon?.type ?? "PERCENT",
    value: coupon ? String(Number(coupon.value)) : "",
    minAmount: coupon?.minAmount ? String(Number(coupon.minAmount)) : "",
    maxDiscount: coupon?.maxDiscount ? String(Number(coupon.maxDiscount)) : "",
    startsAt: d(coupon?.startsAt),
    endsAt: d(coupon?.endsAt),
    usageLimit: coupon?.usageLimit ? String(coupon.usageLimit) : "",
    active: coupon?.active ?? true
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const { run, busy } = useAction();
  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const body = {
          code: f.code,
          description: f.description || undefined,
          type: f.type,
          value: f.value,
          minAmount: f.minAmount || undefined,
          maxDiscount: f.maxDiscount || undefined,
          startsAt: f.startsAt || undefined,
          endsAt: f.endsAt || undefined,
          usageLimit: f.usageLimit ? Number(f.usageLimit) : undefined,
          active: f.active
        };
        const r = await run("save", () => (coupon ? api(`/api/coupons/${coupon.id}`, { method: "PUT", body }) : api("/api/coupons", { body })), t("Coupon saved"));
        if (r) onDone();
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Input label={t("Code")} required value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} placeholder="EID10" />
        <Select label={t("Type")} value={f.type} onChange={set("type")}>
          <option value="PERCENT">{t("Percent (%)")}</option>
          <option value="FIXED">{t("Fixed amount (৳)")}</option>
        </Select>
        <Input label={t("Value")} type="number" step="0.01" min="0.01" required value={f.value} onChange={set("value")} />
        <Input label={t("Minimum bill")} type="number" step="0.01" min="0" value={f.minAmount} onChange={set("minAmount")} />
        {f.type === "PERCENT" && <Input label={t("Maximum discount")} type="number" step="0.01" min="0" value={f.maxDiscount} onChange={set("maxDiscount")} />}
        <Input label={t("Usage limit")} type="number" min="1" value={f.usageLimit} onChange={set("usageLimit")} />
        <Input label={t("Starts")} type="date" value={f.startsAt} onChange={set("startsAt")} />
        <Input label={t("Ends")} type="date" value={f.endsAt} onChange={set("endsAt")} />
      </div>
      <Input label={t("Description")} value={f.description} onChange={set("description")} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> {t("Active")}
      </label>
      <div className="flex justify-end">
        <Button type="submit" loading={busy === "save"}>
          {t("Save")}
        </Button>
      </div>
    </form>
  );
}

function Coupons() {
  const { t, money, date } = useI18n();
  const { can } = useAuth();
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<Paged<Coupon>>("/api/coupons", { page, pageSize: 20 });
  const [edit, setEdit] = useState<Coupon | null | "new">(null);
  const { run } = useAction();
  const manager = can("OWNER", "MANAGER");
  return (
    <Card actions={manager && <Button onClick={() => setEdit("new")}>+ {t("New coupon")}</Button>}>
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        <>
          <Table head={[t("Code"), t("Discount"), t("Minimum bill"), t("Valid"), t("Used"), t("Status"), ""]} empty={!data?.items.length} emptyText={t("No coupons yet")}>
            {(data?.items ?? []).map((c) => (
              <tr key={c.id}>
                <Td className="font-mono font-semibold">{c.code}</Td>
                <Td>{c.type === "PERCENT" ? `${Number(c.value)}%` : money(c.value)}</Td>
                <Td className="tabular-nums">{c.minAmount ? money(c.minAmount) : "—"}</Td>
                <Td className="text-xs text-slate-600">
                  {c.startsAt ? date(c.startsAt) : "…"} – {c.endsAt ? date(c.endsAt) : "…"}
                </Td>
                <Td>
                  {c.usedCount ?? 0}
                  {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                </Td>
                <Td>
                  <Badge tone={STATUS_TONE[c.status]}>{t(c.status)}</Badge>
                </Td>
                <Td className="text-right">
                  {manager && (
                    <>
                      <Button size="sm" variant="ghost" onClick={() => setEdit(c)}>
                        {t("Edit")}
                      </Button>
                      <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => confirm(t("Delete this coupon?")) && run("d", () => api(`/api/coupons/${c.id}`, { method: "DELETE" }), t("Deleted")).then(reload)}>
                        {t("Delete")}
                      </Button>
                    </>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
          {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
        </>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit === "new" ? t("New coupon") : t("Edit coupon")}>
        {edit && <CouponForm coupon={edit === "new" ? null : edit} onDone={() => (setEdit(null), reload())} />}
      </Modal>
    </Card>
  );
}

function Loyalty() {
  const { t } = useI18n();
  const { can } = useAuth();
  const { data, error, reload } = useApi<{ loyaltyEnabled: boolean; loyaltyEarnPer: string; loyaltyPointValue: string; loyaltyMinRedeem: number; example?: string }>("/api/loyalty/settings");
  const [f, setF] = useState({ loyaltyEnabled: false, loyaltyEarnPer: "100", loyaltyPointValue: "1", loyaltyMinRedeem: "0" });
  const { run, busy } = useAction();
  useEffect(() => {
    if (data)
      setF({
        loyaltyEnabled: !!data.loyaltyEnabled,
        loyaltyEarnPer: String(Number(data.loyaltyEarnPer ?? 100)),
        loyaltyPointValue: String(Number(data.loyaltyPointValue ?? 1)),
        loyaltyMinRedeem: String(data.loyaltyMinRedeem ?? 0)
      });
  }, [data]);
  const owner = can("OWNER");
  return (
    <Card title={t("Loyalty points")}>
      <ErrorBox error={error} onRetry={reload} />
      <form
        className="max-w-lg space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          await run(
            "save",
            () => api("/api/loyalty/settings", { method: "PUT", body: { ...f, loyaltyMinRedeem: Number(f.loyaltyMinRedeem) } }),
            t("Loyalty settings saved")
          );
          reload();
        }}
      >
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" disabled={!owner} checked={f.loyaltyEnabled} onChange={(e) => setF({ ...f, loyaltyEnabled: e.target.checked })} /> {t("Customers earn points on every purchase")}
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input label={t("Taka spent per point")} type="number" min="1" step="0.01" disabled={!owner} value={f.loyaltyEarnPer} onChange={(e) => setF({ ...f, loyaltyEarnPer: e.target.value })} />
          <Input label={t("Value of 1 point (৳)")} type="number" min="0" step="0.01" disabled={!owner} value={f.loyaltyPointValue} onChange={(e) => setF({ ...f, loyaltyPointValue: e.target.value })} />
          <Input label={t("Minimum points to redeem")} type="number" min="0" disabled={!owner} value={f.loyaltyMinRedeem} onChange={(e) => setF({ ...f, loyaltyMinRedeem: e.target.value })} />
        </div>
        {data?.example && <p className="rounded-lg bg-emerald-50 p-2 text-sm text-emerald-800">{data.example}</p>}
        {owner && (
          <Button type="submit" loading={busy === "save"}>
            {t("Save")}
          </Button>
        )}
      </form>
    </Card>
  );
}

export default function CouponsPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<"coupons" | "loyalty">("coupons");
  return (
    <div className="space-y-4">
      <PageHeader title={t("Coupons & loyalty")} subtitle={t("Discount codes for the till and points that bring customers back")} />
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "coupons", label: t("Coupons") },
          { id: "loyalty", label: t("Loyalty points") }
        ]}
      />
      {tab === "coupons" ? <Coupons /> : <Loyalty />}
    </div>
  );
}
