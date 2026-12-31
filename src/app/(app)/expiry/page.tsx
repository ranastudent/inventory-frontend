"use client";

import Link from "next/link";
import { useState } from "react";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { downloadCsv } from "@/lib/download";
import { Badge, Button, Card, ErrorBox, PageHeader, Select, Spinner, Stat, Table, Td } from "@/components/ui";

interface NearExpiry {
  days: number;
  count: number;
  expiredCount: number;
  items: {
    id: string;
    batchNo: string;
    expiryDate: string | null;
    quantity: string;
    daysLeft: number;
    expired: boolean;
    product: { id: string; name: string; sku: string; unit: string };
    warehouse?: { name: string } | null;
  }[];
}

export default function ExpiryPage() {
  const { t, d, qty, date } = useI18n();
  const [days, setDays] = useState(30);
  const { data, error, reload } = useApi<NearExpiry>("/api/batches/near-expiry", { days });

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Near expiry")}
        subtitle={t("Batches in stock that expire soon or have already expired")}
        actions={
          <>
            <Select aria-label={t("Within")} name="expiryDays" value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {[7, 15, 30, 60, 90, 180].map((n) => (
                <option key={n} value={n}>
                  {t("Within")} {d(n)} {t("days")}
                </option>
              ))}
            </Select>
            {data && (
              <Button
                variant="secondary"
                onClick={() =>
                  downloadCsv(
                    "near-expiry.csv",
                    [[t("Product"), t("SKU"), t("Batch"), t("Expiry date"), t("Days left"), t("Quantity"), t("Warehouse")], ...data.items.map((b) => [b.product.name, b.product.sku, b.batchNo, b.expiryDate?.slice(0, 10) ?? "", b.daysLeft, b.quantity, b.warehouse?.name ?? ""])]
                  )
                }
              >
                CSV
              </Button>
            )}
          </>
        }
      />
      {error && <ErrorBox error={error} onRetry={reload} />}
      {!data && !error && <Spinner />}
      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label={t("Expiring soon")} value={d(data.count - data.expiredCount)} tone="amber" />
            <Stat label={t("Expired")} value={d(data.expiredCount)} tone="rose" />
          </div>
          <Card>
            <Table head={[t("Product"), t("Batch"), t("Expiry date"), t("Days left"), t("Quantity"), t("Warehouse")]} empty={data.items.length === 0}>
              {data.items.map((b) => (
                <tr key={b.id}>
                  <Td>
                    <Link className="text-emerald-700 hover:underline" href={`/products/${b.product.id}`}>
                      {b.product.name}
                    </Link>
                  </Td>
                  <Td>{b.batchNo}</Td>
                  <Td>{b.expiryDate ? date(b.expiryDate) : "—"}</Td>
                  <Td>{b.expired ? <Badge tone="rose">{t("Expired")}</Badge> : <Badge tone={b.daysLeft <= 7 ? "rose" : "amber"}>{d(b.daysLeft)} {t("days")}</Badge>}</Td>
                  <Td className="tabular-nums">
                    {qty(b.quantity)} {b.product.unit}
                  </Td>
                  <Td>{b.warehouse?.name ?? ""}</Td>
                </tr>
              ))}
            </Table>
          </Card>
        </>
      )}
    </div>
  );
}
