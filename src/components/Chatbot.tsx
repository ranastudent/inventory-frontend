"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Alert, Badge, Button, Card, Input, Textarea } from "./ui";
import { PasswordInput } from "./PasswordInput";

export interface ChatbotSettings {
  enabled: boolean;
  greeting: string | null;
  channelKey: string;
  verifyToken: string;
  messengerConfigured: boolean;
  whatsappConfigured: boolean;
  urls: { messengerWebhook: string; whatsappWebhook: string; webChat: string };
}

/** Public web chat link served by this frontend for a channel key. */
export function webChatPageUrl(key: string): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/webchat/${key}`;
}

function CopyField({ label, value }: { label: string; value: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  return (
    <div className="text-sm">
      <span className="mb-1 block font-medium text-slate-700">{label}</span>
      <div className="flex gap-2">
        <input readOnly value={value} aria-label={label} className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 font-mono text-xs" />
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => {
            navigator.clipboard?.writeText(value).then(() => setCopied(true));
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "✓" : t("Copy")}
        </Button>
      </div>
    </div>
  );
}

export function ChatbotSettingsCard() {
  const { t } = useI18n();
  const { data, reload } = useApi<ChatbotSettings>("/api/chatbot/settings");
  const [enabled, setEnabled] = useState(false);
  const [greeting, setGreeting] = useState("");
  const [tokens, setTokens] = useState({ messengerPageToken: "", whatsappToken: "", whatsappPhoneNumberId: "" });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!data) return;
    setEnabled(data.enabled);
    setGreeting(data.greeting ?? "");
  }, [data]);

  async function save(extra: Record<string, unknown> = {}) {
    setMsg(null);
    setSaving(true);
    try {
      const t2 = Object.fromEntries(Object.entries(tokens).filter(([, v]) => v.trim()));
      await api("/api/chatbot/settings", { method: "PUT", body: { enabled, greeting: greeting || null, ...t2, ...extra } });
      setTokens({ messengerPageToken: "", whatsappToken: "", whatsappPhoneNumberId: "" });
      setMsg({ ok: true, text: t("Settings saved") });
      reload();
    } catch (e) {
      setMsg({ ok: false, text: errorMessage(e) });
    } finally {
      setSaving(false);
    }
  }

  if (!data) return null;
  return (
    <Card title={t("Customer chatbot")}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        {msg && <Alert tone={msg.ok ? "emerald" : "rose"}>{msg.text}</Alert>}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="chatEnabled" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          {t("Answer customers automatically (price, stock, orders)")}
        </label>
        <Textarea label={t("Greeting")} name="greeting" rows={2} value={greeting} onChange={(e) => setGreeting(e.target.value)} placeholder={t("e.g. আসসালামু আলাইকুম! কী জানতে চান?")} />
        <CopyField label={t("Website chat link (share or embed)")} value={webChatPageUrl(data.channelKey)} />
        <details className="rounded-lg border border-slate-200 p-3 text-sm">
          <summary className="cursor-pointer font-medium">
            Facebook Messenger / WhatsApp{" "}
            <Badge tone={data.messengerConfigured ? "emerald" : "slate"}>Messenger {data.messengerConfigured ? t("connected") : t("not connected")}</Badge>{" "}
            <Badge tone={data.whatsappConfigured ? "emerald" : "slate"}>WhatsApp {data.whatsappConfigured ? t("connected") : t("not connected")}</Badge>
          </summary>
          <div className="mt-3 space-y-3">
            <p className="text-xs text-slate-500">{t("In your Meta app, set these as the webhook callback URL and verify token. Tokens are saved on the server and never shown again.")}</p>
            <CopyField label={t("Messenger webhook URL")} value={data.urls.messengerWebhook} />
            <CopyField label={t("WhatsApp webhook URL")} value={data.urls.whatsappWebhook} />
            <CopyField label={t("Verify token")} value={data.verifyToken} />
            <PasswordInput label={t("Messenger page access token")} name="messengerPageToken" autoComplete="off" value={tokens.messengerPageToken} onChange={(e) => setTokens({ ...tokens, messengerPageToken: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <PasswordInput label={t("WhatsApp access token")} name="whatsappToken" autoComplete="off" value={tokens.whatsappToken} onChange={(e) => setTokens({ ...tokens, whatsappToken: e.target.value })} />
              <Input label={t("WhatsApp phone number ID")} name="whatsappPhoneNumberId" value={tokens.whatsappPhoneNumberId} onChange={(e) => setTokens({ ...tokens, whatsappPhoneNumberId: e.target.value })} />
            </div>
          </div>
        </details>
        <div className="flex justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              if (confirm(t("Make a new chat link? The old link and webhook URLs stop working."))) save({ regenerateKey: true });
            }}
          >
            {t("New chat link")}
          </Button>
          <Button type="submit" loading={saving}>
            {t("Save")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
