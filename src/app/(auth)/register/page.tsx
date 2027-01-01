"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { Alert, Button, Input } from "@/components/ui";
import { useSendWhenAwake, WaitingForServer } from "@/components/BackendStatus";
import { errorMessage } from "@/lib/hooks";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const t = useT();
  const [form, setForm] = useState({ businessName: "", name: "", email: "", phone: "", password: "" });
  const [businessType, setBusinessType] = useState<"GENERAL" | "PHARMACY">("GENERAL");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { waiting, run } = useSendWhenAwake();
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await run(() => register({ ...form, phone: form.phone || undefined, businessType }));
      router.replace("/dashboard");
    } catch (err: any) {
      setError(errorMessage(err) || t("Registration failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} method="post" className="space-y-4">
      <h2 className="text-lg font-semibold">{t("Create your business account")}</h2>
      {error && <Alert>{error}</Alert>}
      <div role="radiogroup" aria-label={t("Business type")} className="grid grid-cols-2 gap-2">
        {(["GENERAL", "PHARMACY"] as const).map((bt) => (
          <button
            key={bt}
            type="button"
            role="radio"
            aria-checked={businessType === bt}
            onClick={() => setBusinessType(bt)}
            className={
              "press rounded-xl border px-3 py-2 text-sm " +
              (businessType === bt ? "border-emerald-500 bg-emerald-50 font-semibold text-emerald-800" : "border-slate-300 text-slate-600 hover:bg-slate-50")
            }
          >
            {bt === "GENERAL" ? `🏪 ${t("Shop / general")}` : `💊 ${t("Pharmacy")}`}
          </button>
        ))}
      </div>
      <Input label={t("Business name")} name="businessName" required minLength={2} value={form.businessName} onChange={set("businessName")} />
      <Input label={t("Your name")} name="name" required minLength={2} value={form.name} onChange={set("name")} />
      <Input label={t("Email")} name="email" type="email" required value={form.email} onChange={set("email")} autoComplete="email" />
      <Input label={t("Phone (optional)")} name="phone" value={form.phone} onChange={set("phone")} />
      <Input label={t("Password")} name="password" type="password" required minLength={8} value={form.password} onChange={set("password")} hint={t("At least 8 characters")} autoComplete="new-password" />
      <Button type="submit" loading={loading} className="w-full">
        {waiting ? t("Waiting for the server to wake up…") : t("Create account")}
      </Button>
      {waiting && <WaitingForServer />}
      <p className="text-center text-sm text-slate-500">
        {t("Already have an account?")}{" "}
        <Link href="/login" className="font-medium text-emerald-700 hover:underline">
          {t("Login")}
        </Link>
      </p>
    </form>
  );
}
