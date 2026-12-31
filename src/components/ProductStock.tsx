"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { useWarehouse } from "@/lib/warehouse";
import { Alert, Badge, Button, Card, Input, Table, Td } from "./ui";

interface StockInfo {
  total: string | number;
  warehouses: { warehouseId: string; name: string; active: boolean; quantity: string | number }[];
  batches: { id: string; batchNo: string; expiryDate: string | null; quantity: string | number; warehouseId: string }[];
  serialsInStock?: number;
}

/** Per-warehouse stock and batches of one product (Phase 3). */
export function ProductStock({ product }: { product: Product }) {
  const { t, qty, date, d } = useI18n();
  const { data } = useApi<StockInfo>(`/api/products/${product.id}/stock`);
  if (!data) return null;
  const whName = (id: string) => data.warehouses.find((w) => w.warehouseId === id)?.name ?? "";
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card title={t("Stock by warehouse")}>
        <Table head={[t("Warehouse"), t("Quantity")]} empty={data.warehouses.length === 0}>
          {data.warehouses.map((w) => (
            <tr key={w.warehouseId}>
              <Td>
                {w.name} {!w.active && <Badge tone="rose">{t("Inactive")}</Badge>}
              </Td>
              <Td className="tabular-nums">
                {qty(w.quantity)} {product.unit}
              </Td>
            </tr>
          ))}
        </Table>
        {data.serialsInStock !== undefined && data.serialsInStock !== null && (
          <p className="mt-2 text-sm text-slate-600">
            {t("Serials in stock")}: <b>{d(data.serialsInStock)}</b>{" "}
            <Link href="/serials" className="text-emerald-700 hover:underline">
              {t("View")}
            </Link>
          </p>
        )}
      </Card>
      {(product.trackBatch || data.batches.length > 0) && (
        <Card title={t("Batches")}>
          <Table head={[t("Batch"), t("Expiry date"), t("Quantity"), t("Warehouse")]} empty={data.batches.length === 0}>
            {data.batches.map((b) => {
              const expired = !!b.expiryDate && b.expiryDate.slice(0, 10) < today;
              return (
                <tr key={b.id}>
                  <Td>{b.batchNo}</Td>
                  <Td>
                    {b.expiryDate ? date(b.expiryDate) : "—"} {expired && <Badge tone="rose">{t("Expired")}</Badge>}
                  </Td>
                  <Td className="tabular-nums">{qty(b.quantity)}</Td>
                  <Td>{whName(b.warehouseId)}</Td>
                </tr>
              );
            })}
          </Table>
        </Card>
      )}
    </div>
  );
}

/** Size/colour variants of a base product. */
export function ProductVariants({ product, manage }: { product: Product; manage: boolean }) {
  const { t, qty, money } = useI18n();
  const { warehouseId } = useWarehouse();
  const { data, reload } = useApi<{ parent: Product; totalStock: string; variants: Product[] }>(product.parentId ? null : `/api/products/${product.id}/variants`);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ size: "", colour: "", salePrice: "", openingStock: "" });
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  if (product.parentId) {
    return (
      <p className="text-sm text-slate-600">
        {t("Variant of")}{" "}
        <Link className="text-emerald-700 hover:underline" href={`/products/${product.parentId}`}>
          {t("base product")}
        </Link>
        {product.attributes && ` · ${Object.entries(product.attributes).map(([k, v]) => `${k}: ${v}`).join(", ")}`}
      </p>
    );
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const attributes: Record<string, string> = {};
    if (f.size.trim()) attributes.size = f.size.trim();
    if (f.colour.trim()) attributes.colour = f.colour.trim();
    if (!Object.keys(attributes).length) return setErr(t("Enter a size or colour"));
    setSaving(true);
    try {
      await api(`/api/products/${product.id}/variants`, {
        body: {
          attributes,
          ...(f.salePrice ? { salePrice: f.salePrice } : {}),
          ...(f.openingStock && !product.trackSerial ? { openingStock: f.openingStock, ...(warehouseId ? { warehouseId } : {}) } : {})
        }
      });
      setF({ size: "", colour: "", salePrice: "", openingStock: "" });
      setOpen(false);
      reload();
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card
      title={t("Variants (size / colour)")}
      actions={
        manage && (
          <Button size="sm" variant="secondary" onClick={() => setOpen(!open)}>
            + {t("Add variant")}
          </Button>
        )
      }
    >
      {open && (
        <form onSubmit={add} className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-5">
          {err && (
            <div className="col-span-full">
              <Alert>{err}</Alert>
            </div>
          )}
          <Input label={t("Size")} name="vSize" value={f.size} onChange={(e) => setF({ ...f, size: e.target.value })} placeholder="M" />
          <Input label={t("Colour")} name="vColour" value={f.colour} onChange={(e) => setF({ ...f, colour: e.target.value })} placeholder={t("Red")} />
          <Input label={t("Sale price")} name="vPrice" type="number" step="0.01" min="0" value={f.salePrice} onChange={(e) => setF({ ...f, salePrice: e.target.value })} placeholder={String(product.salePrice)} />
          {!product.trackSerial && (
            <Input label={t("Opening stock")} name="vStock" type="number" step="0.001" min="0" value={f.openingStock} onChange={(e) => setF({ ...f, openingStock: e.target.value })} />
          )}
          <div className="flex items-end">
            <Button type="submit" loading={saving}>
              {t("Save")}
            </Button>
          </div>
        </form>
      )}
      {data && (
        <Table head={[t("Variant"), t("SKU"), t("Stock"), t("Sale price")]} empty={data.variants.length === 0}>
          {data.variants.map((v) => (
            <tr key={v.id}>
              <Td>
                <Link className="text-emerald-700 hover:underline" href={`/products/${v.id}`}>
                  {v.name}
                </Link>
              </Td>
              <Td className="text-slate-500">{v.sku}</Td>
              <Td className="tabular-nums">{qty(v.stock)}</Td>
              <Td className="tabular-nums">{money(v.salePrice)}</Td>
            </tr>
          ))}
        </Table>
      )}
    </Card>
  );
}
