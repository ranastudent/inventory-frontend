"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged } from "@/lib/types";
import { Alert, Badge, Button, Card, Input, Pagination, Table, Td } from "./ui";

interface Thresholds {
  dueReminderDays?: number | null;
  largeAdjustmentValue?: string | number | null;
  oddHourStart?: number | null;
  oddHourEnd?: number | null;
}

export interface SmsLog {
  id: string;
  to: string;
  message: string;
  kind?: string;
  provider: string;
  delivered: boolean;
  error?: string | null;
  createdAt: string;
}

/** Due-reminder SMS and anomaly-alert thresholds (owner only), plus SMS history. */
export function SmsSettingsCard() {
  const { t } = useI18n();
  const { data } = useApi<Thresholds | { business: Thresholds }>("/api/settings");
  const [f, setF] = useState({ dueReminderDays: "7", largeAdjustmentValue: "5000", oddHourStart: "23", oddHourEnd: "6" });
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!data) return;
    const s = "business" in data ? data.business : data;
    const v = (x: unknown, dflt: string) => (x === undefined || x === null ? dflt : String(Number(x)));
    setF({
      dueReminderDays: v(s.dueReminderDays, "7"),
      largeAdjustmentValue: v(s.largeAdjustmentValue, "5000"),
      oddHourStart: v(s.oddHourStart, "23"),
      oddHourEnd: v(s.oddHourEnd, "6")
    });
    setLoaded(true);
  }, [data]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    try {
      await api("/api/settings", {
        method: "PUT",
        body: {
          dueReminderDays: Number(f.dueReminderDays || 0),
          largeAdjustmentValue: f.largeAdjustmentValue || "0",
          oddHourStart: Number(f.oddHourStart),
          oddHourEnd: Number(f.oddHourEnd)
        }
      });
      setMsg({ ok: true, text: t("Settings saved") });
    } catch (err) {
      setMsg({ ok: false, text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <>
      <Card title={t("SMS reminders & alerts")}>
        {loaded && (
          <form onSubmit={save} className="space-y-3">
            {msg && <Alert tone={msg.ok ? "emerald" : "rose"}>{msg.text}</Alert>}
            <div className="grid grid-cols-2 gap-3">
              <Input
                label={t("Due reminder every (days)")}
                name="dueReminderDays"
                type="number"
                min="0"
                max="365"
                value={f.dueReminderDays}
                onChange={set("dueReminderDays")}
                hint={t("Customers with due get an SMS at most this often. 0 = off")}
              />
              <Input
                label={t("Large adjustment alert (৳)")}
                name="largeAdjustmentValue"
                type="number"
                min="0"
                value={f.largeAdjustmentValue}
                onChange={set("largeAdjustmentValue")}
                hint={t("Alert when a stock adjustment is worth more than this. 0 = off")}
              />
              <Input label={t("Odd hours start (0-23)")} name="oddHourStart" type="number" min="0" max="23" value={f.oddHourStart} onChange={set("oddHourStart")} />
              <Input label={t("Odd hours end (0-23)")} name="oddHourEnd" type="number" min="0" max="23" value={f.oddHourEnd} onChange={set("oddHourEnd")} />
            </div>
            <p className="text-xs text-slate-500">{t("Sales or changes during odd hours (Bangladesh time) raise an alert.")}</p>
            <div className="flex justify-end">
              <Button type="submit" loading={saving}>
                {t("Save")}
              </Button>
            </div>
          </form>
        )}
      </Card>
      <SmsLogCard />
    </>
  );
}

export function SmsLogCard({ customerId }: { customerId?: string }) {
  const { t, dateTime } = useI18n();
  const [page, setPage] = useState(1);
  const { data } = useApi<Paged<SmsLog>>("/api/sms/logs", { customerId, page, pageSize: 10 });
  if (!data) return null;
  return (
    <Card title={t("SMS history")}>
      <Table head={[t("Date"), t("To"), t("Message"), t("Status")]} empty={data.items.length === 0}>
        {data.items.map((s) => (
          <tr key={s.id}>
            <Td className="whitespace-nowrap">{dateTime(s.createdAt)}</Td>
            <Td>{s.to}</Td>
            <Td className="text-slate-600">{s.message}</Td>
            <Td>
              {s.delivered ? (
                <Badge tone="emerald">{t("Sent")}</Badge>
              ) : s.provider === "log" ? (
                <Badge tone="slate">{t("Logged only")}</Badge>
              ) : (
                <Badge tone="rose">{s.error ?? t("Failed")}</Badge>
              )}
            </Td>
          </tr>
        ))}
      </Table>
      <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
    </Card>
  );
}

/** "Send due reminder" button for a customer (OWNER/MANAGER). */
export function DueReminderButton({ customerId, onSent }: { customerId: string; onSent?: () => void }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function send() {
    setMsg(null);
    setBusy(true);
    try {
      const r = await api<SmsLog>(`/api/sms/due-reminder/${customerId}`, { method: "POST" });
      setMsg({
        ok: r.delivered || r.provider === "log",
        text: r.delivered ? t("Reminder SMS sent") : r.provider === "log" ? t("Reminder logged (SMS gateway not set up yet)") : (r.error ?? t("Failed"))
      });
      onSent?.();
    } catch (e) {
      setMsg({ ok: false, text: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  }
  return (
    <span className="inline-flex items-center gap-2">
      <Button variant="secondary" loading={busy} onClick={send}>
        📩 {t("Send due reminder")}
      </Button>
      {msg && <span className={msg.ok ? "text-xs text-emerald-700" : "text-xs text-rose-700"}>{msg.text}</span>}
    </span>
  );
}
