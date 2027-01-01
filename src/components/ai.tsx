"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { isAiLimit, isAiNotConfigured } from "@/lib/ai";
import { errorMessage } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { pick } from "@/lib/pick";
import { Alert, Button, Card, cn } from "./ui";
import { AiText } from "./AiText";

export function AiNotConfigured() {
  const { t } = useI18n();
  return (
    <Alert tone="amber">
      <b>{t("AI not configured")}</b> — {t("Ask the business owner to add an AI API key on the server to use this feature.")}
    </Alert>
  );
}

interface Msg {
  role: "user" | "assistant";
  content: string;
}

/** Floating assistant: ask business questions in Bangla or English. */
export function AssistantPanel() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [notConfigured, setNotConfigured] = useState(false);
  const [err, setErr] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ behavior: "smooth" });
  }, [msgs, busy]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setErr("");
    const next = [...msgs, { role: "user" as const, content: q }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const r = await api<any>("/api/ai/chat", { body: { message: q, history: msgs.slice(-20) } });
      setMsgs([...next, { role: "assistant", content: String(pick(r, "reply", "answer", "message", "content") ?? "") }]);
    } catch (e) {
      if (isAiNotConfigured(e)) setNotConfigured(true);
      else if (isAiLimit(e)) setErr(t("Today's AI limit is used up. Try again tomorrow."));
      else setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const examples = [t("How much did I sell today?"), t("Which products are running low?"), t("Who owes me the most?")];

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className="no-print fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-xl text-white shadow-lg hover:bg-emerald-700"
        aria-label={t("AI assistant")}
        title={t("AI assistant")}
      >
        {open ? "✕" : "✨"}
      </button>
      {open && (
        <div className="no-print fixed inset-x-2 bottom-20 z-40 flex max-h-[70vh] flex-col rounded-xl border border-slate-200 bg-white shadow-2xl sm:inset-x-auto sm:right-4 sm:w-96" role="dialog" aria-label={t("AI assistant")}>
          <div className="border-b border-slate-100 px-4 py-2.5">
            <p className="text-sm font-semibold">✨ {t("AI assistant")}</p>
            <p className="text-xs text-slate-500">{t("Ask in Bangla or English")}</p>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {notConfigured && <AiNotConfigured />}
            {msgs.length === 0 && !notConfigured && (
              <div className="space-y-1">
                {examples.map((e) => (
                  <button key={e} onClick={() => send(e)} className="block w-full rounded-lg border border-slate-200 px-3 py-1.5 text-left text-slate-600 hover:bg-slate-50">
                    {e}
                  </button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={cn("max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2", m.role === "user" ? "ml-auto bg-emerald-600 text-white" : "bg-slate-100")}>
                {m.role === "user" ? m.content : <AiText text={m.content} />}
              </div>
            ))}
            {busy && <div className="w-16 animate-pulse rounded-lg bg-slate-100 px-3 py-2">…</div>}
            {err && <Alert>{err}</Alert>}
            <div ref={endRef} />
          </div>
          <form
            className="flex gap-2 border-t border-slate-100 p-2"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("Type your question…")}
              aria-label={t("Type your question…")}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
            <Button type="submit" loading={busy} disabled={!input.trim()}>
              {t("Send")}
            </Button>
          </form>
        </div>
      )}
    </>
  );
}

/** Dashboard card with the AI-written summary of today's business. */
export function AiSummaryCard() {
  const { t, lang, dateTime } = useI18n();
  const [state, setState] = useState<{ loading: boolean; text?: string; at?: string; notConfigured?: boolean; error?: string }>({ loading: true });

  const load = async (refresh = false) => {
    setState({ loading: true });
    try {
      const r = await api<any>("/api/ai/daily-summary", { query: { lang, refresh: refresh || undefined } });
      if (!pick(r, "summary")) throw new Error(t("No summary available"));
      setState({ loading: false, text: String(pick(r, "summary", "text", "content") ?? ""), at: pick<string>(r, "generatedAt", "createdAt") });
    } catch (e) {
      if (isAiNotConfigured(e)) setState({ loading: false, notConfigured: true });
      else if (isAiLimit(e)) setState({ loading: false, error: t("Today's AI limit is used up. Try again tomorrow.") });
      else setState({ loading: false, error: errorMessage(e) });
    }
  };

  useEffect(() => {
    load();
  }, [lang]);

  return (
    <Card
      title={`✨ ${t("AI daily summary")}`}
      actions={
        !state.notConfigured && (
          <Button size="sm" variant="ghost" onClick={() => load(true)} disabled={state.loading}>
            ↻ {t("Refresh")}
          </Button>
        )
      }
    >
      {state.loading ? (
        <div className="space-y-2">
          <div className="h-3 w-3/4 animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
        </div>
      ) : state.notConfigured ? (
        <AiNotConfigured />
      ) : state.error ? (
        <p className="text-sm text-slate-500">{state.error}</p>
      ) : (
        <div>
          <AiText text={state.text ?? ""} className="space-y-0.5 text-sm leading-relaxed text-slate-700" />
          {state.at && <p className="mt-2 text-xs text-slate-400">{dateTime(state.at)}</p>}
        </div>
      )}
    </Card>
  );
}
