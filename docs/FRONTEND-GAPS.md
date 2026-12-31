# Frontend gap audit

Compared the live backend contract (`GET /api/meta/docs`, phase 6, 250 endpoints) with the
endpoints the frontend calls. Phases 1–4 (products, stock, sales, purchases, parties,
payments, returns, reports, warehouses, transfers, couriers, chatbot, AI, plan/billing,
admin) were already covered. **Everything added in backend phases 5–6 had no UI.**

## Gaps and what was built

| Backend area | Endpoints | Built in the frontend |
| --- | --- | --- |
| Purchase orders | `/api/purchase-orders*` (create, approve, send, pdf, receive, cancel, from-reorder) | New **/purchase-orders** page: list + status filter, create (supplier/product pickers), detail with approve, send via WhatsApp/email, PDF, receive all, cancel, delete. "Draft from reorder suggestions" here and on **/reorder**. |
| Stock count (stocktake) | `/api/stock-counts*` | New **/stock-counts** page: open a count per warehouse (optional category), barcode/camera scan (+1), inline counted quantities, variance filters, finish/cancel. |
| Cashbook & day close | `/api/cash/accounts*`, `/api/cash/entries`, `/api/cash/transfer`, `/api/cash/day-close*` | New **/cashbook** page with tabs: accounts (add, manual entry, move money, default), entries (filters + totals), day close (expected vs counted, history). |
| Installments (EMI) | `/api/installments*` | New **/installments** page (due this week / active / completed / cancelled, pay, cancel, schedule). "Split into installments" from a customer's detail. |
| Coupons & loyalty | `/api/coupons*`, `/api/loyalty/*` | New **/coupons** page (coupon CRUD, loyalty settings). POS: coupon box + redeem points. Customer detail: loyalty card with owner point adjustment. |
| Price lists | `/api/price-lists*`, `/api/price-lists/quote` | New **/price-lists** page (items with min qty, customer assignment). Customer form has a price-list select; POS quotes list prices for assigned customers. |
| Barcode/shelf labels | `POST /api/labels/pdf` | New **/labels** page (layouts, options, PDF download). |
| Security / 2FA / sessions | `/api/auth/2fa/*`, `/api/auth/sessions*`, `/api/auth/password`, login challenge, logout | New **/security** page (2FA setup, recovery codes, sessions, change password). Login handles the 2FA code step. Users page: per-member devices, 2FA reset, log out everywhere. |
| Developer & backup | `/api/api-keys*`, `/api/webhooks*`, `/api/backup*` | New **/developer** page (API keys, webhooks with test/log/rotate/pause/redeliver, JSON/XLSX backup). Owner only. |
| Pharmacy mode | `/api/pharmacy/*`, `/api/prescriptions*`, medicine product fields | New **/pharmacy** page (medicine finder with alternatives, prescriptions with photo upload, expiry overview). Settings toggle for pharmacy mode + prescription enforcement; product form medicine fields; POS prescription select. Nav item shown only for pharmacy shops. |
| Advanced reports | `/api/reports/hourly`, `staff`, `margins`, `abc`, `vat` | Five new tabs on **/reports** (busy hours + heatmap, staff & commission, margins, ABC, VAT). |
| Share links | `/api/share/*` | Share button on sale and customer detail (WhatsApp, open, PDF, native share, revoke). |
| Demo shops | `POST /api/demo` | "Grocery shop demo" / "Pharmacy demo" buttons on login; demo banner in the app. |
| Registration business type | `businessType` on register | GENERAL / PHARMACY choice on register. |
| Plan features | `features` on `/api/plan` | Plan page lists included features. |
| Staff commission | `commissionPct` on users | Field in the user form. |

## Deliberately not built

- Public share endpoints `/api/p/*` — these are served by the backend's own `/view` pages.
- Cron and incoming-webhook endpoints — machine-to-machine, no UI needed.
- Demo shop types are hard-coded (grocery, pharmacy) rather than read from the API.
- Viewing an uploaded prescription image full-size is not built yet (upload works).
- The coupon/points discount shown in the POS total is a client-side estimate; the
  backend computes the final amount when the sale is saved.

## Design & UX work done alongside

- বাংলা/English switch on every page (header, login, register), saved in `localStorage`
  (`inv_lang`), sets `<html lang>`. All new strings are translated; `tests/i18n.test.ts` fails on any missing key.
- Light / Dark / System theme (`inv_theme`), inline pre-paint script (no flash), invoice and receipt print always light.
- "Sathi green" identity (emerald→teal, amber accents, glass header) as theme tokens.
- Motion: page transitions, staggered entrances, hover/press, skeletons, count-up stats, toasts — all off under `prefers-reduced-motion`.
- Original mascot "Sathi" (a cardboard-box shopkeeper, inline SVG) on login/register, empty states, loading, 404/offline, sale success (confetti) and low-stock alerts.

## Screenshots

Before/after shots from the live site are in [`docs/screenshots/`](screenshots/)
(`before-*` = the old design, `after-*` = this refresh, in light/dark, বাংলা/English, desktop and mobile;
`after-invoice-*` shows that the invoice stays light in dark mode and in print).
