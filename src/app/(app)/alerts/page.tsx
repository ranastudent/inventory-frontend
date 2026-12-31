"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Alert, Badge, Button, Card, ErrorBox, PageHeader, Pagination, Select, Spinner } from "@/components/ui";

interface AlertRow {
  id: string;
  type: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
  message: string;
  readAt: string | null;
  createdAt: string;
}

const TYPES = ["SALE_BELOW_COST", "LARGE_ADJUSTMENT", "ODD_HOUR_ACTIVITY", "NEAR_EXPIRY", "EXPIRED_STOCK"];
const SEV_TONE = { INFO: "sky", WARNING: "amber", CRITICAL: "rose" } as const;

export default function AlertsPage() {
  const { t, dateTime, d } = useI18n();
  const [page, setPage] = useState(1);
  const [unread, setUnread] = useState(false);
  const [type, setType] = useState("");
  const { data, error, reload } = useApi<{ items: AlertRow[]; total: number; unread: number; page: number; pageSize: number }>("/api/alerts", {
    page,
    pageSize: 20,
    unread: unread || undefined,
    type: type || undefined
  });
  const [err, setErr] = useState("");

  async function run(fn: () => Promise<unknown>) {
    setErr("");
    try {
      await fn();
      reload();
    } catch (e) {
      setErr(errorMessage(e));
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Alerts")}
        subtitle={t("Unusual activity and expiry warnings")}
        actions={
          data && data.unread > 0 ? (
            <Button variant="secondary" onClick={() => run(() => api("/api/alerts/read-all", { method: "POST" }))}>
              {t("Mark all read")} ({d(data.unread)})
            </Button>
          ) : undefined
        }
      />
      {err && <Alert>{err}</Alert>}
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={unread} onChange={(e) => setUnread(e.target.checked)} /> {t("Unread only")}
        </label>
        <Select aria-label={t("Type")} name="alertType" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">{t("All types")}</option>
          {TYPES.map((x) => (
            <option key={x} value={x}>
              {t(x)}
            </option>
          ))}
        </Select>
      </div>
      {error && <ErrorBox error={error} onRetry={reload} />}
      {!data && !error && <Spinner />}
      {data && (
        <Card>
          {data.items.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">{t("No alerts")}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {data.items.map((a) => (
                <li key={a.id} className={a.readAt ? "flex items-start gap-3 py-3 opacity-60" : "flex items-start gap-3 py-3"}>
                  <Badge tone={SEV_TONE[a.severity] ?? "amber"}>{t(a.severity)}</Badge>
                  <div className="flex-1 text-sm">
                    <p className="font-medium">{t(a.type)}</p>
                    <p className="text-slate-700">{a.message}</p>
                    <p className="text-xs text-slate-500">{dateTime(a.createdAt)}</p>
                  </div>
                  {!a.readAt && (
                    <Button size="sm" variant="ghost" onClick={() => run(() => api(`/api/alerts/${a.id}/read`, { method: "POST" }))}>
                      {t("Mark read")}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
          <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
        </Card>
      )}
    </div>
  );
}
