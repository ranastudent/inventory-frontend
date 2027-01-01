# StockSathi home site

The always-on home page (Render **Static Site**, never sleeps). It explains StockSathi, plays the
guide video, and wakes the app (`stocksathi-web`) and the API while the visitor reads. Full
details: [`docs/HOME-SITE.md`](../docs/HOME-SITE.md).

```
src/index.html   page (English text, data-i18n keys)
src/app.js       Bangla text, theme/language, video, server wake-up + waiting dialog
src/styles.css   styles (brand colours and mascot motion from the app)
src/videos/      guide video, poster, en/bn captions (copies of ../public/videos)
build.mjs        src/ → dist/ (hashes CSS/JS names, fills in SITE_URL), no dependencies
check.mjs        asset paths, links, translations, chapters, size budget (CI)
serve.mjs        local static server;  e2e.mjs  Playwright test with mocked servers
```

Render: root directory `landing`, build command `npm run build`, publish directory `dist`.

```bash
npm ci && npm run build && npm run check   # build and check
npm run serve                              # http://localhost:4173
```
