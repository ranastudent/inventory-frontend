"use client";

import { useState } from "react";
import { api, downloadApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useWarehouse } from "@/lib/warehouse";
import type { Paged, Party, Product } from "@/lib/types";
import { PartyPicker, ProductPicker } from "@/components/pickers";
import { STATUS_TONE, useAction } from "@/components/kit";
import { useToast } from "@/components/Toast";
import { Badge, Button, Card, ErrorBox, Input, Modal, PageHeader, Pagination, Select, Spinner, Table, Td } from "@/components/ui";

const STATUSES = ["DRAFT", "APPROVED", "SENT", "PARTIAL", "RECEIVED", "CANCELLED"];

interface PoLine {
  productId: string;
  product?: { name: string; unit?: string };
  quantity: string | number;
  unitCost: string | number;
  receivedQty?: string | number;
  remainingQty?: string | number;
  lineTotal?: string | number;
}
interface Po {
  id: string;
  poNo?: string;
  number?: string;
  status: string;
  supplier?: Party | null;
  expectedDate?: string | null;
  total?: string | number;
  note?: string | null;
  createdAt: string;
  items?: PoLine[];
  purchases?: { id: string; invoiceNo: string; date: string; total: string }[];
  _count?: { items: number };
}

const poNo = (p: Po) => p.poNo ?? p.number ?? p.id.slice(0, 8);

function PoForm({ onDone, onCancel }: { onDone: (po: Po) => void; onCancel: () => void }) {
  const { t, money } = useI18n();
  const { warehouseId } = useWarehouse();
  const [supplier, setSupplier] = useState<Party | null>(null);
  const [expectedDate, setExpectedDate] = useState("");
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<{ product: Product; quantity: string; unitCost: string }[]>([]);
  const { run, busy } = useAction();
  const total = lines.reduce((s, l) => s + Number(l.quantity || 0) * Number(l.unitCost || 0), 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const po = await run(
      "save",
      () =>
        api<Po>("/api/purchase-orders", {
          body: {
            supplierId: supplier?.id,
            ...(warehouseId ? { warehouseId } : {}),
            expectedDate: expectedDate || undefined,
            note: note || undefined,
            items: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity, unitCost: l.unitCost || undefined }))
          }
        }),
      t("Purchase order saved as draft")
    );
    if (po) onDone(po);
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <PartyPicker kind="suppliers" value={supplier} onChange={setSupplier} label={t("Supplier")} />
      <div className="grid grid-cols-2 gap-3">
        <Input label={t("Expected date")} type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} />
        <Input label={t("Note")} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <ProductPicker
        showCost
        placeholder={t("Add product…")}
        onPick={(p) =>
          setLines((ls) => (ls.some((l) => l.product.id === p.id) ? ls : [...ls, { product: p, quantity: "1", unitCost: String(p.costPrice ?? "") }]))
        }
      />
      <Table head={[t("Product"), t("Qty"), t("Unit cost"), t("Total"), ""]} empty={lines.length === 0}>
        {lines.map((l, i) => (
          <tr key={l.product.id}>
            <Td className="whitespace-normal">{l.product.name}</Td>
            <Td>
              <input aria-label={t("Qty")} type="number" min="0.001" step="any" value={l.quantity} onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, quantity: e.target.value } : x)))} className="w-20 rounded border border-slate-300 bg-white px-2 py-1" />
            </Td>
            <Td>
              <input aria-label={t("Unit cost")} type="number" min="0" step="any" value={l.unitCost} onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, unitCost: e.target.value } : x)))} className="w-24 rounded border border-slate-300 bg-white px-2 py-1" />
            </Td>
            <Td className="tabular-nums">{money(Number(l.quantity || 0) * Number(l.unitCost || 0))}</Td>
            <Td>
              <button type="button" className="text-rose-600" onClick={() => setLines(lines.filter((_, j) => j !== i))} aria-label={t("Remove")}>
                ✕
              </button>
            </Td>
          </tr>
        ))}
      </Table>
      <p className="text-right text-sm">
        {t("Total")}: <b>{money(total)}</b>
      </p>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t("Cancel")}
        </Button>
        <Button type="submit" loading={busy === "save"} disabled={!lines.length}>
          {t("Save draft")}
        </Button>
      </div>
    </form>
  );
}

function PoDetail({ id, onChanged }: { id: string; onChanged: () => void }) {
  const { t, money, qty, date } = useI18n();
  const { can } = useAuth();
  const { data: po, error, reload } = useApi<Po>(`/api/purchase-orders/${id}`);
  const { run, busy } = useAction();
  const [sent, setSent] = useState<{ message: string; whatsappUrl?: string; mailto?: string } | null>(null);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!po) return <Spinner rows={3} />;
  const act = async (action: string, ok: string, method = "POST") => {
    const r = await run(action, () => api(`/api/purchase-orders/${id}${action ? `/${action}` : ""}`, { method }), ok);
    if (r !== undefined || method === "DELETE") {
      reload();
      onChanged();
    }
    return r;
  };
  const canEdit = ["DRAFT"].includes(po.status);
  const open = ["APPROVED", "SENT", "PARTIAL"].includes(po.status);
  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={STATUS_TONE[po.status]}>{t(po.status)}</Badge>
        <span className="text-slate-600">{po.supplier?.name ?? t("No supplier")}</span>
        {po.expectedDate && <span className="text-slate-500">· {t("Expected")}: {date(po.expectedDate)}</span>}
      </div>
      <Table head={[t("Product"), t("Ordered"), t("Received"), t("Unit cost"), t("Total")]}>
        {(po.items ?? []).map((l) => (
          <tr key={l.productId}>
            <Td className="whitespace-normal">{l.product?.name}</Td>
            <Td>{qty(l.quantity)}</Td>
            <Td>{qty(l.receivedQty ?? 0)}</Td>
            <Td className="tabular-nums">{money(l.unitCost)}</Td>
            <Td className="tabular-nums">{money(l.lineTotal ?? Number(l.quantity) * Number(l.unitCost))}</Td>
          </tr>
        ))}
      </Table>
      {po.total !== undefined && (
        <p className="text-right">
          {t("Total")}: <b>{money(po.total)}</b>
        </p>
      )}
      {!!po.purchases?.length && (
        <p className="text-slate-600">
          {t("Received as")}: {po.purchases.map((p) => p.invoiceNo).join(", ")}
        </p>
      )}
      {sent && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
          <p className="whitespace-pre-wrap text-slate-800">{sent.message}</p>
          <div className="mt-2 flex gap-2">
            {sent.whatsappUrl && (
              <a href={sent.whatsappUrl} target="_blank" rel="noreferrer" className="press bg-brand rounded-lg px-3 py-1.5 text-xs font-medium">
                WhatsApp
              </a>
            )}
            {sent.mailto && (
              <a href={sent.mailto} className="press rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs">
                {t("Email")}
              </a>
            )}
          </div>
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
        <Button size="sm" variant="secondary" onClick={() => run("pdf", () => downloadApi(`/api/purchase-orders/${id}/pdf`, undefined, `${poNo(po)}.pdf`))}>
          ⬇ PDF
        </Button>
        {canEdit && can("OWNER") && (
          <Button size="sm" loading={busy === "approve"} onClick={() => act("approve", t("Approved"))}>
            ✓ {t("Approve")}
          </Button>
        )}
        {(po.status === "APPROVED" || po.status === "SENT") && (
          <Button
            size="sm"
            variant="secondary"
            loading={busy === "send"}
            onClick={async () => {
              const r = (await act("send", t("Marked as sent"))) as { message: string; whatsappUrl?: string; mailto?: string } | undefined;
              if (r) setSent(r);
            }}
          >
            📤 {t("Send to supplier")}
          </Button>
        )}
        {open && (
          <Button size="sm" loading={busy === "receive"} onClick={() => confirm(t("Receive everything still pending into stock?")) && act("receive", t("Goods received into stock"))}>
            📦 {t("Receive all remaining")}
          </Button>
        )}
        {(canEdit || open) && (
          <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => confirm(t("Cancel this purchase order?")) && act("cancel", t("Cancelled"))}>
            {t("Cancel order")}
          </Button>
        )}
        {canEdit && (
          <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => confirm(t("Delete this draft?")) && act("", t("Deleted"), "DELETE")}>
            {t("Delete")}
          </Button>
        )}
      </div>
    </div>
  );
}

export default function PurchaseOrdersPage() {
  const { t, money, date } = useI18n();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<Paged<Po>>("/api/purchase-orders", { status: status || undefined, page, pageSize: 20 });
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const { run, busy } = useAction();
  const { toast } = useToast();
  const rows = data?.items ?? [];

  const fromReorder = async () => {
    const r = await run("reorder", () => api<{ created: Po[] }>("/api/purchase-orders/from-reorder", { body: {} }));
    if (r) {
      reload();
      toast(t("{n} draft orders created from reorder suggestions", { n: r.created.length }));
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Purchase orders")}
        subtitle={t("Order from suppliers, approve, send and receive into stock")}
        actions={
          <>
            <Button variant="secondary" loading={busy === "reorder"} onClick={fromReorder}>
              ✨ {t("Draft from reorder suggestions")}
            </Button>
            <Button onClick={() => setCreating(true)}>+ {t("New purchase order")}</Button>
          </>
        }
      />
      <Card
        actions={
          <Select aria-label={t("Status")} value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} className="w-40">
            <option value="">{t("All statuses")}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(s)}
              </option>
            ))}
          </Select>
        }
      >
        <ErrorBox error={error} onRetry={reload} />
        {loading && !data ? (
          <Spinner />
        ) : (
          <>
            <Table head={[t("Order"), t("Date"), t("Supplier"), t("Items"), t("Total"), t("Status")]} empty={rows.length === 0} emptyText={t("No purchase orders yet")}>
              {rows.map((p) => (
                <tr key={p.id} className="cursor-pointer" onClick={() => setOpenId(p.id)}>
                  <Td className="font-medium text-emerald-700">{poNo(p)}</Td>
                  <Td>{date(p.createdAt)}</Td>
                  <Td>{p.supplier?.name ?? "—"}</Td>
                  <Td>{p._count?.items ?? p.items?.length ?? ""}</Td>
                  <Td className="tabular-nums">{p.total !== undefined ? money(p.total) : ""}</Td>
                  <Td>
                    <Badge tone={STATUS_TONE[p.status]}>{t(p.status)}</Badge>
                  </Td>
                </tr>
              ))}
            </Table>
            {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
          </>
        )}
      </Card>
      <Modal open={creating} onClose={() => setCreating(false)} title={t("New purchase order")} wide>
        {creating && (
          <PoForm
            onCancel={() => setCreating(false)}
            onDone={(po) => {
              setCreating(false);
              reload();
              setOpenId(po.id);
            }}
          />
        )}
      </Modal>
      <Modal open={!!openId} onClose={() => setOpenId(null)} title={t("Purchase order")} wide>
        {openId && <PoDetail id={openId} onChanged={reload} />}
      </Modal>
    </div>
  );
}
