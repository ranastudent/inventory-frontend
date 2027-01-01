"use client";

import { useEffect, useState } from "react";
import { API_URL } from "./api";

/** Public OAuth client id baked in at build time (Render → Environment). Not a secret. */
export const ENV_GOOGLE_CLIENT_ID = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "").trim();

export const GSI_SRC = "https://accounts.google.com/gsi/client";

export interface GoogleConfig {
  /** False while we do not know yet, and when Google sign-in is off. */
  enabled: boolean;
  clientId: string;
}

/**
 * Which Google client id to use, if any. The build-time id wins; the backend's public config
 * can supply one, and can switch the button off (`googleEnabled: false`).
 */
export function resolveGoogleConfig(envId: string, remote: { googleEnabled?: boolean; googleClientId?: string | null } | null): GoogleConfig {
  if (remote && remote.googleEnabled === false) return { enabled: false, clientId: "" };
  const clientId = envId || (remote?.googleClientId ?? "").trim();
  return { enabled: !!clientId, clientId };
}

let remoteConfig: Promise<{ googleEnabled?: boolean; googleClientId?: string | null } | null> | null = null;

/** GET /api/auth/config once per page load; null when the backend has no such route or is asleep. */
export function fetchGoogleConfig() {
  remoteConfig ??= fetch(`${API_URL}/api/auth/config`, { headers: { Accept: "application/json" } })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => {
      remoteConfig = null; // try again next time (the backend may have been asleep)
      return null;
    });
  return remoteConfig;
}

/** For tests. */
export function resetGoogleConfigCache() {
  remoteConfig = null;
  gsi = null;
}

export function useGoogleConfig(): GoogleConfig {
  const [remote, setRemote] = useState<{ googleEnabled?: boolean; googleClientId?: string | null } | null>(null);
  useEffect(() => {
    let live = true;
    fetchGoogleConfig().then((c) => live && setRemote(c));
    return () => {
      live = false;
    };
  }, []);
  return resolveGoogleConfig(ENV_GOOGLE_CLIENT_ID, remote);
}

/* ---------- Google Identity Services script (loaded only where the button is shown) ---------- */

export interface GsiButtonOptions {
  type?: "standard" | "icon";
  theme?: "outline" | "filled_blue" | "filled_black";
  size?: "large" | "medium" | "small";
  text?: "signin_with" | "signup_with" | "continue_with" | "signin";
  shape?: "rectangular" | "pill" | "circle" | "square";
  logo_alignment?: "left" | "center";
  width?: number;
  locale?: string;
}

export interface GsiApi {
  accounts: {
    id: {
      initialize: (o: { client_id: string; callback: (r: { credential?: string }) => void; ux_mode?: "popup" | "redirect"; auto_select?: boolean; cancel_on_tap_outside?: boolean; use_fedcm_for_button?: boolean; itp_support?: boolean }) => void;
      renderButton: (el: HTMLElement, o: GsiButtonOptions) => void;
      cancel?: () => void;
    };
  };
}

declare global {
  interface Window {
    google?: GsiApi;
  }
}

let gsi: Promise<GsiApi> | null = null;

/** Adds the GSI <script> once and resolves with window.google. */
export function loadGsi(): Promise<GsiApi> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  gsi ??= new Promise<GsiApi>((resolve, reject) => {
    const done = () => (window.google?.accounts?.id ? resolve(window.google) : reject(new Error("Google script loaded without its API")));
    let s = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SRC}"]`);
    if (!s) {
      s = document.createElement("script");
      s.src = GSI_SRC;
      s.async = true;
      s.defer = true;
      document.head.appendChild(s);
    }
    s.addEventListener("load", done, { once: true });
    s.addEventListener("error", () => {
      gsi = null;
      s?.remove();
      reject(new Error("Could not load Google sign-in"));
    }, { once: true });
  });
  return gsi;
}

/*
 * initialize() must run once per client id (calling it again logs a warning), so the callback
 * goes through this module-level hook that the mounted button swaps.
 */
let initializedFor = "";
let credentialHandler: ((credential: string) => void) | null = null;

export function setCredentialHandler(fn: ((credential: string) => void) | null) {
  credentialHandler = fn;
}

export function initGsi(g: GsiApi, clientId: string) {
  if (initializedFor === clientId) return;
  initializedFor = clientId;
  g.accounts.id.initialize({
    client_id: clientId,
    ux_mode: "popup",
    auto_select: false,
    cancel_on_tap_outside: true,
    itp_support: true,
    callback: (r) => {
      if (r.credential) credentialHandler?.(r.credential);
    }
  });
}

/** For tests. */
export function resetGsiInit() {
  initializedFor = "";
  credentialHandler = null;
}
