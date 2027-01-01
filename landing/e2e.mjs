// Browser test for the home site (run from the repo root after `npm ci`, with Playwright's Chromium):
//   cd landing && npm run build && node e2e.mjs
// Serves dist/, mocks the two Render servers (asleep, then awake) and checks the theme and
// language switches, the guide video with captions, and the waking overlay + redirect.
// Screenshots go to docs/screenshots/home-site/.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(join(import.meta.dirname, "..", "package.json"));
const { chromium, devices } = require("@playwright/test");

const PORT = 4179;
const BASE = `http://localhost:${PORT}`;
const SHOTS = join(import.meta.dirname, "..", "docs", "screenshots", "home-site");
mkdirSync(SHOTS, { recursive: true });
const WEB = "https://stocksathi-web.onrender.com";

const server = spawn(process.execPath, [join(import.meta.dirname, "serve.mjs")], { env: { ...process.env, PORT: String(PORT) }, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 600));

let failures = 0;
function check(ok, what) {
  console.log(`${ok ? "✓" : "✗"} ${what}`);
  if (!ok) failures++;
}

/** Mocks both servers: asleep (requests hang ~1.5 s then fail) until `wakeAfterMs`, then awake. */
async function mockServers(context, wakeAfterMs) {
  const t0 = Date.now();
  const awake = () => Date.now() - t0 >= wakeAfterMs;
  const log = { ping: 0, api: 0 };
  await context.route(`${WEB}/api/ping**`, async (route) => {
    log.ping++;
    if (!awake()) {
      await new Promise((r) => setTimeout(r, 1500));
      // Render's own waking page: HTML without a CORS header, so fetch() fails.
      return route.fulfill({ status: 200, contentType: "text/html", body: "<h1>Waking up</h1>" });
    }
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ web: true, api: true }) });
  });
  await context.route("https://stocksathi-api.onrender.com/health", async (route) => {
    log.api++;
    if (!awake()) {
      await new Promise((r) => setTimeout(r, 1500));
      return route.abort("timedout");
    }
    return route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
  });
  await context.route(new RegExp(`^${WEB}/(login|register)?(\\?.*)?$`), (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "<title>StockSathi app</title><h1>App page</h1>" })
  );
  return log;
}

const errorsOf = (page) => {
  const list = [];
  page.on("pageerror", (e) => list.push(String(e)));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource|CORS|ERR_|net::/.test(m.text()) && list.push(m.text()));
  return list;
};

const browser = await chromium.launch();
try {
  // ---------- desktop: content, theme, language, video ----------
  {
    const context = await browser.newContext({ viewport: { width: 1366, height: 860 }, deviceScaleFactor: 2, colorScheme: "light", locale: "en-US" });
    await mockServers(context, 0);
    const page = await context.newPage();
    const errors = errorsOf(page);
    const mp4 = [];
    page.on("request", (r) => r.url().endsWith(".mp4") && mp4.push(r.url()));
    await page.goto(BASE + "/");
    check((await page.title()).startsWith("StockSathi"), "page title");
    check((await page.locator("h1").innerText()).includes("in one simple app."), "English hero by default");
    check((await page.locator("#features-list li").count()) === 8, "8 feature cards");
    check((await page.locator("#tech-list li").count()) === 11, "11 tech stack items");
    check((await page.locator("#chapters button").count()) === 12, "12 video chapters");
    check((await page.locator('a[href="https://github.com/ranastudent/inventory-frontend/releases/latest"]').count()) >= 2, "Android app link");
    check((await page.locator('a[href$="/releases/tag/video-v1"]').count()) === 1, "video-v1 release link");
    check((await page.locator('meta[property="og:image"]').getAttribute("content")).endsWith("/videos/stocksathi-guide-poster.jpg"), "og:image is the poster");
    await page.waitForFunction(() => document.querySelector("#server-status").dataset.state === "ready");
    check((await page.locator("#server-status").innerText()).includes("ready"), "status pill says ready");
    await page.screenshot({ path: join(SHOTS, "home-light-en-desktop.png") });

    await page.click('#lang-toggle [data-lang="bn"]');
    await page.click('#theme-toggle [data-theme="dark"]');
    check((await page.locator("h1").innerText()).includes("একটি সহজ অ্যাপে"), "Bangla after the switch");
    check(await page.evaluate(() => document.documentElement.lang === "bn" && document.documentElement.classList.contains("dark")), "<html lang=bn class=dark>");
    check(await page.evaluate(() => localStorage.getItem("inv_lang") === "bn" && localStorage.getItem("inv_theme") === "dark"), "saved under the app's keys inv_lang / inv_theme");
    await page.reload();
    check(await page.evaluate(() => document.documentElement.lang === "bn" && document.documentElement.classList.contains("dark")), "choice survives a reload");
    await page.screenshot({ path: join(SHOTS, "home-dark-bn-desktop.png") });
    await page.locator("#tech").scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(SHOTS, "tech-dark-bn-desktop.png") });

    // Video: lazy, plays from a chapter, Bangla captions shown for a Bangla page
    check((await page.locator("#guide-video").getAttribute("preload")) === "none", 'video preload="none"');
    check(mp4.length === 0, "no video bytes downloaded before Play");
    await page.locator("#guide").scrollIntoViewIfNeeded();
    await page.locator("#chapters button", { hasText: "POS-এ বিক্রি" }).click();
    await page.waitForFunction(() => { const v = document.querySelector("#guide-video"); return !v.paused && v.currentTime > 87; }, null, { timeout: 20000 });
    check(true, "video plays from the “Sell at the POS” chapter");
    const tracks = await page.evaluate(() => [...document.querySelector("#guide-video").textTracks].map((t) => `${t.language}:${t.mode}`));
    check(tracks.includes("bn:showing") && tracks.includes("en:disabled"), `Bangla captions showing (${tracks.join(", ")})`);
    await page.waitForFunction(() => { const t = [...document.querySelector("#guide-video").textTracks].find((x) => x.language === "bn"); return t && t.activeCues && t.activeCues.length > 0; }, null, { timeout: 10000 });
    check(true, "a Bangla caption cue is on screen");
    check((await page.locator("#chapters button[aria-current]").innerText()).includes("POS"), "current chapter highlighted");
    await page.waitForTimeout(1200);
    await page.locator("#guide").screenshot({ path: join(SHOTS, "video-captions-bn-dark-desktop.png") });
    await page.click('#lang-toggle [data-lang="en"]');
    const tracksEn = await page.evaluate(() => [...document.querySelector("#guide-video").textTracks].map((t) => `${t.language}:${t.mode}`));
    check(tracksEn.includes("en:showing"), "English captions after switching to English");
    check(errors.length === 0, `no page errors ${errors.join(" | ")}`);
    await context.close();
  }

  // ---------- servers already awake: links go straight to the app ----------
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await mockServers(context, 0);
    const page = await context.newPage();
    await page.goto(BASE + "/");
    await page.waitForFunction(() => document.querySelector("#server-status").dataset.state === "ready");
    await Promise.all([page.waitForURL(`${WEB}/login**`), page.locator(".hero .btn-link").click()]);
    const u = new URL(page.url());
    check(u.pathname === "/login" && u.searchParams.get("lang") && u.searchParams.get("theme"), `awake: Login opens the app directly (${page.url()})`);
    await context.close();
  }

  // ---------- servers asleep: overlay, countdown, then redirect ----------
  for (const [name, opts] of [
    ["desktop", { viewport: { width: 1366, height: 860 }, deviceScaleFactor: 2, colorScheme: "light" }],
    ["mobile", { ...devices["iPhone 13"], colorScheme: "dark" }]
  ]) {
    const context = await browser.newContext(opts);
    await context.addInitScript(() => { if (!sessionStorage.getItem("seeded")) { localStorage.setItem("inv_lang", "bn"); sessionStorage.setItem("seeded", "1"); } });
    const log = await mockServers(context, 9000);
    const page = await context.newPage();
    const errors = errorsOf(page);
    await page.goto(BASE + "/");
    if (name === "mobile") await page.screenshot({ path: join(SHOTS, "home-dark-bn-mobile.png") });
    check((await page.locator("#server-status").getAttribute("data-state")) === "waking", `${name}: status pill shows waking`);
    await page.locator(".hero [data-go=demo]").click();
    const dialog = page.locator("dialog#wake");
    check(await dialog.evaluate((d) => d.open), `${name}: waking overlay opens for “Try the demo shop”`);
    check((await page.locator("#wake-mascot svg").getAttribute("data-mood")) === "sleepy", `${name}: Sathi yawns first`);
    check((await dialog.innerText()).includes("১৫ মিনিট"), `${name}: Bangla explanation about Render's free plan`);
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(SHOTS, `waking-sleepy-bn-${name}.png`) });
    await page.waitForTimeout(3000);
    check((await page.locator("#wake-mascot svg").getAttribute("data-mood")) === "think", `${name}: then wakes up (thinking)`);
    const count = await page.locator("#wake-count").innerText();
    check(/^[০-৯]+$/.test(count) && count !== "৬০", `${name}: countdown running in Bangla digits (${count})`);
    check((await page.locator("#wake-elapsed").innerText()).includes("পার হয়েছে"), `${name}: elapsed time shown`);
    check((await page.locator("#wake-go").getAttribute("href")).includes("demo=general"), `${name}: “Go anyway” points to the demo`);
    await page.screenshot({ path: join(SHOTS, `waking-countdown-bn-${name}.png`) });

    // Cancel, then ask again: still waiting
    await page.click("#wake-cancel");
    check(!(await dialog.evaluate((d) => d.open)), `${name}: Cancel closes the overlay`);
    await page.locator(".hero [data-go=demo]").click();

    const nav = page.waitForURL(`${WEB}/login**`, { timeout: 30000 });
    await page.waitForFunction(() => document.querySelector("dialog#wake").dataset.state === "ready", null, { timeout: 30000 });
    check((await page.locator("#wake-mascot svg").getAttribute("data-mood")) === "celebrate", `${name}: Sathi celebrates when ready`);
    await page.screenshot({ path: join(SHOTS, `waking-ready-bn-${name}.png`), timeout: 2000 }).catch(() => console.log(`  (${name}: ready screenshot skipped, the redirect came first)`));
    await nav;
    const u = new URL(page.url());
    check(u.pathname === "/login" && u.searchParams.get("demo") === "general" && u.searchParams.get("lang") === "bn", `${name}: redirected to ${page.url()}`);
    check(log.ping > 1 && log.api > 1, `${name}: kept polling while asleep (ping ${log.ping}×, api ${log.api}×)`);
    check(errors.length === 0, `${name}: no page errors ${errors.join(" | ")}`);
    await context.close();
  }

  // ---------- reduced motion ----------
  {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
    await mockServers(context, 0);
    const page = await context.newPage();
    await page.goto(BASE + "/");
    const dur = await page.evaluate(() => getComputedStyle(document.querySelector(".m-bob")).animationDuration);
    check(dur === "1e-05s" || dur === "0.00001s" || parseFloat(dur) < 0.001, `reduced motion stops the mascot animation (${dur})`);
    await context.close();
  }
} finally {
  await browser.close();
  server.kill();
}

console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
