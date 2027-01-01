# StockSathi user guide (Bengali + English)

End-user guide for shop owners and staff, written from the app's real behaviour and its exact UI labels
(English keys in the code, Bangla from `src/lib/bn.ts`). It is meant to be read by people and quoted by the
support agent (RAG), so every paragraph stands on its own and repeats the key noun instead of "it".

## Files

| Path | What |
| --- | --- |
| `bn/NN-topic.md` | Bangla, one file per topic (FAQ entries include Banglish variants, e.g. "ferot kivabe nibo") |
| `en/NN-topic.md` | English, the same files with the same sections and FAQ count |
| `StockSathi-Guide-bn.md` | All Bangla topics in one file: **upload this** |
| `StockSathi-Guide-en.md` | All English topics in one file: **upload this** |

Topics: 01 getting started · 02 products, categories, import, labels · 03 batches, expiry, serial/IMEI ·
04 purchases, suppliers, purchase orders, memo scan · 05 sales, POS, invoices, voice sale, returns ·
06 customers, dues, reminders, installments · 07 coupons, loyalty, price lists · 08 warehouses, transfers ·
09 stock count · 10 cashbook, day close, expenses · 11 reports, exports · 12 AI features · 13 chatbot, courier ·
14 users, roles, security, alerts, activity · 15 plans, limits · 16 pharmacy · 17 phone app (PWA, Android) ·
18 API keys, webhooks, backup · 19 troubleshooting.

The combined files are generated. Do not edit them by hand.

## Upload to the support agent

1. Log in to the support agent: https://ai-support-agent-web.onrender.com
2. Open **Documents**.
3. Upload `docs/help/StockSathi-Guide-bn.md` and `docs/help/StockSathi-Guide-en.md`
   (download them from GitHub: open the file → "Download raw file").
4. Wait until both documents show as ready. Then ask a test question in the chat widget, e.g.
   "বাকিতে বিক্রি কীভাবে করব?" and "How do I take a return?".

Upload the two combined files, not the 38 topic files: the agent accepts at most 20 documents, 10 MB per file
and 300 passages per document (`.md`, `.txt`, `.pdf`, `.csv`). `node scripts/help-guide.mjs` prints the
estimated passage count with the same rules the agent uses (Bangla is about 155, English about 88).

## Keeping the guide in sync

When a feature, label, limit or message changes:

1. Change the topic file in **both** `bn/` and `en/` (same section, same FAQ). Take labels from the code:
   the English key in `t("…")` and its Bangla value in `src/lib/bn.ts`. Never invent features, numbers,
   prices or contact details.
2. Rebuild the combined files: `node scripts/help-guide.mjs`
3. `npm test` checks that both languages have the same files, sections and FAQ count, no `{placeholders}`,
   and that the combined files are up to date and within the agent's limits.
4. In the support agent's **Documents** page, delete the old guide and upload the new combined file(s).

Plan prices and limits in chapter 15 were copied from the live `/api/plans` in January 2027; update them if
the backend's plans change.
