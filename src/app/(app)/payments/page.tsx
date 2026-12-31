"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged, Party, Payment } from "@/lib/types";
import { PaymentForm, type PartyKind } from "@/components/parties";
import { PartyPicker } from "@/components/pickers";
import { Badge, Button, Card, ErrorBox, Modal, PageHeader, Pagination, Spinner, Table, Td } from "@/components/ui";

function DueList({ kind, onPay }: { kind: PartyKind; onPay: (p: Party) => void }) {
  const { t, money } = useI18n();
  const { data, error, reload } = useApi<Paged<Party>>(`/api/${kind}`, { hasDue: true, pageSize: 10 });
  return (
    <Card title={kind === "customers" ? t("Customers who owe you") : t("Suppliers you owe")}>
      <ErrorBox error={error} onRetry={reload} />
      <Table head={[t("Name"), t("Due"), ""]} empty={data?.items.length === 0}>
        {data?.items.map((p) => (
          <tr key={p.id}>
            <Td>
              <Link href={`/${kind}/${p.id}`} className="hover:text-emerald-700">
                {p.name}
              </Link>
            </Td>
            <Td className="tabular-nums text-rose-600">{money(p.balanceDue)}</Td>
            <Td className="text-right">
              <Button size="sm" variant="secondary" onClick={() => onPay(p)}>
                {kind === "customers" ? t("Receive") : t("Pay")}
              </Button>
            </Td>
          </tr>
        ))}
      </Table>
    </Card>
  );
}

export default function PaymentsPage() {
  const { t, money, dateTime } = useI18n();
  const { can } = useAuth();
  const manager = can("OWNER", "MANAGER");
  const [page, setPage] = useState(1);
  const [partyType, setPartyType] = useState("");
  const { data, error, loading, reload } = useApi<Paged<Payment>>("/api/payments", { page, pageSize: 20, partyType: partyType || undefined });
  const [paying, setPaying] = useState<{ kind: PartyKind; party: Party } | null>(null);
  const [choose, setChoose] = useState<PartyKind | null>(null);

  const done = () => {
    setPaying(null);
    reload();
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("Payments / Due")}
        actions={
          <>
            <Button onClick={() => setChoose("customers")}>{t("Receive payment")}</Button>
            {manager && (
              <Button variant="secondary" onClick={() => setChoose("suppliers")}>
                {t("Make payment")}
              </Button>
            )}
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <DueList kind="customers" onPay={(p) => setPaying({ kind: "customers", party: p })} />
        {manager && <DueList kind="suppliers" onPay={(p) => setPaying({ kind: "suppliers", party: p })} />}
      </div>
      <Card
        title={t("Payment history")}
        actions={
          <select value={partyType} onChange={(e) => { setPartyType(e.target.value); setPage(1); }} aria-label={t("Filter")} className="rounded border border-slate-300 px-2 py-1 text-xs">
            <option value="">{t("All")}</option>
            <option value="CUSTOMER">{t("Received from customers")}</option>
            <option value="SUPPLIER">{t("Paid to suppliers")}</option>
          </select>
        }
      >
        <ErrorBox error={error} onRetry={reload} />
        {loading && !data ? (
          <Spinner />
        ) : (
          <>
            <Table head={[t("Date"), t("Party"), t("Type"), t("Method"), t("Amount"), t("Note")]} empty={data?.items.length === 0}>
              {data?.items.map((p) => (
                <tr key={p.id}>
                  <Td>{dateTime(p.date)}</Td>
                  <Td>{p.customer?.name ?? p.supplier?.name ?? "—"}</Td>
                  <Td>{p.partyType === "CUSTOMER" ? <Badge tone="emerald">{t("Received")}</Badge> : <Badge tone="amber">{t("Paid")}</Badge>}</Td>
                  <Td>{t(p.method)}</Td>
                  <Td className="tabular-nums">{money(p.amount)}</Td>
                  <Td className="text-slate-600">{p.note ?? ""}</Td>
                </tr>
              ))}
            </Table>
            {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
          </>
        )}
      </Card>
      <Modal open={!!choose} onClose={() => setChoose(null)} title={choose === "customers" ? t("Receive payment") : t("Make payment")}>
        {choose && (
          <PartyPicker
            kind={choose}
            value={null}
            onChange={(p) => {
              if (p) setPaying({ kind: choose, party: p });
              setChoose(null);
            }}
          />
        )}
      </Modal>
      <Modal open={!!paying} onClose={() => setPaying(null)} title={paying?.kind === "customers" ? t("Receive payment") : t("Make payment")}>
        {paying && <PaymentForm kind={paying.kind} party={paying.party} onCancel={() => setPaying(null)} onDone={done} />}
      </Modal>
    </div>
  );
}
