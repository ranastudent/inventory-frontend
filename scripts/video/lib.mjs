// Shared helpers for recording the live StockSathi site with Playwright.
//
// The page is captured with the Chrome DevTools screencast (sharp JPEG frames
// with timestamps) instead of Playwright's built-in video, which is blurry at
// 1080p. A fake cursor, a click ripple and a spotlight are injected so viewers
// can follow what happens. Each beat waits for its narration audio, so the
// picture and the voice stay together.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
export const WEB = process.env.WEB_URL || "https://stocksathi-web.onrender.com";
export const API = process.env.API_URL || "https://stocksathi-api.onrender.com";
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const OVERLAY = `(() => {
  if (window.__overlay) return; window.__overlay = true;
  const css = \`
  #__cur{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform;transform:translate(-200px,-200px)}
  #__cur .halo{position:absolute;left:-21px;top:-21px;width:42px;height:42px;border-radius:50%;background:rgba(250,204,21,.38);box-shadow:0 0 0 2px rgba(250,204,21,.55)}
  #__cur svg{position:absolute;left:-3px;top:-2px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}
  .__rip{position:fixed;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:3px solid #10b981;background:rgba(16,185,129,.18);pointer-events:none;z-index:2147483646;animation:__rip .65s ease-out forwards}
  @keyframes __rip{to{transform:scale(3.4);opacity:0}}
  #__hl{position:fixed;pointer-events:none;z-index:2147483645;border:3px solid #f59e0b;border-radius:14px;box-shadow:0 0 0 200vmax rgba(15,23,42,.30),0 0 26px 4px rgba(245,158,11,.75);transition:all .4s ease;opacity:0}
  ::-webkit-scrollbar{width:0!important;height:0!important}\`;
  const add = () => {
    if (document.getElementById("__cur")) return;
    const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
    const c = document.createElement("div"); c.id = "__cur";
    c.innerHTML = '<div class="halo"></div><svg width="26" height="30" viewBox="0 0 26 30"><path d="M3 2 L3 24 L9 18.5 L13 27.5 L17 25.7 L13 16.8 L21 16.8 Z" fill="#111827" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
    document.body.appendChild(c);
    const h = document.createElement("div"); h.id = "__hl"; document.body.appendChild(h);
    const p = window.__lastPos; if (p) c.style.transform = "translate(" + p[0] + "px," + p[1] + "px)";
  };
  document.addEventListener("mousemove", (e) => { window.__lastPos = [e.clientX, e.clientY]; const c = document.getElementById("__cur"); if (c) c.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)"; }, true);
  document.addEventListener("mousedown", (e) => { const r = document.createElement("div"); r.className = "__rip"; r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px"; document.body.appendChild(r); setTimeout(() => r.remove(), 700); }, true);
  window.__hl = (x, y, w, h) => { const e = document.getElementById("__hl"); if (!e) return; const p = 8; Object.assign(e.style, { left: x - p + "px", top: y - p + "px", width: w + 2 * p + "px", height: h + 2 * p + "px", opacity: "1" }); };
  window.__hlOff = () => { const e = document.getElementById("__hl"); if (e) e.style.opacity = "0"; };
  if (document.body) add(); else document.addEventListener("DOMContentLoaded", add);
  const watch = () => new MutationObserver(() => { if (document.body && !document.getElementById("__cur")) add(); }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.documentElement) watch(); else document.addEventListener("DOMContentLoaded", watch);
})();`;

/** Logs in through the API and returns the token (the password never reaches the screen). */
export async function apiLogin(email, password) {
  const res = await fetch(API + "/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
  if (!res.ok) throw new Error("login failed: " + res.status);
  return (await res.json()).token;
}

/** Wakes the Render web site and backend (the free plan sleeps after 15 minutes). */
export async function wakeBackend() {
  for (const url of [WEB + "/login", API + "/api/health"]) {
    let ok = false;
    for (let i = 0; i < 20 && !ok; i++) {
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
        ok = res.status < 500;
      } catch {}
      if (!ok) await sleep(5000);
    }
    if (!ok) throw new Error(url + " did not wake up");
  }
}

export function loadTiming(video) {
  const file = path.join(ROOT, "video-build", video, "audio", "timing.json");
  if (!fs.existsSync(file)) throw new Error("Run scripts/video/tts.py first: " + file);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/**
 * Opens a browser page and gives helpers to act on it like a person would.
 * With `dry`, no frames are kept; a screenshot is taken after each beat instead.
 */
export async function studio({ video, width = 1536, height = 864, scale = 1.25, mobile = false, dry = false, from = null, clip = "main", lang = "en", theme = "light" }) {
  // Record into a temporary folder: a failed run never replaces a good recording.
  const final = path.join(ROOT, "video-build", video, clip);
  const out = final + ".tmp";
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(path.join(out, "frames"), { recursive: true });
  const timing = loadTiming(video);
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: scale,
    isMobile: mobile,
    hasTouch: mobile,
    locale: "en-US",
    timezoneId: "Asia/Dhaka",
    colorScheme: theme
  });
  await context.addInitScript(({ lang, theme }) => {
    try {
      if (!sessionStorage.getItem("__prefs")) {
        localStorage.setItem("inv_lang", lang);
        localStorage.setItem("inv_theme", theme);
        sessionStorage.setItem("__prefs", "1");
      }
    } catch {}
  }, { lang, theme });
  await context.addInitScript(OVERLAY);
  const page = await context.newPage();
  page.setDefaultTimeout(45000);
  const problems = [];
  page.on("pageerror", (e) => problems.push("pageerror: " + e.message));
  page.on("response", (r) => {
    if (r.status() >= 400 && r.url().startsWith(API) && r.request().method() !== "GET") problems.push(`${r.status()} ${r.request().method()} ${r.url()} ${r.request().postData()?.slice(0, 300)}`);
  });

  const frames = [];
  let cdp = null;
  let t0 = null;
  const marks = [];
  let pos = [width / 2, height / 2];

  async function start() {
    if (dry) {
      t0 = Date.now() / 1000;
      return;
    }
    cdp = await context.newCDPSession(page);
    let n = 0;
    cdp.on("Page.screencastFrame", async (f) => {
      const file = `f${String(n++).padStart(6, "0")}.jpg`;
      fs.writeFileSync(path.join(out, "frames", file), Buffer.from(f.data, "base64"));
      frames.push({ t: f.metadata.timestamp, file });
      cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    });
    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: Math.round(width * scale), maxHeight: Math.round(height * scale), everyNthFrame: 1 });
    t0 = Date.now() / 1000;
    // Nudge the page so the first frame arrives at once.
    await page.mouse.move(pos[0], pos[1]);
  }

  async function stop() {
    if (cdp) {
      await sleep(400);
      await cdp.send("Page.stopScreencast").catch(() => {});
    }
    const end = Date.now() / 1000;
    fs.writeFileSync(path.join(out, "frames.json"), JSON.stringify({ t0, end, frames }, null, 0));
    fs.writeFileSync(path.join(out, "marks.json"), JSON.stringify(marks, null, 1));
    await browser.close();
    if (problems.length) console.warn("Problems seen:\n" + problems.join("\n"));
    if (problems.some((p) => /^4\d\d /.test(p) || p.startsWith("pageerror")) && !process.env.KEEP_ANYWAY) {
      console.error(`Not keeping this run (see problems above); it stays in ${out}. Set KEEP_ANYWAY=1 to keep it.`);
      process.exitCode = 1;
    } else {
      fs.rmSync(final, { recursive: true, force: true });
      fs.renameSync(out, final);
    }
    return { frames: frames.length, duration: end - t0 };
  }

  /** Smoothly moves the fake cursor to a point, with ease-in-out. */
  async function moveTo(x, y, ms = 480) {
    const [x0, y0] = pos;
    const t0 = Date.now();
    for (;;) {
      const k = Math.min(1, (Date.now() - t0) / ms);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      await page.mouse.move(x0 + (x - x0) * e, y0 + (y - y0) * e);
      if (k >= 1) break;
      await sleep(12);
    }
    pos = [x, y];
  }

  async function box(target) {
    const loc = typeof target === "string" ? page.locator(target).first() : target;
    await loc.waitFor({ state: "visible" });
    await loc.scrollIntoViewIfNeeded();
    const b = await loc.boundingBox();
    if (!b) throw new Error("no box for " + target);
    return { loc, b };
  }

  async function hover(target, ms) {
    const { b } = await box(target);
    await moveTo(b.x + b.width / 2, b.y + b.height / 2, ms);
  }

  async function click(target, { ms, pause = 120 } = {}) {
    const { b } = await box(target);
    await moveTo(b.x + Math.min(b.width / 2, 60), b.y + b.height / 2, ms);
    await sleep(pause);
    await page.mouse.down();
    await sleep(70);
    await page.mouse.up();
    await sleep(160);
  }

  async function type(target, text, { delay = 45, clear = true } = {}) {
    await click(target);
    const { loc } = await box(target);
    if (clear) await loc.fill("");
    await page.keyboard.type(text, { delay });
  }

  async function highlight(target, ms = 1600) {
    const { b } = await box(target);
    await page.evaluate(([x, y, w, h]) => window.__hl(x, y, w, h), [b.x, b.y, b.width, b.height]);
    if (ms) {
      await sleep(ms);
      await unhighlight();
    }
  }
  const unhighlight = () => page.evaluate(() => window.__hlOff()).catch(() => {});

  /** Smooth scroll of the page (or of the main column) by dy pixels. */
  async function scroll(dy, ms = 900) {
    await page.evaluate(
      ([dy, ms]) =>
        new Promise((done) => {
          const el = document.scrollingElement;
          const y0 = el.scrollTop;
          const t0 = performance.now();
          const step = (t) => {
            const k = Math.min(1, (t - t0) / ms);
            el.scrollTop = y0 + dy * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
            if (k < 1) requestAnimationFrame(step);
            else done();
          };
          requestAnimationFrame(step);
        }),
      [dy, ms]
    );
  }

  /** Runs one narrated beat: marks its start, acts, then waits for the audio to finish. */
  let skipping = !!from;
  async function beat(id, act, { tail = 0.35 } = {}) {
    const info = timing[id];
    if (!info) throw new Error("no audio for beat " + id);
    if (skipping && id === from) skipping = false;
    if (skipping) return;
    const startedAt = Date.now() / 1000;
    marks.push({ id, t: startedAt - t0, duration: info.duration });
    try {
      await act();
    } catch (e) {
      console.error(`beat ${id} failed:`, e.message, "\n" + problems.join("\n"));
      await page.screenshot({ path: path.join(out, `error-${id}.png`) });
      throw e;
    }
    const left = info.duration + tail - (Date.now() / 1000 - startedAt);
    if (left > 0) await sleep(left * 1000);
    if (dry) await page.screenshot({ path: path.join(out, `${String(marks.length).padStart(2, "0")}-${id}.png`) });
    console.log(`${id}: ${(Date.now() / 1000 - startedAt).toFixed(1)}s (audio ${info.duration}s)`);
  }

  /** Marks a silent moment (for clips cut out later by the promo). */
  function mark(id) {
    marks.push({ id, t: Date.now() / 1000 - t0, duration: 0 });
  }

  return { isSkipping: () => skipping, page, context, start, stop, beat, mark, moveTo, hover, click, type, highlight, unhighlight, scroll, sleep, out };
}
