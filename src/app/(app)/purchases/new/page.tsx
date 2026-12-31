"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { takeDraftPurchase, toDraftLines, type DraftPurchase } from "@/lib/drafts";
import { useT } from "@/lib/i18n";
import type { Party, Purchase } from "@/lib/types";
import { TradeForm } from "@/components/TradeForm";
import { Alert, PageHeader, Spinner } from "@/components/ui";

export default function NewPurchasePage() {
  const t = useT();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<DraftPurchase | null>(null);
  const [supplier, setSupplier] = useState<Party | null>(null);

  useEffect(() => {
    const d = takeDraftPurchase();
    setDraft(d);
    if (d?.supplierId) {
      api<Party>(`/api/suppliers/${d.supplierId}`)
        .then(setSupplier)
        .catch(() => {})
        .finally(() => setReady(true));
    } else setReady(true);
  }, []);

  if (!ready) return <Spinner />;
  return (
    <div>
      <PageHeader title={draft ? t("Draft purchase") : t("New purchase")} />
      {draft && (
        <div className="mb-3">
          <Alert tone="sky">{t("Review the prepared items, then save the purchase.")}</Alert>
        </div>
      )}
      <TradeForm<Purchase>
        mode="purchase"
        initialLines={draft ? toDraftLines(draft) : undefined}
        initialParty={supplier}
        initialNote={draft?.note}
        onSaved={(p) => router.push(`/purchases/${p.id}`)}
      />
    </div>
  );
}
