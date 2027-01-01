# StockSathi: Inventory Management for Bangladeshi Shops (Web App)

[![CI](https://github.com/ranastudent/inventory-frontend/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ranastudent/inventory-frontend/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![PWA + Android](https://img.shields.io/badge/PWA-Android_APK-3DDC84?logo=android&logoColor=white)

StockSathi is a multi-tenant inventory, POS and accounting app for small shops and pharmacies in Bangladesh. It works in Bangla and English and runs on a phone, a computer or as an installed Android app.

**[Live: home page](https://stocksathi-4jy0.onrender.com)** · [Open the app](https://stocksathi-web.onrender.com) · [Try a demo shop](https://stocksathi-web.onrender.com/login?demo=general) · [Android APK](https://github.com/ranastudent/inventory-frontend/releases/latest) · [Backend repository](https://github.com/ranastudent/inventory-backend)

[![Watch the 4-minute guide: from the first login to selling, dues, reports and AI](public/videos/stocksathi-guide-poster.jpg)](https://stocksathi-4jy0.onrender.com/#guide)

The picture opens the video guide on the always-on home page. It has an English voice-over with English and Bangla captions.

> The home page is a Render Static Site and opens instantly. The app and API run on Render's free plan, which sleeps when idle: the home page wakes both in the background and shows a countdown if you click Login or the demo before they are ready ([docs/HOME-SITE.md](docs/HOME-SITE.md)).

## Highlights

- **Sell fast:** POS with a barcode scanner or the phone camera, cash and change, receipts, A4 or 80 mm invoices, coupons, loyalty points, price lists, instalments and Bangla voice sales ("রহিমকে দুই কেজি চিনি বাকিতে").
- **Stock you can trust:** products, variants, batches and expiry (FEFO), serial/IMEI with warranty check, multiple warehouses and transfers, stock count with a scanner, CSV/Excel import and barcode labels.
- **Money:** purchases and purchase orders, supplier and customer ledgers, dues (baki) and SMS reminders, cashbook and day close, expenses, profit and loss.
- **Reports:** dashboard, sales, stock, profit margin, ABC analysis, VAT, staff commission, busy hours, CSV and PDF export (with Bangla text).
- **AI on the free Gemini API:** an AI assistant that can look up the shop's data, a daily summary, reorder suggestions, demand forecast, and memo photo scanning that drafts a purchase.
- **For the customer side:** a website, Messenger and WhatsApp chatbot that answers prices and stock from live data, plus Steadfast and Pathao courier booking.
- **Business and security:** owner, manager and staff roles (staff never see cost or profit), two-step login, Sign in with Google, device sessions, API keys, webhooks and backups, and FREE/BASIC/PRO plans with a super-admin panel.
- **Made for the people who use it:** Bangla and English, light, dark and system themes, an animated mascot "Sathi" (সাথী), pharmacy mode, an in-app help desk, a public landing page, a PWA that opens offline, and a signed Android app.

## Screenshots

| Dashboard (dark, Bangla) | POS on a phone |
|---|---|
| ![Dashboard in dark mode, Bangla](https://raw.githubusercontent.com/ranastudent/inventory-frontend/main/docs/screenshots/after-dashboard-dark-bn.png) | ![POS on a phone](https://raw.githubusercontent.com/ranastudent/inventory-frontend/main/docs/screenshots/after-pos-light-bn-mobile.png) |
| **Reports** | **Home page with the video guide** |
| ![Reports](https://raw.githubusercontent.com/ranastudent/inventory-frontend/main/docs/screenshots/after-reports-dark-bn.png) | ![Home page](https://raw.githubusercontent.com/ranastudent/inventory-frontend/main/docs/screenshots/video/home-desktop.png) |
| **Sign in with Google** | **Server wake-up countdown** |
| ![Login with Google](https://raw.githubusercontent.com/ranastudent/inventory-frontend/main/docs/screenshots/google-signin/login-light-en-desktop.png) | ![Wake-up banner](https://raw.githubusercontent.com/ranastudent/inventory-frontend/main/docs/screenshots/coldstart-waking-en-dark-desktop.png) |

## Architecture

```mermaid
flowchart LR
  U[Shop owner or staff<br/>browser, PWA or Android app] --> W[Next.js web app<br/>Render]
  W -- "REST + JWT" --> A[Express API<br/>Render]
  A --> D[(PostgreSQL<br/>Neon)]
  A --> G[Gemini AI]
  A --> X[SMS, courier,<br/>Messenger, WhatsApp]
  C[GitHub Actions] -- "tests pass" --> W
  C -- "tests pass" --> A
  C -- "daily jobs" --> A
```

- Every push runs lint, type checks, unit tests and a production build. Render deploys only after those checks pass, so a broken commit never replaces the running site.
- Both services are on free plans. Scheduled jobs (daily summary, low-stock, due and expiry alerts) run from GitHub Actions instead of paid cron jobs.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Vitest and Testing Library · Playwright · ZXing barcode scanning · Google Identity Services · Bubblewrap (Android TWA) · GitHub Actions · Render

## Author

**Reduanul Islam** ([@ranastudent](https://github.com/ranastudent)): design, frontend, backend and deployment.

---

## Developer notes

## Local setup
```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=<backend url>
npm install
npm run dev                  # http://localhost:3000
```

## Environment variables
| Variable | Needed | What it does |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | yes | URL of the inventory-backend API |
| `NEXT_PUBLIC_SUPPORT_WIDGET_SRC` | optional | `src` of the support agent's `embed.js` (e.g. `https://ai-support-agent-web.onrender.com/embed.js`) |
| `NEXT_PUBLIC_SUPPORT_WIDGET_KEY` | optional | the widget's public `data-key` (`w_...`) from the support agent's "Chat widget" page |
| `NEXT_PUBLIC_SUPPORT_WIDGET_COLOR` | optional | `data-color` of the chat, `#rrggbb` |

`NEXT_PUBLIC_*` values are built into the pages, so a change needs a new deploy.

### In-app Help (support agent)
Logged-in users get a **Help / সাহায্য** button in the header (and in the mobile menu). It opens the
owner's own AI support agent (`ranastudent/ai-support-agent-frontend`), which answers from the user guide
in [`docs/help/`](docs/help/README.md). The widget script is loaded only on the first click, never on page load;
its own round launcher is hidden (the chat keeps its close button) and it follows the app's light/dark theme.
The widget has no language option: the agent answers in the language the user writes in.
When `..._SRC` or `..._KEY` is empty the button is not shown at all. The app sends no Content-Security-Policy
header today; if one is added later, allow the widget origin in `script-src` and `frame-src` (and nothing wider).
Setup steps for the owner: [`docs/USER-TODO.md`](docs/USER-TODO.md) §5.

## Quality gates
- `npm run check` = lint + typecheck + tests (also a git **pre-push hook**)
- GitHub Actions runs lint, typecheck, tests and a production build on every push.
- Render auto-deploys **only after CI checks pass**.

See the backend README for the phase roadmap.

## Live
- Home page (always on): https://stocksathi-4jy0.onrender.com, built from [`landing/`](landing/), see [docs/HOME-SITE.md](docs/HOME-SITE.md)
- Open the app: https://stocksathi-web.onrender.com (installable PWA)
- Android app: GitHub → Releases → `StockSathi-<version>.apk` 

Both app services are on Render's free plan and sleep after 15 minutes idle. The home page wakes them while you read; the app also wakes the backend as soon as a page opens and shows a friendly countdown; see [docs/COLD-START.md](docs/COLD-START.md).

## What is built (by phase)
| Phase | Pages / features |
|---|---|
| 1 | Login/register, dashboard, products (+ stock adjust, history), categories, suppliers, customers (ledgers), purchases, sales with invoices (A4/80 mm print), payments & due, reports, users, activity log |
| 2 | POS (barcode wedge + camera scan, cash/change, receipt), sale/purchase returns, expenses, P&L, CSV/PDF exports, business settings, Bangla/English UI, AI assistant, AI daily summary, reorder suggestions → draft purchase |
| 3 | Warehouse/branch selector, warehouses, stock transfers, batches & expiry (near-expiry list), variants, serial/IMEI tracking & warranty check, alerts, SMS due reminders & thresholds, AI memo scan → draft purchase, CSV/Excel import wizard |
| 4 | Subscription plan & usage, super admin, Steadfast/Pathao courier booking & tracking, chatbot settings/inbox/chat orders + public web chat (`/webchat/<key>`), Bangla voice sales in POS, demand forecast |
| 5 | PWA (manifest, maskable icons, service worker, offline page), Android TWA (`android/`, `.github/workflows/android.yml`) with emulator test and GitHub Release |

## Tests
- Unit/component: `npm test` (Vitest)
- End-to-end smoke tests (Playwright, `e2e/`), one per phase, each registering a throwaway business:
  `PLAYWRIGHT_BASE_URL=https://stocksathi-web.onrender.com npx playwright test`
  (also runnable from GitHub Actions → "Live smoke test").

## Android app
`Actions → Android APK → Run workflow` (optionally with a release tag such as `v1.0.1`) builds the TWA with
Bubblewrap from the live manifest, signs it, installs and launches it on an Android emulator (screenshot,
UI dump and logcat are uploaded as artifacts) and publishes the release. Signing secrets: see `docs/USER-TODO.md`.

## User guide (help desk knowledge base)
Bengali and English guides for shop owners and staff are in [`docs/help/`](docs/help/README.md): one file per topic
plus a combined file per language for uploading to the support agent. Update them when a feature changes.

## Things only the owner can do
See [`docs/USER-TODO.md`](docs/USER-TODO.md).
