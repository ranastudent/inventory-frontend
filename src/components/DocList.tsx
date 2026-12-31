"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useApi, useDebounced } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { downloadCsv } from "@/lib/download";
import type { Paged, Purchase, Sale } from "@/lib/types";
import { Badge, Button, Card, ErrorBox, PageHeader, Pagination, Spinner, Table, Td } from "./ui";

/** Sales or purchases list with date range + invoice search. */
export function DocList({ kind }: { kind: "sales" | "purchases" }) {
  const { t, money, date } = useI18n();
  const { can } = useAuth();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const dq = useDebounced(q);
  const { data, loading, error, reload } = useApi<Paged<Sale | Purchase>>(`/api/${kind}`, { from: from || undefined, to: to || undefined, q: dq || undefined, page, pageSize: 20 });
  const sales = kind === "sales";
  const showProfit = sales && can("OWNER", "MANAGER");

  const exportCsv = () =>
    data &&
    downloadCsv(`${kind}.csv`, [
      [t("Invoice"), t("Date"), sales ? t("Customer") : t("Supplier"), t("Total"), t("Paid"), t("Due"), t("Payment method")],
      ...data.items.map((d) => [
        d.invoiceNo,
        date(d.date),
        (sales ? (d as Sale).customer?.name : (d as Purchase).supplier?.name) ?? "",
        String(d.total),
        String(d.paid),
        String(d.due),
        (d as Sale).paymentMethod ?? ""
      ])
    ]);

  return (
    <div>
      <PageHeader
        title={sales ? t("Sales") : t("Purchases")}
        actions={
          <>
            <Button variant="secondary" onClick={exportCsv}>
              {t("Export CSV")}
            </Button>
            <Link href={`/${kind}/new`}>
              <Button>+ {sales ? t("New sale") : t("New purchase")}</Button>
            </Link>
          </>
        }
      />
      <Card>
        <div className="mb-3 flex flex-wrap items-end gap-2 text-sm">
          {sales && (
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder={t("Invoice no.")}
              aria-label={t("Invoice no.")}
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
          )}
          <label className="flex items-center gap-1">
            {t("From")} <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} className="rounded-lg border border-slate-300 px-2 py-1.5" />
          </label>
          <label className="flex items-center gap-1">
            {t("To")} <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} className="rounded-lg border border-slate-300 px-2 py-1.5" />
          </label>
        </div>
        <ErrorBox error={error} onRetry={reload} />
        {loading && !data ? (
          <Spinner />
        ) : (
          <>
            <Table
              head={[t("Invoice"), t("Date"), sales ? t("Customer") : t("Supplier"), t("Total"), t("Paid"), t("Due"), showProfit ? t("Profit") : null].filter((x) => x !== null)}
              empty={data?.items.length === 0}
            >
              {data?.items.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <Td>
                    <Link href={`/${kind}/${d.id}`} className="font-medium text-emerald-700 hover:underline">
                      {d.invoiceNo}
                    </Link>
                  </Td>
                  <Td>{date(d.date)}</Td>
                  <Td>{(sales ? (d as Sale).customer?.name : (d as Purchase).supplier?.name) ?? <span className="text-slate-400">{sales ? t("Walk-in") : "—"}</span>}</Td>
                  <Td className="tabular-nums">{money(d.total)}</Td>
                  <Td className="tabular-nums">
                    {money(d.paid)} {(d as Sale).paymentMethod && <Badge>{t((d as Sale).paymentMethod)}</Badge>}
                  </Td>
                  <Td className={Number(d.due) > 0 ? "tabular-nums text-rose-600" : "tabular-nums"}>{money(d.due)}</Td>
                  {showProfit && <Td className="tabular-nums text-emerald-700">{money((d as Sale).profit)}</Td>}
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
