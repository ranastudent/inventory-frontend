"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "./api";

export type Role = "OWNER" | "MANAGER" | "STAFF";
export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  businessId: string;
}
export interface Business {
  id: string;
  name: string;
  currency?: string;
  phone?: string | null;
  address?: string | null;
}

interface AuthState {
  user: User | null;
  business: Business | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { businessName: string; name: string; email: string; password: string; phone?: string }) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
  can: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setBusiness(null);
      setLoading(false);
      return;
    }
    try {
      const me = await api<{ user: User; business: Business }>("/api/auth/me");
      setUser(me.user);
      setBusiness(me.business);
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (email: string, password: string) => {
    const res = await api<{ token: string; user: User; business: Business }>("/api/auth/login", {
      body: { email, password }
    });
    setToken(res.token);
    setUser(res.user);
    setBusiness(res.business);
  };

  const register: AuthState["register"] = async (data) => {
    const res = await api<{ token: string; user: User; business: Business }>("/api/auth/register", { body: data });
    setToken(res.token);
    setUser(res.user);
    setBusiness(res.business);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setBusiness(null);
    window.location.href = "/login";
  };

  const can = (...roles: Role[]) => !!user && roles.includes(user.role);

  return (
    <AuthContext.Provider value={{ user, business, loading, login, register, logout, refresh, can }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
