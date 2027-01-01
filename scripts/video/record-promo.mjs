// Records the 4:5 LinkedIn promo on the live site (864x1080 CSS px at 1.25x = 1080x1350).
//
//   VIDEO_EMAIL=... VIDEO_PASSWORD=... node scripts/video/record-promo.mjs [--dry]
//
// Uses the demo shop left by record-guide.mjs (video-build/guide/demo-token.txt)
// for the sales screens, and the private test account for the AI answer.
// Title cards are drawn on the same origin, so the real mascot and fonts are used.
import fs from "node:fs";
import { apiLogin, studio, wakeBackend, WEB, sleep } from "./lib.mjs";

const dry = process.argv.includes("--dry");
const { VIDEO_EMAIL, VIDEO_PASSWORD } = process.env;
if (!VIDEO_EMAIL || !VIDEO_PASSWORD) throw new Error("Set VIDEO_EMAIL and VIDEO_PASSWORD (see docs/VIDEO.md)");
const demoFile = new URL("../../video-build/guide/demo-token.txt", import.meta.url);

await wakeBackend();
const aiToken = await apiLogin(VIDEO_EMAIL, VIDEO_PASSWORD);
const shopToken = fs.existsSync(demoFile) ? fs.readFileSync(demoFile, "utf8") : aiToken;
const s = await studio({ video: "promo", width: 864, height: 1080, scale: 1.25, dry });
const { page, beat, click, type, highlight, scroll } = s;
const switchAccount = (tok) => page.evaluate((t) => localStorage.setItem("inv_token", t), tok);

// Grab the real mascot drawings from the app once.
await page.goto(WEB + "/login");
await page.getByRole("button", { name: /Grocery shop demo/ }).waitFor();
const mascot = await page.locator("svg[data-mood]").first().evaluate((el) => el.outerHTML).catch(() => "");

/** Replaces the page body with a title card, keeping the app's own styles. */
async function card(html) {
  await page.evaluate(
    ([html, mascot]) => {
      document.body.innerHTML = `<div class="promo-card">${html.replace("{{mascot}}", mascot)}</div>`;
      const st = document.createElement("style");
      st.textContent = `
      .promo-card{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:56px;
        background:radial-gradient(circle at 15% 10%,#a7f3d0 0,transparent 45%),radial-gradient(circle at 90% 85%,#fde68a 0,transparent 45%),#f0fdf4;color:#0f172a;font-family:var(--font-geist-sans),system-ui,sans-serif}
      .promo-card.dark{background:radial-gradient(circle at 15% 10%,#065f46 0,transparent 50%),radial-gradient(circle at 90% 85%,#78350f 0,transparent 45%),#052e2b;color:#fff}
      .promo-card h1{font-size:64px;line-height:1.05;font-weight:800;letter-spacing:-.02em;margin:22px 0 0}
      .promo-card p{font-size:28px;color:#475569;margin:18px 0 0}
      .promo-card .g{background:linear-gradient(120deg,#059669,#0d9488 55%,#d97706);-webkit-background-clip:text;background-clip:text;color:transparent}
      .promo-card .pill{display:inline-block;margin:6px;padding:10px 18px;border-radius:999px;background:#fff;border:1px solid #d1fae5;font-size:22px;font-weight:600;color:#065f46}
      .promo-card .url{margin-top:26px;font-size:30px;font-weight:700;color:#047857}
      #__cur{display:none!important}
      .promo-card .pop{animation:fade-up .6s cubic-bezier(.2,.8,.2,1) both}
      .promo-card .d1{animation-delay:.25s}.promo-card .d2{animation-delay:.5s}.promo-card .d3{animation-delay:.75s}`;
      document.head.appendChild(st);
    },
    [html, mascot]
  );
}

await card(`<div class="pop" style="font-size:110px">📒</div><h1 class="pop d1">Still running your shop from a <span class="g">paper khata?</span></h1>`);
await sleep(300);
await s.start();

await beat("hook", async () => {}, { tail: 0.6 });

await beat("what", async () => {
  await card(`<div class="pop" style="width:220px">{{mascot}}</div><h1 class="pop d1"><span class="g">StockSathi</span></h1>
    <p class="pop d2">Free inventory, POS and due management for shops in Bangladesh</p>`);
}, { tail: 0.8 });

await switchAccount(shopToken);
await page.goto(WEB + "/pos");
await page.getByPlaceholder("Scan barcode or type product name").waitFor();

await beat("pos", async () => {
  await type(page.getByPlaceholder("Scan barcode or type product name"), "Biscuits", { delay: 30 });
  await page.keyboard.press("Enter");
  await sleep(300);
  await page.getByRole("option").first().click({ timeout: 2500 }).catch(() => {});
  await click(page.getByRole("button", { name: /^Checkout/ }));
  await page.getByRole("dialog").getByText(/Sale complete/).first().waitFor();
}, { tail: 1.2 });

await page.goto(WEB + "/dashboard");
await page.getByText(/Today's sales/i).first().waitFor();

await beat("dashboard", async () => {
  await sleep(700);
  await highlight(page.getByText(/Receivable/i).first().locator("xpath=ancestor::div[contains(@class,'rounded')][1]"), 1400);
  await scroll(520, 1300);
}, { tail: 0.9 });

await switchAccount(aiToken);
await page.goto(WEB + "/dashboard");
await page.getByText(/AI daily summary/).first().waitFor();

await beat("ai", async () => {
  await click(page.getByRole("button", { name: /assistant|AI|✨/i }).last());
  await type(page.getByPlaceholder("Type your question…"), "What sold best this week?", { delay: 28 });
  if (!dry) await page.keyboard.press("Enter");
  await page.locator("div.bg-slate-100").filter({ hasText: /\w{4}/ }).last().waitFor({ timeout: 25000 }).catch(() => {});
}, { tail: 1.6 });

await switchAccount(shopToken);
await page.goto(WEB + "/dashboard");
await page.getByText(/Today's sales/i).first().waitFor();

await beat("lang", async () => {
  await click(page.getByRole("button", { name: "বাংলায় দেখুন" }).first());
  await sleep(1500);
  await click(page.getByRole("button", { name: /Dark|ডার্ক/ }).first());
}, { tail: 1.0 });

await beat("mobile", async () => {
  await page.evaluate((web) => {
    document.body.innerHTML = `<style>#__cur{display:none!important}</style><div style="position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;
      background:radial-gradient(circle at 20% 15%,#065f46,transparent 55%),#052e2b;font-family:var(--font-geist-sans),system-ui,sans-serif;color:#fff">
      <div style="font-size:38px;font-weight:800">On any phone 📱</div>
      <div style="width:390px;height:780px;border:12px solid #0b1220;border-radius:50px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.5);background:#000">
        <iframe src="${web}/pos" style="width:390px;height:780px;border:0"></iframe></div></div>`;
  }, WEB);
  await sleep(2600);
}, { tail: 1.0 });

await beat("stack", async () => {
  await card(`<div class="pop" style="width:190px">{{mascot}}</div>
    <h1 class="pop d1"><span class="g">StockSathi</span></h1>
    <p class="pop d1" style="font-size:30px;color:#0f172a;font-weight:600">Stock, sales and dues, in one simple app.</p>
    <div class="pop d2" style="margin-top:26px">
      <span class="pill">Next.js</span><span class="pill">Express</span><span class="pill">PostgreSQL</span><span class="pill">Gemini AI</span></div>
    <div class="url pop d3">stocksathi-web.onrender.com</div>
    <p class="pop d3" style="font-size:22px;margin-top:8px">Free demo shop · Bangla &amp; English · Android app</p>`);
}, { tail: 4.0 });

console.log(await s.stop());
