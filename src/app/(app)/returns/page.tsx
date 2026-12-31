"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { rowsOf } from "@/lib/pick";
import { ExportButtons } from "@/components/ExportButtons";
import { Badge, Card, cn, ErrorBox, PageHeader, Pagination, Spinner, Table, Td } from "@/components/ui";

export default function ReturnsPage() {
  const { t, money, dateTime } = useI18n();
  const { can } = useAuth();
  const manager = can("OWNER", "MANAGER");
  const [type, setType] = useState<"sale" | "purchase">("sale");
  const [page, setPage] = useState(1);
  const sale = type === "sale";
  const { data, error, loading, reload } = useApi<any>(sale ? "/api/sale-returns" : "/api/purchase-returns", { page, pageSize: 20 });
  const rows = rowsOf<any>(data);
  const doc = (r: any) => (sale ? r.sale : r.purchase);
  const party = (r: any) => (sale ? (r.customer ?? r.sale?.customer)?.name : (r.supplier ?? r.purchase?.supplier)?.name) ?? (sale ? t("Walk-in") : "—");
  const cash = (r: any) => (sale ? r.refunded : r.received);

  return (
    <div>
      <PageHeader title={t("Returns")} subtitle={t("Open a sale or purchase to record a return")} />
      <div className="mb-3 flex gap-1 border-b border-slate-200">
        {(["sale", "purchase"] as const)
          .filter((x) => x === "sale" || manager)
          .map((x) => (
            <button
              key={x}
              onClick={() => {
                setType(x);
                setPage(1);
              }}
              className={cn("-mb-px border-b-2 px-3 py-2 text-sm", type === x ? "border-emerald-600 font-medium text-emerald-700" : "border-transparent text-slate-600")}
            >
              {x === "sale" ? t("Sales returns") : t("Purchase returns")}
            </button>
          ))}
      </div>
      <Card
        actions={
          <ExportButtons
            filename={`${type}-returns`}
            title={sale ? t("Sales returns") : t("Purchase returns")}
            build={() => ({
              head: [t("Date"), t("Return no."), t("Invoice"), t("Party"), t("Amount"), t("Due adjusted"), sale ? t("Refunded") : t("Received back")],
              rows: rows.map((r) => [dateTime(r.date ?? r.createdAt), r.returnNo, doc(r)?.invoiceNo ?? "", party(r), String(r.amount), String(r.dueAdjusted ?? ""), String(cash(r) ?? "")])
            })}
          />
        }
      >
        <ErrorBox error={error} onRetry={reload} />
        {loading && !data ? (
          <Spinner />
        ) : (
          <>
            <Table head={[t("Date"), t("Return no."), t("Invoice"), t("Party"), t("Amount"), t("Due adjusted"), sale ? t("Refunded") : t("Received back")]} empty={rows.length === 0}>
              {rows.map((r) => (
                <tr key={r.id}>
                  <Td>{dateTime(r.date ?? r.createdAt)}</Td>
                  <Td>
                    <Badge tone="amber">{r.returnNo}</Badge>
                  </Td>
                  <Td>
                    {doc(r) ? (
                      <Link className="text-emerald-700 hover:underline" href={`/${sale ? "sales" : "purchases"}/${doc(r).id}`}>
                        {doc(r).invoiceNo}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </Td>
                  <Td>{party(r)}</Td>
                  <Td className="tabular-nums">{money(r.amount)}</Td>
                  <Td className="tabular-nums">{money(r.dueAdjusted)}</Td>
                  <Td className="tabular-nums">
                    {money(cash(r))} {sale && r.refundMethod && Number(cash(r)) > 0 ? <Badge>{t(r.refundMethod)}</Badge> : null}
                  </Td>
                </tr>
              ))}
            </Table>
            {data?.total !== undefined && <Pagination page={page} pageSize={data.pageSize ?? 20} total={data.total} onPage={setPage} />}
          </>
        )}
      </Card>
    </div>
  );
}
