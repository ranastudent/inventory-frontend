"use client";

import { useState } from "react";
import { downloadPost } from "@/lib/api";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { ProductPicker } from "@/components/pickers";
import { useAction } from "@/components/kit";
import { Button, Card, PageHeader, Select, Table, Td } from "@/components/ui";

interface Layout {
  id: string;
  description: string;
  perPage: number;
  widthMm: number;
  heightMm: number;
}

export default function LabelsPage() {
  const { t, money } = useI18n();
  const { data: layouts } = useApi<Layout[]>("/api/labels/layouts");
  const [layout, setLayout] = useState("a4-3x8");
  const [rows, setRows] = useState<{ product: Product; copies: number }[]>([]);
  const [opts, setOpts] = useState({ showName: true, showPrice: true, showBusiness: false, skip: 0 });
  const { run, busy } = useAction();
  const count = rows.reduce((s, r) => s + r.copies, 0);
  return (
    <div className="space-y-4">
      <PageHeader title={t("Barcode labels")} subtitle={t("Print Code 128 barcode stickers for A4 sheets or label rolls")} />
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card title={t("Products")}>
          <ProductPicker placeholder={t("Add product…")} onPick={(p) => setRows((rs) => (rs.some((r) => r.product.id === p.id) ? rs.map((r) => (r.product.id === p.id ? { ...r, copies: r.copies + 1 } : r)) : [...rs, { product: p, copies: 1 }]))} />
          <div className="mt-3">
            <Table head={[t("Product"), t("Barcode / SKU"), t("Price"), t("Copies"), ""]} empty={rows.length === 0} emptyText={t("Add products to print their labels")}>
              {rows.map((r, i) => (
                <tr key={r.product.id}>
                  <Td className="whitespace-normal">{r.product.name}</Td>
                  <Td className="font-mono text-xs">{r.product.barcode || r.product.sku}</Td>
                  <Td className="tabular-nums">{money(r.product.salePrice)}</Td>
                  <Td>
                    <input aria-label={t("Copies")} type="number" min="1" max="500" value={r.copies} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, copies: Math.max(1, Number(e.target.value) || 1) } : x)))} className="w-20 rounded border border-slate-300 bg-white px-2 py-1" />
                  </Td>
                  <Td>
                    <button className="text-rose-600" onClick={() => setRows(rows.filter((_, j) => j !== i))} aria-label={t("Remove")}>
                      ✕
                    </button>
                  </Td>
                </tr>
              ))}
            </Table>
          </div>
        </Card>
        <Card title={t("Sheet")}>
          <div className="space-y-3 text-sm">
            <Select label={t("Layout")} value={layout} onChange={(e) => setLayout(e.target.value)}>
              {(layouts ?? [{ id: "a4-3x8", description: "A4 3×8", perPage: 24, widthMm: 70, heightMm: 37 }]).map((l) => (
                <option key={l.id} value={l.id}>
                  {l.description} ({l.widthMm}×{l.heightMm} mm)
                </option>
              ))}
            </Select>
            {(["showName", "showPrice", "showBusiness"] as const).map((k) => (
              <label key={k} className="flex items-center gap-2">
                <input type="checkbox" checked={opts[k]} onChange={(e) => setOpts({ ...opts, [k]: e.target.checked })} />
                {k === "showName" ? t("Show product name") : k === "showPrice" ? t("Show price") : t("Show shop name")}
              </label>
            ))}
            {layout.startsWith("a4") && (
              <label className="block">
                <span className="mb-1 block font-medium text-slate-700">{t("Skip used labels on the sheet")}</span>
                <input type="number" min="0" value={opts.skip} onChange={(e) => setOpts({ ...opts, skip: Math.max(0, Number(e.target.value) || 0) })} className="w-24 rounded-lg border border-slate-300 bg-white px-2 py-1.5" />
              </label>
            )}
            <Button
              className="w-full"
              disabled={!rows.length}
              loading={busy === "pdf"}
              onClick={() =>
                run(
                  "pdf",
                  () => downloadPost("/api/labels", { items: rows.map((r) => ({ productId: r.product.id, copies: r.copies })), layout, ...opts }, "labels.pdf"),
                  t("{n} labels ready", { n: count })
                )
              }
            >
              🏷️ {t("Download label PDF")} ({count})
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
