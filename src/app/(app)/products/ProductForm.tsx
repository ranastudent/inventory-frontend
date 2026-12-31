"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { errorMessage, useApi } from "@/lib/hooks";
import { useT } from "@/lib/i18n";
import type { Category, Product } from "@/lib/types";
import { Alert, Button, Input, Select } from "@/components/ui";

export function ProductForm({ product, onSaved, onCancel }: { product?: Product | null; onSaved: (p: Product) => void; onCancel: () => void }) {
  const t = useT();
  const { data: categories } = useApi<Category[]>("/api/categories");
  const [f, setF] = useState({
    name: product?.name ?? "",
    sku: product?.sku ?? "",
    barcode: product?.barcode ?? "",
    categoryId: product?.categoryId ?? "",
    unit: product?.unit ?? "pcs",
    costPrice: product?.costPrice !== undefined ? String(product.costPrice) : "",
    salePrice: product ? String(product.salePrice) : "",
    reorderLevel: product ? String(product.reorderLevel) : "",
    openingStock: ""
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const body: Record<string, unknown> = {
      name: f.name,
      barcode: f.barcode || null,
      categoryId: f.categoryId || null,
      unit: f.unit || "pcs",
      salePrice: f.salePrice || "0",
      reorderLevel: f.reorderLevel || "0"
    };
    if (f.sku.trim()) body.sku = f.sku.trim();
    if (f.costPrice !== "") body.costPrice = f.costPrice;
    if (!product && f.openingStock) body.openingStock = f.openingStock;
    try {
      const saved = product ? await api<Product>(`/api/products/${product.id}`, { method: "PUT", body }) : await api<Product>("/api/products", { body });
      onSaved(saved);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {error && <Alert>{error}</Alert>}
      <Input label={t("Product name")} name="name" required value={f.name} onChange={set("name")} autoFocus />
      <div className="grid grid-cols-2 gap-3">
        <Input label={t("SKU")} name="sku" value={f.sku} onChange={set("sku")} hint={product ? undefined : t("Leave empty to auto-generate")} />
        <Input label={t("Barcode")} name="barcode" value={f.barcode} onChange={set("barcode")} />
        <Select label={t("Category")} name="categoryId" value={f.categoryId} onChange={set("categoryId")}>
          <option value="">{t("No category")}</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Input label={t("Unit")} name="unit" value={f.unit} onChange={set("unit")} list="units" />
        <Input label={t("Cost price")} name="costPrice" type="number" step="0.01" min="0" value={f.costPrice} onChange={set("costPrice")} />
        <Input label={t("Sale price")} name="salePrice" type="number" step="0.01" min="0" required value={f.salePrice} onChange={set("salePrice")} />
        <Input label={t("Reorder level")} name="reorderLevel" type="number" step="0.001" min="0" value={f.reorderLevel} onChange={set("reorderLevel")} hint={t("Low-stock alert at or below this")} />
        {!product && <Input label={t("Opening stock")} name="openingStock" type="number" step="0.001" min="0" value={f.openingStock} onChange={set("openingStock")} />}
      </div>
      <datalist id="units">
        {["pcs", "kg", "g", "litre", "ml", "box", "pack", "dozen", "strip", "bottle", "bag", "metre"].map((u) => (
          <option key={u} value={u} />
        ))}
      </datalist>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t("Cancel")}
        </Button>
        <Button type="submit" loading={saving}>
          {t("Save")}
        </Button>
      </div>
    </form>
  );
}

export function AdjustStockForm({ product, onDone, onCancel }: { product: Product; onDone: () => void; onCancel: () => void }) {
  const t = useT();
  const [mode, setMode] = useState<"add" | "remove">("add");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const q = mode === "add" ? quantity : `-${quantity}`;
      await api(`/api/products/${product.id}/adjust`, { body: { quantity: q, note: note || null } });
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {error && <Alert>{error}</Alert>}
      <p className="text-sm text-slate-600">
        {product.name} — {t("Current stock")}: <b>{String(Number(product.stock))}</b> {product.unit}
      </p>
      <div className="flex gap-2">
        <Button type="button" variant={mode === "add" ? "primary" : "secondary"} onClick={() => setMode("add")}>
          + {t("Add stock")}
        </Button>
        <Button type="button" variant={mode === "remove" ? "danger" : "secondary"} onClick={() => setMode("remove")}>
          − {t("Remove stock")}
        </Button>
      </div>
      <Input label={t("Quantity")} name="quantity" type="number" step="0.001" min="0.001" required value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      <Input label={t("Reason / note")} name="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("e.g. damaged, count correction")} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t("Cancel")}
        </Button>
        <Button type="submit" loading={saving}>
          {t("Save")}
        </Button>
      </div>
    </form>
  );
}
