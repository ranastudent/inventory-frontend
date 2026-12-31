"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Party, Product } from "@/lib/types";
import { PartyPicker, ProductPicker } from "@/components/pickers";
import { useAction } from "@/components/kit";
import { Badge, Button, Card, ErrorBox, Input, Modal, PageHeader, Spinner, Table, Td } from "@/components/ui";

interface PriceList {
  id: string;
  name: string;
  note?: string | null;
  active: boolean;
  _count?: { items: number; customers: number };
  items?: { productId: string; product?: Product; minQty: string; price: string }[];
}
type Row = { productId: string; name: string; regular?: string; minQty: string; price: string };

function Editor({ id, onChanged }: { id: string; onChanged: () => void }) {
  const { t, money } = useI18n();
  const { can } = useAuth();
  const { data, error, reload } = useApi<PriceList>(`/api/price-lists/${id}`);
  const [rows, setRows] = useState<Row[]>([]);
  const [customers, setCustomers] = useState<Party[]>([]);
  const [pick, setPick] = useState<Party | null>(null);
  const { run, busy } = useAction();
  const manager = can("OWNER", "MANAGER");
  useEffect(() => {
    if (data)
      setRows(
        (data.items ?? []).map((i) => ({ productId: i.productId, name: i.product?.name ?? i.productId, regular: i.product?.salePrice as string | undefined, minQty: String(Number(i.minQty)), price: String(Number(i.price)) }))
      );
  }, [data]);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Spinner rows={3} />;
  const upd = (i: number, k: "minQty" | "price", v: string) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-center gap-2">
        <Badge tone={data.active ? "emerald" : "slate"}>{data.active ? t("Active") : t("Inactive")}</Badge>
        {manager && (
          <button className="text-xs text-emerald-700 hover:underline" onClick={() => run("a", () => api(`/api/price-lists/${id}`, { method: "PUT", body: { active: !data.active } }), t("Saved")).then(() => (reload(), onChanged()))}>
            {data.active ? t("Deactivate") : t("Activate")}
          </button>
        )}
      </div>
      {manager && <ProductPicker placeholder={t("Add product…")} onPick={(p) => !rows.some((r) => r.productId === p.id && r.minQty === "1") && setRows([...rows, { productId: p.id, name: p.name, regular: String(p.salePrice), minQty: "1", price: String(p.salePrice) }])} />}
      <Table head={[t("Product"), t("Regular price"), t("From quantity"), t("List price"), ""]} empty={rows.length === 0}>
        {rows.map((r, i) => (
          <tr key={`${r.productId}-${i}`}>
            <Td className="whitespace-normal">{r.name}</Td>
            <Td className="tabular-nums text-slate-500">{r.regular ? money(r.regular) : ""}</Td>
            <Td>
              <input aria-label={t("From quantity")} disabled={!manager} type="number" min="1" step="any" value={r.minQty} onChange={(e) => upd(i, "minQty", e.target.value)} className="w-20 rounded border border-slate-300 bg-white px-2 py-1" />
            </Td>
            <Td>
              <input aria-label={t("List price")} disabled={!manager} type="number" min="0" step="0.01" value={r.price} onChange={(e) => upd(i, "price", e.target.value)} className="w-24 rounded border border-slate-300 bg-white px-2 py-1" />
            </Td>
            <Td>
              {manager && (
                <button className="text-rose-600" onClick={() => setRows(rows.filter((_, j) => j !== i))} aria-label={t("Remove")}>
                  ✕
                </button>
              )}
            </Td>
          </tr>
        ))}
      </Table>
      {manager && (
        <div className="flex justify-end">
          <Button
            loading={busy === "items"}
            onClick={() =>
              run("items", () => api(`/api/price-lists/${id}/items`, { method: "PUT", body: { items: rows.map((r) => ({ productId: r.productId, minQty: r.minQty, price: r.price })) } }), t("Prices saved")).then(() => (reload(), onChanged()))
            }
          >
            {t("Save prices")}
          </Button>
        </div>
      )}
      {manager && (
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <p className="font-medium">{t("Customers on this list")}</p>
          <p className="text-xs text-slate-500">{t("Sales to these customers use the list price automatically.")}</p>
          <div className="flex flex-wrap gap-2">
            {customers.map((c) => (
              <span key={c.id} className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-800">
                {c.name}
              </span>
            ))}
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <PartyPicker kind="customers" value={pick} onChange={setPick} />
            </div>
            <Button
              variant="secondary"
              disabled={!pick}
              onClick={async () => {
                if (!pick) return;
                const next = [...customers.filter((c) => c.id !== pick.id), pick];
                const r = await run("cust", () => api(`/api/price-lists/${id}/customers`, { method: "PUT", body: { customerIds: next.map((c) => c.id) } }), t("Customer assigned"));
                if (r) {
                  setCustomers(next);
                  setPick(null);
                  onChanged();
                }
              }}
            >
              {t("Assign")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PriceListsPage() {
  const { t } = useI18n();
  const { can } = useAuth();
  const { data, error, loading, reload } = useApi<PriceList[] | { items: PriceList[] }>("/api/price-lists");
  const lists = Array.isArray(data) ? data : (data?.items ?? []);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const { run, busy } = useAction();
  const manager = can("OWNER", "MANAGER");
  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Price lists")}
        subtitle={t("Wholesale, dealer or quantity-break prices for chosen customers")}
        actions={manager && <Button onClick={() => setCreating(true)}>+ {t("New price list")}</Button>}
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : lists.length === 0 ? (
        <Card>
          <Table head={[]} empty emptyText={t("No price lists yet")}>
            {null}
          </Table>
        </Card>
      ) : (
        <div className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {lists.map((l) => (
            <button key={l.id} onClick={() => setOpenId(l.id)} className="surface lift rounded-2xl border p-4 text-left">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{l.name}</p>
                <Badge tone={l.active ? "emerald" : "slate"}>{l.active ? t("Active") : t("Inactive")}</Badge>
              </div>
              <p className="mt-2 text-sm text-slate-500">
                {t("{n} prices", { n: l._count?.items ?? 0 })} · {t("{n} customers", { n: l._count?.customers ?? 0 })}
              </p>
              {manager && (
                <span
                  role="button"
                  className="mt-2 inline-block text-xs text-rose-600 hover:underline"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(t("Delete this price list?"))) run("d", () => api(`/api/price-lists/${l.id}`, { method: "DELETE" }), t("Deleted")).then(reload);
                  }}
                >
                  {t("Delete")}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
      <Modal open={creating} onClose={() => setCreating(false)} title={t("New price list")}>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const r = await run("c", () => api<PriceList>("/api/price-lists", { body: { name } }), t("Price list created"));
            if (r) {
              setCreating(false);
              setName("");
              reload();
              setOpenId(r.id);
            }
          }}
        >
          <Input label={t("Name")} required value={name} onChange={(e) => setName(e.target.value)} placeholder={t("e.g. Wholesale")} />
          <div className="flex justify-end">
            <Button type="submit" loading={busy === "c"}>
              {t("Create")}
            </Button>
          </div>
        </form>
      </Modal>
      <Modal open={!!openId} onClose={() => setOpenId(null)} title={lists.find((l) => l.id === openId)?.name ?? t("Price list")} wide>
        {openId && <Editor id={openId} onChanged={reload} />}
      </Modal>
    </div>
  );
}
