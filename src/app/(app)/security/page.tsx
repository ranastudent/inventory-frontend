"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { SecretBox, useAction } from "@/components/kit";
import { Alert, Badge, Button, Card, ErrorBox, Input, PageHeader, Spinner, Table, Td } from "@/components/ui";
import { PasswordInput } from "@/components/PasswordInput";

interface Session {
  id: string;
  device?: string | null;
  ip?: string | null;
  createdAt: string;
  lastSeenAt?: string | null;
  current?: boolean;
}

function TwoFactor() {
  const { t } = useI18n();
  const { user } = useAuth();
  const noPassword = user?.hasPassword === false;
  const { data, error, reload } = useApi<{ enabled: boolean; recoveryCodesLeft: number; setupPending?: boolean }>("/api/auth/2fa");
  const [setup, setSetup] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [codes, setCodes] = useState<string[] | null>(null);
  const { run, busy } = useAction();
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Spinner rows={2} />;
  return (
    <Card title={t("Two-step login")}>
      <div className="space-y-3 text-sm">
        <p className="flex items-center gap-2">
          {t("Status")}: <Badge tone={data.enabled ? "emerald" : "slate"}>{data.enabled ? t("On") : t("Off")}</Badge>
          {data.enabled && <span className="text-slate-500">{t("{n} recovery codes left", { n: data.recoveryCodesLeft })}</span>}
        </p>
        <p className="text-slate-600">{t("After your password, the app also asks for a 6-digit code from Google Authenticator, Microsoft Authenticator or Authy.")}</p>
        {codes && <SecretBox value={codes.join("\n")} note={t("Write these recovery codes down. Each works once if you lose your phone. They are shown only now.")} />}
        {!data.enabled && !setup && (
          <Button loading={busy === "setup"} onClick={async () => setSetup((await run("setup", () => api<{ secret: string; otpauthUri: string }>("/api/auth/2fa/setup", { method: "POST" }))) ?? null)}>
            {t("Turn on two-step login")}
          </Button>
        )}
        {!data.enabled && setup && (
          <form
            className="space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await run("enable", () => api<{ recoveryCodes: string[] }>("/api/auth/2fa/enable", { body: { code } }), t("Two-step login is on"));
              if (r) {
                setCodes(r.recoveryCodes);
                setSetup(null);
                setCode("");
                reload();
              }
            }}
          >
            <ol className="list-decimal space-y-1 pl-5 text-slate-600">
              <li>{t("Open your authenticator app and add an account.")}</li>
              <li>{t("Tap the link on this phone, or type the key below.")}</li>
              <li>{t("Enter the 6-digit code it shows.")}</li>
            </ol>
            <a href={setup.otpauthUri} className="text-emerald-700 underline">
              {t("Open in authenticator app")}
            </a>
            <SecretBox value={setup.secret} />
            <Input label={t("Code")} inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={(e) => setCode(e.target.value)} />
            <Button type="submit" loading={busy === "enable"}>
              {t("Confirm and turn on")}
            </Button>
          </form>
        )}
        {data.enabled && (
          <form
            className="grid gap-2 sm:grid-cols-3 sm:items-end"
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await run("disable", () => api("/api/auth/2fa/disable", { body: noPassword ? { code } : { password, code } }), t("Two-step login is off"));
              if (r) {
                setPassword("");
                setCode("");
                reload();
              }
            }}
          >
            {!noPassword && <PasswordInput label={t("Password")} required value={password} onChange={(e) => setPassword(e.target.value)} />}
            <Input label={t("Code")} inputMode="numeric" required value={code} onChange={(e) => setCode(e.target.value)} />
            <div className="flex gap-2">
              <Button type="submit" variant="danger" loading={busy === "disable"}>
                {t("Turn off")}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={!code}
                loading={busy === "codes"}
                onClick={async () => {
                  const r = await run("codes", () => api<{ recoveryCodes: string[] }>("/api/auth/2fa/recovery-codes", { body: { code } }), t("New recovery codes made"));
                  if (r) {
                    setCodes(r.recoveryCodes);
                    setCode("");
                    reload();
                  }
                }}
              >
                {t("New recovery codes")}
              </Button>
            </div>
          </form>
        )}
      </div>
    </Card>
  );
}

function Sessions() {
  const { t, dateTime } = useI18n();
  const { data, error, reload } = useApi<Session[]>("/api/auth/sessions");
  const { run, busy } = useAction();
  return (
    <Card
      title={t("Logged-in devices")}
      actions={
        <Button size="sm" variant="secondary" loading={busy === "others"} onClick={() => run("others", () => api("/api/auth/sessions/revoke-others", { method: "POST" }), t("Other devices logged out")).then(reload)}>
          {t("Log out all other devices")}
        </Button>
      }
    >
      <ErrorBox error={error} onRetry={reload} />
      <Table head={[t("Device"), t("IP"), t("Last active"), ""]} empty={!!data && data.length === 0}>
        {(data ?? []).map((s) => (
          <tr key={s.id}>
            <Td className="max-w-[16rem] truncate whitespace-normal">
              {s.device ?? t("Unknown device")} {s.current && <Badge tone="emerald">{t("This device")}</Badge>}
            </Td>
            <Td className="font-mono text-xs">{s.ip}</Td>
            <Td>{dateTime(s.lastSeenAt ?? s.createdAt)}</Td>
            <Td className="text-right">
              {!s.current && (
                <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => run("one", () => api(`/api/auth/sessions/${s.id}`, { method: "DELETE" }), t("Device logged out")).then(reload)}>
                  {t("Log out")}
                </Button>
              )}
            </Td>
          </tr>
        ))}
      </Table>
    </Card>
  );
}

function GoogleAccount() {
  const { t } = useI18n();
  const { user } = useAuth();
  if (!user?.googleLinked) return null;
  return (
    <Card title={t("Google account")}>
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <Badge tone="emerald">✓ {t("Google account linked")}</Badge>
        <span className="text-slate-600">{t("You can log in with the \"Continue with Google\" button.")}</span>
      </p>
    </Card>
  );
}

function ChangePassword() {
  const { t } = useI18n();
  const { user, refresh } = useAuth();
  const setting = user?.hasPassword === false;
  const [f, setF] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [err, setErr] = useState("");
  const { run, busy } = useAction();
  return (
    <Card title={setting ? t("Set a password") : t("Change password")}>
      <form
        className="max-w-md space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setErr("");
          if (f.newPassword !== f.confirm) return setErr(t("The two new passwords do not match"));
          const body = setting ? { newPassword: f.newPassword } : { currentPassword: f.currentPassword, newPassword: f.newPassword };
          const r = await run(
            "pw",
            () => api("/api/auth/change-password", { body }),
            setting ? t("Password set. You can now also log in with email and password.") : t("Password changed. Other devices were logged out.")
          );
          if (r) {
            setF({ currentPassword: "", newPassword: "", confirm: "" });
            if (setting) refresh();
          }
        }}
      >
        {setting && <p className="text-sm text-slate-600">{t("Your account signs in with Google. Set a password to also log in with email.")}</p>}
        {err && <Alert>{err}</Alert>}
        {!setting && (
          <PasswordInput label={t("Current password")} autoComplete="current-password" required value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} />
        )}
        <PasswordInput label={t("New password")} autoComplete="new-password" minLength={8} required value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} hint={t("At least 8 characters")} />
        <PasswordInput label={t("Confirm new password")} autoComplete="new-password" minLength={8} required value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} />
        <Button type="submit" loading={busy === "pw"}>
          {setting ? t("Set a password") : t("Change password")}
        </Button>
      </form>
    </Card>
  );
}

export default function SecurityPage() {
  const { t } = useI18n();
  const { business } = useAuth();
  return (
    <div className="space-y-4">
      <PageHeader title={t("Security & devices")} subtitle={t("Two-step login, logged-in devices and your password")} />
      {business?.isDemo && <Alert tone="amber">{t("Two-step login and password change are off in the demo shop.")}</Alert>}
      <div className="stagger space-y-4">
        <TwoFactor />
        <Sessions />
        <GoogleAccount />
        <ChangePassword />
      </div>
    </div>
  );
}
