"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { api } from "@/lib/api";
import { useDebounced } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged, Party, Product } from "@/lib/types";
import { Badge, cn } from "./ui";

export interface PickerHandle {
  focus: () => void;
}

/**
 * Product search box. Typing searches by name/SKU/barcode; pressing Enter on an exact
 * barcode or SKU match adds it immediately (works with USB/Bluetooth barcode scanners,
 * which type the code and press Enter).
 */
export const ProductPicker = forwardRef<PickerHandle, { onPick: (p: Product) => void; placeholder?: string; autoFocus?: boolean; showCost?: boolean }>(
  function ProductPicker({ onPick, placeholder, autoFocus, showCost }, ref) {
    const { t, money, qty } = useI18n();
    const [q, setQ] = useState("");
    const [items, setItems] = useState<Product[]>([]);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const dq = useDebounced(q, 200);
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }));

    useEffect(() => {
      if (!dq.trim()) {
        setItems([]);
        return;
      }
      let cancelled = false;
      api<Paged<Product>>("/api/products", { query: { q: dq.trim(), pageSize: 10 } })
        .then((r) => {
          if (!cancelled) {
            setItems(r.items);
            setActive(0);
            setOpen(true);
          }
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }, [dq]);

    const pick = (p: Product) => {
      onPick(p);
      setQ("");
      setItems([]);
      setOpen(false);
      inputRef.current?.focus();
    };

    const onKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((a) => Math.min(a + 1, items.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => Math.max(a - 1, 0));
      } else if (e.key === "Escape") {
        setOpen(false);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const code = q.trim();
        if (!code) return;
        // Scanner path: look up the exact code right away, without waiting for the debounce
        const fresh = dq.trim() === code && items.length ? items : (await api<Paged<Product>>("/api/products", { query: { q: code, pageSize: 10 } }).catch(() => null))?.items ?? [];
        const exact = fresh.find((p) => p.barcode === code || p.sku.toLowerCase() === code.toLowerCase());
        if (exact) return pick(exact);
        if (fresh.length === 1) return pick(fresh[0]);
        if (fresh[active]) return pick(fresh[active]);
      }
    };

    return (
      <div className="relative">
        <input
          ref={inputRef}
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => items.length && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={placeholder ?? t("Search product by name, SKU or barcode")}
          aria-label={t("Search product")}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
        {open && items.length > 0 && (
          <ul className="absolute z-30 mt-1 max-h-72 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg" role="listbox">
            {items.map((p, i) => (
              <li
                key={p.id}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(p);
                }}
                className={cn("flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm", i === active ? "bg-emerald-50" : "hover:bg-slate-50")}
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{p.name}</span>
                  <span className="block text-xs text-slate-500">
                    {p.sku}
                    {p.barcode ? ` · ${p.barcode}` : ""}
                  </span>
                </span>
                <span className="shrink-0 text-right text-xs">
                  <span className="block font-medium">{money(showCost ? p.costPrice : p.salePrice)}</span>
                  <span className="block">
                    {p.lowStock ? <Badge tone="amber">{qty(p.stock)} {p.unit}</Badge> : <span className="text-slate-500">{qty(p.stock)} {p.unit}</span>}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
        {open && dq.trim() && items.length === 0 && (
          <div className="absolute z-30 mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500 shadow-lg">{t("No products found")}</div>
        )}
      </div>
    );
  }
);

/** Searchable customer/supplier selector. */
export function PartyPicker({
  kind,
  value,
  onChange,
  label
}: {
  kind: "customers" | "suppliers";
  value: Party | null;
  onChange: (p: Party | null) => void;
  label?: string;
}) {
  const { t, money } = useI18n();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Party[]>([]);
  const [open, setOpen] = useState(false);
  const dq = useDebounced(q, 200);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    api<Paged<Party>>(`/api/${kind}`, { query: { q: dq.trim() || undefined, pageSize: 10 } })
      .then((r) => !cancelled && setItems(r.items))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [dq, open, kind]);

  return (
    <div className="relative text-sm">
      {label && <span className="mb-1 block font-medium text-slate-700">{label}</span>}
      {value ? (
        <div className="flex items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2">
          <span className="min-w-0 truncate">
            <span className="font-medium">{value.name}</span>
            {value.phone ? <span className="text-slate-500"> · {value.phone}</span> : null}
            {Number(value.balanceDue) > 0 && <span className="ml-2 text-xs text-rose-600">{t("Due")}: {money(value.balanceDue)}</span>}
          </span>
          <button type="button" className="ml-2 text-slate-400 hover:text-rose-600" onClick={() => onChange(null)} aria-label={t("Clear")}>
            ✕
          </button>
        </div>
      ) : (
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={kind === "customers" ? t("Walk-in customer (search to select)") : t("Search supplier")}
          aria-label={kind === "customers" ? t("Customer") : t("Supplier")}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
      )}
      {open && !value && items.length > 0 && (
        <ul className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          {items.map((p) => (
            <li
              key={p.id}
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(p);
                setQ("");
                setOpen(false);
              }}
              className="flex cursor-pointer justify-between px-3 py-2 hover:bg-emerald-50"
            >
              <span>
                {p.name} {p.phone ? <span className="text-slate-500">· {p.phone}</span> : null}
              </span>
              {Number(p.balanceDue) > 0 && <span className="text-xs text-rose-600">{money(p.balanceDue)}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
