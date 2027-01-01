"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { AppUser } from "@/lib/types";
import { Alert, Badge, Button, Card, ErrorBox, Input, Modal, PageHeader, Select, Spinner, Table, Td } from "@/components/ui";
import { PasswordInput } from "@/components/PasswordInput";
import { useAction } from "@/components/kit";

type UsersResponse = AppUser[] | { items: AppUser[] };

function UserForm({ user, onDone, onCancel }: { user?: AppUser | null; onDone: () => void; onCancel: () => void }) {
  const { t } = useI18n();
  const u2 = user as (AppUser & { commissionPercent?: string | number | null }) | null | undefined;
  const [f, setF] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    role: user?.role ?? "STAFF",
    password: "",
    commissionPercent: u2?.commissionPercent != null ? String(Number(u2.commissionPercent)) : ""
  });
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setSaving(true);
    try {
      if (user) {
        const body: Record<string, unknown> = { name: f.name };
        if (user.role !== "OWNER") body.role = f.role;
        if (f.password) body.password = f.password;
        if (f.commissionPercent !== "") body.commissionPercent = Number(f.commissionPercent);
        await api(`/api/users/${user.id}`, { method: "PATCH", body });
      } else {
        const created = await api<AppUser>("/api/users", { body: { name: f.name, email: f.email, role: f.role, password: f.password } });
        if (f.commissionPercent !== "") await api(`/api/users/${created.id}`, { method: "PATCH", body: { commissionPercent: Number(f.commissionPercent) } });
      }
      onDone();
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {err && <Alert>{err}</Alert>}
      <Input label={t("Name")} name="name" required value={f.name} onChange={set("name")} />
      <Input label={t("Email")} name="email" type="email" required disabled={!!user} value={f.email} onChange={set("email")} />
      <Select label={t("Role")} name="role" value={f.role} onChange={set("role")} disabled={user?.role === "OWNER"}>
        <option value="MANAGER">{t("MANAGER")}</option>
        <option value="STAFF">{t("STAFF")}</option>
      </Select>
      <PasswordInput
        label={user ? t("New password (optional)") : t("Password")}
        name="password"
        minLength={8}
        required={!user}
        value={f.password}
        onChange={set("password")}
        hint={t("At least 8 characters")}
        autoComplete="new-password"
      />
      <Input
        label={t("Sales commission (%)")}
        name="commissionPercent"
        type="number"
        min="0"
        max="100"
        step="0.1"
        value={f.commissionPercent}
        onChange={set("commissionPercent")}
        hint={t("Used in the Staff & commission report")}
      />
      <p className="text-xs text-slate-500">{t("Staff can sell and receive payments but cannot see cost prices or profit.")}</p>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t("Cancel")}
        </Button>
        <Button type="submit" loading={saving}>
          {t("Save")}
        </Button>
      </div>
    </form>
  );
}

function MemberDevices({ user }: { user: AppUser }) {
  const { t, dateTime } = useI18n();
  const { data, error, reload } = useApi<{ id: string; device?: string | null; ip?: string | null; lastSeenAt?: string | null; createdAt: string }[]>(`/api/users/${user.id}/sessions`);
  const { run, busy } = useAction();
  return (
    <div className="space-y-3 text-sm">
      <ErrorBox error={error} onRetry={reload} />
      <Table head={[t("Device"), t("IP"), t("Last active")]} empty={!!data && data.length === 0}>
        {(data ?? []).map((s) => (
          <tr key={s.id}>
            <Td className="max-w-[14rem] truncate">{s.device ?? t("Unknown device")}</Td>
            <Td className="font-mono text-xs">{s.ip}</Td>
            <Td>{dateTime(s.lastSeenAt ?? s.createdAt)}</Td>
          </tr>
        ))}
      </Table>
      <div className="flex flex-wrap justify-end gap-2">
        <Button size="sm" variant="secondary" loading={busy === "2fa"} onClick={() => confirm(t("Turn off two-step login for this person (lost phone)?")) && run("2fa", () => api(`/api/users/${user.id}/2fa/reset`, { method: "POST" }), t("Two-step login turned off"))}>
          {t("Reset two-step login")}
        </Button>
        <Button size="sm" variant="danger" loading={busy === "out"} onClick={() => run("out", () => api(`/api/users/${user.id}/sessions`, { method: "DELETE" }), t("Logged out everywhere")).then(reload)}>
          {t("Log out everywhere")}
        </Button>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const { t, date } = useI18n();
  const { user: me } = useAuth();
  const { data, error, loading, reload } = useApi<UsersResponse>("/api/users");
  const users = Array.isArray(data) ? data : (data?.items ?? []);
  const [editing, setEditing] = useState<AppUser | null | undefined>(undefined);
  const [err, setErr] = useState("");
  const [devicesOf, setDevicesOf] = useState<AppUser | null>(null);

  async function toggle(u: AppUser) {
    setErr("");
    try {
      await api(`/api/users/${u.id}`, { method: "PATCH", body: { active: !(u.active ?? true) } });
      reload();
    } catch (e) {
      setErr(errorMessage(e));
    }
  }

  return (
    <div>
      <PageHeader title={t("Users")} actions={<Button onClick={() => setEditing(null)}>+ {t("Add user")}</Button>} />
      <Card>
        {err && <Alert>{err}</Alert>}
        <ErrorBox error={error} onRetry={reload} />
        {loading && !data ? (
          <Spinner />
        ) : (
          <Table head={[t("Name"), t("Email"), t("Role"), t("Status"), t("Joined"), ""]} empty={users.length === 0}>
            {users.map((u) => (
              <tr key={u.id}>
                <Td className="font-medium">{u.name}</Td>
                <Td>{u.email}</Td>
                <Td>
                  <Badge tone={u.role === "OWNER" ? "emerald" : u.role === "MANAGER" ? "sky" : "slate"}>{t(u.role)}</Badge>
                </Td>
                <Td>{u.active === false ? <Badge tone="rose">{t("Disabled")}</Badge> : <Badge tone="emerald">{t("Active")}</Badge>}</Td>
                <Td>{u.createdAt ? date(u.createdAt) : ""}</Td>
                <Td className="text-right">
                  {u.id !== me?.id && (
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setEditing(u)}>
                        {t("Edit")}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => toggle(u)}>
                        {u.active === false ? t("Enable") : t("Disable")}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setDevicesOf(u)}>
                        {t("Devices")}
                      </Button>
                    </div>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      <Modal open={!!devicesOf} onClose={() => setDevicesOf(null)} title={devicesOf ? `${t("Devices")} · ${devicesOf.name}` : ""}>
        {devicesOf && <MemberDevices user={devicesOf} />}
      </Modal>
      <Modal open={editing !== undefined} onClose={() => setEditing(undefined)} title={editing ? t("Edit user") : t("Add user")}>
        {editing !== undefined && (
          <UserForm
            user={editing}
            onCancel={() => setEditing(undefined)}
            onDone={() => {
              setEditing(undefined);
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
