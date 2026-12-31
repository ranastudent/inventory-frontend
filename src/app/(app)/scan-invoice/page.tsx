"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { isAiLimit, isAiNotConfigured } from "@/lib/ai";
import { saveDraftPurchase } from "@/lib/drafts";
import { shrinkImage } from "@/lib/files";
import { errorMessage } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { ApiError } from "@/lib/api";
import { AiNotConfigured } from "@/components/ai";
import { ProductPicker } from "@/components/pickers";
import { Alert, Badge, Button, Card, PageHeader } from "@/components/ui";

interface ScanResult {
  scanned: { supplierName?: string | null; invoiceNo?: string | null; date?: string | null; discount?: number | null; total?: number | null };
  supplier: { id: string; name: string } | null;
  lines: { scannedName: string; quantity: number | null; unitCost: number | null; match: { productId: string; name: string; score: number } | null }[];
  warnings: string[];
}

interface ReviewLine {
  scannedName: string;
  productId: string | null;
  name: string;
  unit: string;
  quantity: string;
  price: string;
  include: boolean;
  score?: number;
}

export default function ScanInvoicePage() {
  const { t, money } = useI18n();
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [lines, setLines] = useState<ReviewLine[]>([]);
  const [aiOff, setAiOff] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState<number | null>(null);
  const upd = (i: number, patch: Partial<ReviewLine>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  async function onFile(f: File | undefined) {
    if (!f) return;
    setErr("");
    setResult(null);
    setPreview(URL.createObjectURL(f));
    setBusy(true);
    try {
      const img = await shrinkImage(f);
      const r = await api<ScanResult>("/api/ai/scan-invoice", { body: { image: img.base64, mediaType: img.mediaType } });
      setResult(r);
      setLines(
        r.lines.map((l) => ({
          scannedName: l.scannedName,
          productId: l.match?.productId ?? null,
          name: l.match?.name ?? "",
          unit: "pcs",
          quantity: l.quantity != null ? String(l.quantity) : "",
          price: l.unitCost != null ? String(l.unitCost) : "",
          include: !!l.match,
          score: l.match?.score
        }))
      );
    } catch (e) {
      if (isAiNotConfigured(e)) setAiOff(true);
      else if (isAiLimit(e)) setErr(t("Today's AI limit is used up. Try again tomorrow."));
      else if (e instanceof ApiError && e.status === 422) setErr(t("Could not read this photo. Take a clearer, straight photo of the memo."));
      else setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function createDraft() {
    const ok = lines.filter((l) => l.include && l.productId && Number(l.quantity) > 0);
    if (!ok.length) return setErr(t("Pick a product for at least one line"));
    saveDraftPurchase({
      supplierId: result?.supplier?.id ?? null,
      note: result?.scanned.invoiceNo ? `Memo ${result.scanned.invoiceNo}` : null,
      lines: ok.map((l) => ({ productId: l.productId!, name: l.name, unit: l.unit, quantity: l.quantity, price: l.price || "0" }))
    });
    router.push("/purchases/new?draft=1");
  }

  return (
    <div className="space-y-4">
      <PageHeader title={t("Scan purchase memo")} subtitle={t("Take a photo of a supplier's memo; AI fills in a draft purchase for you to check")} />
      {aiOff && <AiNotConfigured />}
      {err && <Alert>{err}</Alert>}
      <Card>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
          📷 {t("Take or choose photo")}
          <input type="file" accept="image/*" capture="environment" className="hidden" aria-label={t("Take or choose photo")} onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        {busy && <p className="mt-3 text-sm text-slate-500">{t("Reading the memo… this can take a few seconds")}</p>}
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt={t("Memo photo")} className="mt-3 max-h-64 rounded-lg border border-slate-200" />
        )}
      </Card>
      {result && (
        <Card title={t("Check the lines")}>
          <p className="mb-2 text-sm text-slate-600">
            {t("Supplier")}: <b>{result.supplier?.name ?? result.scanned.supplierName ?? "—"}</b>
            {result.scanned.invoiceNo ? ` · ${t("Memo")} ${result.scanned.invoiceNo}` : ""}
            {result.scanned.total != null ? ` · ${t("Total")} ${money(result.scanned.total)}` : ""}
          </p>
          {result.warnings.length > 0 && (
            <Alert tone="amber">
              <ul className="list-disc pl-4">
                {result.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </Alert>
          )}
          <div className="mt-3 space-y-2">
            {lines.map((l, i) => (
              <div key={i} className="rounded-lg border border-slate-200 p-2 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <input type="checkbox" checked={l.include} onChange={(e) => upd(i, { include: e.target.checked })} aria-label={t("Include")} />
                  <span className="text-slate-500">“{l.scannedName}”</span>
                  <span>→</span>
                  {l.productId ? (
                    <button className="font-medium text-emerald-700 hover:underline" onClick={() => setPicking(i)}>
                      {l.name}
                    </button>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => setPicking(i)}>
                      {t("Pick product")}
                    </Button>
                  )}
                  {l.score !== undefined && l.score < 0.8 && <Badge tone="amber">{t("Check match")}</Badge>}
                  <span className="ml-auto flex items-center gap-1">
                    <input
                      type="number"
                      step="0.001"
                      min="0"
                      value={l.quantity}
                      onChange={(e) => upd(i, { quantity: e.target.value })}
                      aria-label={t("Quantity")}
                      className="w-20 rounded border border-slate-300 px-2 py-1 text-right"
                    />
                    ×
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={l.price}
                      onChange={(e) => upd(i, { price: e.target.value })}
                      aria-label={t("Unit cost")}
                      className="w-24 rounded border border-slate-300 px-2 py-1 text-right"
                    />
                  </span>
                </div>
                {picking === i && (
                  <div className="mt-2">
                    <ProductPicker
                      autoFocus
                      showCost
                      onPick={(p) => {
                        upd(i, { productId: p.id, name: p.name, unit: p.unit, include: true, score: 1, price: l.price || String(p.costPrice ?? "") });
                        setPicking(null);
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-end">
            <Button onClick={createDraft}>{t("Create draft purchase")}</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
