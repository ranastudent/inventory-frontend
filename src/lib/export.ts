/**
 * "PDF" export: opens a print-ready page so the browser's "Save as PDF" produces the file.
 * Using the browser keeps Bangla text shaped correctly (PDF libraries need embedded Bangla fonts).
 */
export function exportPdf(title: string, head: string[], rows: (string | number | null | undefined)[][], subtitle?: string) {
  const esc = (v: unknown) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
body{font-family:"Noto Sans Bengali","Segoe UI",system-ui,sans-serif;margin:24px;color:#0f172a}
h1{font-size:18px;margin:0 0 4px} p{margin:0 0 12px;color:#475569;font-size:12px}
table{width:100%;border-collapse:collapse;font-size:12px} th,td{border:1px solid #cbd5e1;padding:4px 6px;text-align:left}
th{background:#ecfdf5} @page{size:A4;margin:12mm}
</style></head><body><h1>${esc(title)}</h1><p>${esc(subtitle ?? new Date().toLocaleString())}</p>
<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
<script>window.onload=function(){setTimeout(function(){window.print()},300)}</script></body></html>`;
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  return true;
}
