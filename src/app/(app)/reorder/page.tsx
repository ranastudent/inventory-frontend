"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { isAiNotConfigured, normalizeSuggestions, type Suggestion } from "@/lib/ai";
import { saveDraftPurchase } from "@/lib/drafts";
import { errorMessage } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { num } from "@/lib/format";
import { pick } from "@/lib/pick";
import { AiNotConfigured } from "@/components/ai";
import { Alert, Button, Card, ErrorBox, PageHeader, Spinner, Table, Td } from "@/components/ui";

export default function ReorderPage() {
  const { t, qty, money } = useI18n();
  const router = useRouter();
  const [rows, setRows] = useState<Suggestion[] | null>(null);
  const [sel, setSel] = useState<Record<string, string>>({});
  const [notConfigured, setNotConfigured] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");

  const load = async () => {
    setRows(null);
    setError("");
    try {
      const r = await api<any>("/api/ai/reorder-suggestions");
      const list = normalizeSuggestions(r);
      setRows(list);
      setSummary(String(pick(r, "summary", "note") ?? ""));
      setSel(Object.fromEntries(list.map((s) => [s.productId, String(s.suggestedQty)])));
    } catch (e) {
      setRows([]);
      if (isAiNotConfigured(e)) setNotConfigured(true);
      else setError(errorMessage(e));
    }
  };
  useEffect(() => {
    load();
  }, []);

  const approved = (rows ?? []).filter((r) => num(sel[r.productId]) > 0);

  const createDraft = () => {
    saveDraftPurchase({
      supplierId: approved.find((r) => r.supplierId)?.supplierId ?? null,
      lines: approved.map((r) => ({ productId: r.productId, name: r.name, unit: r.unit ?? "pcs", quantity: sel[r.productId], price: String(r.unitCost) }))
    });
    router.push("/purchases/new?draft=1");
  };

  return (
    <div>
      <PageHeader title={t("Reorder suggestions")} subtitle={t("AI looks at sales speed and stock to suggest what to buy")} actions={<Button variant="secondary" onClick={load}>↻ {t("Refresh")}</Button>} />
      {notConfigured && <AiNotConfigured />}
      <ErrorBox error={error} onRetry={load} />
      {rows === null ? (
        <Spinner />
      ) : (
        !notConfigured && (
          <Card
            actions={
              <Button onClick={createDraft} disabled={!approved.length}>
                {t("Create draft purchase ({n})", { n: approved.length })}
              </Button>
            }
          >
            {summary && <Alert tone="sky">{summary}</Alert>}
            <Table head={[t("Product"), t("Stock"), t("Suggested qty"), t("Unit cost"), t("Why")]} empty={rows.length === 0}>
              {rows.map((r) => (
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
        )
      )}
    </div>
  );
}
