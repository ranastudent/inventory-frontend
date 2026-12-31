"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { errorMessage, useApi } from "@/lib/hooks";
import { useT } from "@/lib/i18n";
import { parseSerials } from "@/lib/calc";
import type { Category, Product } from "@/lib/types";
import { useWarehouse } from "@/lib/warehouse";
import { useAuth } from "@/lib/auth";
import { Alert, Button, Input, Select, Textarea } from "@/components/ui";

export function ProductForm({ product, onSaved, onCancel }: { product?: Product | null; onSaved: (p: Product) => void; onCancel: () => void }) {
  const t = useT();
  const { business } = useAuth();
  const med = product as (Product & { genericName?: string | null; strength?: string | null; dosageForm?: string | null; manufacturer?: string | null; rxRequired?: boolean }) | null | undefined;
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
    openingStock: "",
    trackBatch: product?.trackBatch ?? false,
    trackSerial: product?.trackSerial ?? false,
    batchNo: "",
    expiryDate: "",
    serials: "",
    genericName: med?.genericName ?? "",
    strength: med?.strength ?? "",
    dosageForm: med?.dosageForm ?? "",
    manufacturer: med?.manufacturer ?? "",
    rxRequired: med?.rxRequired ?? false
  });
  const pharmacy = business?.businessType === "PHARMACY";
  const { warehouseId, current } = useWarehouse();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const serialCount = parseSerials(f.serials).length;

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
    body.trackBatch = f.trackBatch;
    if (pharmacy) {
      body.genericName = f.genericName || null;
      body.strength = f.strength || null;
      body.dosageForm = f.dosageForm || null;
      body.manufacturer = f.manufacturer || null;
      body.rxRequired = f.rxRequired;
    }
    body.trackSerial = f.trackSerial;
    if (!product) {
      if (f.trackSerial) {
        const serials = parseSerials(f.serials);
        if (serials.length) {
          body.serials = serials;
          body.openingStock = String(serials.length);
        }
      } else if (f.openingStock) body.openingStock = f.openingStock;
      if (body.openingStock) {
        if (warehouseId) body.warehouseId = warehouseId;
        if (f.trackBatch) {
          if (f.batchNo) body.batchNo = f.batchNo;
          if (f.expiryDate) body.expiryDate = f.expiryDate;
        }
      }
    }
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
        {!product && !f.trackSerial && (
          <Input label={t("Opening stock")} name="openingStock" type="number" step="0.001" min="0" value={f.openingStock} onChange={set("openingStock")} hint={current ? `🏬 ${current.name}` : undefined} />
        )}
      </div>
      {pharmacy && (
        <fieldset className="grid grid-cols-2 gap-3 rounded-xl border border-teal-200 bg-teal-50/50 p-3">
          <legend className="px-1 text-xs font-semibold text-teal-700">💊 {t("Medicine details")}</legend>
          <Input label={t("Generic name")} name="genericName" value={f.genericName} onChange={set("genericName")} placeholder="Paracetamol" />
          <Input label={t("Strength")} name="strength" value={f.strength} onChange={set("strength")} placeholder="500 mg" />
          <Input label={t("Form")} name="dosageForm" value={f.dosageForm} onChange={set("dosageForm")} list="dosage-forms" />
          <Input label={t("Company")} name="manufacturer" value={f.manufacturer} onChange={set("manufacturer")} />
          <label className="col-span-2 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={f.rxRequired} onChange={(e) => setF({ ...f, rxRequired: e.target.checked })} /> {t("Prescription required (Rx)")}
          </label>
          <datalist id="dosage-forms">
            {["Tablet", "Capsule", "Syrup", "Suspension", "Injection", "Drop", "Cream", "Ointment", "Inhaler", "Sachet"].map((x) => (
              <option key={x} value={x} />
            ))}
          </datalist>
        </fieldset>
      )}
      <div className="flex flex-wrap gap-4 rounded-lg bg-slate-50 p-3 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="trackBatch" checked={f.trackBatch} onChange={(e) => setF({ ...f, trackBatch: e.target.checked })} />
          {t("Track batches & expiry")}
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="trackSerial"
            checked={f.trackSerial}
            disabled={!!product && Number(product.stock) !== 0 && !product.trackSerial}
            onChange={(e) => setF({ ...f, trackSerial: e.target.checked })}
          />
          {t("Track serial / IMEI")}
        </label>
      </div>
      {!product && f.trackBatch && (f.openingStock || f.trackSerial) && (
        <div className="grid grid-cols-2 gap-3">
          <Input label={t("Batch no.")} name="batchNo" value={f.batchNo} onChange={set("batchNo")} />
          <Input label={t("Expiry date")} name="expiryDate" type="date" value={f.expiryDate} onChange={set("expiryDate")} />
        </div>
      )}
      {!product && f.trackSerial && (
        <Textarea
          label={`${t("Opening serial / IMEI numbers")} (${serialCount})`}
          name="serials"
          rows={3}
          value={f.serials}
          onChange={set("serials")}
          placeholder={t("Serial / IMEI numbers, one per line")}
        />
      )}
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
  const { warehouseId, current } = useWarehouse();
  const [batchNo, setBatchNo] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [serials, setSerials] = useState("");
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
      const list = parseSerials(serials);
      const amount = product.trackSerial ? String(list.length) : quantity;
      const q = mode === "add" ? amount : `-${amount}`;
      const body: Record<string, unknown> = { quantity: q, note: note || null };
      if (warehouseId) body.warehouseId = warehouseId;
      if (product.trackSerial) body.serials = list;
      if (product.trackBatch && mode === "add") {
        if (batchNo) body.batchNo = batchNo;
        if (expiryDate) body.expiryDate = expiryDate;
      }
      await api(`/api/products/${product.id}/adjust`, { body });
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
      {current && <p className="text-xs text-slate-500">🏬 {current.name}</p>}
      {product.trackSerial ? (
        <Textarea
          label={`${t("Serial / IMEI")} (${parseSerials(serials).length})`}
          name="adjSerials"
          rows={3}
          required
          value={serials}
          onChange={(e) => setSerials(e.target.value)}
          placeholder={t("Serial / IMEI numbers, one per line")}
        />
      ) : (
        <Input label={t("Quantity")} name="quantity" type="number" step="0.001" min="0.001" required value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      )}
      {product.trackBatch && mode === "add" && (
        <div className="grid grid-cols-2 gap-3">
          <Input label={t("Batch no.")} name="adjBatchNo" value={batchNo} onChange={(e) => setBatchNo(e.target.value)} />
          <Input label={t("Expiry date")} name="adjExpiry" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
        </div>
      )}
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
