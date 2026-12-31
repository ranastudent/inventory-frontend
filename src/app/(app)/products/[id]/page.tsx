"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged, Product, StockMovement } from "@/lib/types";
import { Badge, Button, Card, ErrorBox, Modal, PageHeader, Pagination, Spinner, Stat, Table, Td } from "@/components/ui";
import { ProductStock, ProductVariants } from "@/components/ProductStock";
import { AdjustStockForm, ProductForm } from "../ProductForm";

const MOVEMENT_TONE: Record<string, "emerald" | "rose" | "sky" | "amber" | "slate"> = {
  OPENING: "sky",
  PURCHASE: "emerald",
  SALE: "rose",
  ADJUSTMENT: "amber",
  SALE_RETURN: "emerald",
  PURCHASE_RETURN: "rose",
  TRANSFER_IN: "sky",
  TRANSFER_OUT: "slate"
};

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { t, money, qty, dateTime } = useI18n();
  const { can } = useAuth();
  const manage = can("OWNER", "MANAGER");
  const [page, setPage] = useState(1);
  const { data: p, error, reload } = useApi<Product>(`/api/products/${id}`);
  const { data: moves, reload: reloadMoves } = useApi<Paged<StockMovement>>(`/api/products/${id}/movements`, { page, pageSize: 20 });
  const [modal, setModal] = useState<"edit" | "adjust" | null>(null);
  const [err, setErr] = useState("");

  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!p) return <Spinner />;

  const refresh = () => {
    setModal(null);
    reload();
    reloadMoves();
  };

  async function deactivate() {
    if (!confirm(t("Deactivate this product? It will be hidden from lists but its history is kept."))) return;
    try {
      await api(`/api/products/${id}`, { method: "DELETE" });
      router.push("/products");
    } catch (e) {
      setErr(errorMessage(e));
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={p.name}
        subtitle={`${p.sku}${p.barcode ? ` · ${p.barcode}` : ""}${p.category ? ` · ${p.category.name}` : ""}`}
        actions={
          manage && (
            <>
              <Button variant="secondary" onClick={() => setModal("adjust")}>
                {t("Adjust stock")}
              </Button>
              <Button variant="secondary" onClick={() => setModal("edit")}>
                {t("Edit")}
              </Button>
              {p.active && (
                <Button variant="danger" onClick={deactivate}>
                  {t("Deactivate")}
                </Button>
              )}
            </>
          )
        }
      />
      {err && <ErrorBox error={err} />}
      {!p.active && <Badge tone="rose">{t("Inactive")}</Badge>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={t("Stock")} value={`${qty(p.stock)} ${p.unit}`} tone={p.lowStock ? "amber" : "slate"} hint={p.lowStock ? t("Low stock") : undefined} />
        <Stat label={t("Reorder level")} value={qty(p.reorderLevel)} />
        <Stat label={t("Sale price")} value={money(p.salePrice)} tone="emerald" />
        {manage && <Stat label={t("Cost price")} value={money(p.costPrice)} />}
      </div>
      <div className="flex flex-wrap gap-2">
        {p.trackBatch && <Badge tone="sky">{t("Track batches & expiry")}</Badge>}
        {p.trackSerial && <Badge tone="sky">{t("Track serial / IMEI")}</Badge>}
      </div>
      <ProductStock key={`s-${moves?.total ?? 0}`} product={p} />
      <ProductVariants product={p} manage={manage} />
      <Card title={t("Stock movement history")}>
        <Table head={[t("Date"), t("Type"), t("Quantity"), t("Reference"), t("Note")]} empty={moves?.items.length === 0}>
          {moves?.items.map((m) => (
            <tr key={m.id}>
              <Td>{dateTime(m.createdAt)}</Td>
              <Td>
                <Badge tone={MOVEMENT_TONE[m.type] ?? "slate"}>{t(m.type)}</Badge>
              </Td>
              <Td className={Number(m.quantity) < 0 ? "tabular-nums text-rose-600" : "tabular-nums text-emerald-700"}>
                {Number(m.quantity) > 0 ? "+" : ""}
                {qty(m.quantity)}
              </Td>
              <Td>
                {m.refType === "SALE" && m.refId ? (
                  <Link className="text-emerald-700 hover:underline" href={`/sales/${m.refId}`}>
                    {t("Sale")}
                  </Link>
                ) : m.refType === "PURCHASE" && m.refId ? (
                  <Link className="text-emerald-700 hover:underline" href={`/purchases/${m.refId}`}>
                    {t("Purchase")}
                  </Link>
                ) : m.refType === "TRANSFER" ? (
                  <Link className="text-emerald-700 hover:underline" href="/transfers">
                    {t("Transfer")}
                  </Link>
                ) : (
                  (m.refType ?? "—")
                )}
              </Td>
              <Td className="text-slate-600">{m.note ?? ""}</Td>
            </tr>
          ))}
        </Table>
        {moves && <Pagination page={page} pageSize={moves.pageSize} total={moves.total} onPage={setPage} />}
      </Card>
      <Modal open={modal === "edit"} onClose={() => setModal(null)} title={t("Edit product")}>
        {modal === "edit" && <ProductForm product={p} onCancel={() => setModal(null)} onSaved={refresh} />}
      </Modal>
      <Modal open={modal === "adjust"} onClose={() => setModal(null)} title={t("Adjust stock")}>
        {modal === "adjust" && <AdjustStockForm product={p} onCancel={() => setModal(null)} onDone={refresh} />}
      </Modal>
    </div>
  );
}
