"use client";

import { useState } from "react";
import { downloadApi } from "@/lib/api";
import { downloadCsv } from "@/lib/download";
import { exportPdf } from "@/lib/export";
import { errorMessage } from "@/lib/hooks";
import { useT } from "@/lib/i18n";
import { Button } from "./ui";

type Rows = { head: string[]; rows: (string | number | null | undefined)[][] };

/**
 * CSV + PDF export. With `server`, files come from the API's export endpoint
 * (GET /api/export/reports/:name?format=csv|pdf); otherwise they are built in the browser.
 */
export function ExportButtons({
  filename,
  title,
  build,
  server
}: {
  filename: string;
  title: string;
  build?: () => Rows;
  server?: { name: string; query?: Record<string, string | number | undefined> };
}) {
  const t = useT();
  const [busy, setBusy] = useState<"" | "csv" | "pdf">("");
  const [err, setErr] = useState("");

  const run = async (format: "csv" | "pdf") => {
    setErr("");
    if (server) {
      setBusy(format);
      try {
        await downloadApi(`/api/export/reports/${server.name}`, { ...server.query, format }, `${filename}.${format}`);
      } catch (e) {
        setErr(errorMessage(e));
      } finally {
        setBusy("");
      }
      return;
    }
    if (!build) return;
    const { head, rows } = build();
    if (format === "csv") downloadCsv(`${filename}.csv`, [head, ...rows]);
    else exportPdf(title, head, rows);
  };

  return (
    <div className="flex items-center gap-1" title={t("Export")}>
      <Button size="sm" variant="secondary" loading={busy === "csv"} onClick={() => run("csv")}>
        CSV
      </Button>
      <Button size="sm" variant="secondary" loading={busy === "pdf"} onClick={() => run("pdf")}>
        PDF
      </Button>
      {err && <span className="text-xs text-rose-600">{err}</span>}
    </div>
  );
}
