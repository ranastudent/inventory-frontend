"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { errorMessage, useDebounced } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Party } from "@/lib/types";

export interface AppliedCoupon {
  code: string;
  discount: number;
}

/** Coupon code box for the till. Re-checks the code when the bill amount changes. */
export function CouponBox({ amount, coupon, setCoupon }: { amount: number; coupon: AppliedCoupon | null; setCoupon: (c: AppliedCoupon | null) => void }) {
  const { t, money } = useI18n();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const debounced = useDebounced(amount, 400);

  const check = async (c: string, amt: number) => {
    setBusy(true);
    try {
      const r = await api<{ valid: boolean; code: string; discount: string | number }>("/api/coupons/validate", { body: { code: c, amount: amt } });
      setCoupon({ code: r.code, discount: Number(r.discount) });
      setMsg("");
    } catch (e) {
      setCoupon(null);
      setMsg(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (coupon && debounced > 0) check(coupon.code, debounced);
  }, [debounced]);

  if (coupon)
    return (
      <div className="flex items-center justify-between text-emerald-700">
        <span>
          🎟️ <b className="font-mono">{coupon.code}</b>
          <button className="ml-2 text-xs text-slate-500 hover:text-rose-600" onClick={() => setCoupon(null)} aria-label={t("Remove coupon")}>
            ✕
          </button>
        </span>
        <span className="tabular-nums">−{money(coupon.discount)}</span>
      </div>
    );
  return (
    <div>
      <form
        className="flex items-center justify-between gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim()) check(code.trim().toUpperCase(), amount);
        }}
      >
        <span>{t("Coupon")}</span>
        <span className="flex gap-1">
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} aria-label={t("Coupon code")} placeholder="CODE" className="w-24 rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs uppercase" />
          <button type="submit" disabled={busy || !code.trim() || amount <= 0} className="rounded border border-slate-300 px-2 text-xs disabled:opacity-50">
            {t("Apply")}
          </button>
        </span>
      </form>
      {msg && <p className="mt-1 text-xs text-rose-600">{msg}</p>}
    </div>
  );
}

export interface PointsInfo {
  points: number;
  value: number;
  minRedeem: number;
}

/** Loads a customer's loyalty points once when the customer is picked (no request for walk-ins). */
export function useCustomerPoints(customer: Party | null): PointsInfo | null {
  const [info, setInfo] = useState<PointsInfo | null>(null);
  useEffect(() => {
    setInfo(null);
    if (!customer) return;
    let cancelled = false;
    Promise.all([api<{ customer: { loyaltyPoints: number }; pointsValue: string }>(`/api/loyalty/customers/${customer.id}`, { query: { pageSize: 1 } }), api<{ loyaltyEnabled: boolean; loyaltyMinRedeem?: number }>("/api/loyalty/settings")])
      .then(([c, s]) => {
        if (!cancelled && s.loyaltyEnabled && c.customer.loyaltyPoints > 0) setInfo({ points: c.customer.loyaltyPoints, value: Number(c.pointsValue), minRedeem: Number(s.loyaltyMinRedeem ?? 0) });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [customer]);
  return info;
}

/** For a customer on a price list, asks the server for list prices of the cart lines. */
export async function quotePrices(customerId: string, items: { productId: string; quantity: string }[]): Promise<Map<string, number>> {
  const r = await api<{ items: { productId: string; unitPrice: string | number; fromList: boolean }[] }>("/api/price-lists/quote", { body: { customerId, items } });
  return new Map(r.items.filter((i) => i.fromList).map((i) => [i.productId, Number(i.unitPrice)]));
}

export interface RxOption {
  id: string;
  patientName: string;
  doctorName?: string | null;
  createdAt: string;
}

/** Recent prescriptions to attach to a pharmacy sale. */
export function PrescriptionSelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { t, date } = useI18n();
  const [items, setItems] = useState<RxOption[] | null>(null);
  return (
    <div className="flex items-center justify-between gap-2">
      <span>💊 {t("Prescription")}</span>
      <select
        value={value}
        onFocus={() => items === null && api<{ items: RxOption[] }>("/api/pharmacy/prescriptions", { query: { pageSize: 30 } }).then((r) => setItems(r.items), () => setItems([]))}
        onChange={(e) => onChange(e.target.value)}
        aria-label={t("Prescription")}
        className="w-40 rounded border border-slate-300 bg-white px-1 py-1 text-xs"
      >
        <option value="">{t("None")}</option>
        {(items ?? []).map((p) => (
          <option key={p.id} value={p.id}>
            {p.patientName} · {date(p.createdAt)}
          </option>
        ))}
      </select>
    </div>
  );
}
