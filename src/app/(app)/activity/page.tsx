"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { ActivityLog, Paged } from "@/lib/types";
import { Badge, Card, ErrorBox, PageHeader, Pagination, Spinner, Table, Td } from "@/components/ui";

function metaText(meta: ActivityLog["meta"]): string {
  if (!meta || typeof meta !== "object") return "";
  return Object.entries(meta)
    .filter(([, v]) => v !== null && v !== undefined && v !== "")
    .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
    .join(" · ");
}

export default function ActivityPage() {
  const { t, dateTime } = useI18n();
  const [page, setPage] = useState(1);
  const [entity, setEntity] = useState("");
  const { data, error, loading, reload } = useApi<Paged<ActivityLog>>("/api/activity", { page, pageSize: 30, entity: entity || undefined });
  return (
    <div>
      <PageHeader title={t("Activity")} subtitle={t("Who did what, and when")} />
      <Card
        actions={
          <select value={entity} onChange={(e) => { setEntity(e.target.value); setPage(1); }} aria-label={t("Filter")} className="rounded border border-slate-300 px-2 py-1 text-xs">
            <option value="">{t("All")}</option>
            {["product", "category", "sale", "purchase", "customer", "supplier", "payment", "user"].map((e) => (
              <option key={e} value={e}>
                {t(e)}
              </option>
            ))}
          </select>
        }
      >
        <ErrorBox error={error} onRetry={reload} />
        {loading && !data ? (
          <Spinner />
        ) : (
          <>
            <Table head={[t("Time"), t("User"), t("Action"), t("Details")]} empty={data?.items.length === 0}>
              {data?.items.map((a) => (
                <tr key={a.id}>
                  <Td>{dateTime(a.createdAt)}</Td>
                  <Td>{a.user?.name ?? a.userName ?? "—"}</Td>
                  <Td>
                    <Badge tone={a.action.includes("delete") || a.action.includes("deactivate") ? "rose" : a.action === "create" ? "emerald" : "sky"}>{t(a.action)}</Badge>{" "}
                    <span className="text-slate-600">{t(a.entity)}</span>
                  </Td>
                  <Td className="max-w-md truncate whitespace-normal text-xs text-slate-600">{metaText(a.meta)}</Td>
                </tr>
              ))}
            </Table>
            {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
          </>
        )}
      </Card>
    </div>
  );
}
