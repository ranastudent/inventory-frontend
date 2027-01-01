"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { errorMessage } from "@/lib/hooks";
import { Alert, Button, Input } from "@/components/ui";
import { useSendWhenAwake, WaitingForServer } from "@/components/BackendStatus";

export default function LoginPage() {
  const { login, loginWithCode, startDemo } = useAuth();
  const router = useRouter();
  const t = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [challenge, setChallenge] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<"" | "general" | "pharmacy">("");
  const { waiting, run } = useSendWhenAwake();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (challenge) {
        await run(() => loginWithCode(challenge, code));
        router.replace("/dashboard");
      } else {
        const res = await run(() => login(email, password));
        if (res.ok) router.replace("/dashboard");
        else setChallenge(res.challengeToken);
      }
    } catch (err) {
      setError(errorMessage(err) || t("Login failed"));
    } finally {
      setLoading(false);
    }
  }

  async function demo(type: "general" | "pharmacy") {
    setError("");
    setDemoLoading(type);
    try {
      await run(() => startDemo(type));
      router.replace("/dashboard");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setDemoLoading("");
    }
  }

  if (challenge)
    return (
      <form onSubmit={onSubmit} method="post" className="space-y-4">
        <h2 className="text-lg font-semibold">{t("Two-step login")}</h2>
        <p className="text-sm text-slate-500">{t("Enter the 6-digit code from your authenticator app, or one of your recovery codes.")}</p>
        {error && <Alert>{error}</Alert>}
        <Input
          label={t("Code")}
          name="code"
          required
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="text-center text-lg tracking-[0.4em]"
        />
        <Button type="submit" loading={loading} className="w-full">
          {waiting ? t("Waiting for the server to wake up…") : t("Verify and login")}
        </Button>
        {waiting && <WaitingForServer />}
        <button type="button" onClick={() => (setChallenge(null), setCode(""))} className="w-full text-center text-sm text-slate-500 hover:underline">
          {t("Back")}
        </button>
      </form>
    );

  return (
    <div className="space-y-5">
      <form onSubmit={onSubmit} method="post" className="space-y-4">
        <h2 className="text-lg font-semibold">{t("Login")}</h2>
        {error && <Alert>{error}</Alert>}
        <Input label={t("Email")} name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <Input label={t("Password")} name="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        <Button type="submit" loading={loading} className="w-full">
          {waiting ? t("Waiting for the server to wake up…") : t("Login")}
        </Button>
        {waiting && <WaitingForServer />}
        <p className="text-center text-sm text-slate-500">
          {t("New business?")}{" "}
          <Link href="/register" className="font-medium text-emerald-700 hover:underline">
            {t("Create an account")}
          </Link>
        </p>
      </form>
      <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/60 p-3 text-center">
        <p className="text-sm font-medium text-amber-800">{t("Just looking? Try a demo shop with sample data (deleted after 24 hours).")}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button type="button" variant="secondary" size="sm" loading={demoLoading === "general"} disabled={!!demoLoading} onClick={() => demo("general")}>
            🏪 {t("Grocery shop demo")}
          </Button>
          <Button type="button" variant="secondary" size="sm" loading={demoLoading === "pharmacy"} disabled={!!demoLoading} onClick={() => demo("pharmacy")}>
            💊 {t("Pharmacy demo")}
          </Button>
        </div>
      </div>
      <p className="text-center text-sm">
        <Link href="/#guide" className="font-medium text-emerald-700 hover:underline">
          ▶ {t("How to use – watch the video")}
        </Link>
      </p>
    </div>
  );
}
