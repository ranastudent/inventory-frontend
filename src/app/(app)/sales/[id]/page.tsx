"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { ReturnForm } from "@/components/ReturnForm";
import { errorMessage, useApi } from "@/lib/hooks";
import { downloadApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { Sale } from "@/lib/types";
import { Invoice, PrintBar, usePrintPaper, useStoredPaper } from "@/components/Invoice";
import { Button, ErrorBox, Modal, Spinner } from "@/components/ui";
import { BookShipmentForm } from "@/components/Courier";
import { ShareButton } from "@/components/Share";

export default function SaleInvoicePage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const { data, error, reload } = useApi<Sale>(`/api/sales/${id}`);
  const [size, setSize] = useStoredPaper();
  const [returning, setReturning] = useState(false);
  const [shipping, setShipping] = useState(false);
  const [shipped, setShipped] = useState("");
  const { can } = useAuth();
  usePrintPaper(size);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Spinner />;
  return (
    <div>
      <PrintBar
        size={size}
        setSize={setSize}
        extra={
          <>
            <Button variant="secondary" onClick={() => downloadApi(`/api/export/sales/${id}`, { format: "pdf" }, `${data.invoiceNo}.pdf`).catch((e) => alert(errorMessage(e)))}>
              ⬇ PDF
            </Button>
            <ShareButton kind="sales" id={data.id} />
            <Button variant="secondary" onClick={() => setReturning(true)} disabled={!can("OWNER", "MANAGER", "STAFF")}>
              ↩ {t("Return items")}
            </Button>
            {can("OWNER", "MANAGER") && (
              <Button variant="secondary" onClick={() => setShipping(true)}>
                🛵 {t("Book delivery")}
              </Button>
            )}
            <Link href="/sales/new">
              <Button variant="secondary">+ {t("New sale")}</Button>
            </Link>
            <Link href="/sales">
              <Button variant="ghost">{t("All sales")}</Button>
            </Link>
          </>
        }
      />
      {shipped && (
        <p className="no-print mb-3 rounded-lg bg-emerald-50 p-2 text-sm text-emerald-800">
          🛵 {t("Delivery booked")}: {shipped}{" "}
          <Link href="/shipments" className="underline">
            {t("Track")}
          </Link>
        </p>
      )}
      <Invoice doc={data} kind="sale" size={size} />
      <Modal open={shipping} onClose={() => setShipping(false)} title={t("Book delivery")}>
        {shipping && (
          <BookShipmentForm
            saleId={data.id}
            defaults={{ name: data.customer?.name, phone: data.customer?.phone ?? undefined, address: data.customer?.address ?? undefined }}
            onDone={(s) => {
              setShipping(false);
              setShipped(s.trackingCode ?? s.consignmentId ?? s.id);
            }}
          />
        )}
      </Modal>
      <Modal open={returning} onClose={() => setReturning(false)} title={t("Return items")} wide>
        {returning && (
          <ReturnForm
            kind="sale"
            doc={data}
            onCancel={() => setReturning(false)}
            onDone={() => {
              setReturning(false);
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
