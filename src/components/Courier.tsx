"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { Alert, Badge, Button, Card, Input, Select, Textarea } from "./ui";

export interface Courier {
  id: "steadfast" | "pathao";
  name: string;
  mode: "live" | "mock";
  credentialFields: string[];
  updatedAt: string | null;
}

export interface ShipmentEvent {
  at: string;
  status: string;
  providerStatus: string | null;
  note?: string;
}

export interface Shipment {
  id: string;
  provider: string;
  mock: boolean;
  consignmentId: string | null;
  trackingCode: string | null;
  status: "PENDING" | "PICKED_UP" | "IN_TRANSIT" | "DELIVERED" | "RETURNED" | "CANCELLED";
  providerStatus: string | null;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  codAmount: string | number;
  charge: string | number | null;
  note?: string | null;
  events: ShipmentEvent[];
  createdAt: string;
  saleId?: string | null;
  sale?: { id: string; invoiceNo: string } | null;
}

export const SHIPMENT_TONE: Record<string, "slate" | "sky" | "amber" | "emerald" | "rose"> = {
  PENDING: "slate",
  PICKED_UP: "sky",
  IN_TRANSIT: "amber",
  DELIVERED: "emerald",
  RETURNED: "rose",
  CANCELLED: "rose"
};

/** Form to book a consignment (optionally for a sale; the API fills name/phone/COD from it). */
export function BookShipmentForm({
  saleId,
  defaults,
  onDone
}: {
  saleId?: string;
  defaults?: { name?: string; phone?: string; address?: string; cod?: string | number };
  onDone: (s: Shipment) => void;
}) {
  const { t } = useI18n();
  const { data: couriers } = useApi<Courier[]>("/api/couriers");
  const [f, setF] = useState({
    provider: "steadfast",
    recipientName: defaults?.name ?? "",
    recipientPhone: defaults?.phone ?? "",
    recipientAddress: defaults?.address ?? "",
    codAmount: defaults?.cod !== undefined ? String(Number(defaults.cod)) : "",
    note: ""
  });
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const mode = couriers?.find((c) => c.id === f.provider)?.mode;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setSaving(true);
    try {
      const s = await api<Shipment>("/api/shipments", {
        body: {
          provider: f.provider,
          ...(saleId ? { saleId } : {}),
          recipientName: f.recipientName || undefined,
          recipientPhone: f.recipientPhone || undefined,
          recipientAddress: f.recipientAddress,
          ...(f.codAmount !== "" ? { codAmount: f.codAmount } : {}),
          note: f.note || undefined
        }
      });
      onDone(s);
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {err && <Alert>{err}</Alert>}
      <Select label={t("Courier")} name="provider" value={f.provider} onChange={set("provider")}>
        {(couriers ?? [{ id: "steadfast", name: "Steadfast" }, { id: "pathao", name: "Pathao" }]).map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </Select>
      {mode === "mock" && <Alert tone="amber">{t("Test mode: no courier account is connected, so nothing is really booked. Add the API keys in Settings.")}</Alert>}
      <div className="grid grid-cols-2 gap-3">
        <Input label={t("Recipient name")} name="recipientName" value={f.recipientName} onChange={set("recipientName")} required={!saleId} />
        <Input label={t("Recipient phone")} name="recipientPhone" value={f.recipientPhone} onChange={set("recipientPhone")} required={!saleId} inputMode="tel" />
      </div>
      <Textarea label={t("Delivery address")} name="recipientAddress" rows={2} required value={f.recipientAddress} onChange={set("recipientAddress")} />
      <Input
        label={t("Cash on delivery (৳)")}
        name="codAmount"
        type="number"
        step="0.01"
        min="0"
        value={f.codAmount}
        onChange={set("codAmount")}
        hint={saleId ? t("Empty = the sale's due amount") : undefined}
      />
      <Input label={t("Note")} name="shipNote" value={f.note} onChange={set("note")} />
      <div className="flex justify-end">
        <Button type="submit" loading={saving}>
          {t("Book delivery")}
        </Button>
      </div>
    </form>
  );
}

/** Owner settings: courier API credentials per provider. */
export function CourierSettingsCard() {
  const { t } = useI18n();
  const { data, reload } = useApi<Courier[]>("/api/couriers");
  const [open, setOpen] = useState<string | null>(null);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(c: Courier) {
    setMsg(null);
    setSaving(true);
    try {
      const body = Object.fromEntries(Object.entries(vals).filter(([, v]) => v.trim() !== ""));
      await api(`/api/couriers/${c.id}`, { method: "PUT", body });
      setOpen(null);
      setVals({});
      setMsg({ ok: true, text: `${c.name}: ${t("connected")}` });
      reload();
    } catch (e) {
      setMsg({ ok: false, text: errorMessage(e) });
    } finally {
      setSaving(false);
    }
  }

  async function remove(c: Courier) {
    if (!confirm(t("Remove the saved keys? This courier goes back to test mode."))) return;
    await api(`/api/couriers/${c.id}`, { method: "DELETE" }).catch((e) => setMsg({ ok: false, text: errorMessage(e) }));
    reload();
  }

  return (
    <Card title={t("Courier accounts")}>
      {msg && <Alert tone={msg.ok ? "emerald" : "rose"}>{msg.text}</Alert>}
      <ul className="divide-y divide-slate-100">
        {data?.map((c) => (
          <li key={c.id} className="py-3">
            <div className="flex items-center gap-2">
              <span className="flex-1 font-medium">{c.name}</span>
              <Badge tone={c.mode === "live" ? "emerald" : "amber"}>{c.mode === "live" ? t("Live") : t("Test mode")}</Badge>
              <Button size="sm" variant="secondary" onClick={() => setOpen(open === c.id ? null : c.id)}>
                {c.mode === "live" ? t("Change keys") : t("Connect")}
              </Button>
              {c.mode === "live" && (
                <Button size="sm" variant="ghost" onClick={() => remove(c)}>
                  {t("Remove")}
                </Button>
              )}
            </div>
            {open === c.id && (
              <form
                className="mt-3 grid grid-cols-2 gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  save(c);
                }}
              >
                {c.credentialFields.map((k) => (
                  <Input
                    key={k}
                    label={k}
                    name={`${c.id}-${k}`}
                    type={/secret|password/i.test(k) ? "password" : "text"}
                    autoComplete="off"
                    required
                    value={vals[k] ?? ""}
                    onChange={(e) => setVals({ ...vals, [k]: e.target.value })}
                  />
                ))}
                <div className="col-span-2 flex justify-end">
                  <Button type="submit" size="sm" loading={saving}>
                    {t("Save")}
                  </Button>
                </div>
              </form>
            )}
          </li>
        ))}
      </ul>
      <p className="text-xs text-slate-500">{t("Keys are stored on the server and never shown again. Without keys, bookings run in test mode.")}</p>
    </Card>
  );
}
