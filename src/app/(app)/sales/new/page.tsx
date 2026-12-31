"use client";

import { useRouter } from "next/navigation";
import { TradeForm } from "@/components/TradeForm";
import { PageHeader } from "@/components/ui";
import { useT } from "@/lib/i18n";
import type { Sale } from "@/lib/types";

export default function NewSalePage() {
  const t = useT();
  const router = useRouter();
  return (
    <div>
      <PageHeader title={t("New sale")} />
      <TradeForm<Sale> mode="sale" onSaved={(s) => router.push(`/sales/${s.id}?new=1`)} />
    </div>
  );
}
