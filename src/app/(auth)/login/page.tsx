"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { Alert, Button, Input } from "@/components/ui";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const t = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      router.replace("/dashboard");
    } catch (err: any) {
      setError(err.message ?? t("Login failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} method="post" className="space-y-4">
      <h2 className="text-lg font-semibold">{t("Login")}</h2>
      {error && <Alert>{error}</Alert>}
      <Input label={t("Email")} name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      <Input label={t("Password")} name="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      <Button type="submit" loading={loading} className="w-full">
        {t("Login")}
      </Button>
      <p className="text-center text-sm text-slate-500">
        {t("New business?")}{" "}
        <Link href="/register" className="font-medium text-emerald-700 hover:underline">
          {t("Create an account")}
        </Link>
      </p>
    </form>
  );
}
