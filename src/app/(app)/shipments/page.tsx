"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged } from "@/lib/types";
import { BookShipmentForm, SHIPMENT_TONE, type Shipment } from "@/components/Courier";
import { Alert, Badge, Button, Card, ErrorBox, Modal, PageHeader, Pagination, Select, Spinner, Table, Td } from "@/components/ui";

const STATUSES = ["PENDING", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "RETURNED", "CANCELLED"];

export default function ShipmentsPage() {
  const { t, money, dateTime } = useI18n();
  const { can } = useAuth();
  const manage = can("OWNER", "MANAGER");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Paged<Shipment>>("/api/shipments", { status: status || undefined, page, pageSize: 20 });
  const [booking, setBooking] = useState(false);
  const [view, setView] = useState<Shipment | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");

  async function act(s: Shipment, action: "refresh" | "cancel") {
    setErr("");
    setBusy(s.id + action);
    try {
      const updated = await api<Shipment>(`/api/shipments/${s.id}/${action}`, { method: "POST" });
      if (view?.id === s.id) setView(updated);
      reload();
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Courier / delivery")}
        subtitle={t("Book Steadfast or Pathao deliveries and track them")}
        actions={manage && <Button onClick={() => setBooking(true)}>+ {t("Book delivery")}</Button>}
      />
      {err && <Alert>{err}</Alert>}
      <Select aria-label={t("Status")} name="shipStatus" value={status} onChange={(e) => setStatus(e.target.value)} className="max-w-xs">
        <option value="">{t("All")}</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {t(s)}
          </option>
        ))}
      </Select>
      {error && <ErrorBox error={error} onRetry={reload} />}
      {!data && !error && <Spinner />}
      {data && (
        <Card>
          <Table head={[t("Date"), t("Courier"), t("Tracking"), t("Recipient"), t("COD"), t("Status"), ""]} empty={data.items.length === 0}>
            {data.items.map((s) => (
              <tr key={s.id}>
                <Td className="whitespace-nowrap">{dateTime(s.createdAt)}</Td>
                <Td>
                  {s.provider} {s.mock && <Badge tone="amber">{t("Test")}</Badge>}
                </Td>
                <Td>
                  <button className="font-mono text-emerald-700 hover:underline" onClick={() => setView(s)}>
                    {s.trackingCode ?? s.consignmentId ?? s.id.slice(-6)}
                  </button>
                  {s.sale && (
                    <Link href={`/sales/${s.sale.id}`} className="ml-2 text-xs text-slate-500 hover:underline">
                      {s.sale.invoiceNo}
                    </Link>
                  )}
                </Td>
                <Td>
                  {s.recipientName}
                  <span className="block text-xs text-slate-500">{s.recipientPhone}</span>
                </Td>
                <Td className="tabular-nums">{money(s.codAmount)}</Td>
                <Td>
                  <Badge tone={SHIPMENT_TONE[s.status]}>{t(s.status)}</Badge>
                </Td>
                <Td className="space-x-1 whitespace-nowrap text-right">
                  {!["DELIVERED", "CANCELLED", "RETURNED"].includes(s.status) && (
                    <Button size="sm" variant="secondary" loading={busy === s.id + "refresh"} onClick={() => act(s, "refresh")}>
                      ⟳ {t("Update")}
                    </Button>
                  )}
                  {manage && s.status === "PENDING" && (
                    <Button size="sm" variant="ghost" loading={busy === s.id + "cancel"} onClick={() => act(s, "cancel")}>
                      {t("Cancel")}
                    </Button>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
        </Card>
      )}
      <Modal open={booking} onClose={() => setBooking(false)} title={t("Book delivery")}>
        {booking && (
          <BookShipmentForm
            onDone={(s) => {
              setBooking(false);
              setView(s);
              reload();
            }}
          />
        )}
      </Modal>
      <Modal open={!!view} onClose={() => setView(null)} title={t("Delivery tracking")}>
        {view && (
          <div className="space-y-3 text-sm">
            <p>
              <b>{view.provider}</b> · {view.trackingCode ?? view.consignmentId} · <Badge tone={SHIPMENT_TONE[view.status]}>{t(view.status)}</Badge>
              {view.mock && <Badge tone="amber">{t("Test")}</Badge>}
            </p>
            <p className="text-slate-600">
              {view.recipientName} · {view.recipientPhone}
              <br />
              {view.recipientAddress}
            </p>
            <p>
              {t("COD")}: {money(view.codAmount)}
              {view.charge != null && ` · ${t("Delivery charge")}: ${money(view.charge)}`}
            </p>
            <ol className="space-y-2 border-l-2 border-emerald-200 pl-4">
              {[...view.events].reverse().map((e, i) => (
                <li key={i}>
                  <Badge tone={SHIPMENT_TONE[e.status] ?? "slate"}>{t(e.status)}</Badge> <span className="text-xs text-slate-500">{dateTime(e.at)}</span>
                  {(e.note || e.providerStatus) && <p className="text-slate-600">{e.note ?? e.providerStatus}</p>}
                </li>
              ))}
            </ol>
            {!["DELIVERED", "CANCELLED", "RETURNED"].includes(view.status) && (
              <Button variant="secondary" loading={busy === view.id + "refresh"} onClick={() => act(view, "refresh")}>
                ⟳ {t("Update status")}
              </Button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
