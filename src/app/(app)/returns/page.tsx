"use client";

import Link from "next/link";
import { useState } from "react";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { pick, rowsOf } from "@/lib/pick";
import { ExportButtons } from "@/components/ExportButtons";
import { Badge, Card, cn, ErrorBox, PageHeader, Pagination, Spinner, Table, Td } from "@/components/ui";

export default function ReturnsPage() {
  const { t, money, dateTime } = useI18n();
  const [type, setType] = useState<"SALE" | "PURCHASE">("SALE");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<any>("/api/returns", { type, page, pageSize: 20 });
  const rows = rowsOf<any>(data);
  const docOf = (r: any) => (type === "SALE" ? r.sale : r.purchase);
  const partyOf = (r: any) => pick<string>(r, "customer.name", "supplier.name", "sale.customer.name", "purchase.supplier.name") ?? "—";

  return (
    <div>
      <PageHeader title={t("Returns")} subtitle={t("Open a sale or purchase to record a return")} />
      <div className="mb-3 flex gap-1 border-b border-slate-200">
        {(["SALE", "PURCHASE"] as const).map((x) => (
          <button
            key={x}
            onClick={() => {
              setType(x);
              setPage(1);
            }}
            className={cn("-mb-px border-b-2 px-3 py-2 text-sm", type === x ? "border-emerald-600 font-medium text-emerald-700" : "border-transparent text-slate-600")}
          >
            {x === "SALE" ? t("Sales returns") : t("Purchase returns")}
          </button>
        ))}
      </div>
      <Card
        actions={
          <ExportButtons
            filename={`returns-${type.toLowerCase()}`}
            title={type === "SALE" ? t("Sales returns") : t("Purchase returns")}
            build={() => ({
              head: [t("Date"), t("Return no."), t("Invoice"), t("Party"), t("Amount")],
              rows: rows.map((r) => [dateTime(r.date ?? r.createdAt), r.returnNo ?? r.number ?? "", docOf(r)?.invoiceNo ?? "", partyOf(r), String(pick(r, "total", "amount") ?? "")])
            })}
          />
        }
      >
        <ErrorBox error={error} onRetry={reload} />
        {loading && !data ? (
          <Spinner />
        ) : (
          <>
            <Table head={[t("Date"), t("Return no."), t("Invoice"), t("Party"), t("Refund"), t("Amount")]} empty={rows.length === 0}>
              {rows.map((r) => (
                <tr key={r.id}>
                  <Td>{dateTime(r.date ?? r.createdAt)}</Td>
                  <Td>{r.returnNo ?? r.number ?? "—"}</Td>
                  <Td>
                    {docOf(r) ? (
                      <Link className="text-emerald-700 hover:underline" href={`/${type === "SALE" ? "sales" : "purchases"}/${docOf(r).id}`}>
                        {docOf(r).invoiceNo}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </Td>
                  <Td>{partyOf(r)}</Td>
                  <Td>{r.refundMethod ? <Badge>{t(r.refundMethod)}</Badge> : null}</Td>
                  <Td className="tabular-nums">{money(pick(r, "total", "amount"))}</Td>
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
