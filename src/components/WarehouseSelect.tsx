"use client";

import { useT } from "@/lib/i18n";
import { useWarehouse } from "@/lib/warehouse";

/** Branch/warehouse switcher shown in the sidebar when the business has more than one. */
export function WarehouseSelect() {
  const t = useT();
  const { warehouses, current, setCurrentId } = useWarehouse();
  const active = warehouses.filter((w) => w.active !== false);
  if (active.length < 2) return null;
  return (
    <label className="block px-3 pb-2 text-xs text-slate-500">
      {t("Branch / warehouse")}
      <select
        value={current?.id ?? ""}
        onChange={(e) => setCurrentId(e.target.value || null)}
        aria-label={t("Branch / warehouse")}
        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-slate-800"
      >
        {active.map((w) => (
          <option key={w.id} value={w.id}>
            {w.name}
            {w.isDefault ? ` (${t("default")})` : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
