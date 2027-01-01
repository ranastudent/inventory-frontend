"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type ThemePref = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_KEY = "inv_theme";
export const LANG_KEY = "inv_lang";
export const THEME_COLORS: Record<ResolvedTheme, string> = { light: "#047857", dark: "#0f1a1c" };

export function isThemePref(v: unknown): v is ThemePref {
  return v === "light" || v === "dark" || v === "system";
}

export function resolveTheme(pref: ThemePref, systemDark: boolean): ResolvedTheme {
  return pref === "system" ? (systemDark ? "dark" : "light") : pref;
}

/** Puts the theme on <html> (class + data-theme + color-scheme) and the browser bar colour. */
export function applyTheme(resolved: ResolvedTheme, pref: ThemePref) {
  const el = document.documentElement;
  el.classList.toggle("dark", resolved === "dark");
  el.dataset.theme = resolved;
  el.dataset.themePref = pref;
  el.style.colorScheme = resolved;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", THEME_COLORS[resolved]));
}

/**
 * Runs in <head> before the first paint (see layout.tsx), so a saved dark theme or Bangla
 * never flashes light / English first. ?theme= and ?lang= in the URL (sent by the home site,
 * landing/) are saved first, so the visitor's choice carries over. Keep it tiny and dependency-free.
 */
export const preferenceScript = `(function(){try{var d=document.documentElement,s=localStorage,q=new URLSearchParams(location.search),a=q.get("theme"),b=q.get("lang");if(a==="light"||a==="dark"||a==="system")s.setItem("${THEME_KEY}",a);if(b==="bn"||b==="en")s.setItem("${LANG_KEY}",b);var t=s.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark")t="system";var k=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);d.classList.toggle("dark",k);d.dataset.theme=k?"dark":"light";d.dataset.themePref=t;d.style.colorScheme=k?"dark":"light";var l=s.getItem("${LANG_KEY}");if(l==="bn"||l==="en")d.lang=l}catch(e){}})()`;

interface ThemeState {
  theme: ThemePref;
  resolved: ResolvedTheme;
  setTheme: (t: ThemePref) => void;
}

const ThemeContext = createContext<ThemeState | null>(null);

function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function readPref(): ThemePref {
  if (typeof window === "undefined") return "system";
  try {
    const v = window.localStorage.getItem(THEME_KEY);
    return isThemePref(v) ? v : "system";
  } catch {
    return "system";
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemePref>("system");
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    setThemeState(readPref());
    setSystemDark(systemPrefersDark());
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);

  const resolved = resolveTheme(theme, systemDark);

  useEffect(() => {
    applyTheme(resolved, theme);
  }, [resolved, theme]);

  const setTheme = useCallback((t: ThemePref) => {
    setThemeState(t);
    try {
      window.localStorage.setItem(THEME_KEY, t);
    } catch {
      /* private mode */
    }
  }, []);

  const value = useMemo(() => ({ theme, resolved, setTheme }), [theme, resolved, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

const fallback: ThemeState = { theme: "system", resolved: "light", setTheme: () => {} };

export function useTheme(): ThemeState {
  return useContext(ThemeContext) ?? fallback;
}
