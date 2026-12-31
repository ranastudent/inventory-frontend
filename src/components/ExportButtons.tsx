"use client";

import { downloadCsv } from "@/lib/download";
import { exportPdf } from "@/lib/export";
import { useT } from "@/lib/i18n";
import { Button } from "./ui";

/** CSV + PDF export for any table. `build` is called on click so it always exports current data. */
export function ExportButtons({ filename, title, build }: { filename: string; title: string; build: () => { head: string[]; rows: (string | number | null | undefined)[][] } }) {
  const t = useT();
  return (
    <div className="flex gap-1">
      <Button
        size="sm"
        variant="secondary"
        onClick={() => {
          const { head, rows } = build();
          downloadCsv(`${filename}.csv`, [head, ...rows]);
        }}
      >
        CSV
      </Button>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => {
          const { head, rows } = build();
          exportPdf(title, head, rows);
        }}
      >
        PDF
      </Button>
      <span className="sr-only">{t("Export")}</span>
    </div>
  );
}
