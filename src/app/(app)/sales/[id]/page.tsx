"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Sale } from "@/lib/types";
import { Invoice, PrintBar, usePrintPaper, useStoredPaper } from "@/components/Invoice";
import { Button, ErrorBox, Spinner } from "@/components/ui";

export default function SaleInvoicePage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const { data, error, reload } = useApi<Sale>(`/api/sales/${id}`);
  const [size, setSize] = useStoredPaper();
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
    </div>
  );
}
