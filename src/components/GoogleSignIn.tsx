"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth, type BusinessType } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { backend, BackendWakingError } from "@/lib/backend";
import { errorMessage } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { initGsi, loadGsi, setCredentialHandler, useGoogleConfig } from "@/lib/google";
import { Alert, Button, Input } from "./ui";
import { useSendWhenAwake, WaitingForServer } from "./BackendStatus";

/** The two shop kinds offered on sign-up (same as the register page). */
export function BusinessTypePicker({ value, onChange }: { value: BusinessType; onChange: (v: BusinessType) => void }) {
  const { t } = useI18n();
  return (
    <div role="radiogroup" aria-label={t("Business type")} className="grid grid-cols-2 gap-2">
      {(["GENERAL", "PHARMACY"] as const).map((bt) => (
        <button
          key={bt}
          type="button"
          role="radio"
          aria-checked={value === bt}
          onClick={() => onChange(bt)}
          className={
            "press rounded-xl border px-3 py-2 text-sm " +
            (value === bt ? "border-emerald-500 bg-emerald-50 font-semibold text-emerald-800" : "border-slate-300 text-slate-600 hover:bg-slate-50")
          }
        >
          {bt === "GENERAL" ? `🏪 ${t("Shop / general")}` : `💊 ${t("Pharmacy")}`}
        </button>
      ))}
    </div>
  );
}

/** The 6-digit code step after a password or Google login on an account with two-step login. */
export function TwoFactorStep({ challengeToken, onBack }: { challengeToken: string; onBack: () => void }) {
  const { loginWithCode } = useAuth();
  const router = useRouter();
  const { t } = useI18n();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { waiting, run } = useSendWhenAwake();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await run(() => loginWithCode(challengeToken, code));
      router.replace("/dashboard");
    } catch (err) {
      setError(errorMessage(err) || t("Login failed"));
    } finally {
      setLoading(false);
    }
  }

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
      <button type="button" onClick={onBack} className="w-full text-center text-sm text-slate-500 hover:underline">
        {t("Back")}
      </button>
    </form>
  );
}

/** Friendly text for a failed Google sign-in. */
function googleError(e: unknown, t: (k: string) => string): string {
  if (e instanceof ApiError) {
    if (e.status === 404 || e.status === 501 || e.status === 503) return t("Google sign-in is not available right now. Please use email and password.");
    if (e.status === 401 || e.status === 400) return e.message && !/request failed/i.test(e.message) ? e.message : t("Google could not confirm your account. Please try again.");
  }
  return errorMessage(e) || t("Google sign-in failed. Please try again.");
}

/** The official Google button. Renders nothing until the script is ready; stays hidden if it cannot load. */
export function GoogleButton({ clientId, text, onCredential }: { clientId: string; text: "signin_with" | "signup_with" | "continue_with"; onCredential: (credential: string) => void }) {
  const { lang } = useI18n();
  const { resolved } = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const handler = useRef(onCredential);
  useEffect(() => {
    handler.current = onCredential;
  });

  useEffect(() => {
    setCredentialHandler((c) => handler.current(c));
    return () => setCredentialHandler(null);
  }, []);

  useEffect(() => {
    let live = true;
    const el = box.current;
    if (!el) return;
    const draw = (g: Awaited<ReturnType<typeof loadGsi>>) => {
      if (!live) return;
      initGsi(g, clientId);
      el.innerHTML = "";
      // GIS accepts 200–400 px; fill the card on phones.
      const width = Math.max(200, Math.min(400, Math.floor(el.parentElement?.clientWidth || el.clientWidth || 320)));
      g.accounts.id.renderButton(el, {
        type: "standard",
        theme: resolved === "dark" ? "filled_black" : "outline",
        size: "large",
        text,
        shape: "pill",
        logo_alignment: "center",
        width,
        locale: lang === "bn" ? "bn" : "en"
      });
    };
    loadGsi().then(draw, () => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [clientId, lang, resolved, text]);

  if (failed) return null;
  return <div ref={box} data-testid="google-button" className="flex min-h-[44px] w-full justify-center [color-scheme:normal]" />;
}

/**
 * "Continue with Google" above an "or" divider, followed by `children` (the email form).
 * Handles the whole Google flow: new users name their shop, 2FA accounts enter their code.
 * Shows only the children when Google sign-in is not configured.
 */
export function GoogleAuth({ title, children }: { title?: React.ReactNode; children: React.ReactNode }) {
  const { enabled, clientId } = useGoogleConfig();
  const { loginWithGoogle } = useAuth();
  const router = useRouter();
  const { t } = useI18n();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shopStep, setShopStep] = useState<{ credential: string; email?: string; name?: string } | null>(null);
  const [challenge, setChallenge] = useState<string | null>(null);
  const [shop, setShop] = useState({ businessName: "", businessType: "GENERAL" as BusinessType });
  const { waiting, run } = useSendWhenAwake();

  async function send(credential: string, withShop?: typeof shop) {
    setError("");
    setBusy(true);
    try {
      const call = () => run(() => loginWithGoogle(credential, withShop));
      let res;
      try {
        res = await call();
      } catch (e) {
        // Signing in is safe to repeat: if the backend was asleep, wait for it and try once more.
        if (!(e instanceof BackendWakingError)) throw e;
        await backend.whenReady();
        res = await call();
      }
      if (res.ok) return router.replace("/dashboard");
      if ("needsBusiness" in res) {
        setShopStep({ credential, email: res.email, name: res.name });
        return;
      }
      setShopStep(null);
      setChallenge(res.challengeToken);
    } catch (e) {
      setError(googleError(e, t));
    } finally {
      setBusy(false);
    }
  }

  if (challenge) return <TwoFactorStep challengeToken={challenge} onBack={() => setChallenge(null)} />;

  if (shopStep)
    return (
      <form
        className="space-y-4"
        data-testid="google-shop-step"
        onSubmit={(e) => {
          e.preventDefault();
          send(shopStep.credential, { businessName: shop.businessName.trim(), businessType: shop.businessType });
        }}
      >
        <h2 className="text-lg font-semibold">{t("One last step")}</h2>
        <p className="text-sm text-slate-500">
          {shopStep.name || shopStep.email
            ? t("Welcome, {name}! Tell us about your shop to create your account.", { name: shopStep.name || shopStep.email || "" })
            : t("Tell us about your shop to create your account.")}
        </p>
        {error && <Alert>{error}</Alert>}
        <BusinessTypePicker value={shop.businessType} onChange={(businessType) => setShop({ ...shop, businessType })} />
        <Input label={t("Business name")} name="businessName" required minLength={2} autoFocus value={shop.businessName} onChange={(e) => setShop({ ...shop, businessName: e.target.value })} />
        <Button type="submit" loading={busy} className="w-full">
          {waiting ? t("Waiting for the server to wake up…") : t("Create account")}
        </Button>
        {waiting && <WaitingForServer />}
        <button type="button" onClick={() => (setShopStep(null), setError(""))} className="w-full text-center text-sm text-slate-500 hover:underline">
          {t("Back")}
        </button>
      </form>
    );

  if (!enabled)
    return (
      <div className="space-y-4">
        {title}
        {children}
      </div>
    );

  return (
    <div className="space-y-4">
      {title}
      <div className="space-y-2" aria-busy={busy}>
        {error && <Alert>{error}</Alert>}
        <GoogleButton clientId={clientId} text="continue_with" onCredential={(c) => send(c)} />
        {busy && !waiting && <p className="text-center text-xs text-slate-500" role="status">{t("Signing in with Google…")}</p>}
        {waiting && <WaitingForServer />}
      </div>
      <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-slate-400">
        <span aria-hidden className="h-px flex-1 bg-slate-200" />
        {t("or")}
        <span aria-hidden className="h-px flex-1 bg-slate-200" />
      </div>
      {children}
    </div>
  );
}
