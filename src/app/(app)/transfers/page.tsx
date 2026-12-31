"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { addOrBump, parseSerials, validateLines, type DraftLine } from "@/lib/calc";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { num } from "@/lib/format";
import type { Paged } from "@/lib/types";
import { useWarehouse } from "@/lib/warehouse";
import { ProductPicker } from "@/components/pickers";
import { Alert, Button, Card, ErrorBox, Input, Modal, PageHeader, Pagination, Select, Spinner, Table, Td } from "@/components/ui";

interface Transfer {
  id: string;
  transferNo?: string;
  number?: string;
  date: string;
  note?: string | null;
  fromWarehouse?: { id: string; name: string };
  toWarehouse?: { id: string; name: string };
  fromWarehouseId: string;
  toWarehouseId: string;
  items?: { id: string; quantity: string; product?: { name: string; unit: string }; serials?: unknown[] }[];
  _count?: { items: number };
}

export default function TransfersPage() {
  const { t, date } = useI18n();
  const { warehouses } = useWarehouse();
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Paged<Transfer>>("/api/transfers", { page, pageSize: 20 });
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<string | null>(null);
  const name = (id: string, w?: { name: string }) => w?.name ?? warehouses.find((x) => x.id === id)?.name ?? "—";

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Stock transfers")}
        subtitle={t("Move stock from one warehouse/branch to another")}
        actions={
          <Button onClick={() => setOpen(true)} disabled={warehouses.filter((w) => w.active).length < 2}>
            + {t("New transfer")}
          </Button>
        }
      />
      {warehouses.filter((w) => w.active).length < 2 && <Alert tone="sky">{t("Add a second warehouse first to transfer stock.")}</Alert>}
      {error && <ErrorBox error={error} onRetry={reload} />}
      {!data && !error && <Spinner />}
      {data && (
        <Card>
          <Table head={[t("No."), t("Date"), t("From"), t("To"), t("Items"), t("Note")]} empty={data.items.length === 0}>
            {data.items.map((tr) => (
              <tr key={tr.id}>
                <Td>
                  <button className="font-medium text-emerald-700 hover:underline" onClick={() => setView(tr.id)}>
                    {tr.transferNo ?? tr.number ?? tr.id.slice(-6)}
                  </button>
                </Td>
                <Td>{date(tr.date)}</Td>
                <Td>{name(tr.fromWarehouseId, tr.fromWarehouse)}</Td>
                <Td>{name(tr.toWarehouseId, tr.toWarehouse)}</Td>
                <Td>{tr._count?.items ?? tr.items?.length ?? ""}</Td>
                <Td className="text-slate-600">{tr.note ?? ""}</Td>
              </tr>
            ))}
          </Table>
          <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
        </Card>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={t("New transfer")} wide>
        {open && (
          <TransferForm
            onDone={() => {
              setOpen(false);
              reload();
            }}
          />
        )}
      </Modal>
      <Modal open={!!view} onClose={() => setView(null)} title={t("Transfer")}>
        {view && <TransferDetail id={view} />}
      </Modal>
    </div>
  );
}

function TransferDetail({ id }: { id: string }) {
  const { t, qty, date } = useI18n();
  const { data, error } = useApi<Transfer>(`/api/transfers/${id}`);
  if (error) return <ErrorBox error={error} />;
  if (!data) return <Spinner />;
  return (
    <div className="space-y-2 text-sm">
      <p>
        <b>{data.transferNo ?? data.number}</b> · {date(data.date)} · {data.fromWarehouse?.name} → {data.toWarehouse?.name}
      </p>
      {data.note && <p className="text-slate-600">{data.note}</p>}
      <Table head={[t("Product"), t("Quantity")]}>
        {data.items?.map((i) => (
          <tr key={i.id}>
            <Td>{i.product?.name}</Td>
            <Td className="tabular-nums">
              {qty(i.quantity)} {i.product?.unit}
            </Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

function TransferForm({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const { warehouses, current } = useWarehouse();
  const active = warehouses.filter((w) => w.active);
  const [from, setFrom] = useState(current?.id ?? active[0]?.id ?? "");
  const [to, setTo] = useState(active.find((w) => w.id !== (current?.id ?? active[0]?.id))?.id ?? "");
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<DraftLine[]>([]);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const upd = (key: string, patch: Partial<DraftLine>) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!from || !to || from === to) return setErr(t("Pick two different warehouses"));
    if (lines.length === 0) return setErr(t("Add at least one product"));
    const v = validateLines(lines);
    if (v) return setErr(t(v));
    setSaving(true);
    try {
      await api("/api/transfers", {
        body: {
          fromWarehouseId: from,
          toWarehouseId: to,
          note: note || undefined,
          items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity, ...(l.trackSerial ? { serials: parseSerials(l.serials) } : {}) }))
        }
      });
      onDone();
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {err && <Alert>{err}</Alert>}
      <div className="grid grid-cols-2 gap-3">
        <Select label={t("From")} name="fromWarehouse" value={from} onChange={(e) => setFrom(e.target.value)}>
          {active.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </Select>
        <Select label={t("To")} name="toWarehouse" value={to} onChange={(e) => setTo(e.target.value)}>
          <option value="">—</option>
          {active.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </Select>
      </div>
      <ProductPicker
        onPick={(p) => setLines((ls) => addOrBump(ls, { id: p.id, name: p.name, unit: p.unit, price: 0, stock: num(p.stock), trackSerial: p.trackSerial }, 1))}
        placeholder={t("Search product to transfer")}
      />
      <div className="space-y-2">
        {lines.map((l) => (
          <div key={l.key} className="rounded-lg border border-slate-200 p-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="flex-1 font-medium">{l.name}</span>
              <input
                type="number"
                min="0.001"
                step="0.001"
                aria-label={`${t("Quantity")} ${l.name}`}
                value={l.quantity}
                onChange={(e) => upd(l.key, { quantity: e.target.value })}
                className="w-24 rounded border border-slate-300 px-2 py-1 text-right"
              />
              <span className="text-slate-500">{l.unit}</span>
              <Button type="button" size="sm" variant="ghost" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}>
                ✕
              </Button>
            </div>
            {l.trackSerial && (
              <textarea
                value={l.serials ?? ""}
                onChange={(e) => upd(l.key, { serials: e.target.value })}
                placeholder={t("Serial / IMEI numbers, one per line")}
                className="mt-2 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                rows={2}
              />
            )}
          </div>
        ))}
      </div>
      <Input label={t("Note")} name="transferNote" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex justify-end">
        <Button type="submit" loading={saving}>
          {t("Transfer stock")}
        </Button>
      </div>
    </form>
  );
}
