"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useApi, useDebounced } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Category, Paged, Product } from "@/lib/types";
import { Badge, Button, Card, ErrorBox, Modal, PageHeader, Pagination, Select, Spinner, Table, Td } from "@/components/ui";
import { AdjustStockForm, ProductForm } from "./ProductForm";

export default function ProductsPage() {
  const { t, money, qty } = useI18n();
  const { can } = useAuth();
  const manage = can("OWNER", "MANAGER");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState("");
  const [lowStock, setLowStock] = useState(false);
  const dq = useDebounced(q);
  const { data, loading, error, reload } = useApi<Paged<Product>>("/api/products", { q: dq || undefined, page, pageSize: 20, categoryId: categoryId || undefined, lowStock: lowStock || undefined });
  const { data: categories } = useApi<Category[]>("/api/categories");
  const [editing, setEditing] = useState<Product | null | undefined>(undefined);
  const [adjusting, setAdjusting] = useState<Product | null>(null);

  return (
    <div>
      <PageHeader
        title={t("Products")}
        subtitle={data ? t("{n} products", { n: data.total }) : undefined}
        actions={manage && <Button onClick={() => setEditing(null)}>+ {t("New product")}</Button>}
      />
      <Card>
        <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_200px_auto]">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder={t("Search product by name, SKU or barcode")}
            aria-label={t("Search product")}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          />
          <Select
            aria-label={t("Category")}
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">{t("All categories")}</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={lowStock} onChange={(e) => setLowStock(e.target.checked)} /> {t("Low stock only")}
          </label>
        </div>
        <ErrorBox error={error} onRetry={reload} />
        {loading && !data ? (
          <Spinner />
        ) : (
          <>
            <Table head={[t("Product"), t("Category"), t("Stock"), manage ? t("Cost") : null, t("Price"), ""].filter((x) => x !== null)} empty={data?.items.length === 0}>
              {data?.items.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <Td>
                    <Link href={`/products/${p.id}`} className="font-medium text-slate-900 hover:text-emerald-700">
                      {p.name}
                    </Link>
                    <div className="text-xs text-slate-500">
                      {p.sku}
                      {p.barcode ? ` · ${p.barcode}` : ""}
                    </div>
                  </Td>
                  <Td className="text-slate-600">{p.category?.name ?? "—"}</Td>
                  <Td>
                    <span className="tabular-nums">
                      {qty(p.stock)} {p.unit}
                    </span>{" "}
                    {p.lowStock && <Badge tone="amber">{t("Low stock")}</Badge>}
                  </Td>
                  {manage && <Td className="tabular-nums">{money(p.costPrice)}</Td>}
                  <Td className="tabular-nums">{money(p.salePrice)}</Td>
                  <Td className="text-right">
                    {manage && (
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="secondary" onClick={() => setAdjusting(p)}>
                          {t("Adjust")}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditing(p)}>
                          {t("Edit")}
                        </Button>
                      </div>
                    )}
                  </Td>
                </tr>
              ))}
            </Table>
            {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
          </>
        )}
      </Card>
      <Modal open={editing !== undefined} onClose={() => setEditing(undefined)} title={editing ? t("Edit product") : t("New product")}>
        {editing !== undefined && (
          <ProductForm
            product={editing}
            onCancel={() => setEditing(undefined)}
            onSaved={() => {
              setEditing(undefined);
              reload();
            }}
          />
        )}
      </Modal>
      <Modal open={!!adjusting} onClose={() => setAdjusting(null)} title={t("Adjust stock")}>
        {adjusting && (
          <AdjustStockForm
            product={adjusting}
            onCancel={() => setAdjusting(null)}
            onDone={() => {
              setAdjusting(null);
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
