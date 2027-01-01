"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { groupBySupplier, isAiNotConfigured, normalizeSuggestions, type Suggestion } from "@/lib/ai";
import { saveDraftPurchase } from "@/lib/drafts";
import { errorMessage } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { num } from "@/lib/format";
import { pick } from "@/lib/pick";
import { AiNotConfigured } from "@/components/ai";
import { Alert, Button, Card, ErrorBox, PageHeader, Spinner, Table, Td } from "@/components/ui";
import { useAction } from "@/components/kit";
import { useToast } from "@/components/Toast";
import { AiText } from "@/components/AiText";

export default function ReorderPage() {
  const { t, qty, money, lang, d } = useI18n();
  const router = useRouter();
  const { run, busy } = useAction();
  const { toast } = useToast();
  const [rows, setRows] = useState<Suggestion[] | null>(null);
  const [sel, setSel] = useState<Record<string, string>>({});
  const [aiOff, setAiOff] = useState(false);
  const [error, setError] = useState("");
  const [explanation, setExplanation] = useState("");
  const [coverDays, setCoverDays] = useState(14);

  const load = async () => {
    setRows(null);
    setError("");
    setExplanation("");
    let r: unknown;
    try {
      r = await api<any>("/api/ai/reorder-suggestions", { query: { coverDays, lang } });
      setAiOff(false);
      setExplanation(String(pick(r, "explanation") ?? ""));
    } catch (e) {
      if (!isAiNotConfigured(e) && !(e instanceof Error && /429|limit/i.test(e.message))) {
        setRows([]);
        return setError(errorMessage(e));
      }
      // AI unavailable: the statistical suggestions still work
      setAiOff(isAiNotConfigured(e));
      try {
        r = await api<any>("/api/reports/reorder", { query: { coverDays } });
      } catch (e2) {
        setRows([]);
        return setError(errorMessage(e2));
      }
    }
    const list = normalizeSuggestions(r);
    setRows(list);
    setSel(Object.fromEntries(list.map((s) => [s.productId, String(s.suggestedQty)])));
  };
  useEffect(() => {
    load();
  }, [coverDays, lang]);

  const createDraft = (g: ReturnType<typeof groupBySupplier>[number]) => {
    const lines = g.lines.filter((r) => num(sel[r.productId]) > 0);
    saveDraftPurchase({
      supplierId: g.supplierId,
      lines: lines.map((r) => ({ productId: r.productId, name: r.name, unit: r.unit ?? "pcs", quantity: sel[r.productId], price: String(r.unitCost) }))
    });
    router.push("/purchases/new?draft=1");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Reorder suggestions")}
        subtitle={t("AI looks at sales speed and stock to suggest what to buy")}
        actions={
          <>
            <label className="flex items-center gap-1 text-sm">
              {t("Cover")}
              <select value={coverDays} onChange={(e) => setCoverDays(Number(e.target.value))} aria-label={t("Cover")} className="rounded border border-slate-300 px-2 py-1">
                {[7, 14, 30].map((n) => (
                  <option key={n} value={n}>
                    {d(n)} {t("days")}
                  </option>
                ))}
              </select>
            </label>
            <Button variant="secondary" onClick={load}>
              ↻ {t("Refresh")}
            </Button>
            <Button
              variant="secondary"
              loading={busy === "po"}
              onClick={async () => {
                const r = await run("po", () => api<{ created: unknown[] }>("/api/purchase-orders/from-reorder", { body: { coverDays } }));
                if (r) {
                  toast(t("{n} draft orders created from reorder suggestions", { n: r.created.length }));
                  router.push("/purchase-orders");
                }
              }}
            >
              📝 {t("Make purchase orders")}
            </Button>
          </>
        }
      />
      {aiOff && <AiNotConfigured />}
      {explanation && (
        <Alert tone="sky">
          <div className="flex gap-1.5">
            <span aria-hidden>✨</span>
            <AiText text={explanation} className="space-y-0.5" />
          </div>
        </Alert>
      )}
      <ErrorBox error={error} onRetry={load} />
      {rows === null ? (
        <Spinner />
      ) : rows.length === 0 && !error ? (
        <Card>
          <p className="py-6 text-center text-sm text-slate-500">{t("Nothing needs reordering right now")}</p>
        </Card>
      ) : (
        groupBySupplier(rows).map((g) => {
          const approved = g.lines.filter((r) => num(sel[r.productId]) > 0);
          return (
            <Card
              key={g.supplierId ?? "none"}
              title={g.supplierName ?? t("No supplier yet")}
              actions={
                <Button onClick={() => createDraft(g)} disabled={!approved.length}>
                  {t("Create draft purchase ({n})", { n: approved.length })}
                </Button>
              }
            >
              <Table head={[t("Product"), t("Stock"), t("Days left"), t("Suggested qty"), t("Unit cost"), t("Why")]}>
                {g.lines.map((r) => (
                  <tr key={r.productId}>
                    <Td>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={num(sel[r.productId]) > 0}
                          onChange={(e) => setSel({ ...sel, [r.productId]: e.target.checked ? String(r.suggestedQty || 1) : "0" })}
                          aria-label={r.name}
                        />
                        {r.name}
                      </label>
                    </Td>
                    <Td className="tabular-nums">
                      {qty(r.stock)} {r.unit}
                    </Td>
                    <Td className="tabular-nums">{r.daysLeft !== undefined ? qty(r.daysLeft) : "—"}</Td>
                    <Td>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={sel[r.productId] ?? ""}
                        onChange={(e) => setSel({ ...sel, [r.productId]: e.target.value })}
                        aria-label={`${t("Suggested qty")} ${r.name}`}
                        className="w-24 rounded border border-slate-300 px-2 py-1"
                      />
                    </Td>
                    <Td className="tabular-nums">{money(r.unitCost)}</Td>
                    <Td className="max-w-xs whitespace-normal text-xs text-slate-600">{r.reason}</Td>
                  </tr>
                ))}
              </Table>
            </Card>
          );
        })
      )}
    </div>
  );
}
