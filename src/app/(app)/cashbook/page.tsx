"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { daysAgoBd, todayBd } from "@/lib/calc";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged } from "@/lib/types";
import { DateRange, STATUS_TONE, Tabs, useAction } from "@/components/kit";
import { useToast } from "@/components/Toast";
import { Badge, Button, Card, CountUp, ErrorBox, Input, Modal, PageHeader, Pagination, Select, Spinner, Stat, Table, Td } from "@/components/ui";
import { num } from "@/lib/format";

interface Account {
  id: string;
  name: string;
  type: string;
  isDefault: boolean;
  openingBalance: string;
  balance: string;
  active: boolean;
}
interface Entry {
  id: string;
  date: string;
  direction: "IN" | "OUT";
  amount: string;
  refType: string;
  note?: string | null;
  account?: Account;
}
const TYPES = ["CASH", "BKASH", "NAGAD", "CARD", "BANK"];
const ICON: Record<string, string> = { CASH: "💵", BKASH: "📱", NAGAD: "📲", CARD: "💳", BANK: "🏦" };

function Accounts({ accounts, reload }: { accounts: Account[]; reload: () => void }) {
  const { t, money } = useI18n();
  const { can } = useAuth();
  const { run, busy } = useAction();
  const [modal, setModal] = useState<"add" | "entry" | "transfer" | null>(null);
  const [f, setF] = useState({ name: "", type: "BANK", openingBalance: "", accountId: "", direction: "IN", amount: "", note: "", toAccountId: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const close = () => (setModal(null), reload());
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok =
      modal === "add"
        ? await run("save", () => api("/api/cashbook/accounts", { body: { name: f.name, type: f.type, openingBalance: f.openingBalance || undefined } }), t("Account added"))
        : modal === "entry"
          ? await run("save", () => api("/api/cashbook/entries", { body: { accountId: f.accountId, direction: f.direction, amount: f.amount, note: f.note } }), t("Entry saved"))
          : await run("save", () => api("/api/cashbook/transfer", { body: { fromAccountId: f.accountId, toAccountId: f.toAccountId, amount: f.amount, note: f.note || undefined } }), t("Money moved"));
    if (ok !== undefined) close();
  };
  const total = accounts.filter((a) => a.active).reduce((s, a) => s + num(a.balance), 0);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          {t("Total money")}: <b className="text-lg text-slate-900">{money(total)}</b>
        </p>
        {can("OWNER", "MANAGER") && (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => (setF({ ...f, accountId: accounts[0]?.id ?? "", amount: "", note: "" }), setModal("entry"))}>
              ± {t("Manual entry")}
            </Button>
            <Button variant="secondary" onClick={() => (setF({ ...f, accountId: accounts[0]?.id ?? "", toAccountId: accounts[1]?.id ?? "", amount: "", note: "" }), setModal("transfer"))}>
              ⇄ {t("Move money")}
            </Button>
            {can("OWNER") && <Button onClick={() => setModal("add")}>+ {t("Add account")}</Button>}
          </div>
        )}
      </div>
      <div className="stagger grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {accounts.map((a) => (
          <div key={a.id} className={`surface lift rounded-2xl border p-4 ${a.active ? "" : "opacity-60"}`}>
            <div className="flex items-center gap-2">
              <span className="text-2xl" aria-hidden>
                {ICON[a.type] ?? "💰"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{a.name}</p>
                <p className="text-xs text-slate-500">
                  {t(a.type)}
                  {a.isDefault && ` · ${t("Default")}`}
                </p>
              </div>
            </div>
            <p className={`mt-3 text-2xl font-bold ${num(a.balance) < 0 ? "text-rose-600" : "text-emerald-700"}`}>
              <CountUp value={num(a.balance)} format={money} />
            </p>
            {can("OWNER") && !a.isDefault && a.active && (
              <button className="mt-1 text-xs text-emerald-700 hover:underline" onClick={() => run("def", () => api(`/api/cashbook/accounts/${a.id}`, { method: "PUT", body: { isDefault: true } }), t("Saved")).then(reload)}>
                {t("Make default")}
              </button>
            )}
          </div>
        ))}
      </div>
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === "add" ? t("Add account") : modal === "entry" ? t("Manual entry") : t("Move money")}>
        <form onSubmit={submit} className="space-y-3">
          {modal === "add" ? (
            <>
              <Input label={t("Name")} required value={f.name} onChange={set("name")} placeholder="DBBL / City Bank" />
              <Select label={t("Type")} value={f.type} onChange={set("type")}>
                {TYPES.map((x) => (
                  <option key={x} value={x}>
                    {t(x)}
                  </option>
                ))}
              </Select>
              <Input label={t("Opening balance")} type="number" step="0.01" value={f.openingBalance} onChange={set("openingBalance")} />
            </>
          ) : (
            <>
              <Select label={modal === "transfer" ? t("From account") : t("Account")} value={f.accountId} onChange={set("accountId")}>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </Select>
              {modal === "transfer" ? (
                <Select label={t("To account")} value={f.toAccountId} onChange={set("toAccountId")}>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </Select>
              ) : (
                <Select label={t("Direction")} value={f.direction} onChange={set("direction")}>
                  <option value="IN">{t("Money in (e.g. capital)")}</option>
                  <option value="OUT">{t("Money out (e.g. owner withdrawal)")}</option>
                </Select>
              )}
              <Input label={t("Amount")} type="number" step="0.01" min="0.01" required value={f.amount} onChange={set("amount")} />
              <Input label={t("Note")} required={modal === "entry"} value={f.note} onChange={set("note")} />
            </>
          )}
          <div className="flex justify-end">
            <Button type="submit" loading={busy === "save"}>
              {t("Save")}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function Entries({ accounts }: { accounts: Account[] }) {
  const { t, money, dateTime } = useI18n();
  const [from, setFrom] = useState(daysAgoBd(6));
  const [to, setTo] = useState(todayBd());
  const [accountId, setAccountId] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<Paged<Entry> & { totalIn: string; totalOut: string; net: string; opening?: string; closing?: string }>("/api/cashbook/entries", {
    from,
    to,
    accountId: accountId || undefined,
    page,
    pageSize: 25
  });
  const rows = data?.items ?? [];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <DateRange from={from} to={to} setFrom={setFrom} setTo={setTo} />
        <Select aria-label={t("Account")} value={accountId} onChange={(e) => setAccountId(e.target.value)} className="w-44">
          <option value="">{t("All accounts")}</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </Select>
      </div>
      {data && (
        <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label={t("Money in")} value={money(data.totalIn)} tone="emerald" />
          <Stat label={t("Money out")} value={money(data.totalOut)} tone="rose" />
          <Stat label={t("Net")} value={money(data.net)} tone="sky" />
          {data.closing !== undefined && <Stat label={t("Closing balance")} value={money(data.closing)} />}
        </div>
      )}
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        <>
          <Table head={[t("Time"), t("Account"), t("Type"), t("In"), t("Out"), t("Note")]} empty={rows.length === 0}>
            {rows.map((e) => (
              <tr key={e.id}>
                <Td>{dateTime(e.date)}</Td>
                <Td>{e.account?.name}</Td>
                <Td>
                  <Badge tone={e.direction === "IN" ? "emerald" : "rose"}>{t(e.refType)}</Badge>
                </Td>
                <Td className="tabular-nums text-emerald-700">{e.direction === "IN" ? money(e.amount) : ""}</Td>
                <Td className="tabular-nums text-rose-600">{e.direction === "OUT" ? money(e.amount) : ""}</Td>
                <Td className="whitespace-normal text-slate-600">{e.note}</Td>
              </tr>
            ))}
          </Table>
          {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
        </>
      )}
    </div>
  );
}

function DayClose({ accounts }: { accounts: Account[] }) {
  const { t, money, date } = useI18n();
  const { can } = useAuth();
  const cash = accounts.find((a) => a.type === "CASH" && a.isDefault) ?? accounts[0];
  const [accountId, setAccountId] = useState(cash?.id ?? "");
  const [day, setDay] = useState(todayBd());
  const [counted, setCounted] = useState("");
  const [note, setNote] = useState("");
  const { data, error, reload } = useApi<{
    account: Account;
    date: string;
    opening: string;
    expected: string;
    breakdown: { refType: string; direction: string; count: number; amount: string }[];
    closed: { counted: string; difference: string; status?: string } | null;
  }>("/api/cashbook/day-close", { accountId: accountId || undefined, date: day });
  const { data: past } = useApi<Paged<{ id: string; date: string; expected: string; counted: string; difference: string; status?: string; account?: Account }>>(
    can("OWNER", "MANAGER") ? "/api/cashbook/day-closes" : null,
    { pageSize: 10 }
  );
  const { run, busy } = useAction();
  const { toast } = useToast();
  const diff = counted === "" || !data ? null : Number(counted) - num(data.expected);
  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <Card title={t("Close the day")}>
        <div className="mb-3 flex flex-wrap gap-2">
          <Select aria-label={t("Account")} value={accountId} onChange={(e) => setAccountId(e.target.value)} className="w-44">
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
          <input type="date" value={day} onChange={(e) => setDay(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label={t("Date")} />
        </div>
        <ErrorBox error={error} onRetry={reload} />
        {data && (
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>{t("Opening")}</span>
              <b>{money(data.opening)}</b>
            </div>
            {data.breakdown.map((b, i) => (
              <div key={i} className="flex justify-between text-slate-600">
                <span>
                  {t(b.refType)} ({b.count})
                </span>
                <span className={b.direction === "IN" ? "text-emerald-700" : "text-rose-600"}>
                  {b.direction === "IN" ? "+" : "−"}
                  {money(b.amount)}
                </span>
              </div>
            ))}
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base">
              <span>{t("Expected in drawer")}</span>
              <b>{money(data.expected)}</b>
            </div>
            {data.closed ? (
              <p className="rounded-lg bg-emerald-50 p-2 text-emerald-800">
                ✓ {t("This day is closed")} · {t("Counted")} {money(data.closed.counted)}
              </p>
            ) : (
              <form
                className="space-y-2 pt-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const r = await run("close", () => api<{ status: string }>("/api/cashbook/day-close", { body: { accountId, date: day, counted, note: note || undefined, adjust: true } }));
                  if (r) {
                    setCounted("");
                    reload();
                    toast(r.status === "matched" ? t("Day closed – cash matched") : r.status === "short" ? t("Day closed – cash short") : t("Day closed – cash over"), r.status === "short" ? "error" : "success");
                  }
                }}
              >
                <Input label={t("Cash counted in drawer")} type="number" step="0.01" min="0" required value={counted} onChange={(e) => setCounted(e.target.value)} />
                {diff !== null && (
                  <p className={diff === 0 ? "text-emerald-700" : diff < 0 ? "text-rose-600" : "text-amber-700"}>
                    {diff === 0 ? t("Matches") : diff < 0 ? t("Short by {amount}", { amount: money(-diff) }) : t("Over by {amount}", { amount: money(diff) })}
                  </p>
                )}
                <Input label={t("Note")} value={note} onChange={(e) => setNote(e.target.value)} />
                <Button type="submit" loading={busy === "close"} className="w-full">
                  {t("Close the day")}
                </Button>
              </form>
            )}
          </div>
        )}
      </Card>
      {past && (
        <Card title={t("Past closings")}>
          <Table head={[t("Date"), t("Account"), t("Expected"), t("Counted"), ""]} empty={past.items.length === 0}>
            {past.items.map((p) => (
              <tr key={p.id}>
                <Td>{date(p.date)}</Td>
                <Td>{p.account?.name}</Td>
                <Td className="tabular-nums">{money(p.expected)}</Td>
                <Td className="tabular-nums">{money(p.counted)}</Td>
                <Td>{p.status && <Badge tone={STATUS_TONE[p.status]}>{t(p.status)}</Badge>}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
    </div>
  );
}

export default function CashbookPage() {
  const { t } = useI18n();
  const { can } = useAuth();
  const [tab, setTab] = useState<"accounts" | "entries" | "close">("accounts");
  const { data, error, loading, reload } = useApi<{ items: Account[] }>("/api/cashbook/accounts");
  const accounts = data?.items ?? [];
  const tabs = [
    { id: "accounts" as const, label: t("Accounts") },
    ...(can("OWNER", "MANAGER") ? [{ id: "entries" as const, label: t("Entries") }] : []),
    { id: "close" as const, label: t("Day close") }
  ];
  return (
    <div className="space-y-4">
      <PageHeader title={t("Cashbook")} subtitle={t("Cash, bKash, Nagad and bank balances, updated by every sale, payment and expense")} />
      <Tabs value={tab} onChange={setTab} tabs={tabs} />
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : tab === "accounts" ? <Accounts accounts={accounts} reload={reload} /> : tab === "entries" ? <Entries accounts={accounts} /> : <DayClose accounts={accounts} />}
    </div>
  );
}
