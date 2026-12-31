"use client";

import { useRef, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useWarehouse } from "@/lib/warehouse";
import type { Category, Paged } from "@/lib/types";
import { STATUS_TONE, useAction } from "@/components/kit";
import { CameraScanner } from "@/components/CameraScanner";
import { Badge, Button, Card, ErrorBox, Input, Modal, PageHeader, Pagination, Select, Spinner, Stat, Table, Td } from "@/components/ui";

interface CountItem {
  productId: string;
  product?: { name: string; unit?: string; sku?: string };
  expectedQty?: string | number | null;
  currentQty?: string | number;
  countedQty?: string | number | null;
  difference?: string | number | null;
  valueDifference?: string | number | null;
}
interface StockCount {
  id: string;
  countNo?: string;
  number?: string;
  status: string;
  createdAt: string;
  note?: string | null;
  warehouse?: { name: string } | null;
  items?: CountItem[];
  summary?: { totalProducts: number; counted: number; remaining: number; withDifference: number; shortValue?: string; excessValue?: string; netValue?: string };
}
const countNo = (c: StockCount) => c.countNo ?? c.number ?? c.id.slice(0, 8);

function CountDetail({ id, onChanged }: { id: string; onChanged: () => void }) {
  const { t, qty, money } = useI18n();
  const { can } = useAuth();
  const { data: c, error, reload } = useApi<StockCount>(`/api/stock-counts/${id}`);
  const { run, busy } = useAction();
  const [code, setCode] = useState("");
  const [scanOpen, setScanOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "remaining" | "diff">("all");
  const inputRef = useRef<HTMLInputElement>(null);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!c) return <Spinner rows={4} />;
  const open = c.status === "OPEN";

  const scan = async (barcode: string) => {
    if (!barcode.trim()) return;
    const r = await run("scan", () => api<{ product: { name: string }; countedQty: string }>(`/api/stock-counts/${id}/scan`, { body: { barcode: barcode.trim(), quantity: 1, mode: "add" } }));
    if (r) {
      setCode("");
      reload();
    }
    inputRef.current?.focus();
  };
  const setCounted = async (productId: string, value: string) => {
    if (value === "") await run("clear", () => api(`/api/stock-counts/${id}/items/${productId}`, { method: "DELETE" }));
    else await run("set", () => api(`/api/stock-counts/${id}/items`, { method: "PUT", body: { items: [{ productId, countedQty: value }] } }));
    reload();
  };
  const items = (c.items ?? []).filter((i) =>
    filter === "remaining" ? i.countedQty == null : filter === "diff" ? i.difference != null && Number(i.difference) !== 0 : true
  );
  return (
    <div className="space-y-3 text-sm">
      {c.summary && (
        <div className="stagger grid grid-cols-2 gap-2 md:grid-cols-4">
          <Stat label={t("Counted")} value={`${c.summary.counted} / ${c.summary.totalProducts}`} tone="emerald" />
          <Stat label={t("Remaining")} value={c.summary.remaining} tone="amber" />
          <Stat label={t("With difference")} value={c.summary.withDifference} tone="rose" />
          {c.summary.netValue !== undefined && <Stat label={t("Net value difference")} value={money(c.summary.netValue)} tone="sky" />}
        </div>
      )}
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            scan(code);
          }}
          className="flex gap-2"
        >
          <input
            ref={inputRef}
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t("Scan or type a barcode / SKU and press Enter (+1)")}
            className="min-w-0 flex-1 rounded-lg border border-emerald-400 bg-white px-3 py-2 outline-none focus:ring-3 focus:ring-emerald-100"
          />
          <Button type="button" variant="secondary" onClick={() => setScanOpen(true)} aria-label={t("Camera")}>
            📷
          </Button>
        </form>
      )}
      <div className="flex gap-1 text-xs">
        {(["all", "remaining", "diff"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-3 py-1 ${filter === f ? "bg-emerald-100 font-semibold text-emerald-800" : "text-slate-500 hover:bg-slate-100"}`}>
            {f === "all" ? t("All") : f === "remaining" ? t("Not counted") : t("Differences")}
          </button>
        ))}
      </div>
      <Table head={[t("Product"), t("Expected"), t("Counted"), t("Difference")]} empty={items.length === 0}>
        {items.map((i) => {
          const diff = i.difference == null ? null : Number(i.difference);
          return (
            <tr key={i.productId}>
              <Td className="whitespace-normal">{i.product?.name}</Td>
              <Td>{qty(i.expectedQty ?? i.currentQty ?? 0)}</Td>
              <Td>
                {open ? (
                  <input
                    aria-label={t("Counted")}
                    type="number"
                    step="any"
                    min="0"
                    defaultValue={i.countedQty == null ? "" : String(Number(i.countedQty))}
                    onBlur={(e) => {
                      const v = e.target.value;
                      const before = i.countedQty == null ? "" : String(Number(i.countedQty));
                      if (v !== before) setCounted(i.productId, v);
                    }}
                    className="w-24 rounded border border-slate-300 bg-white px-2 py-1"
                  />
                ) : i.countedQty == null ? (
                  "—"
                ) : (
                  qty(i.countedQty)
                )}
              </Td>
              <Td className={diff == null || diff === 0 ? "" : diff < 0 ? "text-rose-600" : "text-amber-700"}>{diff == null ? "" : `${diff > 0 ? "+" : ""}${qty(diff)}`}</Td>
            </tr>
          );
        })}
      </Table>
      {open && can("OWNER", "MANAGER") && (
        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
          <Button variant="ghost" className="text-rose-600" onClick={() => confirm(t("Cancel this count?")) && run("cancel", () => api(`/api/stock-counts/${id}/cancel`, { method: "POST" }), t("Cancelled")).then(() => (reload(), onChanged()))}>
            {t("Cancel count")}
          </Button>
          <Button
            loading={busy === "complete"}
            onClick={() =>
              confirm(t("Finish the count and adjust stock to the counted quantities?")) &&
              run("complete", () => api(`/api/stock-counts/${id}/complete`, { body: { apply: true } }), t("Stock adjusted to the count")).then(() => (reload(), onChanged()))
            }
          >
            ✓ {t("Finish and adjust stock")}
          </Button>
        </div>
      )}
      <CameraScanner open={scanOpen} onClose={() => setScanOpen(false)} onCode={(v) => scan(v)} />
    </div>
  );
}

export default function StockCountsPage() {
  const { t, date } = useI18n();
  const { can } = useAuth();
  const { warehouseId, current } = useWarehouse();
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<Paged<StockCount>>("/api/stock-counts", { page, pageSize: 20 });
  const { data: cats } = useApi<Category[] | Paged<Category>>("/api/categories");
  const categories = Array.isArray(cats) ? cats : (cats?.items ?? []);
  const [creating, setCreating] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [note, setNote] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const { run, busy } = useAction();
  const rows = data?.items ?? [];

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = await run(
      "create",
      () => api<StockCount>("/api/stock-counts", { body: { ...(warehouseId ? { warehouseId } : {}), categoryId: categoryId || undefined, note: note || undefined } }),
      t("Stock count opened")
    );
    if (c) {
      setCreating(false);
      reload();
      setOpenId(c.id);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Stock count")}
        subtitle={t("Count the shelves with a scanner or phone; differences become stock adjustments")}
        actions={can("OWNER", "MANAGER") && <Button onClick={() => setCreating(true)}>+ {t("Start a count")}</Button>}
      />
      <Card>
        <ErrorBox error={error} onRetry={reload} />
        {loading && !data ? (
          <Spinner />
        ) : (
          <>
            <Table head={[t("Count"), t("Date"), t("Warehouse"), t("Status")]} empty={rows.length === 0} emptyText={t("No stock counts yet")}>
              {rows.map((c) => (
                <tr key={c.id} className="cursor-pointer" onClick={() => setOpenId(c.id)}>
                  <Td className="font-medium text-emerald-700">{countNo(c)}</Td>
                  <Td>{date(c.createdAt)}</Td>
                  <Td>{c.warehouse?.name ?? ""}</Td>
                  <Td>
                    <Badge tone={STATUS_TONE[c.status]}>{t(c.status)}</Badge>
                  </Td>
                </tr>
              ))}
            </Table>
            {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
          </>
        )}
      </Card>
      <Modal open={creating} onClose={() => setCreating(false)} title={t("Start a count")}>
        <form onSubmit={create} className="space-y-3">
          {current && (
            <p className="text-sm text-slate-600">
              {t("Warehouse")}: <b>{current.name}</b>
            </p>
          )}
          <Select label={t("Category (optional)")} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">{t("All products")}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Input label={t("Note")} value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="flex justify-end">
            <Button type="submit" loading={busy === "create"}>
              {t("Start")}
            </Button>
          </div>
        </form>
      </Modal>
      <Modal open={!!openId} onClose={() => setOpenId(null)} title={t("Stock count")} wide>
        {openId && <CountDetail id={openId} onChanged={reload} />}
      </Modal>
    </div>
  );
}
