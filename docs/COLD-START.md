# Render free plan: cold starts

Both services run on Render's **free** web-service plan. A free service goes to sleep after
**15 minutes without traffic** and needs roughly **30–60 seconds** to start again on the next
request.

## Backend (`stocksathi-api.onrender.com`): handled in the app

- **Ping at once.** `BackendWatcher` (mounted in `src/app/providers.tsx`, so on every page:
  login, register, the public web chat and the app) sends `GET /health` the moment the page
  loads, without auth and with `cache: "no-store"`. It does not wait for the user.
- **One shared status** (`src/lib/backend.ts`): `unknown → waking → ready`, or `down` after
  120 s. The backend counts as asleep if `/health` does not answer within 2.5 s, or answers
  502/503/504, or the network fails. While asleep it pings every 3 s (every 10 s once `down`,
  and recovers to `ready` by itself).
- **`api()`** (`src/lib/api.ts`) also moves the status to `waking` on a network error or a
  502/503/504 that is not a JSON answer from our API (the API always sends
  `{ "error": ... }`, Render's proxy does not). **GET** requests wait for `ready` and are sent
  again once; GETs made while waking are held until `ready`. **POST/PUT/DELETE are never
  resent** (we cannot know whether they arrived); they fail with a translated
  "The server is waking up. Please try again in a moment." message.
- **UI.** A small, non-blocking banner (bottom left; can be collapsed) with the sleepy
  "সাথী" mascot explains the free plan and shows a countdown from 60 s plus the elapsed time
  ("almost there…" after 60 s). Skeleton loaders (`Spinner`, `SkeletonStats`, the app's first
  load) show a one-line hint with the same countdown. If `/health` answers quickly nothing
  is shown. Animations stop with `prefers-reduced-motion`.
- **No reload.** When the backend is ready the banner closes, a "Server is ready ✓" toast
  appears, held GETs complete, `useApi` re-loads any section that failed meanwhile, and the
  auth check (`/api/auth/me`) re-runs if it had given up. A sleeping backend never logs the
  user out.
- **Login / register / demo.** Submitting while waking keeps the button in a waiting state
  with the countdown and sends the request once, automatically, when the backend is ready
  (safe: it had not been sent yet).
- When the tab comes back after more than 10 minutes hidden, the app pings `/health` again
  (the backend may have fallen asleep meanwhile).

## Frontend (`stocksathi-web.onrender.com`): cannot be handled in the app

The frontend is also a free Render web service. When *it* is asleep, the first visitor sees
**Render's own "waking up" loading page** for up to a minute before any of our code is
downloaded, so we cannot change or translate that screen. Once the frontend is up, the
backend handling above takes over.

**Fix:** the public live link is now the always-on home site (a Render Static Site, `landing/`),
which never sleeps, wakes both servers while the visitor reads, and shows our own countdown
with Sathi if they click Login or the demo too early. See [HOME-SITE.md](HOME-SITE.md).

## No keep-alive pinger, on purpose

Do **not** add a cron job or uptime monitor that pings the services all day to keep them
awake. Free instance hours are limited to **750 per workspace per month**; two services kept
awake 24/7 need about 1,490 hours, so the quota would run out mid-month and Render would
suspend the services until the next month. The only cure for cold starts is a paid instance.

## Screenshots (live site, `/health` forced to 503 in Playwright, then let through)

| | |
|---|---|
| ![](screenshots/coldstart-waking-bn-light-desktop.png) | ![](screenshots/coldstart-waking-en-dark-desktop.png) |
| ![](screenshots/coldstart-login-waiting-bn-light-desktop.png) | ![](screenshots/coldstart-ready-en-dark-desktop.png) |
| ![](screenshots/coldstart-dashboard-waking-bn-light.png) | ![](screenshots/coldstart-dashboard-ready-bn-light.png) |
| ![](screenshots/coldstart-waking-bn-dark-mobile.png) | ![](screenshots/coldstart-waking-en-light-mobile.png) |
