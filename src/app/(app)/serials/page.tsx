"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { errorMessage, useApi, useDebounced } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged } from "@/lib/types";
import { Alert, Badge, Button, Card, ErrorBox, PageHeader, Pagination, Select, Spinner, Table, Td } from "@/components/ui";

interface SerialRow {
  id: string;
  serial: string;
  status: string;
  product?: { id: string; name: string };
  warehouse?: { name: string } | null;
  createdAt?: string;
}

interface SerialHistory {
  serial: string;
  status: string;
  product?: { id: string; name: string } | null;
  warehouse?: { name: string } | null;
  soldAt?: string | null;
  purchase: { invoiceNo: string; date: string; supplier?: { name: string } | null } | null;
  sale: { invoiceNo: string; date: string; customer?: { name: string } | null; unitPrice: string } | null;
}

const TONE: Record<string, "emerald" | "sky" | "amber" | "rose"> = { IN_STOCK: "emerald", SOLD: "sky", RETURNED_TO_SUPPLIER: "amber", DEFECTIVE: "rose" };

export default function SerialsPage() {
  const { t, date, money } = useI18n();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const dq = useDebounced(q, 300);
  const { data, error, reload } = useApi<Paged<SerialRow>>("/api/serials", { q: dq || undefined, status: status || undefined, page, pageSize: 20 });
  const [lookup, setLookup] = useState("");
  const [hist, setHist] = useState<SerialHistory | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function check(e: React.FormEvent) {
    e.preventDefault();
    if (!lookup.trim()) return;
    setErr("");
    setHist(null);
    setBusy(true);
    try {
      setHist(await api<SerialHistory>(`/api/serials/${encodeURIComponent(lookup.trim())}`));
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title={t("Serial / IMEI")} subtitle={t("Track each unit and check warranty history")} />
      <Card title={t("Warranty check")}>
        <form onSubmit={check} className="flex gap-2">
          <input
            value={lookup}
            onChange={(e) => setLookup(e.target.value)}
            placeholder={t("Enter serial / IMEI")}
            aria-label={t("Enter serial / IMEI")}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <Button type="submit" loading={busy}>
            {t("Check")}
          </Button>
        </form>
        {err && <div className="mt-3"><Alert>{err}</Alert></div>}
        {hist && (
          <div className="mt-3 space-y-1 text-sm">
            <p>
              <b>{hist.serial}</b> · <Badge tone={TONE[hist.status] ?? "sky"}>{t(hist.status)}</Badge> · {hist.product?.name}
              {hist.warehouse ? ` · ${hist.warehouse.name}` : ""}
            </p>
            {hist.purchase && (
              <p>
                {t("Purchased")}: {date(hist.purchase.date)} · {hist.purchase.invoiceNo}
                {hist.purchase.supplier ? ` · ${hist.purchase.supplier.name}` : ""}
              </p>
            )}
            {hist.sale ? (
              <p>
                {t("Sold")}: {date(hist.sale.date)} · {hist.sale.invoiceNo}
                {hist.sale.customer ? ` · ${hist.sale.customer.name}` : ""} · {money(hist.sale.unitPrice)}
              </p>
            ) : (
              <p className="text-slate-500">{t("Not sold yet")}</p>
            )}
          </div>
        )}
      </Card>
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder={t("Search serials")}
            aria-label={t("Search serials")}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <Select aria-label={t("Status")} name="serialStatus" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">{t("All")}</option>
            {Object.keys(TONE).map((s) => (
              <option key={s} value={s}>
                {t(s)}
              </option>
            ))}
          </Select>
        </div>
        {error && <ErrorBox error={error} onRetry={reload} />}
        {!data && !error && <Spinner />}
        {data && (
          <>
            <Table head={[t("Serial / IMEI"), t("Product"), t("Status"), t("Warehouse")]} empty={data.items.length === 0}>
              {data.items.map((s) => (
                <tr key={s.id}>
                  <Td className="font-mono">{s.serial}</Td>
                  <Td>
                    {s.product && (
                      <Link className="text-emerald-700 hover:underline" href={`/products/${s.product.id}`}>
                        {s.product.name}
                      </Link>
                    )}
                  </Td>
                  <Td>
                    <Badge tone={TONE[s.status] ?? "sky"}>{t(s.status)}</Badge>
                  </Td>
                  <Td>{s.warehouse?.name ?? ""}</Td>
                </tr>
              ))}
            </Table>
            <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
          </>
        )}
      </Card>
    </div>
  );
}
