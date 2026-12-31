"use client";

import { useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { errorMessage } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Paged, PaymentMethod, Product } from "@/lib/types";
import { getSpeechRecognition, parseVoiceSale } from "@/lib/voice";
import { Button } from "./ui";

export interface VoiceDraft {
  text: string;
  customer: { id: string; name: string; score: number } | null;
  items: { productId: string; name: string; unit: string; quantity: number; unitPrice: string | number; heard: string; score: number }[];
  payment: { mode: "due" | "cash" | "partial" | null; amount: number | null; method: PaymentMethod | null };
  unmatched: string[];
  warnings: string[];
}

export interface VoiceApply {
  customer?: { id: string; name: string } | null;
  method?: PaymentMethod;
  paid?: number;
}

/**
 * Microphone button for the POS: say "দুইটা মিনিকেট চাল আর এক কেজি চিনি" and the matching
 * products are added to the cart. Uses the browser's speech recognition (Chrome/Android).
 */
export function VoiceSaleButton({
  onAdd,
  onMessage,
  onApply
}: {
  onAdd: (p: Product, qty: number) => void;
  onMessage: (text: string, ok: boolean) => void;
  onApply?: (a: VoiceApply) => void;
}) {
  const { t, lang } = useI18n();
  const [listening, setListening] = useState(false);
  const recRef = useRef<{ stop: () => void } | null>(null);
  const Speech = getSpeechRecognition();

  async function handle(transcript: string) {
    // The server understands customers and payment too ("রহিমকে ২ কেজি চিনি বাকিতে")
    try {
      const r = await api<VoiceDraft>("/api/voice/draft-sale", { body: { text: transcript } });
      const products = await Promise.all(r.items.map((i) => api<Product>(`/api/products/${i.productId}`).catch(() => null)));
      r.items.forEach((i, k) => {
        const p = products[k] ?? ({ id: i.productId, name: i.name, unit: i.unit, salePrice: i.unitPrice, stock: i.quantity } as unknown as Product);
        onAdd(p, i.quantity);
      });
      const apply: VoiceApply = {};
      if (r.customer) apply.customer = { id: r.customer.id, name: r.customer.name };
      if (r.payment.mode === "due") apply.method = "DUE";
      else if (r.payment.method) apply.method = r.payment.method;
      if (r.payment.mode === "partial" && r.payment.amount != null) apply.paid = r.payment.amount;
      onApply?.(apply);
      const parts = [`🎤 “${transcript}”`, `${t("Added")}: ${r.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}`];
      if (r.customer) parts.push(`${t("Customer")}: ${r.customer.name}`);
      if (r.unmatched.length) parts.push(`${t("Not found")}: ${r.unmatched.join(", ")}`);
      if (r.warnings.length) parts.push(r.warnings.join("; "));
      return onMessage(parts.join(" — "), r.unmatched.length === 0);
    } catch (e) {
      if (e instanceof ApiError && e.status === 422) return onMessage(`🎤 “${transcript}” — ${errorMessage(e)}`, false);
      // Older API or offline parser: fall back to matching names locally
    }
    const items = parseVoiceSale(transcript);
    if (!items.length) return onMessage(`${t("Did not catch a product")}: “${transcript}”`, false);
    const added: string[] = [];
    const missing: string[] = [];
    for (const it of items) {
      try {
        const r = await api<Paged<Product>>("/api/products", { query: { q: it.query, pageSize: 1 } });
        const p = r.items[0];
        if (p) {
          onAdd(p, it.quantity);
          added.push(`${p.name} × ${it.quantity}`);
        } else missing.push(it.query);
      } catch {
        missing.push(it.query);
      }
    }
    const parts = [`🎤 “${transcript}”`];
    if (added.length) parts.push(`${t("Added")}: ${added.join(", ")}`);
    if (missing.length) parts.push(`${t("Not found")}: ${missing.join(", ")}`);
    onMessage(parts.join(" — "), missing.length === 0);
  }

  function start() {
    if (!Speech) return onMessage(t("Voice input is not supported in this browser. Use Chrome on Android or desktop."), false);
    const rec = new Speech();
    rec.lang = lang === "bn" ? "bn-BD" : "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.continuous = false;
    rec.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript ?? "";
      if (text) handle(text);
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed") onMessage(t("Allow microphone access to use voice input"), false);
      else if (e.error !== "no-speech" && e.error !== "aborted") onMessage(`${t("Voice input error")}: ${e.error}`, false);
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  }

  return (
    <Button
      type="button"
      variant={listening ? "danger" : "secondary"}
      onClick={() => (listening ? recRef.current?.stop() : start())}
      aria-label={listening ? t("Stop listening") : t("Voice sale")}
      title={t("Say the products, e.g. “দুইটা সাবান আর এক কেজি চিনি”")}
    >
      {listening ? "⏺" : "🎤"}
    </Button>
  );
}
