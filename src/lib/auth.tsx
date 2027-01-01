"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "./api";
import { backend, BackendWakingError } from "./backend";

export type Role = "OWNER" | "MANAGER" | "STAFF";
export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  businessId: string;
  twoFactorEnabled?: boolean;
  /** Set by the backend when a Google account is linked / when the account has a password. */
  googleLinked?: boolean;
  hasPassword?: boolean;
}
export interface Business {
  id: string;
  name: string;
  currency?: string;
  phone?: string | null;
  address?: string | null;
  businessType?: "GENERAL" | "PHARMACY";
  isDemo?: boolean;
  demoExpiresAt?: string | null;
}

type Session = { token: string; user: User; business: Business };
/** Login result: done, or a two-step login challenge that needs a 6-digit code. */
export type LoginResult = { ok: true } | { ok: false; challengeToken: string };
/** Google sign-in result: like LoginResult, or a new Google user who still has to name the shop. */
export type GoogleResult = LoginResult | { ok: false; needsBusiness: true; email?: string; name?: string };
export type BusinessType = "GENERAL" | "PHARMACY";

interface AuthState {
  user: User | null;
  business: Business | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  loginWithCode: (challengeToken: string, code: string) => Promise<{ recoveryCodesLeft?: number }>;
  loginWithGoogle: (credential: string, shop?: { businessName: string; businessType: BusinessType }) => Promise<GoogleResult>;
  startDemo: (type?: "general" | "pharmacy") => Promise<void>;
  register: (data: { businessName: string; name: string; email: string; password: string; phone?: string; businessType?: "GENERAL" | "PHARMACY" }) => Promise<void>;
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
    } catch (e) {
      // A sleeping backend is not a logged-out user: keep the token and try again once it wakes.
      if (e instanceof BackendWakingError || e instanceof TypeError) return;
      setToken(null);
      setUser(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // If the first /me gave up while the backend was down, try again when it comes back.
  useEffect(() => {
    let seen = backend.get().readyCount;
    return backend.subscribe(() => {
      const { readyCount } = backend.get();
      if (readyCount !== seen) {
        seen = readyCount;
        refresh();
      }
    });
  }, [refresh]);

  const accept = (res: Session) => {
    setToken(res.token);
    setUser(res.user);
    setBusiness(res.business);
  };

  const login = async (email: string, password: string): Promise<LoginResult> => {
    const res = await api<Session | { twoFactorRequired: true; challengeToken: string }>("/api/auth/login", {
      body: { email, password }
    });
    if ("twoFactorRequired" in res && res.twoFactorRequired) return { ok: false, challengeToken: res.challengeToken };
    accept(res as Session);
    return { ok: true };
  };

  const loginWithCode = async (challengeToken: string, code: string) => {
    const res = await api<Session & { recoveryCodesLeft?: number }>("/api/auth/login/2fa", { body: { challengeToken, code: code.trim() } });
    accept(res);
    return { recoveryCodesLeft: res.recoveryCodesLeft };
  };

  const loginWithGoogle: AuthState["loginWithGoogle"] = async (credential, shop) => {
    const res = await api<Session | { twoFactorRequired: true; challengeToken: string } | { needsBusiness: true; email?: string; name?: string }>("/api/auth/google", {
      body: { credential, ...(shop ?? {}) }
    });
    if ("needsBusiness" in res && res.needsBusiness) return { ok: false, needsBusiness: true, email: res.email, name: res.name };
    if ("twoFactorRequired" in res && res.twoFactorRequired) return { ok: false, challengeToken: res.challengeToken };
    accept(res as Session);
    return { ok: true };
  };

  const startDemo = async (type: "general" | "pharmacy" = "general") => {
    accept(await api<Session>("/api/demo", { body: { type } }));
  };

  const register: AuthState["register"] = async (data) => {
    accept(await api<Session>("/api/auth/register", { body: data }));
  };

  const logout = () => {
    // Ends this device's session on the server too; the local token is cleared either way.
    if (getToken()) api("/api/auth/logout", { method: "POST" }).catch(() => {});
    setToken(null);
    setUser(null);
    setBusiness(null);
    window.location.href = "/login";
  };

  const can = (...roles: Role[]) => !!user && roles.includes(user.role);

  return (
    <AuthContext.Provider value={{ user, business, loading, login, loginWithCode, loginWithGoogle, startDemo, register, logout, refresh, can }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
