"use client";

import Link from "next/link";
import { fillSeries, lastNDays } from "@/lib/calc";
import { useApi } from "@/lib/hooks";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { pick, rowsOf } from "@/lib/pick";
import type { Product, Sale } from "@/lib/types";
import { AiSummaryCard } from "@/components/ai";
import { Badge, BarChart, Button, Card, CountUp, ErrorBox, PageHeader, SkeletonStats, Spinner, Stat, Table, Td } from "@/components/ui";
import { Mascot } from "@/components/Mascot";
import { num } from "@/lib/format";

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
        <div className="space-y-4">
          <SkeletonStats count={8} />
          <Spinner rows={4} />
        </div>
      ) : (
        data && (
          <>
            <div className="stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat
                label={t("Today's sales")}
                value={<CountUp value={num(pick(data, "today.sales", "today.total", "todaySales"))} format={money} />}
                tone="emerald"
                hint={pick(data, "todaySalesCount", "today.count") !== undefined ? t("{n} invoices", { n: d(Number(pick(data, "todaySalesCount", "today.count"))) }) : undefined}
              />
              {manager && pick(data, "today.profit", "todayProfit") !== undefined ? (
                <Stat label={t("Today's profit")} value={<CountUp value={num(pick(data, "today.profit", "todayProfit"))} format={money} />} tone="sky" />
              ) : (
                <Stat label={t("This month's sales")} value={<CountUp value={num(pick(data, "month.sales", "month.total", "monthSales"))} format={money} />} />
              )}
              <Stat label={t("Receivable (customer due)")} value={<CountUp value={num(pick(data, "customerDue", "receivable"))} format={money} />} tone="rose" />
              {manager ? (
                <Stat label={t("Payable (supplier due)")} value={<CountUp value={num(pick(data, "supplierDue", "payable"))} format={money} />} tone="amber" />
              ) : (
                <Stat label={t("Low-stock items")} value={<CountUp value={Number(pick(data, "lowStockCount", "counts.lowStock") ?? lowStock.length)} format={(v) => d(Math.round(v))} />} tone="amber" />
              )}
              {manager && pick(data, "month.sales", "month.total", "monthSales") !== undefined && pick(data, "today.profit", "todayProfit") !== undefined && (
                <Stat label={t("This month's sales")} value={<CountUp value={num(pick(data, "month.sales", "month.total", "monthSales"))} format={money} />} />
              )}
              {manager && pick(data, "month.profit", "monthProfit") !== undefined && <Stat label={t("This month's profit")} value={<CountUp value={num(pick(data, "month.profit", "monthProfit"))} format={money} />} tone="sky" />}
              {manager && pick(data, "stockValue", "stock.value", "totals.stockValue") !== undefined && (
                <Stat label={t("Stock value (cost)")} value={<CountUp value={num(pick(data, "stockValue", "stock.value", "totals.stockValue"))} format={money} />} />
              )}
              {manager && <Stat label={t("Low-stock items")} value={<CountUp value={Number(pick(data, "lowStockCount", "counts.lowStock") ?? lowStock.length)} format={(v) => d(Math.round(v))} />} tone="amber" />}
            </div>
            {manager && <AiSummaryCard />}
            <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
              <Card title={t("Sales – last 7 days")}>
                <BarChart data={series.map((p) => ({ label: d(date(p.date).slice(0, 6)), value: p.total }))} format={money} />
              </Card>
              <Card
                title={
                  <span className="flex items-center gap-2">
                    {lowStock.length > 0 && <Mascot mood="alert" size={36} label={t("Low stock alert")} className="text-slate-900" />}
                    {t("Low stock")}
                  </span>
                }
                actions={<Link href="/products" className="text-xs text-emerald-700 hover:underline">{t("View all")}</Link>}>
                {lowStock.length === 0 ? (
                  <div className="flex flex-col items-center gap-1 py-4 text-center text-sm text-slate-500">
                    <Mascot mood="happy" size={64} className="text-slate-900" />
                    {t("All products are above their reorder level")}
                  </div>
                ) : (
                  <ul className="stagger divide-y divide-slate-100 text-sm">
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
