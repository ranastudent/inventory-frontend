"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { SecretBox, useAction } from "./kit";
import { Button, Modal } from "./ui";

interface ShareLink {
  token: string;
  url: string;
  pdfUrl?: string;
  whatsappUrl?: string;
  message?: string;
}

/** Public link for an invoice or a customer statement, with WhatsApp share and revoke. */
export function ShareButton({ kind, id }: { kind: "sales" | "customers"; id: string }) {
  const { t } = useI18n();
  const { can } = useAuth();
  const [link, setLink] = useState<ShareLink | null>(null);
  const { run, busy } = useAction();
  const open = async () => setLink((await run("share", () => api<ShareLink>(`/api/share/${kind}/${id}`, { method: "POST" }))) ?? null);
  return (
    <>
      <Button variant="secondary" loading={busy === "share"} onClick={open}>
        🔗 {kind === "sales" ? t("Share invoice") : t("Share statement")}
      </Button>
      <Modal open={!!link} onClose={() => setLink(null)} title={kind === "sales" ? t("Share invoice") : t("Share statement")}>
        {link && (
          <div className="space-y-3 text-sm">
            <p className="text-slate-600">{t("Anyone with this link can see it (no cost or profit is shown).")}</p>
            <SecretBox value={link.url} />
            <div className="flex flex-wrap gap-2">
              {link.whatsappUrl && (
                <a href={link.whatsappUrl} target="_blank" rel="noreferrer" className="press inline-flex items-center gap-1 rounded-lg bg-[#128c4b] px-3 py-2 font-medium text-white hover:brightness-110">
                  🟢 WhatsApp
                </a>
              )}
              <a href={link.url} target="_blank" rel="noreferrer" className="press rounded-lg border border-slate-300 bg-white px-3 py-2">
                {t("Open")}
              </a>
              {link.pdfUrl && (
                <a href={link.pdfUrl} target="_blank" rel="noreferrer" className="press rounded-lg border border-slate-300 bg-white px-3 py-2">
                  PDF
                </a>
              )}
              {typeof navigator !== "undefined" && "share" in navigator && (
                <Button variant="secondary" onClick={() => navigator.share({ title: "StockSathi", text: link.message, url: link.url }).catch(() => {})}>
                  📤 {t("Share…")}
                </Button>
              )}
            </div>
            {can("OWNER", "MANAGER") && (
              <button
                className="text-xs text-rose-600 hover:underline"
                onClick={async () => {
                  if (!confirm(t("Turn off this link? People who have it can no longer open it."))) return;
                  await run("revoke", () => api(`/api/share/${kind}/${id}`, { method: "DELETE" }), t("Link turned off"));
                  setLink(null);
                }}
              >
                {t("Turn off link")}
              </button>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
