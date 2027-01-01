# Always-on home site (`landing/`)

**Home (always on):** https://stocksathi-4jy0.onrender.com *(placeholder until the Render Static Site is created)*
**App:** https://stocksathi-web.onrender.com

## Why

The app (`stocksathi-web`) is a Render free **web service** and sleeps after 15 minutes idle.
When it is asleep, Render shows its own "waking up" page before any of our code loads, so a
visitor's first impression was a loading screen (see [COLD-START.md](COLD-START.md)).

A Render **Static Site** is free and never sleeps. The home page therefore lives there as plain
HTML/CSS/JS in `landing/`, and opens instantly. The app keeps its own domain, because the
Android TWA (`assetlinks.json`), the Google OAuth origin and the installed PWA depend on it.
Logged-out visitors who open the app's `/` still get the in-app landing page.

## How it works

1. The page loads (no framework, about 11 KB of gzipped JS) with the same content and look as the
   in-app landing page: hero, features, the 4-minute guide video with English and Bangla
   captions and chapters, screenshots, the "Built with" tech stack, the Android app, the two
   GitHub repositories and the `video-v1` release.
2. As soon as it loads it quietly wakes **both** servers, then checks every 3 s for up to 150 s:
   - `GET https://stocksathi-web.onrender.com/api/ping?api=1`: a tiny route in the Next.js app
     (`src/app/api/ping/route.ts`) with `Access-Control-Allow-Origin: *`. It only succeeds when our
     server answers (Render's waking page has no CORS header), and it also asks the API's
     `/health` server-side and returns `{ "web": true, "api": true|false }`.
   - `GET https://stocksathi-api.onrender.com/health` in `no-cors` mode: this starts the API right
     away. The answer is opaque (the API's CORS does not allow the home site), but it only arrives
     once Render has started the service, so it also counts as "API awake".
   A small pill in the corner shows "Server: waking… / ready ✓".
3. **Login, Create account, Try the demo shop, Open the app** are normal links to the app. If both
   servers are ready, a click goes straight there. Otherwise a dialog opens: Sathi yawns and then
   wakes up, a bn/en explanation of Render's free plan, a 60-second countdown, the elapsed time, a
   progress bar and the web/API status. When both are ready it shows "ready ✓" and redirects by
   itself. "Go anyway" and "Cancel" are always there.
4. Links into the app carry `?lang=bn|en&theme=light|dark|system`. The app's pre-paint script
   (`src/lib/theme.tsx`) saves them under the same keys the home site uses (`inv_lang`,
   `inv_theme`), so the visitor's choice carries over between the two domains.
   "Try the demo shop" opens `/login?demo=general`, and the login page starts the demo by itself.

No keep-alive pinger: the servers are only woken when someone opens the home page, so the
750 free instance hours a month are not used up (see COLD-START.md).

## Render Static Site settings

| Setting | Value |
|---|---|
| Repository / branch | `ranastudent/inventory-frontend`, `main` |
| Root directory | `landing` |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Auto-deploy | "After CI checks pass" (the **Home site** job in `ci.yml` builds and checks it) |
| Environment variable (optional) | `SITE_URL` = the final home URL, e.g. `https://stocksathi-4jy0.onrender.com` (used in canonical, Open Graph, sitemap; this is also the default) |
| Redirects/rewrites | none needed (one page; unknown paths may 404) |

Headers (Settings → Headers), optional but recommended:

| Path | Header | Value |
|---|---|---|
| `/*` | `X-Content-Type-Options` | `nosniff` |
| `/*` | `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `/app.*` and `/styles.*` | `Cache-Control` | `public, max-age=31536000, immutable` (file names carry a content hash) |
| `/videos/*` | `Cache-Control` | `public, max-age=604800` |

The build needs no `npm ci` (the build script has no dependencies). Because the root directory is
`landing`, pushes that touch only the Next.js app do not redeploy the home site.

## Updating it

- Text: `landing/src/index.html` (English) and the `BN` dictionary at the top of
  `landing/src/app.js` (Bangla). Features, tech stack and chapters are arrays in `app.js`.
- New guide video: copy `public/videos/*` to `landing/src/videos/` and update `CHAPTERS` in
  `app.js`. The check fails if the files or chapters differ from the app's.
- Check locally (or let CI do it):
  ```bash
  cd landing && npm ci && npm run build && npm run check
  ```
- Browser test (Playwright, from a clone with the root `npm ci` done): `node landing/e2e.mjs`
  serves `dist/`, mocks the two servers asleep and then awake, and saves screenshots to
  `docs/screenshots/home-site/`.

## Screenshots

| | |
|---|---|
| ![Home, light, English](screenshots/home-site/home-light-en-desktop.png) | ![Home, dark, Bangla](screenshots/home-site/home-dark-bn-desktop.png) |
| ![Waking, Sathi yawns](screenshots/home-site/waking-sleepy-bn-desktop.png) | ![Ready, redirecting](screenshots/home-site/waking-ready-bn-desktop.png) |
| ![Tech stack](screenshots/home-site/tech-dark-bn-desktop.png) | ![Video with chapters](screenshots/home-site/video-captions-bn-dark-desktop.png) |
| ![Mobile home](screenshots/home-site/home-dark-bn-mobile.png) | ![Mobile countdown](screenshots/home-site/waking-countdown-bn-mobile.png) |
