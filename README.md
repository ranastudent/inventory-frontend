# StockSathi – Inventory Management Web App

Frontend for the StockSathi inventory management system.

- **Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Backend repo:** `inventory-backend` (Express + Prisma + Neon Postgres)
- **Hosting:** Render web service (Singapore)

## Local setup
```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=<backend url>
npm install
npm run dev                  # http://localhost:3000
```

## Quality gates
- `npm run check` = lint + typecheck + tests (also a git **pre-push hook**)
- GitHub Actions runs lint, typecheck, tests and a production build on every push.
- Render auto-deploys **only after CI checks pass**.

See the backend README for the phase roadmap.
