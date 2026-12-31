"use client";

import { useState } from "react";
import { api, downloadApi } from "@/lib/api";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged } from "@/lib/types";
import { SecretBox, STATUS_TONE, useAction } from "@/components/kit";
import { Badge, Button, Card, ErrorBox, Input, Modal, PageHeader, Select, Table, Td } from "@/components/ui";

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  role: string;
  readOnly: boolean;
  lastUsedAt?: string | null;
  revokedAt?: string | null;
  createdAt: string;
}
interface Hook {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  description?: string | null;
  failures?: number;
  lastStatus?: number | null;
  lastError?: string | null;
  lastSentAt?: string | null;
}
const EVENTS = ["sale.created", "sale_return.created", "purchase.created", "payment.created", "stock.low", "order_request.created"];

function Keys() {
  const { t, dateTime } = useI18n();
  const { data, error, reload } = useApi<ApiKey[]>("/api/developer/api-keys");
  const [f, setF] = useState({ name: "", role: "STAFF", readOnly: true });
  const [shown, setShown] = useState<string | null>(null);
  const { run, busy } = useAction();
  return (
    <Card title={t("API keys")}>
      <p className="mb-3 text-sm text-slate-600">{t("Let another program (website, accounting software) read or write your shop data. Send the key as the X-API-Key header.")}</p>
      <ErrorBox error={error} onRetry={reload} />
      {shown && <SecretBox value={shown} note={t("Copy this key now. It will not be shown again.")} />}
      <form
        className="my-3 grid gap-2 sm:grid-cols-4 sm:items-end"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await run("create", () => api<ApiKey & { key: string }>("/api/developer/api-keys", { body: f }), t("API key created"));
          if (r) {
            setShown(r.key);
            setF({ ...f, name: "" });
            reload();
          }
        }}
      >
        <Input label={t("Name")} required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder={t("e.g. Website")} />
        <Select label={t("Acts as")} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
          <option value="STAFF">{t("STAFF")}</option>
          <option value="MANAGER">{t("MANAGER")}</option>
        </Select>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={f.readOnly} onChange={(e) => setF({ ...f, readOnly: e.target.checked })} /> {t("Read only")}
        </label>
        <Button type="submit" loading={busy === "create"}>
          + {t("Create key")}
        </Button>
      </form>
      <Table head={[t("Name"), t("Key"), t("Access"), t("Last used"), ""]} empty={!!data && data.length === 0}>
        {(data ?? []).map((k) => (
          <tr key={k.id} className={k.revokedAt ? "opacity-50" : ""}>
            <Td>{k.name}</Td>
            <Td className="font-mono text-xs">{k.prefix}…</Td>
            <Td>
              {t(k.role)} · {k.readOnly ? t("Read only") : t("Read & write")}
            </Td>
            <Td>{k.lastUsedAt ? dateTime(k.lastUsedAt) : "—"}</Td>
            <Td className="text-right">
              {k.revokedAt ? (
                <Badge tone="rose">{t("Revoked")}</Badge>
              ) : (
                <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => confirm(t("Revoke this key? Programs using it stop working.")) && run("rev", () => api(`/api/developer/api-keys/${k.id}`, { method: "DELETE" }), t("Key revoked")).then(reload)}>
                  {t("Revoke")}
                </Button>
              )}
            </Td>
          </tr>
        ))}
      </Table>
    </Card>
  );
}

function Deliveries({ hook }: { hook: Hook }) {
  const { t, dateTime } = useI18n();
  const { data, reload } = useApi<Paged<{ id: string; event: string; status: string; attempts: number; responseStatus?: number | null; error?: string | null; createdAt: string }>>(
    `/api/developer/webhooks/${hook.id}/deliveries`,
    { pageSize: 20 }
  );
  const { run } = useAction();
  return (
    <Table head={[t("Time"), t("Event"), t("Status"), t("Attempts"), ""]} empty={!!data && data.items.length === 0}>
      {(data?.items ?? []).map((d) => (
        <tr key={d.id}>
          <Td>{dateTime(d.createdAt)}</Td>
          <Td className="font-mono text-xs">{d.event}</Td>
          <Td>
            <Badge tone={STATUS_TONE[d.status]}>{t(d.status)}</Badge> {d.responseStatus ?? ""} <span className="text-xs text-rose-600">{d.error}</span>
          </Td>
          <Td>{d.attempts}</Td>
          <Td>
            <Button size="sm" variant="ghost" onClick={() => run("re", () => api(`/api/developer/deliveries/${d.id}/redeliver`, { method: "POST" }), t("Sent again")).then(reload)}>
              {t("Send again")}
            </Button>
          </Td>
        </tr>
      ))}
    </Table>
  );
}

function Webhooks() {
  const { t, dateTime } = useI18n();
  const { data, error, reload } = useApi<Hook[]>("/api/developer/webhooks");
  const [f, setF] = useState({ url: "", events: ["sale.created"] as string[], description: "" });
  const [secret, setSecret] = useState<string | null>(null);
  const [log, setLog] = useState<Hook | null>(null);
  const { run, busy } = useAction();
  return (
    <Card title={t("Webhooks")}>
      <p className="mb-3 text-sm text-slate-600">{t("StockSathi sends a signed POST to your https address when these things happen.")}</p>
      <ErrorBox error={error} onRetry={reload} />
      {secret && <SecretBox value={secret} note={t("Signing secret: copy it now. It will not be shown again.")} />}
      <form
        className="my-3 space-y-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await run("add", () => api<Hook & { secret: string }>("/api/developer/webhooks", { body: { url: f.url, events: f.events, description: f.description || undefined } }), t("Webhook added"));
          if (r) {
            setSecret(r.secret);
            setF({ ...f, url: "", description: "" });
            reload();
          }
        }}
      >
        <div className="grid gap-2 sm:grid-cols-2">
          <Input label="URL (https)" type="url" required pattern="https://.*" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="https://example.com/hooks/stocksathi" />
          <Input label={t("Description")} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          {EVENTS.map((ev) => (
            <label key={ev} className="flex items-center gap-1 font-mono text-xs">
              <input type="checkbox" checked={f.events.includes(ev)} onChange={(e) => setF({ ...f, events: e.target.checked ? [...f.events, ev] : f.events.filter((x) => x !== ev) })} />
              {ev}
            </label>
          ))}
        </div>
        <Button type="submit" loading={busy === "add"} disabled={!f.events.length}>
          + {t("Add webhook")}
        </Button>
      </form>
      <Table head={[t("URL"), t("Events"), t("Last sent"), ""]} empty={!!data && data.length === 0}>
        {(data ?? []).map((h) => (
          <tr key={h.id}>
            <Td className="max-w-[14rem] truncate font-mono text-xs">{h.url}</Td>
            <Td className="whitespace-normal font-mono text-[11px]">{h.events.join(", ")}</Td>
            <Td>
              {h.lastSentAt ? dateTime(h.lastSentAt) : "—"} {h.lastStatus ? <Badge tone={h.lastStatus < 300 ? "emerald" : "rose"}>{h.lastStatus}</Badge> : null}
              {!!h.failures && <span className="ml-1 text-xs text-rose-600">{t("{n} failures", { n: h.failures })}</span>}
            </Td>
            <Td className="text-right">
              <div className="flex flex-wrap justify-end gap-1">
                <Button size="sm" variant="secondary" onClick={() => run("test", () => api<{ delivered: boolean; responseStatus?: number; error?: string }>(`/api/developer/webhooks/${h.id}/test`, { method: "POST" })).then((r) => r && (alert(r.delivered ? `✓ ${r.responseStatus}` : `✕ ${r.error ?? r.responseStatus}`), reload()))}>
                  {t("Test")}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setLog(h)}>
                  {t("Log")}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => run("rot", () => api<{ secret: string }>(`/api/developer/webhooks/${h.id}/rotate-secret`, { method: "POST" })).then((r) => r && setSecret(r.secret))}>
                  {t("New secret")}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => run("tog", () => api(`/api/developer/webhooks/${h.id}`, { method: "PUT", body: { active: !h.active } }), t("Saved")).then(reload)}>
                  {h.active ? t("Pause") : t("Resume")}
                </Button>
                <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => confirm(t("Delete this webhook?")) && run("del", () => api(`/api/developer/webhooks/${h.id}`, { method: "DELETE" }), t("Deleted")).then(reload)}>
                  {t("Delete")}
                </Button>
              </div>
            </Td>
          </tr>
        ))}
      </Table>
      <Modal open={!!log} onClose={() => setLog(null)} title={t("Delivery log")} wide>
        {log && <Deliveries hook={log} />}
      </Modal>
    </Card>
  );
}

export default function DeveloperPage() {
  const { t } = useI18n();
  const { run, busy } = useAction();
  return (
    <div className="space-y-4">
      <PageHeader
        title={t("API, webhooks & backup")}
        subtitle={t("Connect other software and download a full copy of your data")}
        actions={
          <>
            <Button variant="secondary" loading={busy === "json"} onClick={() => run("json", () => downloadApi("/api/backup", { format: "json" }, "stocksathi-backup.json"), t("Backup downloaded"))}>
              ⬇ {t("Backup (JSON)")}
            </Button>
            <Button variant="secondary" loading={busy === "xlsx"} onClick={() => run("xlsx", () => downloadApi("/api/backup", { format: "xlsx" }, "stocksathi-backup.xlsx"), t("Backup downloaded"))}>
              ⬇ {t("Backup (Excel)")}
            </Button>
          </>
        }
      />
      <div className="stagger space-y-4">
        <Keys />
        <Webhooks />
      </div>
    </div>
  );
}
