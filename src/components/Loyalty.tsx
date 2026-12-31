"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useAction } from "./kit";
import { Badge, Button, Card, Input, Modal, Table, Td } from "./ui";

interface LoyaltyData {
  customer: { id: string; name: string; loyaltyPoints: number };
  pointsValue: string;
  items: { id: string; type: string; points: number; note?: string | null; createdAt: string }[];
}

/** Customer's loyalty points with history; hidden when the plan has no loyalty feature. */
export function LoyaltyCard({ customerId }: { customerId: string }) {
  const { t, money, dateTime, d } = useI18n();
  const { can } = useAuth();
  const { data, error, reload } = useApi<LoyaltyData>(`/api/loyalty/customers/${customerId}`, { pageSize: 10 });
  const [adjusting, setAdjusting] = useState(false);
  const [points, setPoints] = useState("");
  const [note, setNote] = useState("");
  const { run, busy } = useAction();
  if (error || !data) return null;
  return (
    <Card
      title={
        <span>
          ⭐ {t("Loyalty points")}: <b className="text-amber-700">{d(data.customer.loyaltyPoints)}</b> <span className="text-xs font-normal text-slate-500">≈ {money(data.pointsValue)}</span>
        </span>
      }
      actions={
        can("OWNER") && (
          <Button size="sm" variant="secondary" onClick={() => setAdjusting(true)}>
            ± {t("Adjust points")}
          </Button>
        )
      }
    >
      <Table head={[t("Time"), t("Type"), t("Points"), t("Note")]} empty={data.items.length === 0}>
        {data.items.map((x) => (
          <tr key={x.id}>
            <Td>{dateTime(x.createdAt)}</Td>
            <Td>
              <Badge tone={x.points >= 0 ? "emerald" : "amber"}>{t(x.type)}</Badge>
            </Td>
            <Td className={x.points >= 0 ? "text-emerald-700" : "text-amber-700"}>
              {x.points > 0 ? "+" : ""}
              {d(x.points)}
            </Td>
            <Td className="text-slate-600">{x.note}</Td>
          </tr>
        ))}
      </Table>
      <Modal open={adjusting} onClose={() => setAdjusting(false)} title={t("Adjust points")}>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const r = await run("adj", () => api(`/api/loyalty/customers/${customerId}/adjust`, { body: { points: Number(points), note: note || undefined } }), t("Points updated"));
            if (r) {
              setAdjusting(false);
              setPoints("");
              setNote("");
              reload();
            }
          }}
        >
          <Input label={t("Points (use minus to remove)")} type="number" step="1" required value={points} onChange={(e) => setPoints(e.target.value)} />
          <Input label={t("Note")} value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="flex justify-end">
            <Button type="submit" loading={busy === "adj"}>
              {t("Save")}
            </Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
