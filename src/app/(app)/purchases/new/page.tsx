"use client";

import { useRouter } from "next/navigation";
import { TradeForm } from "@/components/TradeForm";
import { PageHeader } from "@/components/ui";
import { useT } from "@/lib/i18n";
import type { Purchase } from "@/lib/types";

export default function NewPurchasePage() {
  const t = useT();
  const router = useRouter();
  return (
    <div>
      <PageHeader title={t("New purchase")} />
      <TradeForm<Purchase> mode="purchase" onSaved={(p) => router.push(`/purchases/${p.id}`)} />
    </div>
  );
}
