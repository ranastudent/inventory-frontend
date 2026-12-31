"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { PAYMENT_METHODS, type Paged } from "@/lib/types";
import { Alert, Badge, Button, Card, cn, ErrorBox, Input, Modal, PageHeader, Pagination, Select, Spinner, Table, Td } from "@/components/ui";

interface Conversation {
  id: string;
  channel: "WEB" | "MESSENGER" | "WHATSAPP";
  customerName: string | null;
  phone: string | null;
  handoff: boolean;
  lastMessageAt: string;
  lastMessage?: { text: string; sender: string } | null;
  _count?: { orderRequests: number };
}

interface Message {
  id?: string;
  direction: string;
  sender: "customer" | "bot" | "staff";
  text: string;
  createdAt: string;
}

interface OrderItem {
  productId: string | null;
  name: string;
  quantity: number | string;
  unitPrice: number | string | null;
  inStock?: boolean;
}

interface OrderRequest {
  id: string;
  source: string;
  customerName: string | null;
  phone: string | null;
  address: string | null;
  items: OrderItem[];
  estimatedTotal: string | number;
  status: "PENDING" | "CONFIRMED" | "REJECTED";
  saleId: string | null;
  createdAt: string;
}

export default function ChatInboxPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<"inbox" | "orders">("inbox");
  return (
    <div className="space-y-4">
      <PageHeader title={t("Chatbot inbox")} subtitle={t("Messages from your website chat, Messenger and WhatsApp, and the orders customers placed")} />
      <div className="flex gap-2">
        <Button variant={tab === "inbox" ? "primary" : "secondary"} onClick={() => setTab("inbox")}>
          💬 {t("Conversations")}
        </Button>
        <Button variant={tab === "orders" ? "primary" : "secondary"} onClick={() => setTab("orders")}>
          🧺 {t("Chat orders")}
        </Button>
      </div>
      {tab === "inbox" ? <Inbox /> : <Orders />}
    </div>
  );
}

function Inbox() {
  const { t, dateTime } = useI18n();
  const [handoff, setHandoff] = useState(false);
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Paged<Conversation>>("/api/chatbot/conversations", { handoff: handoff || undefined, page, pageSize: 20 });
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
      <Card>
        <label className="mb-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={handoff} onChange={(e) => setHandoff(e.target.checked)} /> {t("Only chats waiting for a person")}
        </label>
        {error && <ErrorBox error={error} onRetry={reload} />}
        {!data && !error && <Spinner />}
        {data && data.items.length === 0 && <p className="py-6 text-center text-sm text-slate-500">{t("No conversations yet. Share your website chat link from Settings.")}</p>}
        <ul className="divide-y divide-slate-100">
          {data?.items.map((c) => (
            <li key={c.id}>
              <button onClick={() => setOpen(c.id)} className={cn("w-full py-2 text-left text-sm", open === c.id && "bg-emerald-50")}>
                <span className="flex items-center gap-1">
                  <Badge tone="sky">{c.channel}</Badge>
                  <b className="flex-1 truncate">{c.customerName ?? c.phone ?? t("Customer")}</b>
                  {c.handoff && <Badge tone="amber">{t("Needs reply")}</Badge>}
                  {!!c._count?.orderRequests && <Badge tone="emerald">🧺 {c._count.orderRequests}</Badge>}
                </span>
                <span className="block truncate text-xs text-slate-500">{c.lastMessage?.text ?? ""}</span>
                <span className="block text-[10px] text-slate-400">{dateTime(c.lastMessageAt)}</span>
              </button>
            </li>
          ))}
        </ul>
        {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
      </Card>
      {open ? <ConversationView key={open} id={open} onChange={reload} /> : <Card><p className="py-10 text-center text-sm text-slate-500">{t("Pick a conversation")}</p></Card>}
    </div>
  );
}

function ConversationView({ id, onChange }: { id: string; onChange: () => void }) {
  const { t, dateTime } = useI18n();
  const { data, error, reload } = useApi<Conversation & { messages: Message[]; orderRequests: OrderRequest[] }>(`/api/chatbot/conversations/${id}`);
  const [text, setText] = useState("");
  const [release, setRelease] = useState(false);
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView?.({ block: "end" });
  }, [data?.messages.length]);
  useEffect(() => {
    const timer = setInterval(reload, 15000);
    return () => clearInterval(timer);
  }, [reload]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setErr("");
    setSending(true);
    try {
      const r = await api<{ delivered: boolean; error?: string | null }>(`/api/chatbot/conversations/${id}/reply`, { body: { text, release } });
      if (!r.delivered && r.error) setErr(`${t("Saved, but not delivered")}: ${r.error}`);
      setText("");
      reload();
      onChange();
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setSending(false);
    }
  }

  async function giveBack() {
    await api(`/api/chatbot/conversations/${id}/release`, { method: "POST" }).catch((e) => setErr(errorMessage(e)));
    reload();
    onChange();
  }

  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Spinner />;
  return (
    <Card
      title={`${data.customerName ?? data.phone ?? t("Customer")} · ${data.channel}`}
      actions={
        data.handoff ? (
          <Button size="sm" variant="secondary" onClick={giveBack}>
            🤖 {t("Hand back to bot")}
          </Button>
        ) : (
          <Badge tone="emerald">🤖 {t("Bot is answering")}</Badge>
        )
      }
    >
      <div className="max-h-[26rem] space-y-2 overflow-y-auto rounded-lg bg-slate-50 p-3">
        {data.messages.map((m, i) => (
          <div key={m.id ?? i} className={cn("flex", m.sender === "customer" ? "justify-start" : "justify-end")}>
            <div className={cn("max-w-[80%] rounded-2xl px-3 py-2 text-sm", m.sender === "customer" ? "bg-white shadow-sm" : m.sender === "bot" ? "bg-sky-100" : "bg-emerald-600 text-white")}>
              <p className="whitespace-pre-wrap">{m.text}</p>
              <p className={cn("mt-0.5 text-[10px]", m.sender === "staff" ? "text-emerald-100" : "text-slate-400")}>
                {m.sender === "bot" ? "🤖 " : m.sender === "staff" ? "👤 " : ""}
                {dateTime(m.createdAt)}
              </p>
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>
      {data.orderRequests.length > 0 && (
        <p className="mt-2 text-sm">
          🧺 {t("Orders in this chat")}: {data.orderRequests.map((o) => `${t(o.status)} (${o.items.length})`).join(", ")}
        </p>
      )}
      {err && <div className="mt-2"><Alert>{err}</Alert></div>}
      <form onSubmit={send} className="mt-3 space-y-2">
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("Type a reply…")}
            aria-label={t("Reply")}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <Button type="submit" loading={sending}>
            {t("Send")}
          </Button>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-600">
          <input type="checkbox" checked={release} onChange={(e) => setRelease(e.target.checked)} /> {t("Let the bot continue after this reply")}
        </label>
      </form>
    </Card>
  );
}

function Orders() {
  const { t, money, dateTime, qty } = useI18n();
  const { can } = useAuth();
  const manage = can("OWNER", "MANAGER");
  const [status, setStatus] = useState("PENDING");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Paged<OrderRequest>>("/api/order-requests", { status: status || undefined, page, pageSize: 20 });
  const [confirming, setConfirming] = useState<OrderRequest | null>(null);
  const [err, setErr] = useState("");

  async function reject(o: OrderRequest) {
    const reason = prompt(t("Reason (sent to the customer)"), "") ?? undefined;
    if (reason === undefined) return;
    try {
      await api(`/api/order-requests/${o.id}/reject`, { body: { reason: reason || undefined } });
      reload();
    } catch (e) {
      setErr(errorMessage(e));
    }
  }

  return (
    <Card>
      {err && <Alert>{err}</Alert>}
      <Select aria-label={t("Status")} name="orderStatus" value={status} onChange={(e) => setStatus(e.target.value)} className="mb-3 max-w-xs">
        <option value="">{t("All")}</option>
        {["PENDING", "CONFIRMED", "REJECTED"].map((s) => (
          <option key={s} value={s}>
            {t(s)}
          </option>
        ))}
      </Select>
      {error && <ErrorBox error={error} onRetry={reload} />}
      {!data && !error && <Spinner />}
      {data && (
        <>
          <Table head={[t("Date"), t("Customer"), t("Items"), t("Estimated total"), t("Status"), ""]} empty={data.items.length === 0}>
            {data.items.map((o) => (
              <tr key={o.id}>
                <Td className="whitespace-nowrap">{dateTime(o.createdAt)}</Td>
                <Td>
                  {o.customerName ?? "—"}
                  <span className="block text-xs text-slate-500">
                    {o.phone ?? ""} {o.address ? `· ${o.address}` : ""}
                  </span>
                </Td>
                <Td>
                  {o.items.map((i, k) => (
                    <span key={k} className={cn("block text-sm", i.inStock === false && "text-rose-600")}>
                      {i.name} × {qty(i.quantity)}
                      {i.inStock === false ? ` (${t("out of stock")})` : ""}
                    </span>
                  ))}
                </Td>
                <Td className="tabular-nums">{money(o.estimatedTotal)}</Td>
                <Td>
                  <Badge tone={o.status === "CONFIRMED" ? "emerald" : o.status === "REJECTED" ? "rose" : "amber"}>{t(o.status)}</Badge>
                  {o.saleId && (
                    <Link href={`/sales/${o.saleId}`} className="ml-1 text-xs text-emerald-700 hover:underline">
                      {t("Sale")}
                    </Link>
                  )}
                </Td>
                <Td className="space-x-1 whitespace-nowrap text-right">
                  {manage && o.status === "PENDING" && (
                    <>
                      <Button size="sm" onClick={() => setConfirming(o)}>
                        {t("Confirm")}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => reject(o)}>
                        {t("Reject")}
                      </Button>
                    </>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
        </>
      )}
      <Modal open={!!confirming} onClose={() => setConfirming(null)} title={t("Confirm order")}>
        {confirming && (
          <ConfirmOrder
            order={confirming}
            onDone={() => {
              setConfirming(null);
              reload();
            }}
          />
        )}
      </Modal>
    </Card>
  );
}

function ConfirmOrder({ order, onDone }: { order: OrderRequest; onDone: () => void }) {
  const { t, money } = useI18n();
  const [cod, setCod] = useState(true);
  const [paid, setPaid] = useState("");
  const [method, setMethod] = useState("CASH");
  const [notify, setNotify] = useState(true);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [saleId, setSaleId] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setSaving(true);
    try {
      const r = await api<{ sale: { id: string; invoiceNo: string } }>(`/api/order-requests/${order.id}/confirm`, {
        body: { paid: cod ? "0" : paid || undefined, paymentMethod: cod ? undefined : method, notifyCustomer: notify }
      });
      setSaleId(r.sale.id);
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setSaving(false);
    }
  }

  if (saleId)
    return (
      <div className="space-y-3 text-sm">
        <Alert tone="emerald">{t("Order confirmed and sale created.")}</Alert>
        <div className="flex gap-2">
          <Link href={`/sales/${saleId}`}>
            <Button>{t("Open sale")} / 🛵 {t("Book delivery")}</Button>
          </Link>
          <Button variant="secondary" onClick={onDone}>
            {t("Close")}
          </Button>
        </div>
      </div>
    );

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      {err && <Alert>{err}</Alert>}
      <p>
        {order.customerName ?? "—"} · {order.phone ?? ""} · {t("Estimated total")}: <b>{money(order.estimatedTotal)}</b>
      </p>
      <label className="flex items-center gap-2">
        <input type="radio" checked={cod} onChange={() => setCod(true)} /> {t("Cash on delivery (customer owes the total)")}
      </label>
      <label className="flex items-center gap-2">
        <input type="radio" checked={!cod} onChange={() => setCod(false)} /> {t("Already paid")}
      </label>
      {!cod && (
        <div className="grid grid-cols-2 gap-2">
          <Input label={t("Paid amount")} name="orderPaid" type="number" step="0.01" min="0" value={paid} onChange={(e) => setPaid(e.target.value)} hint={t("Empty = full total")} />
          <Select label={t("Payment method")} name="orderMethod" value={method} onChange={(e) => setMethod(e.target.value)}>
            {PAYMENT_METHODS.filter((m) => m !== "DUE").map((m) => (
              <option key={m} value={m}>
                {t(m)}
              </option>
            ))}
          </Select>
        </div>
      )}
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> {t("Tell the customer")}
      </label>
      <div className="flex justify-end">
        <Button type="submit" loading={saving}>
          {t("Confirm and create sale")}
        </Button>
      </div>
    </form>
  );
}
