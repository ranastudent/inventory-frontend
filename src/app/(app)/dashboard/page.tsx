"use client";

import Link from "next/link";
import { fillSeries, lastNDays } from "@/lib/calc";
import { useApi } from "@/lib/hooks";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { pick, rowsOf } from "@/lib/pick";
import type { Product, Sale } from "@/lib/types";
import { AiSummaryCard } from "@/components/ai";
import { Badge, BarChart, Button, Card, ErrorBox, PageHeader, Spinner, Stat, Table, Td } from "@/components/ui";

export default function DashboardPage() {
  const { user, business, can } = useAuth();
  const { t, money, qty, date, dateTime, d } = useI18n();
  const manager = can("OWNER", "MANAGER");
  const { data, error, loading, reload } = useApi<any>("/api/dashboard");

  const days = lastNDays(7);
  const series = fillSeries(rowsOf<any>(pick(data, "salesLast7Days", "last7Days", "salesChart", "chart", "daily") ?? []), days);
  const lowStock = rowsOf<Product>(pick(data, "lowStock", "lowStockProducts", "lowStockItems") ?? []);
  const recent = rowsOf<Sale>(pick(data, "recentSales", "recent") ?? []);

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Welcome, {name}", { name: user?.name ?? "" })}
        subtitle={business?.name}
        actions={
          <>
            <Link href="/sales/new">
              <Button>+ {t("New sale")}</Button>
            </Link>
            {manager && (
              <Link href="/purchases/new">
                <Button variant="secondary">+ {t("New purchase")}</Button>
              </Link>
            )}
          </>
        }
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        data && (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat
                label={t("Today's sales")}
                value={money(pick(data, "today.sales", "today.total", "todaySales"))}
                tone="emerald"
                hint={pick(data, "today.count", "todayCount", "today.invoices") !== undefined ? t("{n} invoices", { n: d(Number(pick(data, "today.count", "todayCount", "today.invoices"))) }) : undefined}
              />
              {manager && pick(data, "today.profit", "todayProfit") !== undefined ? (
                <Stat label={t("Today's profit")} value={money(pick(data, "today.profit", "todayProfit"))} tone="sky" />
              ) : (
                <Stat label={t("This month's sales")} value={money(pick(data, "month.sales", "month.total", "monthSales"))} />
              )}
              <Stat label={t("Receivable (customer due)")} value={money(pick(data, "receivable", "customerDue", "totals.receivable", "dues.receivable"))} tone="rose" />
              {manager ? (
                <Stat label={t("Payable (supplier due)")} value={money(pick(data, "payable", "supplierDue", "totals.payable", "dues.payable"))} tone="amber" />
              ) : (
                <Stat label={t("Low-stock items")} value={d(Number(pick(data, "lowStockCount", "counts.lowStock") ?? lowStock.length))} tone="amber" />
              )}
              {manager && pick(data, "month.sales", "month.total", "monthSales") !== undefined && pick(data, "today.profit", "todayProfit") !== undefined && (
                <Stat label={t("This month's sales")} value={money(pick(data, "month.sales", "month.total", "monthSales"))} />
              )}
              {manager && pick(data, "month.profit", "monthProfit") !== undefined && <Stat label={t("This month's profit")} value={money(pick(data, "month.profit", "monthProfit"))} tone="sky" />}
              {manager && pick(data, "stockValue", "stock.value", "totals.stockValue") !== undefined && (
                <Stat label={t("Stock value (cost)")} value={money(pick(data, "stockValue", "stock.value", "totals.stockValue"))} />
              )}
              {manager && <Stat label={t("Low-stock items")} value={d(Number(pick(data, "lowStockCount", "counts.lowStock") ?? lowStock.length))} tone="amber" />}
            </div>
            <AiSummaryCard />
            <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
              <Card title={t("Sales – last 7 days")}>
                <BarChart data={series.map((p) => ({ label: d(date(p.date).slice(0, 6)), value: p.total }))} format={money} />
              </Card>
              <Card title={t("Low stock")} actions={<Link href="/products" className="text-xs text-emerald-700 hover:underline">{t("View all")}</Link>}>
                {lowStock.length === 0 ? (
                  <p className="py-4 text-center text-sm text-slate-500">{t("All products are above their reorder level")}</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-sm">
                    {lowStock.slice(0, 8).map((p) => (
                      <li key={p.id} className="flex items-center justify-between py-1.5">
                        <Link href={`/products/${p.id}`} className="truncate hover:text-emerald-700">
                          {p.name}
                        </Link>
                        <Badge tone="amber">
                          {qty(p.stock)} {p.unit}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
            <Card title={t("Recent sales")} actions={<Link href="/sales" className="text-xs text-emerald-700 hover:underline">{t("View all")}</Link>}>
              <Table head={[t("Invoice"), t("Time"), t("Customer"), t("Total"), t("Due")]} empty={recent.length === 0}>
                {recent.slice(0, 8).map((s) => (
                  <tr key={s.id}>
                    <Td>
                      <Link href={`/sales/${s.id}`} className="text-emerald-700 hover:underline">
                        {s.invoiceNo}
                      </Link>
                    </Td>
                    <Td>{dateTime(s.date)}</Td>
                    <Td>{s.customer?.name ?? t("Walk-in")}</Td>
                    <Td className="tabular-nums">{money(s.total)}</Td>
                    <Td className={Number(s.due) > 0 ? "tabular-nums text-rose-600" : "tabular-nums"}>{money(s.due)}</Td>
                  </tr>
                ))}
              </Table>
            </Card>
          </>
        )
      )}
    </div>
  );
}
