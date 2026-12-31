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

export default function SaleInvoicePage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const { data, error, reload } = useApi<Sale>(`/api/sales/${id}`);
  const [size, setSize] = useStoredPaper();
  const [returning, setReturning] = useState(false);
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
            <Button variant="secondary" onClick={() => setReturning(true)} disabled={!can("OWNER", "MANAGER", "STAFF")}>
              ↩ {t("Return items")}
            </Button>
            <Link href="/sales/new">
              <Button variant="secondary">+ {t("New sale")}</Button>
            </Link>
            <Link href="/sales">
              <Button variant="ghost">{t("All sales")}</Button>
            </Link>
          </>
        }
      />
      <Invoice doc={data} kind="sale" size={size} />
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
