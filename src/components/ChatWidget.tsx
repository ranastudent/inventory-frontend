"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { LangSwitch } from "./LangSwitch";
import { cn } from "./ui";

interface Msg {
  sender: "customer" | "bot" | "staff";
  text: string;
  createdAt: string;
}

function sessionIdFor(key: string): string {
  const k = `inv_chat_${key}`;
  let id = window.localStorage.getItem(k);
  if (!id) {
    id = (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`).replace(/[^a-zA-Z0-9-]/g, "");
    window.localStorage.setItem(k, id);
  }
  return id;
}

/** Customer-facing chat with a shop's bot (public, no login). */
export function ChatWidget({ channelKey }: { channelKey: string }) {
  const { t } = useI18n();
  const [shop, setShop] = useState<{ shop: string; enabled: boolean; greeting: string | null } | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [handoff, setHandoff] = useState(false);
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const sid = useRef("");
  const last = useRef<string>(new Date().toISOString());
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    sid.current = sessionIdFor(channelKey);
    api<{ shop: string; enabled: boolean; greeting: string | null }>(`/api/public/chat/${channelKey}`)
      .then((s) => {
        setShop(s);
        if (s.greeting) setMsgs([{ sender: "bot", text: s.greeting, createdAt: new Date().toISOString() }]);
      })
      .catch((e) => setErr(errorMessage(e)));
  }, [channelKey]);

  // While a person handles the chat, poll for their replies
  useEffect(() => {
    if (!handoff) return;
    const timer = setInterval(async () => {
      try {
        const r = await api<{ handoff: boolean; messages: Msg[] }>(`/api/public/chat/${channelKey}/messages`, { query: { sessionId: sid.current, after: last.current } });
        const fresh = r.messages.filter((m) => m.sender !== "customer");
        if (fresh.length) {
          last.current = fresh[fresh.length - 1].createdAt;
          setMsgs((ms) => [...ms, ...fresh]);
        }
        setHandoff(r.handoff);
      } catch {
        /* keep polling */
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [handoff, channelKey]);

  useEffect(() => {
    end.current?.scrollIntoView?.({ block: "end" });
  }, [msgs.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const message = text.trim();
    if (!message) return;
    setText("");
    setErr("");
    const now = new Date().toISOString();
    setMsgs((ms) => [...ms, { sender: "customer", text: message, createdAt: now }]);
    last.current = now;
    setSending(true);
    try {
      const r = await api<{ reply: string | null; intent: string; handoff: boolean }>(`/api/public/chat/${channelKey}`, { body: { sessionId: sid.current, message } });
      if (r.reply) setMsgs((ms) => [...ms, { sender: "bot", text: r.reply!, createdAt: new Date().toISOString() }]);
      setHandoff(r.handoff);
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="mx-auto flex h-screen max-w-lg flex-col bg-white">
      <header className="flex items-center gap-2 bg-emerald-600 px-4 py-3 text-white">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">💬</span>
        <div className="flex-1">
          <p className="font-semibold">{shop?.shop ?? "…"}</p>
          <p className="text-xs text-emerald-100">{handoff ? t("A person from the shop will reply") : t("Ask about prices, stock or place an order")}</p>
        </div>
        <LangSwitch />
      </header>
      <div className="flex-1 space-y-2 overflow-y-auto bg-slate-50 p-3" aria-live="polite">
        {shop && !shop.enabled && <p className="text-center text-sm text-slate-500">{t("This shop's chat is turned off right now.")}</p>}
        {msgs.map((m, i) => (
          <div key={i} className={cn("flex", m.sender === "customer" ? "justify-end" : "justify-start")}>
            <p className={cn("max-w-[80%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm", m.sender === "customer" ? "bg-emerald-600 text-white" : "bg-white shadow-sm")}>{m.text}</p>
          </div>
        ))}
        {sending && <p className="text-xs text-slate-400">…</p>}
        {err && <p className="text-center text-sm text-rose-600">{err}</p>}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-slate-200 p-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("Type your message…")}
          aria-label={t("Message")}
          className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-sm"
          disabled={shop?.enabled === false}
        />
        <button type="submit" disabled={sending || shop?.enabled === false} className="rounded-full bg-emerald-600 px-4 text-sm font-medium text-white disabled:opacity-50">
          {t("Send")}
        </button>
      </form>
    </main>
  );
}
