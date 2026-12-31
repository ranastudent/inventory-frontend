"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "./api";
import { useAuth } from "./auth";

export interface Warehouse {
  id: string;
  name: string;
  address?: string | null;
  active: boolean;
  isDefault?: boolean;
  productCount?: number;
  units?: string | number;
  stockValue?: string | number;
}

interface WarehouseState {
  warehouses: Warehouse[];
  /** Selected warehouse/branch for sales, purchases and adjustments; null = the default one */
  current: Warehouse | null;
  setCurrentId: (id: string | null) => void;
  reload: () => Promise<void>;
  /** warehouseId to send with writes (undefined lets the API use its default) */
  warehouseId: string | undefined;
}

const Ctx = createContext<WarehouseState | null>(null);
const KEY = "inv_warehouse";

export function WarehouseProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [currentId, setId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!user) return;
    try {
      const list = await api<Warehouse[]>("/api/warehouses");
      setWarehouses(Array.isArray(list) ? list : []);
    } catch {
      setWarehouses([]); // older API without warehouses
    }
  }, [user]);

  useEffect(() => {
    setId(window.localStorage.getItem(KEY));
    reload();
  }, [reload]);

  const setCurrentId = (id: string | null) => {
    setId(id);
    if (id) window.localStorage.setItem(KEY, id);
    else window.localStorage.removeItem(KEY);
  };

  const active = warehouses.filter((w) => w.active !== false);
  const current = active.find((w) => w.id === currentId) ?? active.find((w) => w.isDefault) ?? null;
  const warehouseId = current && !current.isDefault ? current.id : undefined;

  return <Ctx.Provider value={{ warehouses, current, setCurrentId, reload, warehouseId }}>{children}</Ctx.Provider>;
}

const empty: WarehouseState = { warehouses: [], current: null, setCurrentId: () => {}, reload: async () => {}, warehouseId: undefined };

export function useWarehouse(): WarehouseState {
  return useContext(Ctx) ?? empty;
}
