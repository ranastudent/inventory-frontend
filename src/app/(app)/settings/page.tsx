"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n, type Lang } from "@/lib/i18n";
import { useStoredPaper } from "@/components/Invoice";
import { Alert, Button, Card, Input, PageHeader, Select, Textarea } from "@/components/ui";
import { SmsSettingsCard } from "@/components/SmsSettings";

interface BusinessSettings {
  name: string;
  phone?: string | null;
  address?: string | null;
  currency?: string;
  vatPercent?: string | number | null;
  invoiceFooter?: string | null;
  binNumber?: string | null;
}

export default function SettingsPage() {
  const { t, lang, setLang, bnDigits, setBnDigits, d } = useI18n();
  const { can, refresh } = useAuth();
  const owner = can("OWNER");
  const { data } = useApi<BusinessSettings | { business: BusinessSettings }>(owner ? "/api/settings" : null);
  const [f, setF] = useState<BusinessSettings>({ name: "" });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [paper, setPaper] = useStoredPaper();

  useEffect(() => {
    if (!data) return;
    const b = "business" in data ? data.business : data;
    setF({ ...b, phone: b.phone ?? "", address: b.address ?? "", invoiceFooter: b.invoiceFooter ?? "", binNumber: b.binNumber ?? "", vatPercent: b.vatPercent ?? "" });
  }, [data]);

  const set = (k: keyof BusinessSettings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    try {
      await api("/api/settings", {
        method: "PUT",
        body: {
          name: f.name,
          phone: f.phone || null,
          address: f.address || null,
          vatPercent: f.vatPercent === "" ? null : f.vatPercent,
          invoiceFooter: f.invoiceFooter || null,
          binNumber: f.binNumber || null
        }
      });
      await refresh();
      setMsg({ ok: true, text: t("Settings saved") });
    } catch (e2) {
      setMsg({ ok: false, text: errorMessage(e2) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-4">
      <PageHeader title={t("Settings")} />
      <Card title={t("Language & display")}>
        <div className="grid gap-3 sm:grid-cols-3">
          <Select label={t("Language")} value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            <option value="en">English</option>
            <option value="bn">বাংলা</option>
          </Select>
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" checked={bnDigits} onChange={(e) => setBnDigits(e.target.checked)} disabled={lang !== "bn"} />
            {t("Bangla digits")} ({d("0123456789")})
          </label>
          <Select label={t("Default invoice paper")} value={paper} onChange={(e) => setPaper(e.target.value as "a4" | "thermal")}>
            <option value="a4">A4</option>
            <option value="thermal">{t("80mm thermal")}</option>
          </Select>
        </div>
      </Card>
      {owner && (
        <Card title={t("Business settings")}>
          <form onSubmit={save} className="space-y-3">
            {msg && <Alert tone={msg.ok ? "emerald" : "rose"}>{msg.text}</Alert>}
            <Input label={t("Business name")} name="name" required value={f.name} onChange={set("name")} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label={t("Phone")} name="phone" value={f.phone ?? ""} onChange={set("phone")} />
              <Input label={t("BIN / VAT registration no.")} name="binNumber" value={f.binNumber ?? ""} onChange={set("binNumber")} />
              <Input label={t("Default VAT (%)")} name="vatPercent" type="number" step="0.01" min="0" value={String(f.vatPercent ?? "")} onChange={set("vatPercent")} />
              <Input label={t("Currency")} name="currency" value={f.currency ?? "BDT"} disabled />
            </div>
            <Input label={t("Address")} name="address" value={f.address ?? ""} onChange={set("address")} />
            <Textarea label={t("Invoice footer")} name="invoiceFooter" rows={2} value={f.invoiceFooter ?? ""} onChange={set("invoiceFooter")} />
            <div className="flex justify-end">
              <Button type="submit" loading={saving}>
                {t("Save")}
              </Button>
            </div>
          </form>
        </Card>
      )}
      {owner && <SmsSettingsCard />}
    </div>
  );
}
