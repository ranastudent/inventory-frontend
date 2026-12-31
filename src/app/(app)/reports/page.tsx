"use client";

import Link from "next/link";
import { useState } from "react";
import { daysAgoBd, todayBd } from "@/lib/calc";
import { ExportButtons } from "@/components/ExportButtons";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { pick, rowsOf } from "@/lib/pick";
import { BarChart, Button, Card, cn, ErrorBox, PageHeader, Spinner, Stat, Table, Td } from "@/components/ui";

type Tab = "sales" | "pl" | "stock" | "top" | "dead";

function DateRange({ from, to, setFrom, setTo }: { from: string; to: string; setFrom: (v: string) => void; setTo: (v: string) => void }) {
  const { t } = useI18n();
  const preset = (days: number) => {
    setFrom(daysAgoBd(days - 1));
    setTo(todayBd());
  };
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
      <label className="flex items-center gap-1">
        {t("From")} <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1.5" />
      </label>
      <label className="flex items-center gap-1">
        {t("To")} <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1.5" />
      </label>
      <Button size="sm" variant="ghost" onClick={() => preset(1)}>{t("Today")}</Button>
      <Button size="sm" variant="ghost" onClick={() => preset(7)}>{t("7 days")}</Button>
      <Button size="sm" variant="ghost" onClick={() => preset(30)}>{t("30 days")}</Button>
    </div>
  );
}

function SalesReport() {
  const { t, money, d } = useI18n();
  const [from, setFrom] = useState(daysAgoBd(29));
  const [to, setTo] = useState(todayBd());
  const { data, error, loading, reload } = useApi<any>("/api/reports/sales", { from, to });
  const days = rowsOf<any>(data, "daily", "byDay", "days");
  const s = pick<any>(data, "summary", "totals") ?? data ?? {};
  return (
    <div>
      <DateRange from={from} to={to} setFrom={setFrom} setTo={setTo} />
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        data && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              <Stat label={t("Invoices")} value={d(Number(pick(s, "count", "salesCount", "invoices") ?? 0))} />
              <Stat label={t("Sales")} value={money(pick(s, "total", "sales", "revenue"))} tone="emerald" />
              <Stat label={t("Received")} value={money(pick(s, "paid", "received"))} />
              <Stat label={t("Due")} value={money(pick(s, "due"))} tone="rose" />
              {pick(s, "profit", "grossProfit") !== undefined && <Stat label={t("Profit")} value={money(pick(s, "profit", "grossProfit"))} tone="sky" />}
            </div>
            {days.length > 0 && (
              <Card title={t("Daily sales")}>
                <BarChart data={days.map((r) => ({ label: String(r.date).slice(5, 10), value: Number(pick(r, "total", "sales", "revenue") ?? 0) }))} format={money} />
              </Card>
            )}
            <Card
              title={t("By day")}
              actions={
                <ExportButtons
                  filename={`sales-${from}-${to}`}
                  title={`${t("Sales report")} ${from} – ${to}`}
                  build={() => ({
                    head: [t("Date"), t("Invoices"), t("Sales"), t("Profit")],
                    rows: days.map((r) => [String(r.date).slice(0, 10), String(r.count ?? ""), String(pick(r, "total", "sales") ?? ""), String(pick(r, "profit") ?? "")])
                  })}
                />
              }
            >
              <Table head={[t("Date"), t("Invoices"), t("Sales"), t("Profit")]} empty={days.length === 0}>
                {days.map((r) => (
                  <tr key={String(r.date)}>
                    <Td>{String(r.date).slice(0, 10)}</Td>
                    <Td>{d(r.count ?? "")}</Td>
                    <Td className="tabular-nums">{money(pick(r, "total", "sales", "revenue"))}</Td>
                    <Td className="tabular-nums">{pick(r, "profit") !== undefined ? money(pick(r, "profit")) : "—"}</Td>
                  </tr>
                ))}
              </Table>
            </Card>
          </div>
        )
      )}
    </div>
  );
}

function ProfitLoss() {
  const { t, money } = useI18n();
  const [from, setFrom] = useState(daysAgoBd(29));
  const [to, setTo] = useState(todayBd());
  const { data, error, loading, reload } = useApi<any>("/api/reports/profit-loss", { from, to });
  const byCat = rowsOf<any>(pick(data, "expensesByCategory", "expenseBreakdown") ?? []);
  const lines: [string, unknown, string?][] = [
    [t("Sales revenue"), pick(data, "revenue", "sales", "netSales")],
    [t("Sales returns"), pick(data, "salesReturns", "returns"), "-"],
    [t("Cost of goods sold"), pick(data, "cogs", "costOfGoods"), "-"],
    [t("Gross profit"), pick(data, "grossProfit")],
    [t("Expenses"), pick(data, "expenses", "totalExpenses"), "-"],
    [t("Net profit"), pick(data, "netProfit", "profit")]
  ];
  return (
    <div>
      <DateRange from={from} to={to} setFrom={setFrom} setTo={setTo} />
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        data && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card
              title={t("Profit & loss")}
              actions={
                <ExportButtons
                  filename={`profit-loss-${from}-${to}`}
                  title={`${t("Profit & loss")} ${from} – ${to}`}
                  build={() => ({ head: [t("Item"), t("Amount")], rows: [...lines.filter((l) => l[1] !== undefined).map((l) => [l[0], String(l[1])]), ...byCat.map((c) => [`  ${c.category ?? c.name}`, String(c.total ?? c.amount)])] })}
                />
              }
            >
              <dl className="divide-y divide-slate-100 text-sm">
                {lines
                  .filter((l) => l[1] !== undefined)
                  .map(([label, v, sign]) => (
                    <div key={label} className={cn("flex justify-between py-2", (label === t("Net profit") || label === t("Gross profit")) && "font-semibold")}>
                      <dt>{label}</dt>
                      <dd className={cn("tabular-nums", label === t("Net profit") && (Number(v) < 0 ? "text-rose-600" : "text-emerald-700"))}>
                        {sign}
                        {money(v)}
                      </dd>
                    </div>
                  ))}
              </dl>
            </Card>
            <Card title={t("Expenses by category")}>
              <Table head={[t("Category"), t("Amount")]} empty={byCat.length === 0}>
                {byCat.map((c) => (
                  <tr key={c.category ?? c.name}>
                    <Td>{c.category ?? c.name}</Td>
                    <Td className="tabular-nums">{money(c.total ?? c.amount)}</Td>
                  </tr>
                ))}
              </Table>
            </Card>
          </div>
        )
      )}
    </div>
  );
}

function StockValuation() {
  const { t, money, qty } = useI18n();
  const { data, error, loading, reload } = useApi<any>("/api/reports/stock-valuation");
  const rows = rowsOf<any>(data);
  return (
    <div className="space-y-4">
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat label={t("Stock value (cost)")} value={money(pick(data, "totalCost", "totals.cost", "totalCostValue", "totals.costValue", "summary.costValue", "stockValue"))} tone="emerald" />
            <Stat label={t("Stock value (sale price)")} value={money(pick(data, "totalSale", "totals.sale", "totalSaleValue", "totals.saleValue", "summary.saleValue"))} tone="sky" />
            <Stat label={t("Products")} value={String(pick(data, "count", "totals.count", "summary.count") ?? rows.length)} />
          </div>
          <Card
            title={t("Stock valuation")}
            actions={
              <ExportButtons
                filename="stock-valuation"
                title={t("Stock valuation")}
                build={() => ({
                  head: [t("Product"), "SKU", t("Stock"), t("Cost"), t("Value (cost)")],
                  rows: rows.map((r) => [r.name, r.sku, String(r.stock), String(r.costPrice ?? ""), String(pick(r, "value", "costValue") ?? "")])
                })}
              />
            }
          >
            <Table head={[t("Product"), t("Stock"), t("Cost"), t("Value (cost)"), t("Value (sale)")]} empty={rows.length === 0}>
              {rows.map((r) => (
                <tr key={r.id ?? r.productId}>
                  <Td>
                    <Link href={`/products/${r.id ?? r.productId}`} className="hover:text-emerald-700">
                      {r.name}
                    </Link>
                  </Td>
                  <Td className="tabular-nums">
                    {qty(r.stock)} {r.unit}
                  </Td>
                  <Td className="tabular-nums">{money(r.costPrice)}</Td>
                  <Td className="tabular-nums">{money(pick(r, "value", "costValue"))}</Td>
                  <Td className="tabular-nums">{money(pick(r, "saleValue"))}</Td>
                </tr>
              ))}
            </Table>
          </Card>
        </>
      )}
    </div>
  );
}

function TopProducts() {
  const { t, money, qty } = useI18n();
  const [from, setFrom] = useState(daysAgoBd(29));
  const [to, setTo] = useState(todayBd());
  const { data, error, loading, reload } = useApi<any>("/api/reports/top-products", { from, to, limit: 20 });
  const rows = rowsOf<any>(data);
  return (
    <div>
      <DateRange from={from} to={to} setFrom={setFrom} setTo={setTo} />
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        <Card
          title={t("Top products")}
          actions={
            <ExportButtons
              filename={`top-products-${from}-${to}`}
              title={t("Top products")}
              build={() => ({ head: [t("Product"), t("Qty sold"), t("Revenue"), t("Profit")], rows: rows.map((r) => [r.name ?? r.product?.name, String(pick(r, "quantity", "qty") ?? ""), String(pick(r, "revenue", "total") ?? ""), String(pick(r, "profit") ?? "")]) })}
            />
          }
        >
          <Table head={["#", t("Product"), t("Qty sold"), t("Revenue"), t("Profit")]} empty={rows.length === 0}>
            {rows.map((r, i) => (
              <tr key={r.productId ?? r.id ?? i}>
                <Td>{i + 1}</Td>
                <Td>{r.name ?? r.product?.name}</Td>
                <Td className="tabular-nums">{qty(pick(r, "quantity", "qty", "sold"))}</Td>
                <Td className="tabular-nums">{money(pick(r, "revenue", "total", "sales"))}</Td>
                <Td className="tabular-nums">{pick(r, "profit") !== undefined ? money(pick(r, "profit")) : "—"}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
    </div>
  );
}

function DeadStock() {
  const { t, money, qty, date } = useI18n();
  const [days, setDays] = useState(60);
  const { data, error, loading, reload } = useApi<any>("/api/reports/dead-stock", { days });
  const rows = rowsOf<any>(data);
  return (
    <div>
      <div className="mb-4 flex items-center gap-2 text-sm">
        {t("No sales in the last")}
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label={t("Days")} className="rounded border border-slate-300 px-2 py-1">
          {[30, 60, 90, 180].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        {t("days")}
      </div>
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        <Card
          title={t("Dead stock")}
          actions={
            <ExportButtons
              filename="dead-stock"
              title={t("Dead stock")}
              build={() => ({ head: [t("Product"), t("Stock"), t("Value (cost)"), t("Last sold")], rows: rows.map((r) => [r.name, String(r.stock), String(pick(r, "value", "costValue", "stockValue") ?? ""), String(pick(r, "lastSoldAt", "lastSaleAt") ?? "")]) })}
            />
          }
        >
          <Table head={[t("Product"), t("Stock"), t("Value (cost)"), t("Last sold")]} empty={rows.length === 0}>
            {rows.map((r, i) => (
              <tr key={r.id ?? r.productId ?? i}>
                <Td>{r.name}</Td>
                <Td className="tabular-nums">
                  {qty(r.stock)} {r.unit}
                </Td>
                <Td className="tabular-nums">{money(pick(r, "value", "costValue", "stockValue"))}</Td>
                <Td>{pick(r, "lastSoldAt", "lastSaleAt") ? date(String(pick(r, "lastSoldAt", "lastSaleAt"))) : t("Never")}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
    </div>
  );
}

export default function ReportsPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("sales");
  const tabs: { id: Tab; label: string }[] = [
    { id: "sales", label: t("Sales report") },
    { id: "pl", label: t("Profit & loss") },
    { id: "stock", label: t("Stock valuation") },
    { id: "top", label: t("Top products") },
    { id: "dead", label: t("Dead stock") }
  ];
  return (
    <div>
      <PageHeader title={t("Reports")} />
      <div className="no-print mb-4 flex flex-wrap gap-1 border-b border-slate-200">
        {tabs.map((x) => (
          <button
            key={x.id}
            onClick={() => setTab(x.id)}
            className={cn("-mb-px border-b-2 px-3 py-2 text-sm", tab === x.id ? "border-emerald-600 font-medium text-emerald-700" : "border-transparent text-slate-600 hover:text-slate-900")}
          >
            {x.label}
          </button>
        ))}
      </div>
      {tab === "sales" && <SalesReport />}
      {tab === "pl" && <ProfitLoss />}
      {tab === "stock" && <StockValuation />}
      {tab === "top" && <TopProducts />}
      {tab === "dead" && <DeadStock />}
    </div>
  );
}
