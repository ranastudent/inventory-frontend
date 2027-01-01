"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { errorMessage } from "@/lib/hooks";
import { Alert, Button, Input } from "@/components/ui";
import { PasswordInput } from "@/components/PasswordInput";
import { GoogleAuth, TwoFactorStep } from "@/components/GoogleSignIn";
import { ApiError } from "@/lib/api";
import { useSendWhenAwake, WaitingForServer } from "@/components/BackendStatus";

export default function LoginPage() {
  const { login, startDemo } = useAuth();
  const router = useRouter();
  const t = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [challenge, setChallenge] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<"" | "general" | "pharmacy">("");
  const { waiting, run } = useSendWhenAwake();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await run(() => login(email, password));
      if (res.ok) router.replace("/dashboard");
      else setChallenge(res.challengeToken);
    } catch (err) {
      if (err instanceof ApiError && (err.details as { googleOnly?: boolean } | undefined)?.googleOnly)
        setError(t("This account signs in with Google. Tap \"Continue with Google\" above."));
      else setError(errorMessage(err) || t("Login failed"));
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

  // The home site (landing/) links to /login?demo=general or ?demo=pharmacy for "Try the demo shop".
  const autoDemo = useRef(false);
  useEffect(() => {
    if (autoDemo.current) return;
    autoDemo.current = true;
    const type = new URLSearchParams(window.location.search).get("demo");
    if (type === "general" || type === "pharmacy") {
      window.history.replaceState(null, "", "/login");
      void demo(type);
    }
  }, []);

  if (challenge) return <TwoFactorStep challengeToken={challenge} onBack={() => setChallenge(null)} />;

  return (
    <GoogleAuth title={<h2 className="text-lg font-semibold">{t("Login")}</h2>}>
      <form onSubmit={onSubmit} method="post" className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Input label={t("Email")} name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <PasswordInput label={t("Password")} name="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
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
    </GoogleAuth>
  );
}
