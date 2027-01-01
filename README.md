# StockSathi – Inventory Management Web App

Frontend for the StockSathi inventory management system.

- **Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Backend repo:** `inventory-backend` (Express + Prisma + Neon Postgres)
- **Hosting:** Render web service (Singapore)
- **Live:** https://stocksathi-web.onrender.com

[![Watch the 4-minute guide: from the first login to selling, dues, reports and AI](public/videos/stocksathi-guide-poster.jpg)](https://stocksathi-web.onrender.com/#guide)

The picture opens the video guide on the home page (English voice, English and Bangla captions).
Both videos, the LinkedIn post and how to regenerate them: [docs/VIDEO.md](docs/VIDEO.md),
[docs/LINKEDIN-POST.md](docs/LINKEDIN-POST.md). Downloads: [release `video-v1`](https://github.com/ranastudent/inventory-frontend/releases/tag/video-v1).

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
- Web app: https://stocksathi-web.onrender.com (installable PWA)
- Android app: GitHub → Releases → `StockSathi-<version>.apk` (repository is private: log in first)

Both services are on Render's free plan and sleep after 15 minutes idle. The app wakes the backend as soon as a page opens and shows a friendly countdown; see [docs/COLD-START.md](docs/COLD-START.md).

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
