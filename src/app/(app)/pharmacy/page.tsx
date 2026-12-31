"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi, useDebounced } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged, Party } from "@/lib/types";
import { PartyPicker } from "@/components/pickers";
import { Tabs, useAction } from "@/components/kit";
import { Alert, Badge, Button, Card, ErrorBox, Input, Modal, PageHeader, Pagination, Spinner, Stat, Table, Td } from "@/components/ui";

interface Medicine {
  id: string;
  name: string;
  genericName?: string | null;
  strength?: string | null;
  dosageForm?: string | null;
  manufacturer?: string | null;
  salePrice: string;
  stock: string;
  unit?: string;
  rxRequired?: boolean;
}
interface Prescription {
  id: string;
  patientName: string;
  patientAge?: number | null;
  doctorName?: string | null;
  doctorRegNo?: string | null;
  issuedAt?: string | null;
  createdAt: string;
  notes?: string | null;
  hasImage?: boolean;
  sales?: { id: string; invoiceNo: string; date: string; total: string }[];
}

function Overview() {
  const { t, money } = useI18n();
  const { data, error, reload } = useApi<any>("/api/pharmacy/dashboard");
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Spinner rows={3} />;
  const e = data.expiry ?? {};
  const bucket = (k: string) => e[k] ?? { batches: 0, value: 0 };
  return (
    <div className="space-y-4">
      <div className="stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={t("Expired")} value={`${bucket("expired").batches} · ${money(bucket("expired").value)}`} tone="rose" />
        <Stat label={t("Expires in 30 days")} value={`${bucket("within30Days").batches} · ${money(bucket("within30Days").value)}`} tone="amber" />
        <Stat label={t("Expires in 60 days")} value={`${bucket("within60Days").batches} · ${money(bucket("within60Days").value)}`} tone="sky" />
        <Stat label={t("Expires in 90 days")} value={`${bucket("within90Days").batches} · ${money(bucket("within90Days").value)}`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t("Last 30 days")}>
          <p className="text-sm">
            {t("Prescriptions")}: <b>{data.last30Days?.prescriptions ?? 0}</b> · {t("Prescription sales")}: <b>{data.last30Days?.prescriptionSales ?? 0}</b>
          </p>
          {Number(data.productsWithoutGenericName) > 0 && <p className="mt-2 text-sm text-amber-700">{t("{n} medicines have no generic name yet – add it so alternatives can be found.", { n: data.productsWithoutGenericName })}</p>}
        </Card>
        <Card title={t("Top generics")}>
          <ul className="divide-y divide-slate-100 text-sm">
            {(data.topGenerics ?? []).slice(0, 8).map((g: any, i: number) => (
              <li key={i} className="flex justify-between py-1.5">
                <span>{g.genericName ?? g.name}</span>
                <span className="tabular-nums text-slate-500">{g.revenue !== undefined ? money(g.revenue) : g.quantity ?? g.count}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Link href="/expiry" className="text-sm text-emerald-700 hover:underline">
        {t("See near-expiry batches")} →
      </Link>
    </div>
  );
}

function Finder() {
  const { t, money, qty } = useI18n();
  const [q, setQ] = useState("");
  const [inStock, setInStock] = useState(true);
  const dq = useDebounced(q, 300);
  const { data, error, loading } = useApi<{ count: number; groups: { genericName: string; products: Medicine[] }[] }>(dq.trim().length >= 2 ? "/api/pharmacy/search" : null, { q: dq.trim(), inStock });
  const [alt, setAlt] = useState<Medicine | null>(null);
  const { data: alts } = useApi<{ product: Medicine; alternatives: (Medicine & { priceDifference: string; inStock: boolean })[]; note?: string }>(alt ? `/api/pharmacy/alternatives/${alt.id}` : null);
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3">
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Brand or generic name, e.g. Napa or Paracetamol")} className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
        <label className="flex items-center gap-1 text-sm">
          <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> {t("In stock only")}
        </label>
      </div>
      <ErrorBox error={error} />
      {loading && <Spinner rows={3} />}
      <div className="mt-3 space-y-4">
        {(data?.groups ?? []).map((g) => (
          <div key={g.genericName}>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-teal-700">{g.genericName || t("No generic name")}</p>
            <Table head={[t("Brand"), t("Strength"), t("Form"), t("Company"), t("Price"), t("Stock"), ""]}>
              {g.products.map((m) => (
                <tr key={m.id}>
                  <Td>
                    {m.name} {m.rxRequired && <Badge tone="rose">Rx</Badge>}
                  </Td>
                  <Td>{m.strength}</Td>
                  <Td>{m.dosageForm}</Td>
                  <Td>{m.manufacturer}</Td>
                  <Td className="tabular-nums">{money(m.salePrice)}</Td>
                  <Td className={Number(m.stock) <= 0 ? "text-rose-600" : ""}>{qty(m.stock)}</Td>
                  <Td>
                    <Button size="sm" variant="ghost" onClick={() => setAlt(m)}>
                      {t("Alternatives")}
                    </Button>
                  </Td>
                </tr>
              ))}
            </Table>
          </div>
        ))}
        {data && data.count === 0 && <p className="text-sm text-slate-500">{t("No medicine found")}</p>}
      </div>
      <Modal open={!!alt} onClose={() => setAlt(null)} title={`${t("Alternatives")} · ${alt?.name ?? ""}`} wide>
        {alts ? (
          <>
            {alts.note && <Alert tone="sky">{alts.note}</Alert>}
            <Table head={[t("Brand"), t("Company"), t("Price"), t("Difference"), t("Stock")]} empty={alts.alternatives.length === 0}>
              {alts.alternatives.map((m) => (
                <tr key={m.id}>
                  <Td>{m.name}</Td>
                  <Td>{m.manufacturer}</Td>
                  <Td className="tabular-nums">{money(m.salePrice)}</Td>
                  <Td className={Number(m.priceDifference) < 0 ? "text-emerald-700" : "text-rose-600"}>{money(m.priceDifference)}</Td>
                  <Td>{m.inStock ? qty(m.stock) : <Badge tone="rose">{t("Out of stock")}</Badge>}</Td>
                </tr>
              ))}
            </Table>
          </>
        ) : (
          <Spinner rows={3} />
        )}
      </Modal>
    </Card>
  );
}

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

function Prescriptions() {
  const { t, date } = useI18n();
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 300);
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<Paged<Prescription>>("/api/pharmacy/prescriptions", { q: dq || undefined, page, pageSize: 20 });
  const [adding, setAdding] = useState(false);
  const [customer, setCustomer] = useState<Party | null>(null);
  const [f, setF] = useState({ patientName: "", patientAge: "", doctorName: "", doctorRegNo: "", issuedAt: "", notes: "" });
  const [image, setImage] = useState<string | null>(null);
  const { run, busy } = useAction();
  return (
    <Card
      actions={
        <div className="flex gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Patient or doctor")} className="w-44 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm" />
          <Button onClick={() => setAdding(true)}>+ {t("New prescription")}</Button>
        </div>
      }
    >
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data ? (
        <Spinner />
      ) : (
        <>
          <Table head={[t("Date"), t("Patient"), t("Doctor"), t("Photo"), t("Notes")]} empty={!data?.items.length} emptyText={t("No prescriptions yet")}>
            {(data?.items ?? []).map((p) => (
              <tr key={p.id}>
                <Td>{date(p.issuedAt ?? p.createdAt)}</Td>
                <Td>
                  {p.patientName}
                  {p.patientAge ? `, ${p.patientAge}` : ""}
                </Td>
                <Td>
                  {p.doctorName} {p.doctorRegNo && <span className="text-xs text-slate-500">({p.doctorRegNo})</span>}
                </Td>
                <Td>{p.hasImage ? "📎" : ""}</Td>
                <Td className="whitespace-normal text-slate-600">{p.notes}</Td>
              </tr>
            ))}
          </Table>
          {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
        </>
      )}
      <Modal open={adding} onClose={() => setAdding(false)} title={t("New prescription")}>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const r = await run(
              "save",
              () =>
                api("/api/pharmacy/prescriptions", {
                  body: {
                    patientName: f.patientName,
                    patientAge: f.patientAge ? Number(f.patientAge) : undefined,
                    customerId: customer?.id,
                    doctorName: f.doctorName || undefined,
                    doctorRegNo: f.doctorRegNo || undefined,
                    issuedAt: f.issuedAt || undefined,
                    notes: f.notes || undefined,
                    image: image ?? undefined
                  }
                }),
              t("Prescription saved")
            );
            if (r) {
              setAdding(false);
              setF({ patientName: "", patientAge: "", doctorName: "", doctorRegNo: "", issuedAt: "", notes: "" });
              setImage(null);
              reload();
            }
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <Input label={t("Patient name")} required value={f.patientName} onChange={(e) => setF({ ...f, patientName: e.target.value })} />
            <Input label={t("Age")} type="number" min="0" max="130" value={f.patientAge} onChange={(e) => setF({ ...f, patientAge: e.target.value })} />
            <Input label={t("Doctor")} value={f.doctorName} onChange={(e) => setF({ ...f, doctorName: e.target.value })} />
            <Input label={t("BMDC reg. no.")} value={f.doctorRegNo} onChange={(e) => setF({ ...f, doctorRegNo: e.target.value })} />
            <Input label={t("Date")} type="date" value={f.issuedAt} onChange={(e) => setF({ ...f, issuedAt: e.target.value })} />
          </div>
          <PartyPicker kind="customers" value={customer} onChange={setCustomer} label={t("Customer (optional)")} />
          <Input label={t("Notes")} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">{t("Photo (optional, max 1.5 MB)")}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={async (e) => setImage(e.target.files?.[0] ? await readFile(e.target.files[0]) : null)} />
          </label>
          <div className="flex justify-end">
            <Button type="submit" loading={busy === "save"}>
              {t("Save")}
            </Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}

export default function PharmacyPage() {
  const { t } = useI18n();
  const { business } = useAuth();
  const [tab, setTab] = useState<"overview" | "find" | "rx">("find");
  return (
    <div className="space-y-4">
      <PageHeader title={t("Pharmacy")} subtitle={t("Find medicines by generic name, cheaper alternatives, prescriptions and expiry")} />
      {business?.businessType !== "PHARMACY" && <Alert tone="amber">{t("Turn on pharmacy mode in Settings to use these tools.")}</Alert>}
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "find", label: t("Medicine finder") },
          { id: "rx", label: t("Prescriptions") },
          { id: "overview", label: t("Expiry & overview") }
        ]}
      />
      {tab === "find" ? <Finder /> : tab === "rx" ? <Prescriptions /> : <Overview />}
    </div>
  );
}
