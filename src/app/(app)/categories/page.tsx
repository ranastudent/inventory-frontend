"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { errorMessage, useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Category } from "@/lib/types";
import { Alert, Button, Card, ErrorBox, PageHeader, Spinner, Table, Td } from "@/components/ui";

export default function CategoriesPage() {
  const { t, d } = useI18n();
  const { can } = useAuth();
  const manage = can("OWNER", "MANAGER");
  const { data, error, loading, reload } = useApi<Category[]>("/api/categories");
  const [name, setName] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  async function run(fn: () => Promise<unknown>) {
    setErr("");
    setSaving(true);
    try {
      await fn();
      reload();
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title={t("Categories")} />
      <Card>
        {manage && (
          <form
            className="mb-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              run(async () => {
                await api("/api/categories", { body: { name } });
                setName("");
              });
            }}
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("New category name")}
              aria-label={t("New category name")}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
            <Button type="submit" loading={saving}>
              {t("Add")}
            </Button>
          </form>
        )}
        {err && <Alert>{err}</Alert>}
        <ErrorBox error={error} onRetry={reload} />
        {loading && !data ? (
          <Spinner />
        ) : (
          <Table head={[t("Name"), t("Products"), ""]} empty={data?.length === 0}>
            {data?.map((c) => (
              <tr key={c.id}>
                <Td>
                  {editId === c.id ? (
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      aria-label={t("Name")}
                      className="rounded border border-slate-300 px-2 py-1 text-sm"
                      autoFocus
                    />
                  ) : (
                    c.name
                  )}
                </Td>
                <Td>{d(c.productCount ?? 0)}</Td>
                <Td className="text-right">
                  {manage &&
                    (editId === c.id ? (
                      <div className="flex justify-end gap-1">
                        <Button size="sm" onClick={() => run(async () => { await api(`/api/categories/${c.id}`, { method: "PUT", body: { name: editName } }); setEditId(null); })}>
                          {t("Save")}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditId(null)}>
                          {t("Cancel")}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => { setEditId(c.id); setEditName(c.name); }}>
                          {t("Edit")}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-rose-600"
                          onClick={() => confirm(t("Delete this category? Its products are kept without a category.")) && run(() => api(`/api/categories/${c.id}`, { method: "DELETE" }))}
                        >
                          {t("Delete")}
                        </Button>
                      </div>
                    ))}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
