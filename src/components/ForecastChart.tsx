"use client";

/** History (solid) + forecast (dashed) with its 80% band, as a small responsive SVG. */
export function ForecastChart({
  history,
  days,
  height = 200,
  label
}: {
  history: { date: string; units: number }[];
  days: { date: string; units: number; low: number; high: number }[];
  height?: number;
  label?: string;
}) {
  const W = 640;
  const H = height;
  const pad = { l: 34, r: 8, t: 10, b: 22 };
  const n = history.length + days.length;
  if (n === 0) return null;
  const max = Math.max(1, ...history.map((h) => h.units), ...days.map((d) => d.high));
  const x = (i: number) => pad.l + (i / Math.max(1, n - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => H - pad.b - (v / max) * (H - pad.t - pad.b);
  const hist = history.map((h, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(h.units).toFixed(1)}`).join(" ");
  const off = history.length;
  const startF = history.length ? `M${x(off - 1).toFixed(1)},${y(history[off - 1].units).toFixed(1)} ` : "";
  const fc = startF + days.map((d, i) => `${!startF && !i ? "M" : "L"}${x(off + i).toFixed(1)},${y(d.units).toFixed(1)}`).join(" ");
  const band =
    days.length > 0
      ? `M${days.map((d, i) => `${x(off + i).toFixed(1)},${y(d.high).toFixed(1)}`).join(" L")} L${[...days]
          .reverse()
          .map((d, i) => `${x(off + days.length - 1 - i).toFixed(1)},${y(d.low).toFixed(1)}`)
          .join(" L")} Z`
      : "";
  const ticks = [0, max / 2, max];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={label ?? "forecast chart"}>
      {ticks.map((v, i) => (
        <g key={i}>
          <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className="stroke-slate-200" />
          <text x={pad.l - 4} y={y(v) + 3} textAnchor="end" fontSize="10" className="fill-slate-500">
            {Math.round(v * 10) / 10}
          </text>
        </g>
      ))}
      {off > 0 && days.length > 0 && <line x1={x(off - 0.5)} x2={x(off - 0.5)} y1={pad.t} y2={H - pad.b} className="stroke-slate-300" strokeDasharray="3 3" />}
      {band && <path d={band} className="fill-emerald-200" opacity="0.6" />}
      <path d={hist} fill="none" stroke="#0f766e" strokeWidth="1.8" />
      <path d={fc} fill="none" stroke="#059669" strokeWidth="2" strokeDasharray="5 4" />
      {history[0] && (
        <text x={pad.l} y={H - 6} fontSize="10" className="fill-slate-500">
          {history[0].date}
        </text>
      )}
      {days.length > 0 && (
        <text x={W - pad.r} y={H - 6} fontSize="10" className="fill-slate-500" textAnchor="end">
          {days[days.length - 1].date}
        </text>
      )}
    </svg>
  );
}
