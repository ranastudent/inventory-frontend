"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { Purchase, Sale } from "@/lib/types";
import { Button, cn } from "./ui";

export type PaperSize = "a4" | "thermal";

/** Injects the @page rule for the chosen paper while this component is mounted. */
export function usePrintPaper(size: PaperSize) {
  useEffect(() => {
    const el = document.createElement("style");
    el.setAttribute("data-print-paper", size);
    el.textContent =
      size === "thermal"
        ? "@page { size: 80mm auto; margin: 2mm; } @media print { .invoice { width: 76mm !important; max-width: 76mm !important; font-size: 11px; padding: 0 !important; border: 0 !important; box-shadow: none !important; } }"
        : "@page { size: A4; margin: 12mm; } @media print { .invoice { max-width: none !important; border: 0 !important; box-shadow: none !important; } }";
    document.head.appendChild(el);
    return () => el.remove();
  }, [size]);
}

export function PrintBar({ size, setSize, extra }: { size: PaperSize; setSize: (s: PaperSize) => void; extra?: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="no-print mb-4 flex flex-wrap items-center gap-2">
      <div className="inline-flex rounded-lg border border-slate-300 p-0.5 text-sm">
        {(["a4", "thermal"] as const).map((s) => (
          <button key={s} onClick={() => setSize(s)} className={cn("rounded-md px-3 py-1", size === s ? "bg-emerald-600 text-white" : "text-slate-600")}>
            {s === "a4" ? "A4" : t("80mm thermal")}
          </button>
        ))}
      </div>
      <Button onClick={() => window.print()}>🖨️ {t("Print")}</Button>
      {extra}
    </div>
  );
}

export function Invoice({ doc, kind, size }: { doc: Sale | Purchase; kind: "sale" | "purchase"; size: PaperSize }) {
  const { t, money, qty, dateTime } = useI18n();
  const { business: authBusiness } = useAuth();
  const business = (doc as Sale).business ?? authBusiness;
  const party = kind === "sale" ? (doc as Sale).customer : (doc as Purchase).supplier;
  const thermal = size === "thermal";
  const sale = doc as Sale;

  return (
    <div className={cn("invoice mx-auto rounded-xl border border-slate-200 bg-white p-6 shadow-sm", thermal ? "max-w-[320px] font-mono text-xs" : "max-w-3xl text-sm")}>
      <div className={cn("mb-4", thermal ? "text-center" : "flex items-start justify-between")}>
        <div>
          <h2 className={cn("font-bold", thermal ? "text-base" : "text-xl")}>{business?.name}</h2>
          {business?.address && <p className="text-slate-600">{business.address}</p>}
          {business?.phone && <p className="text-slate-600">{business.phone}</p>}
          {(business as { binNumber?: string | null } | null)?.binNumber && <p className="text-slate-600">BIN: {(business as { binNumber?: string }).binNumber}</p>}
        </div>
        <div className={thermal ? "mt-2" : "text-right"}>
          <p className="font-semibold uppercase">{kind === "sale" ? t("Invoice") : t("Purchase")}</p>
          <p>#{doc.invoiceNo}</p>
          <p className="text-slate-600">{dateTime(doc.date)}</p>
        </div>
      </div>
      {party && (
        <div className="mb-3">
          <p className="text-xs uppercase text-slate-500">{kind === "sale" ? t("Bill to") : t("Supplier")}</p>
          <p className="font-medium">{party.name}</p>
          {party.phone && <p className="text-slate-600">{party.phone}</p>}
          {!thermal && party.address && <p className="text-slate-600">{party.address}</p>}
        </div>
      )}
      <table className="w-full">
        <thead className={cn("border-y border-slate-300 text-left", thermal ? "border-dashed" : "")}>
          <tr>
            <th className="py-1">{t("Item")}</th>
            <th className="py-1 text-right">{t("Qty")}</th>
            {!thermal && <th className="py-1 text-right">{kind === "sale" ? t("Unit price") : t("Unit cost")}</th>}
            <th className="py-1 text-right">{t("Total")}</th>
          </tr>
        </thead>
        <tbody>
          {doc.items?.map((it, i) => (
            <tr key={it.id ?? i} className="align-top">
              <td className="py-1">
                {it.product?.name}
                {thermal && (
                  <div className="text-[10px] text-slate-500">
                    {qty(it.quantity)} × {money(kind === "sale" ? it.unitPrice : it.unitCost)}
                  </div>
                )}
              </td>
              <td className="py-1 text-right tabular-nums">
                {qty(it.quantity)} {!thermal && it.product?.unit}
              </td>
              {!thermal && <td className="py-1 text-right tabular-nums">{money(kind === "sale" ? it.unitPrice : it.unitCost)}</td>}
              <td className="py-1 text-right tabular-nums">{money(it.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={cn("mt-3 border-t border-slate-300 pt-2", thermal ? "border-dashed" : "ml-auto max-w-xs")}>
        <Row label={t("Subtotal")} value={money(doc.subtotal)} />
        {Number(doc.discount) > 0 && <Row label={t("Discount")} value={`-${money(doc.discount)}`} />}
        {kind === "sale" && Number(sale.vat) > 0 && <Row label={t("VAT")} value={money(sale.vat)} />}
        <Row label={t("Total")} value={money(doc.total)} bold />
        <Row label={`${t("Paid")}${sale.paymentMethod ? ` (${t(sale.paymentMethod)})` : ""}`} value={money(doc.paid)} />
        {Number(doc.due) > 0 && <Row label={t("Due")} value={money(doc.due)} bold />}
        {sale.change !== undefined && Number(sale.change) > 0 && <Row label={t("Change")} value={money(sale.change)} />}
      </div>
      {doc.note && <p className="mt-3 text-slate-600">{doc.note}</p>}
      {kind === "sale" && <p className="mt-6 whitespace-pre-line text-center text-xs text-slate-500">{(business as { invoiceFooter?: string | null } | null)?.invoiceFooter || t("Thank you for your purchase!")}</p>}
      <p className="mt-1 text-center text-[10px] text-slate-400">StockSathi</p>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={cn("flex justify-between py-0.5", bold && "font-bold")}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

export function useStoredPaper(): [PaperSize, (s: PaperSize) => void] {
  const [size, setSizeState] = useState<PaperSize>("a4");
  useEffect(() => {
    const s = window.localStorage.getItem("inv_paper");
    if (s === "a4" || s === "thermal") setSizeState(s);
  }, []);
  const setSize = (s: PaperSize) => {
    setSizeState(s);
    window.localStorage.setItem("inv_paper", s);
  };
  return [size, setSize];
}

/** Prints only the receipt (not the POS screen behind the modal). */
export function printReceipt() {
  document.body.classList.add("print-receipt");
  const off = () => {
    document.body.classList.remove("print-receipt");
    window.removeEventListener("afterprint", off);
  };
  window.addEventListener("afterprint", off);
  window.print();
  setTimeout(off, 2000);
}

