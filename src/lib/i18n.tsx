"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { bn } from "./bn";
import { dateOnly, dateTime, money, qty, toBanglaDigits } from "./format";
import { LANG_KEY } from "./theme";

export type Lang = "en" | "bn";

/** Translates an English UI string. Keys are the English text itself; missing Bangla falls back to English. */
export function translate(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  let s = lang === "bn" ? (bn[key] ?? key) : key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

interface I18nState {
  lang: Lang;
  setLang: (l: Lang) => void;
  bnDigits: boolean;
  setBnDigits: (v: boolean) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  /** Applies Bangla digits when enabled */
  d: (s: string | number) => string;
  money: (v: unknown) => string;
  qty: (v: unknown) => string;
  date: (v: string | Date) => string;
  dateTime: (v: string | Date) => string;
}

const I18nContext = createContext<I18nState | null>(null);
const DIGITS_KEY = "inv_bn_digits";

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [bnDigits, setBnDigitsState] = useState(false);

  useEffect(() => {
    const l = window.localStorage.getItem(LANG_KEY);
    if (l === "bn" || l === "en") setLangState(l);
    setBnDigitsState(window.localStorage.getItem(DIGITS_KEY) === "1");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    window.localStorage.setItem(LANG_KEY, l);
  }, []);
  const setBnDigits = useCallback((v: boolean) => {
    setBnDigitsState(v);
    window.localStorage.setItem(DIGITS_KEY, v ? "1" : "0");
  }, []);

  const value = useMemo<I18nState>(() => {
    const useBn = lang === "bn" && bnDigits;
    const d = (s: string | number) => (useBn ? toBanglaDigits(s) : String(s));
    return {
      lang,
      setLang,
      bnDigits,
      setBnDigits,
      t: (key, vars) => translate(lang, key, vars),
      d,
      money: (v) => d(money(v)),
      qty: (v) => d(qty(v)),
      date: (v) => d(dateOnly(v)),
      dateTime: (v) => d(dateTime(v))
    };
  }, [lang, bnDigits, setLang, setBnDigits]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

const fallback: I18nState = {
  lang: "en",
  setLang: () => {},
  bnDigits: false,
  setBnDigits: () => {},
  t: (k, v) => translate("en", k, v),
  d: (s) => String(s),
  money: (v) => money(v),
  qty: (v) => qty(v),
  date: (v) => dateOnly(v),
  dateTime: (v) => dateTime(v)
};

export function useI18n(): I18nState {
  return useContext(I18nContext) ?? fallback;
}

export function useT() {
  return useI18n().t;
}
