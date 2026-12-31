"use client";

import Link from "next/link";
import { useState } from "react";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { ForecastChart } from "@/components/ForecastChart";
import { Alert, Badge, Card, ErrorBox, Modal, PageHeader, Select, Spinner, Table, Td } from "@/components/ui";

interface FItem {
  product: { id: string; name: string; unit: string; stock: string | number };
  trend: "up" | "down" | "flat";
  trendPerDay: number;
  level: number;
  total: number;
  daysOfCover: number | null;
  stockoutDate: string | null;
  seasonality: Record<string, number>;
}

interface FDetail extends FItem {
  history: { date: string; units: number }[];
  days: { date: string; units: number; low: number; high: number }[];
}

const TREND = { up: "↗", down: "↘", flat: "→" } as const;

export default function ForecastPage() {
  const { t, d, qty, date } = useI18n();
  const [horizon, setHorizon] = useState(14);
  const { data, error, reload } = useApi<{ history: number; horizon: number; items: FItem[]; stockoutSoon: { productId: string; name: string; stockoutDate: string }[] }>("/api/forecast", {
    horizon,
    limit: 30
  });
  const [open, setOpen] = useState<FItem | null>(null);

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Demand forecast")}
        subtitle={t("Expected sales of your best sellers, from recent sales and weekday patterns")}
        actions={
          <Select aria-label={t("Forecast days")} name="horizon" value={horizon} onChange={(e) => setHorizon(Number(e.target.value))}>
            {[7, 14, 30, 60].map((n) => (
              <option key={n} value={n}>
                {t("Next")} {d(n)} {t("days")}
              </option>
            ))}
          </Select>
        }
      />
      {error && <ErrorBox error={error} onRetry={reload} />}
      {!data && !error && <Spinner />}
      {data && data.stockoutSoon.length > 0 && (
        <Alert tone="amber">
          <b>{t("May run out soon")}:</b> {data.stockoutSoon.map((s) => `${s.name} (${date(s.stockoutDate)})`).join(", ")}{" "}
          <Link href="/reorder" className="underline">
            {t("Reorder suggestions")}
          </Link>
        </Alert>
      )}
      {data && (
        <Card>
          {data.items.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">{t("Not enough sales yet. The forecast needs about two weeks of sales.")}</p>
          ) : (
            <Table head={[t("Product"), t("Trend"), t("Expected sales"), t("Stock"), t("Days of cover"), t("Runs out")]}>
              {data.items.map((f) => (
                <tr key={f.product.id}>
                  <Td>
                    <button className="text-left font-medium text-emerald-700 hover:underline" onClick={() => setOpen(f)}>
                      {f.product.name}
                    </button>
                  </Td>
                  <Td>
                    <Badge tone={f.trend === "up" ? "emerald" : f.trend === "down" ? "rose" : "slate"}>
                      {TREND[f.trend]} {t(f.trend)}
                    </Badge>
                  </Td>
                  <Td className="tabular-nums">
                    {qty(f.total)} {f.product.unit}
                  </Td>
                  <Td className="tabular-nums">{qty(f.product.stock)}</Td>
                  <Td className="tabular-nums">{f.daysOfCover == null ? "—" : d(Math.round(f.daysOfCover))}</Td>
                  <Td>{f.stockoutDate ? <Badge tone="rose">{date(f.stockoutDate)}</Badge> : <span className="text-slate-400">—</span>}</Td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      )}
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.product.name ?? ""} wide>
        {open && <ForecastDetail id={open.product.id} horizon={horizon} />}
      </Modal>
    </div>
  );
}

function ForecastDetail({ id, horizon }: { id: string; horizon: number }) {
  const { t, qty, date, d } = useI18n();
  const { data, error } = useApi<FDetail>(`/api/forecast/products/${id}`, { horizon });
  if (error) return <ErrorBox error={error} />;
  if (!data) return <Spinner />;
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return (
    <div className="space-y-3 text-sm">
      <ForecastChart history={data.history} days={data.days} label={t("Daily sales and forecast")} />
      <p className="text-xs text-slate-500">{t("Solid line: sales so far. Dashed: forecast, with the likely range shaded.")}</p>
      <p>
        {t("Expected sales")}: <b>{qty(data.total)}</b> · {t("Days of cover")}: <b>{data.daysOfCover == null ? "—" : d(Math.round(data.daysOfCover))}</b>
        {data.stockoutDate && (
          <>
            {" "}
            · {t("Runs out")}: <b className="text-rose-600">{date(data.stockoutDate)}</b>
          </>
        )}
      </p>
      <div className="flex flex-wrap gap-1">
        {days.map((k) => (
          <span key={k} className="rounded bg-slate-100 px-2 py-1 text-xs">
            {t(k)} ×{data.seasonality?.[k] ?? 1}
          </span>
        ))}
      </div>
    </div>
  );
}
