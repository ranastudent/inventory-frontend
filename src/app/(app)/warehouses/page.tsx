"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged, Product } from "@/lib/types";
import { useWarehouse, type Warehouse } from "@/lib/warehouse";
import { Alert, Badge, Button, Card, ErrorBox, Input, Modal, PageHeader, Spinner, Table, Td } from "@/components/ui";

export default function WarehousesPage() {
  const { t, money, qty, d } = useI18n();
  const { can } = useAuth();
  const manage = can("OWNER", "MANAGER");
  const owner = can("OWNER");
  const { reload: reloadCtx } = useWarehouse();
  const { data, error, loading, reload } = useApi<Warehouse[]>("/api/warehouses");
  const [form, setForm] = useState<{ id?: string; name: string; address: string } | null>(null);
  const [view, setView] = useState<Warehouse | null>(null);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  async function run(fn: () => Promise<unknown>) {
    setErr("");
    setSaving(true);
    try {
      await fn();
      setForm(null);
      reload();
      reloadCtx();
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Warehouses / branches")}
        subtitle={t("Stock is kept per warehouse. Pick the active one from the top bar.")}
        actions={manage && <Button onClick={() => setForm({ name: "", address: "" })}>+ {t("New warehouse")}</Button>}
      />
      {err && <Alert>{err}</Alert>}
      {error && <ErrorBox error={error} onRetry={reload} />}
      {loading && !data && <Spinner />}
      {data && (
        <Card>
          <Table head={[t("Name"), t("Address"), t("Products"), t("Units"), t("Stock value"), ""]} empty={data.length === 0}>
            {data.map((w) => (
              <tr key={w.id}>
                <Td>
                  <button className="font-medium text-emerald-700 hover:underline" onClick={() => setView(w)}>
                    {w.name}
                  </button>{" "}
                  {w.isDefault && <Badge tone="emerald">{t("Default")}</Badge>} {!w.active && <Badge tone="rose">{t("Inactive")}</Badge>}
                </Td>
                <Td className="text-slate-600">{w.address ?? ""}</Td>
                <Td className="tabular-nums">{d(w.productCount ?? 0)}</Td>
                <Td className="tabular-nums">{qty(w.units ?? 0)}</Td>
                <Td className="tabular-nums">{money(w.stockValue ?? 0)}</Td>
                <Td className="space-x-1 whitespace-nowrap text-right">
                  {manage && (
                    <Button size="sm" variant="secondary" onClick={() => setForm({ id: w.id, name: w.name, address: w.address ?? "" })}>
                      {t("Edit")}
                    </Button>
                  )}
                  {owner && !w.isDefault && w.active && (
                    <Button size="sm" variant="secondary" loading={saving} onClick={() => run(() => api(`/api/warehouses/${w.id}/default`, { method: "POST" }))}>
                      {t("Make default")}
                    </Button>
                  )}
                  {manage && !w.isDefault && (
                    <Button
                      size="sm"
                      variant={w.active ? "ghost" : "secondary"}
                      onClick={() => run(() => api(`/api/warehouses/${w.id}`, { method: "PUT", body: { active: !w.active } }))}
                    >
                      {w.active ? t("Deactivate") : t("Activate")}
                    </Button>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? t("Edit warehouse") : t("New warehouse")}>
        {form && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const body = { name: form.name, address: form.address || null };
              run(() => (form.id ? api(`/api/warehouses/${form.id}`, { method: "PUT", body }) : api("/api/warehouses", { body })));
            }}
          >
            <Input label={t("Name")} name="whName" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
            <Input label={t("Address")} name="whAddress" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setForm(null)}>
                {t("Cancel")}
              </Button>
              <Button type="submit" loading={saving}>
                {t("Save")}
              </Button>
            </div>
          </form>
        )}
      </Modal>
      <Modal open={!!view} onClose={() => setView(null)} title={view?.name ?? ""} wide>
        {view && <WarehouseStock id={view.id} />}
      </Modal>
    </div>
  );
}

function WarehouseStock({ id }: { id: string }) {
  const { t, qty, money } = useI18n();
  const { data, error } = useApi<Paged<Product & { quantity: string }>>(`/api/warehouses/${id}/stock`, { pageSize: 100 });
  if (error) return <ErrorBox error={error} />;
  if (!data) return <Spinner />;
  return (
    <Table head={[t("Product"), t("SKU"), t("Quantity"), t("Sale price")]} empty={data.items.length === 0}>
      {data.items.map((p) => (
        <tr key={p.id}>
          <Td>{p.name}</Td>
          <Td className="text-slate-500">{p.sku}</Td>
          <Td className="tabular-nums">
            {qty(p.quantity)} {p.unit}
          </Td>
          <Td className="tabular-nums">{money(p.salePrice)}</Td>
        </tr>
      ))}
    </Table>
  );
}
