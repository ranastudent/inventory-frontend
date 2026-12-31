"use client";

import { useRouter } from "next/navigation";
import { TradeForm } from "@/components/TradeForm";
import { PageHeader } from "@/components/ui";
import { useT } from "@/lib/i18n";
import type { Sale } from "@/lib/types";
import { useToast } from "@/components/Toast";

export default function NewSalePage() {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  return (
    <div>
      <PageHeader title={t("New sale")} />
      <TradeForm<Sale> mode="sale" onSaved={(s) => {
          toast(t("Sale {no} saved", { no: s.invoiceNo ?? "" }));
          router.push(`/sales/${s.id}?new=1`);
        }} />
    </div>
  );
}
