"use client";

import { DueReminderButton } from "./SmsSettings";
import { ShareButton } from "./Share";
import { InstallmentForm } from "./InstallmentForm";
import { LoyaltyCard } from "./Loyalty";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { errorMessage, useApi, useDebounced } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { PAYMENT_METHODS, type Ledger, type Paged, type Party, type PaymentMethod } from "@/lib/types";
import { downloadCsv } from "@/lib/download";
import { Alert, Badge, Button, Card, ErrorBox, Input, Modal, PageHeader, Pagination, Select, Spinner, Stat, Table, Td } from "./ui";

export type PartyKind = "customers" | "suppliers";

function PartyForm({ kind, party, onSaved, onCancel }: { kind: PartyKind; party?: Party | null; onSaved: () => void; onCancel: () => void }) {
  const t = useI18n().t;
  const { can } = useAuth();
  const [f, setF] = useState({
    name: party?.name ?? "",
    phone: party?.phone ?? "",
    email: party?.email ?? "",
    address: party?.address ?? "",
    creditLimit: party?.creditLimit != null ? String(party.creditLimit) : "",
    leadTimeDays: (party as { leadTimeDays?: number } | null | undefined)?.leadTimeDays != null ? String((party as { leadTimeDays?: number }).leadTimeDays) : "",
    openingBalance: "",
    priceListId: (party as { priceListId?: string | null } | null | undefined)?.priceListId ?? ""
  });
  const manager = can("OWNER", "MANAGER");
  // Price lists are a BASIC+ feature: when the plan lacks it the request fails and the field stays hidden
  const { data: priceLists } = useApi<{ id: string; name: string; active: boolean }[]>(kind === "customers" && manager ? "/api/price-lists" : null);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setSaving(true);
    const body: Record<string, unknown> = { name: f.name, phone: f.phone || null, address: f.address || null };
    if (kind === "suppliers") {
      body.email = f.email || null;
      if (f.leadTimeDays !== "") body.leadTimeDays = Number(f.leadTimeDays);
    }
    if (kind === "customers" && manager) body.creditLimit = f.creditLimit === "" ? null : f.creditLimit;
    if (kind === "customers" && manager && Array.isArray(priceLists) && priceLists.length) body.priceListId = f.priceListId || null;
    if (!party && f.openingBalance) body.openingBalance = f.openingBalance;
    try {
      if (party) await api(`/api/${kind}/${party.id}`, { method: "PUT", body });
      else await api(`/api/${kind}`, { body });
      onSaved();
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {err && <Alert>{err}</Alert>}
      <Input label={t("Name")} name="name" required value={f.name} onChange={set("name")} autoFocus />
      <div className="grid grid-cols-2 gap-3">
        <Input label={t("Phone")} name="phone" value={f.phone} onChange={set("phone")} inputMode="tel" />
        {kind === "suppliers" && <Input label={t("Email")} name="email" type="email" value={f.email} onChange={set("email")} />}
        {kind === "suppliers" && (
          <Input label={t("Delivery lead time (days)")} name="leadTimeDays" type="number" min="0" step="1" value={f.leadTimeDays} onChange={set("leadTimeDays")} hint={t("Used for reorder suggestions")} />
        )}
        {kind === "customers" && can("OWNER", "MANAGER") && (
          <Input label={t("Credit limit")} name="creditLimit" type="number" step="0.01" min="0" value={f.creditLimit} onChange={set("creditLimit")} hint={t("Empty = no limit")} />
        )}
        {!party && (
          <Input
            label={t("Opening due")}
            name="openingBalance"
            type="number"
            step="0.01"
            min="0"
            value={f.openingBalance}
            onChange={set("openingBalance")}
            hint={kind === "customers" ? t("Amount the customer already owes") : t("Amount you already owe")}
          />
        )}
      </div>
      <Input label={t("Address")} name="address" value={f.address} onChange={set("address")} />
      {kind === "customers" && Array.isArray(priceLists) && priceLists.length > 0 && (
        <Select label={t("Price list")} name="priceListId" value={f.priceListId} onChange={set("priceListId")}>
          <option value="">{t("Regular prices")}</option>
          {priceLists.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </Select>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t("Cancel")}
        </Button>
        <Button type="submit" loading={saving}>
          {t("Save")}
        </Button>
      </div>
    </form>
  );
}


export function PaymentForm({ kind, party, onDone, onCancel }: { kind: PartyKind; party: Party; onDone: () => void; onCancel: () => void }) {
  const { t, money } = useI18n();
  const [amount, setAmount] = useState(Number(party.balanceDue) > 0 ? String(Number(party.balanceDue)) : "");
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setSaving(true);
    try {
      const body =
        kind === "customers"
          ? { partyType: "CUSTOMER", customerId: party.id, amount, method, note: note || null }
          : { partyType: "SUPPLIER", supplierId: party.id, amount, method, note: note || null };
      await api("/api/payments", { body });
      onDone();
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {err && <Alert>{err}</Alert>}
      <p className="text-sm text-slate-600">
        {party.name} — {t("Current due")}: <b className="text-rose-600">{money(party.balanceDue)}</b>
      </p>
      <Input label={t("Amount")} name="amount" type="number" step="0.01" min="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
      <Select label={t("Payment method")} name="method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
        {PAYMENT_METHODS.filter((m) => m !== "DUE").map((m) => (
          <option key={m} value={m}>
            {t(m)}
          </option>
        ))}
      </Select>
      <Input label={t("Note")} name="note" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t("Cancel")}
        </Button>
        <Button type="submit" loading={saving}>
          {kind === "customers" ? t("Receive payment") : t("Make payment")}
        </Button>
      </div>
    </form>
  );
}

export function PartyListPage({ kind }: { kind: PartyKind }) {
  const { t, money } = useI18n();
  const { can } = useAuth();
  const canCreate = kind === "customers" || can("OWNER", "MANAGER");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [hasDue, setHasDue] = useState(false);
  const dq = useDebounced(q);
  const { data, loading, error, reload } = useApi<Paged<Party>>(`/api/${kind}`, { q: dq || undefined, page, pageSize: 20, hasDue: hasDue || undefined });
  const [editing, setEditing] = useState<Party | null | undefined>(undefined);
  const [paying, setPaying] = useState<Party | null>(null);
  const title = kind === "customers" ? t("Customers") : t("Suppliers");

  return (
    <div>
      <PageHeader
        title={title}
        actions={canCreate && <Button onClick={() => setEditing(null)}>+ {kind === "customers" ? t("New customer") : t("New supplier")}</Button>}
      />
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder={t("Search by name or phone")}
            aria-label={t("Search by name or phone")}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={hasDue}
              onChange={(e) => {
                setHasDue(e.target.checked);
                setPage(1);
              }}
            />{" "}
            {t("With due only")}
          </label>
        </div>
        <ErrorBox error={error} onRetry={reload} />
        {loading && !data ? (
          <Spinner />
        ) : (
          <>
            <Table head={[t("Name"), t("Phone"), kind === "customers" ? t("Due (receivable)") : t("Due (payable)"), ""]} empty={data?.items.length === 0}>
              {data?.items.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <Td>
                    <Link href={`/${kind}/${p.id}`} className="font-medium hover:text-emerald-700">
                      {p.name}
                    </Link>
                  </Td>
                  <Td className="text-slate-600">{p.phone ?? "—"}</Td>
                  <Td className={Number(p.balanceDue) > 0 ? "font-medium tabular-nums text-rose-600" : "tabular-nums text-slate-500"}>{money(p.balanceDue)}</Td>
                  <Td className="text-right">
                    <div className="flex justify-end gap-1">
                      {Number(p.balanceDue) > 0 && (kind === "customers" || can("OWNER", "MANAGER")) && (
                        <Button size="sm" variant="secondary" onClick={() => setPaying(p)}>
                          {kind === "customers" ? t("Receive") : t("Pay")}
                        </Button>
                      )}
                      <Link href={`/${kind}/${p.id}`} className="rounded-lg px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100">
                        {t("Ledger")}
                      </Link>
                    </div>
                  </Td>
                </tr>
              ))}
            </Table>
            {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
          </>
        )}
      </Card>
      <Modal open={editing !== undefined} onClose={() => setEditing(undefined)} title={kind === "customers" ? t("New customer") : t("New supplier")}>
        {editing !== undefined && (
          <PartyForm
            kind={kind}
            party={editing}
            onCancel={() => setEditing(undefined)}
            onSaved={() => {
              setEditing(undefined);
              reload();
            }}
          />
        )}
      </Modal>
      <Modal open={!!paying} onClose={() => setPaying(null)} title={kind === "customers" ? t("Receive payment") : t("Make payment")}>
        {paying && (
          <PaymentForm
            kind={kind}
            party={paying}
            onCancel={() => setPaying(null)}
            onDone={() => {
              setPaying(null);
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}

export function PartyDetailPage({ kind, id }: { kind: PartyKind; id: string }) {
  const { t, money, date } = useI18n();
  const { can } = useAuth();
  const [from, setFrom] = useState("");
  const { data, error, reload } = useApi<Ledger & { customer?: Party; supplier?: Party }>(`/api/${kind}/${id}/ledger`, { from: from || undefined });
  const [modal, setModal] = useState<"edit" | "pay" | "inst" | null>(null);
  const party = data?.customer ?? data?.supplier;

  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data || !party) return <Spinner />;
  const canEdit = kind === "customers" || can("OWNER", "MANAGER");

  const exportCsv = () =>
    downloadCsv(`${party.name}-ledger.csv`, [
      [t("Date"), t("Type"), t("Reference"), t("Description"), t("Debit"), t("Credit"), t("Balance")],
      ...data.entries.map((e) => [date(e.date), t(e.type), e.refNo ?? "", e.description, String(e.debit), String(e.credit), String(e.balance)])
    ]);

  return (
    <div className="space-y-4">
      <PageHeader
        title={party.name}
        subtitle={[party.phone, party.email, party.address].filter(Boolean).join(" · ")}
        actions={
          <>
            {canEdit && (
              <Button onClick={() => setModal("pay")}>{kind === "customers" ? t("Receive payment") : t("Make payment")}</Button>
            )}
            {canEdit && (
              <Button variant="secondary" onClick={() => setModal("edit")}>
                {t("Edit")}
              </Button>
            )}
            <Button variant="secondary" onClick={exportCsv}>
              {t("Export CSV")}
            </Button>
            {kind === "customers" && can("OWNER", "MANAGER") && Number(party.balanceDue) > 0 && <DueReminderButton customerId={party.id} />}
            {kind === "customers" && <ShareButton kind="customers" id={party.id} />}
            {kind === "customers" && can("OWNER", "MANAGER") && Number(party.balanceDue) > 0 && (
              <Button variant="secondary" onClick={() => setModal("inst")}>
                🗓️ {t("Split into installments")}
              </Button>
            )}
          </>
        }
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label={kind === "customers" ? t("Due (receivable)") : t("Due (payable)")} value={money(party.balanceDue)} tone={Number(party.balanceDue) > 0 ? "rose" : "emerald"} />
        {kind === "customers" && <Stat label={t("Credit limit")} value={party.creditLimit != null ? money(party.creditLimit) : t("No limit")} />}
        <Stat label={t("Opening balance")} value={money(data.openingBalance)} />
      </div>
      {kind === "customers" && <LoyaltyCard customerId={party.id} />}
      <Card
        title={t("Ledger")}
        actions={
          <label className="flex items-center gap-2 text-xs text-slate-600">
            {t("From")} <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded border border-slate-300 px-2 py-1" />
          </label>
        }
      >
        <Table head={[t("Date"), t("Type"), t("Description"), t("Debit"), t("Credit"), t("Balance")]} empty={data.entries.length === 0}>
          {data.entries.map((e, i) => (
            <tr key={i}>
              <Td>{date(e.date)}</Td>
              <Td>
                <Badge tone={e.type === "PAYMENT" ? "emerald" : e.type.includes("RETURN") ? "amber" : "sky"}>{t(e.type)}</Badge>
              </Td>
              <Td className="whitespace-normal">
                {e.refId && (e.type === "SALE" || e.type === "PURCHASE") ? (
                  <Link className="text-emerald-700 hover:underline" href={`/${e.type === "SALE" ? "sales" : "purchases"}/${e.refId}`}>
                    {e.refNo}
                  </Link>
                ) : (
                  e.refNo
                )}{" "}
                <span className="text-slate-500">{e.description}</span>
              </Td>
              <Td className="tabular-nums">{Number(e.debit) ? money(e.debit) : ""}</Td>
              <Td className="tabular-nums">{Number(e.credit) ? money(e.credit) : ""}</Td>
              <Td className="font-medium tabular-nums">{money(e.balance)}</Td>
            </tr>
          ))}
        </Table>
        <p className="mt-3 text-right text-sm">
          {t("Closing balance")}: <b>{money(data.closingBalance)}</b>
        </p>
      </Card>
      <Modal open={modal === "edit"} onClose={() => setModal(null)} title={t("Edit")}>
        {modal === "edit" && (
          <PartyForm
            kind={kind}
            party={party}
            onCancel={() => setModal(null)}
            onSaved={() => {
              setModal(null);
              reload();
            }}
          />
        )}
      </Modal>
      <Modal open={modal === "inst"} onClose={() => setModal(null)} title={t("Split into installments")}>
        {modal === "inst" && <InstallmentForm customer={party} onDone={() => (setModal(null), reload())} />}
      </Modal>
      <Modal open={modal === "pay"} onClose={() => setModal(null)} title={kind === "customers" ? t("Receive payment") : t("Make payment")}>
        {modal === "pay" && (
          <PaymentForm
            kind={kind}
            party={party}
            onCancel={() => setModal(null)}
            onDone={() => {
              setModal(null);
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
