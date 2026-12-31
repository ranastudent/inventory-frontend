"use client";

import { useState } from "react";
import { daysAgoBd, todayBd } from "@/lib/calc";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { DateRange } from "./kit";
import { Alert, Badge, BarChart, Card, ErrorBox, Select, Spinner, Stat, Table, Td } from "./ui";

function useRange(days = 30) {
  const [from, setFrom] = useState(daysAgoBd(days - 1));
  const [to, setTo] = useState(todayBd());
  return { from, to, setFrom, setTo };
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function HourlyReport() {
  const { t, money, d } = useI18n();
  const r = useRange();
  const { data, error, loading, reload } = useApi<{
    hours: { hour: number; sales: number; revenue: string }[];
    heatmap: { day: number | string; hours: number[]; revenue: string }[];
    busiestHours?: number[];
    bestDay?: string | number | { day: string | number };
  }>("/api/reports/hourly", { from: r.from, to: r.to });
  const max = Math.max(1, ...(data?.heatmap ?? []).flatMap((x) => x.hours));
  const dayName = (v: string | number) => (typeof v === "number" ? t(DAYS[v] ?? String(v)) : t(v));
  return (
    <div className="space-y-4">
      <DateRange {...r} />
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        data && (
          <>
            {!!data.busiestHours?.length && (
              <Alert tone="emerald">
                {t("Busiest hours")}: {data.busiestHours.map((h) => `${d(h)}:00`).join(", ")}
              </Alert>
            )}
            <Card title={t("Sales by hour")}>
              <BarChart data={data.hours.map((h) => ({ label: d(h.hour), value: Number(h.revenue) }))} format={money} />
            </Card>
            <Card title={t("Week heatmap")}>
              <div className="overflow-x-auto">
                <table className="text-[10px]">
                  <tbody>
                    {data.heatmap.map((row) => (
                      <tr key={String(row.day)}>
                        <th className="pr-2 text-left font-medium text-slate-500">{dayName(row.day)}</th>
                        {row.hours.map((v, h) => (
                          <td key={h} title={`${h}:00 · ${v}`} className="h-5 w-5 rounded-sm" style={{ background: v ? `color-mix(in oklab, #0d9488 ${Math.round((v / max) * 90) + 10}%, transparent)` : "var(--color-slate-100)" }} />
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <th />
                      {Array.from({ length: 24 }, (_, h) => (
                        <td key={h} className="text-center text-slate-400">
                          {h % 3 === 0 ? d(h) : ""}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )
      )}
    </div>
  );
}

export function StaffReport() {
  const { t, money, d } = useI18n();
  const r = useRange();
  const { data, error, loading, reload } = useApi<{
    items: { user: { id: string; name: string; role?: string }; sales: number; revenue: string; returns: string; netRevenue: string; discountGiven: string; averageSale: string; profit?: string; commissionPercent: string; commission: string }[];
    totalCommission: string;
  }>("/api/reports/staff", { from: r.from, to: r.to });
  return (
    <div className="space-y-4">
      <DateRange {...r} />
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        data && (
          <Card title={`${t("Total commission")}: ${money(data.totalCommission)}`}>
            <p className="mb-2 text-xs text-slate-500">{t("Set each person's commission % on the Users page.")}</p>
            <Table head={[t("Staff"), t("Invoices"), t("Net sales"), t("Average sale"), t("Discount given"), t("Profit"), t("Commission")]} empty={data.items.length === 0}>
              {data.items.map((x) => (
                <tr key={x.user.id}>
                  <Td>{x.user.name}</Td>
                  <Td>{d(x.sales)}</Td>
                  <Td className="tabular-nums">{money(x.netRevenue)}</Td>
                  <Td className="tabular-nums">{money(x.averageSale)}</Td>
                  <Td className="tabular-nums">{money(x.discountGiven)}</Td>
                  <Td className="tabular-nums">{x.profit !== undefined ? money(x.profit) : "—"}</Td>
                  <Td className="tabular-nums font-semibold text-emerald-700">
                    {money(x.commission)} <span className="text-xs font-normal text-slate-500">({Number(x.commissionPercent)}%)</span>
                  </Td>
                </tr>
              ))}
            </Table>
          </Card>
        )
      )}
    </div>
  );
}

export function MarginsReport() {
  const { t, money, qty } = useI18n();
  const r = useRange();
  const [sort, setSort] = useState("profit");
  const { data, error, loading, reload } = useApi<{
    items: { product: { id: string; name: string }; quantitySold: string; revenue: string; cost: string; profit: string; marginPercent: string | number; currentMarginPercent?: string | number }[];
    totals?: { revenue: string; cost: string; profit: string; marginPercent?: string | number };
    lossMaking?: number | unknown[];
  }>("/api/reports/margins", { from: r.from, to: r.to, sort });
  const loss = Array.isArray(data?.lossMaking) ? data.lossMaking.length : Number(data?.lossMaking ?? 0);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <DateRange {...r} />
        <Select aria-label={t("Sort")} value={sort} onChange={(e) => setSort(e.target.value)} className="w-48">
          <option value="profit">{t("Most profit")}</option>
          <option value="margin">{t("Highest margin")}</option>
          <option value="lowMargin">{t("Lowest margin")}</option>
          <option value="revenue">{t("Most revenue")}</option>
        </Select>
      </div>
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        data && (
          <>
            {data.totals && (
              <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-4">
                <Stat label={t("Revenue")} value={money(data.totals.revenue)} tone="emerald" />
                <Stat label={t("Cost")} value={money(data.totals.cost)} />
                <Stat label={t("Profit")} value={money(data.totals.profit)} tone="sky" />
                <Stat label={t("Loss-making products")} value={loss} tone={loss ? "rose" : "slate"} />
              </div>
            )}
            <Card>
              <Table head={[t("Product"), t("Qty sold"), t("Revenue"), t("Profit"), t("Margin")]} empty={data.items.length === 0}>
                {data.items.map((x) => (
                  <tr key={x.product.id}>
                    <Td className="whitespace-normal">{x.product.name}</Td>
                    <Td>{qty(x.quantitySold)}</Td>
                    <Td className="tabular-nums">{money(x.revenue)}</Td>
                    <Td className={`tabular-nums ${Number(x.profit) < 0 ? "text-rose-600" : ""}`}>{money(x.profit)}</Td>
                    <Td>
                      <Badge tone={Number(x.marginPercent) < 0 ? "rose" : Number(x.marginPercent) < 10 ? "amber" : "emerald"}>{Number(x.marginPercent).toFixed(1)}%</Badge>
                    </Td>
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

export function AbcReport() {
  const { t, money, qty } = useI18n();
  const r = useRange(90);
  const [by, setBy] = useState("revenue");
  const { data, error, loading, reload } = useApi<{
    summary: { class: string; products: number; productSharePercent: number | string; value: string; stockValue?: string }[];
    items: { product: { id: string; name: string }; quantitySold: string; revenue: string; profit?: string; class: string; sharePercent: number | string; cumulativePercent: number | string }[];
    advice?: string | string[] | Record<string, string>;
  }>("/api/reports/abc", { from: r.from, to: r.to, by });
  const advice = data?.advice ? (typeof data.advice === "string" ? [data.advice] : Array.isArray(data.advice) ? data.advice : Object.entries(data.advice).map(([k, v]) => `${k}: ${v}`)) : [];
  const tone = (c: string) => (c === "A" ? "emerald" : c === "B" ? "amber" : "slate") as "emerald" | "amber" | "slate";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <DateRange {...r} />
        <Select aria-label={t("By")} value={by} onChange={(e) => setBy(e.target.value)} className="w-40">
          <option value="revenue">{t("By revenue")}</option>
          <option value="profit">{t("By profit")}</option>
        </Select>
      </div>
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        data && (
          <>
            <div className="stagger grid gap-3 sm:grid-cols-3">
              {data.summary.map((s) => (
                <div key={s.class} className="surface lift rounded-2xl border p-4">
                  <Badge tone={tone(s.class)}>{t("Class {c}", { c: s.class })}</Badge>
                  <p className="mt-2 text-2xl font-bold">{money(s.value)}</p>
                  <p className="text-xs text-slate-500">{t("{n} products ({p}% of items)", { n: s.products, p: Number(s.productSharePercent).toFixed(0) })}</p>
                </div>
              ))}
            </div>
            {advice.map((a, i) => (
              <Alert key={i} tone="sky">
                {a}
              </Alert>
            ))}
            <Card>
              <Table head={[t("Product"), t("Class"), t("Qty sold"), t("Revenue"), t("Share"), t("Cumulative")]} empty={data.items.length === 0}>
                {data.items.map((x) => (
                  <tr key={x.product.id}>
                    <Td className="whitespace-normal">{x.product.name}</Td>
                    <Td>
                      <Badge tone={tone(x.class)}>{x.class}</Badge>
                    </Td>
                    <Td>{qty(x.quantitySold)}</Td>
                    <Td className="tabular-nums">{money(x.revenue)}</Td>
                    <Td>{Number(x.sharePercent).toFixed(1)}%</Td>
                    <Td>{Number(x.cumulativePercent).toFixed(1)}%</Td>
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

export function VatReport() {
  const { t, money } = useI18n();
  const r = useRange(90);
  const { data, error, loading, reload } = useApi<{
    currentVatPercent: number | string;
    months: { month: string; sales: number; grossSales: string; taxableValue: string; vatCollected: string; vatRefunded: string; netVat: string }[];
    totals: { grossSales?: string; vatCollected: string; vatRefunded: string; netVat: string };
  }>("/api/reports/vat", { from: r.from, to: r.to });
  return (
    <div className="space-y-4">
      <DateRange {...r} />
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        data && (
          <>
            <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label={t("Current VAT rate")} value={`${Number(data.currentVatPercent)}%`} />
              <Stat label={t("VAT collected")} value={money(data.totals.vatCollected)} tone="emerald" />
              <Stat label={t("VAT refunded")} value={money(data.totals.vatRefunded)} tone="amber" />
              <Stat label={t("Net VAT payable")} value={money(data.totals.netVat)} tone="sky" />
            </div>
            <Card>
              <Table head={[t("Month"), t("Invoices"), t("Gross sales"), t("Taxable value"), t("VAT collected"), t("VAT refunded"), t("Net VAT")]} empty={data.months.length === 0}>
                {data.months.map((m) => (
                  <tr key={m.month}>
                    <Td>{m.month}</Td>
                    <Td>{m.sales}</Td>
                    <Td className="tabular-nums">{money(m.grossSales)}</Td>
                    <Td className="tabular-nums">{money(m.taxableValue)}</Td>
                    <Td className="tabular-nums">{money(m.vatCollected)}</Td>
                    <Td className="tabular-nums">{money(m.vatRefunded)}</Td>
                    <Td className="tabular-nums font-semibold">{money(m.netVat)}</Td>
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
