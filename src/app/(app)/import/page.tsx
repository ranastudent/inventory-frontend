"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { isAiNotConfigured } from "@/lib/ai";
import { cleanMapping, fileToBase64, IMPORT_FIELDS, type ImportField, type ImportPreview } from "@/lib/files";
import { errorMessage } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useWarehouse } from "@/lib/warehouse";
import { Alert, Badge, Button, Card, PageHeader, Select, Stat, Table, Td } from "@/components/ui";

const FIELD_LABEL: Record<ImportField, string> = {
  name: "Product name",
  sku: "SKU",
  barcode: "Barcode",
  category: "Category",
  unit: "Unit",
  costPrice: "Cost price",
  salePrice: "Sale price",
  stock: "Opening stock",
  reorderLevel: "Reorder level"
};

const SAMPLE = "name,sku,barcode,category,unit,costPrice,salePrice,stock,reorderLevel\nMiniket Rice 5kg,,8901234567890,Grocery,bag,320,350,20,5\n";

export default function ImportPage() {
  const { t, d } = useI18n();
  const { warehouseId, current } = useWarehouse();
  const [source, setSource] = useState<{ csv?: string; file?: string; filename?: string } | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [mapping, setMapping] = useState<Partial<Record<ImportField, string>>>({});
  const [onDuplicate, setOnDuplicate] = useState<"skip" | "update">("skip");
  const [result, setResult] = useState<{ created: number; updated: number; skipped: number } | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function runPreview(src: typeof source, map?: Partial<Record<ImportField, string>>, useAi?: boolean) {
    if (!src) return;
    setErr("");
    setResult(null);
    setBusy(true);
    try {
      const p = await api<ImportPreview>("/api/import/products/preview", { body: { ...src, ...(map ? { mapping: cleanMapping(map) } : {}), ...(useAi ? { useAi: true } : {}) } });
      setPreview(p);
      setMapping(p.mapping);
    } catch (e) {
      setErr(isAiNotConfigured(e) ? t("AI is not configured yet. Map the columns yourself.") : errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function onFile(f: File | undefined) {
    if (!f) return;
    const isCsv = /\.(csv|txt)$/i.test(f.name);
    const src = isCsv ? { csv: await f.text(), filename: f.name } : { file: await fileToBase64(f), filename: f.name };
    setSource(src);
    setPreview(null);
    runPreview(src);
  }

  async function commit() {
    if (!source || !preview) return;
    setErr("");
    setBusy(true);
    try {
      const r = await api<{ created: number; updated: number; skipped: number }>("/api/import/products/commit", {
        body: { ...source, mapping: cleanMapping(mapping), onDuplicate, ...(warehouseId ? { warehouseId } : {}) }
      });
      setResult(r);
      setPreview(null);
      setSource(null);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title={t("Import products")} subtitle={t("Upload a CSV or Excel file, check the preview, then import")} />
      {err && <Alert>{err}</Alert>}
      {result && (
        <Alert tone="emerald">
          {t("Import done")}: {d(result.created)} {t("created")}, {d(result.updated)} {t("updated")}, {d(result.skipped)} {t("skipped")}.{" "}
          <Link href="/products" className="underline">
            {t("Products")}
          </Link>
        </Alert>
      )}
      <Card title={`1. ${t("Choose file")}`}>
        <input
          type="file"
          accept=".csv,.txt,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          aria-label={t("Choose file")}
          onChange={(e) => onFile(e.target.files?.[0])}
          className="text-sm"
        />
        <p className="mt-2 text-xs text-slate-500">
          {t("Columns are matched by name (English or Bangla). Up to 2000 products.")}{" "}
          <button
            type="button"
            className="text-emerald-700 underline"
            onClick={() => {
              const blob = new Blob([SAMPLE], { type: "text/csv" });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = "products-sample.csv";
              a.click();
            }}
          >
            {t("Download sample CSV")}
          </button>
        </p>
        {busy && !preview && <p className="mt-2 text-sm text-slate-500">{t("Reading file…")}</p>}
      </Card>
      {preview && (
        <>
          <Card
            title={`2. ${t("Match columns")}`}
            actions={
              <Badge tone={preview.mappedBy === "ai" ? "sky" : "slate"}>
                {preview.mappedBy === "ai" ? t("Matched by AI") : preview.mappedBy === "manual" ? t("Matched by you") : t("Matched automatically")}
              </Badge>
            }
          >
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {IMPORT_FIELDS.map((f) => (
                <Select key={f} label={t(FIELD_LABEL[f])} name={`map-${f}`} value={mapping[f] ?? ""} onChange={(e) => setMapping({ ...mapping, [f]: e.target.value })}>
                  <option value="">— {t("Not in file")} —</option>
                  {preview.headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </Select>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <Button variant="secondary" loading={busy} onClick={() => runPreview(source, mapping)}>
                {t("Update preview")}
              </Button>
              <Button variant="ghost" onClick={() => runPreview(source, undefined, true)}>
                ✨ {t("Let AI match columns")}
              </Button>
            </div>
          </Card>
          <Card title={`3. ${t("Preview")}`}>
            <div className="mb-3 grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label={t("Rows")} value={d(preview.summary.total)} />
              <Stat label={t("New")} value={d(preview.summary.new)} tone="emerald" />
              <Stat label={t("Duplicates")} value={d(preview.summary.duplicates)} tone="amber" />
              <Stat label={t("Errors")} value={d(preview.summary.errors)} tone="rose" />
            </div>
            {preview.summary.duplicates > 0 && (
              <Alert tone="amber">
                {t("Some rows match products you already have.")}{" "}
                <label className="ml-2 inline-flex items-center gap-1">
                  <input type="radio" name="dup" checked={onDuplicate === "skip"} onChange={() => setOnDuplicate("skip")} /> {t("Skip them")}
                </label>
                <label className="ml-3 inline-flex items-center gap-1">
                  <input type="radio" name="dup" checked={onDuplicate === "update"} onChange={() => setOnDuplicate("update")} /> {t("Update existing")}
                </label>
              </Alert>
            )}
            <div className="max-h-[28rem] overflow-auto">
              <Table head={["#", t("Product name"), t("SKU"), t("Category"), t("Cost price"), t("Sale price"), t("Stock"), t("Status")]}>
                {preview.rows.map((r) => (
                  <tr key={r.row} className={r.status === "error" ? "bg-rose-50" : r.status === "duplicate" ? "bg-amber-50" : ""}>
                    <Td>{d(r.row)}</Td>
                    <Td>{r.name}</Td>
                    <Td>{r.sku ?? ""}</Td>
                    <Td>{r.category ?? ""}</Td>
                    <Td>{r.costPrice ?? ""}</Td>
                    <Td>{r.salePrice ?? ""}</Td>
                    <Td>{r.stock ?? ""}</Td>
                    <Td>
                      {r.status === "new" && <Badge tone="emerald">{t("New")}</Badge>}
                      {r.status === "duplicate" && (
                        <span title={r.duplicateOf?.reason}>
                          <Badge tone="amber">{t("Duplicate")}</Badge> <span className="text-xs text-slate-600">{r.duplicateOf?.name} ({r.duplicateOf?.reason})</span>
                        </span>
                      )}
                      {r.status === "error" && (
                        <span>
                          <Badge tone="rose">{t("Error")}</Badge> <span className="text-xs text-rose-700">{r.errors.join(", ")}</span>
                        </span>
                      )}
                    </Td>
                  </tr>
                ))}
              </Table>
            </div>
            <div className="mt-3 flex items-center justify-end gap-3">
              {current && <span className="text-xs text-slate-500">🏬 {current.name}</span>}
              <Button loading={busy} onClick={commit} disabled={preview.summary.new + (onDuplicate === "update" ? preview.summary.duplicates : 0) === 0}>
                {t("Import products")}
              </Button>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
