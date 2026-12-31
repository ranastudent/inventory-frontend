"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Purchase } from "@/lib/types";
import { Invoice, PrintBar, usePrintPaper, useStoredPaper } from "@/components/Invoice";
import { Button, ErrorBox, Spinner } from "@/components/ui";

export default function PurchaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const { data, error, reload } = useApi<Purchase>(`/api/purchases/${id}`);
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
          <Link href="/purchases">
            <Button variant="ghost">{t("All purchases")}</Button>
          </Link>
        }
      />
      <Invoice doc={data} kind="purchase" size={size} />
    </div>
  );
}
