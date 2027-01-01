// Records the home-page guide on the live site, one narrated beat at a time.
//
//   VIDEO_EMAIL=... VIDEO_PASSWORD=... node scripts/video/record-guide.mjs [--dry]
//
// Most of the tour runs in a fresh demo shop (invented data, deleted after a day).
// The AI beats need a real account, because the demo has AI switched off:
// VIDEO_EMAIL / VIDEO_PASSWORD name a private test account filled by
// seed-account.mjs. Its password is only sent to the API, never typed on screen.
import fs from "node:fs";
import { apiLogin, studio, wakeBackend, WEB, sleep } from "./lib.mjs";

const dry = process.argv.includes("--dry");
// --from=<beat> (test runs only) skips the beats before it and reuses the last demo shop.
const from = process.argv.find((a) => a.startsWith("--from="))?.slice(7) ?? null;
const { VIDEO_EMAIL, VIDEO_PASSWORD } = process.env;
if (!VIDEO_EMAIL || !VIDEO_PASSWORD) throw new Error("Set VIDEO_EMAIL and VIDEO_PASSWORD (see docs/VIDEO.md)");

await wakeBackend();
const aiToken = await apiLogin(VIDEO_EMAIL, VIDEO_PASSWORD);
const s = await studio({ video: "guide", dry, from });
const demoTokenFile = new URL("../../video-build/guide/demo-token.txt", import.meta.url);
const { page, beat, click, type, hover, highlight, unhighlight, scroll, moveTo } = s;
const nav = (label) => page.locator("aside nav a, nav a").filter({ hasText: new RegExp(`^\\W*${label}$`) }).first();
const sidebar = async (label) => {
  await click(nav(label));
  await page.waitForLoadState("networkidle").catch(() => {});
};

await page.goto(WEB + "/register");
await page.getByLabel("Business name").waitFor();
await sleep(1200);
await s.start();

await beat("intro", async () => {
  await sleep(600);
  await highlight(page.getByRole("heading", { name: "StockSathi" }), 0);
  await sleep(4200);
  await unhighlight();
  await hover(page.locator("img[alt], svg[role=img]").first(), 900);
});

await beat("register", async () => {
  await type(page.getByLabel("Business name"), "Padma General Store", { delay: 45 });
  await type(page.getByLabel("Your name"), "Rafiq Ahmed", { delay: 45 });
  await type(page.getByLabel("Email"), "rafiq@example.com", { delay: 40 });
  await type(page.getByLabel("Password"), "••••••••••", { delay: 30 });
  await hover(page.getByRole("button", { name: /create|register/i }).last(), 500);
});

await beat("demo", async () => {
  await click(page.getByRole("link", { name: /^login$/i }).first());
  await page.getByRole("button", { name: /Grocery shop demo/ }).waitFor();
  await highlight(page.locator("div.border-dashed").first(), 1800);
  await click(page.getByRole("button", { name: /Grocery shop demo/ }));
  await page.waitForURL(/dashboard/, { timeout: 90000 });
  await page.getByText(/Today's sales/i).first().waitFor();
  fs.writeFileSync(demoTokenFile, await page.evaluate(() => localStorage.getItem("inv_token")));
});
if (s.isSkipping()) {
  await page.evaluate((t) => localStorage.setItem("inv_token", t), fs.readFileSync(demoTokenFile, "utf8"));
  await page.goto(WEB + "/dashboard");
  await page.getByText(/Today's sales/i).first().waitFor();
}

await beat("language", async () => {
  await click(page.getByRole("button", { name: "বাংলায় দেখুন" }));
  await sleep(2600);
  await click(page.getByRole("button", { name: "Switch to English" }));
});

await beat("theme", async () => {
  await click(page.getByRole("button", { name: "Dark" }));
  await sleep(1900);
  await click(page.getByRole("button", { name: "Light" }));
  await sleep(300);
  await highlight(page.getByRole("group", { name: "Theme" }), 1200);
});

await beat("category", async () => {
  await sidebar("Categories");
  await type(page.getByPlaceholder("New category name"), "Tea & Coffee");
  await click(page.getByRole("button", { name: /^\+?\s*Add/ }).first());
  await page.getByText("Tea & Coffee").first().waitFor();
  await highlight(page.getByText("Tea & Coffee").first(), 1200);
});

await beat("product", async () => {
  await sidebar("Products");
  await click(page.getByRole("button", { name: /New product/ }));
  const dlg = page.getByRole("dialog");
  await type(dlg.getByLabel("Product name"), "Green Tea 100 g", { delay: 45 });
  await type(dlg.getByLabel("Barcode"), "8941100500123", { delay: 35 });
  await click(dlg.getByLabel("Category"));
  await dlg.getByLabel("Category").selectOption({ label: "Tea & Coffee" });
  await dlg.getByLabel("Unit").fill("pack");
  await type(dlg.getByLabel("Cost price"), "150", { delay: 60 });
  await type(dlg.getByLabel("Sale price"), "180", { delay: 60 });
  await type(dlg.getByLabel("Reorder level"), "5", { delay: 60 });
  await type(dlg.getByLabel("Opening stock"), "24", { delay: 60 });
  await highlight(dlg.getByLabel("Reorder level"), 1500);
});

await beat("product-saved", async () => {
  await click(page.getByRole("dialog").getByRole("button", { name: /^Save/ }));
  const row = page.locator("tr", { hasText: "Green Tea 100 g" }).first();
  await row.waitFor();
  await highlight(row, 1500);
});

await beat("purchase", async () => {
  await sidebar("Purchases");
  await click(page.getByRole("link", { name: /New purchase/ }).or(page.getByRole("button", { name: /New purchase/ })).first());
  await page.waitForURL(/purchases\/new/);
  await type(page.getByLabel("Supplier"), "Meghna", { delay: 70 });
  await click(page.locator("li", { hasText: "Meghna" }).first());
  await type(page.getByLabel("Search product"), "Green Tea", { delay: 60 });
  await click(page.getByRole("option", { name: /Green Tea/ }).first());
  await type(page.getByLabel("Qty").first(), "12", { delay: 90 });
  await type(page.getByLabel("Paid"), "1000", { delay: 90 });
  await highlight(page.getByText(/^Due$/).locator("..").first(), 1400);
  await click(page.getByRole("button", { name: "Save purchase" }));
  await page.waitForURL(/purchases\/(?!new)/, { timeout: 30000 });
});

await beat("pos", async () => {
  await sidebar("POS");
  await sleep(500);
  await type(page.getByPlaceholder("Scan barcode or type product name"), "8941100500123", { delay: 25 });
  await page.keyboard.press("Enter");
  await sleep(900);
  await click(page.getByRole("button", { name: /Biscuits/ }).first());
  await click(page.getByRole("button", { name: /Mustard Oil/ }).first());
  await highlight(page.getByRole("list", { name: "Cart" }), 1200);
});

await beat("checkout", async () => {
  for (const m of ["BKASH", "NAGAD", "CASH"]) await click(page.getByRole("button", { name: m, exact: true }), { ms: 420 });
  await type(page.getByLabel("Cash received"), "1000", { delay: 90 });
  await highlight(page.getByText(/Change/).locator("..").first(), 1300);
  await click(page.getByRole("button", { name: /^Checkout/ }));
  await page.getByRole("dialog").getByText(/Sale complete/).first().waitFor();
});

await beat("invoice", async () => {
  await hover(page.getByRole("button", { name: /Print receipt/ }), 500);
  await highlight(page.getByRole("button", { name: /Print receipt/ }), 700);
  await click(page.getByRole("button", { name: /^New sale$/ }));
  await sidebar("Sales");
  await click(page.getByRole("link", { name: /^INV-/ }).first());
  await click(page.getByRole("button", { name: /Share invoice/ }));
  await page.getByRole("dialog").getByText(/WhatsApp/).first().waitFor();
  await hover(page.getByRole("dialog").getByText(/WhatsApp/).first(), 450);
  await highlight(page.getByRole("dialog").getByText(/WhatsApp/).first(), 1000);
  await page.keyboard.press("Escape");
});

await beat("credit", async () => {
  await sidebar("POS");
  await type(page.getByLabel("Customer"), "Karima", { delay: 70 });
  await click(page.locator("li", { hasText: "Karima" }).first());
  await click(page.getByRole("button", { name: /Atta 2 kg/ }).first());
  await click(page.getByRole("button", { name: "DUE", exact: true }));
  await click(page.getByRole("button", { name: /^Checkout/ }));
  await page.getByRole("dialog").getByText(/Sale complete/).first().waitFor();
  await sleep(900);
  await click(page.getByRole("button", { name: /^New sale$/ }));
});

await beat("receive", async () => {
  await sidebar("Customers");
  const row = page.locator("tr, li", { hasText: "Karima Begum" }).first();
  await highlight(row, 1200);
  await click(row.getByRole("button", { name: "Receive" }));
  const dlg = page.getByRole("dialog");
  await type(dlg.getByLabel("Amount"), "500", { delay: 100 });
  await click(dlg.getByRole("button", { name: /^(Save|Receive)/ }).last());
  await dlg.waitFor({ state: "hidden" });
  await highlight(row, 1400);
});

await beat("dashboard", async () => {
  await sidebar("Dashboard");
  await page.getByText(/Today's sales/i).first().waitFor();
  const cards = page.locator("main").getByText(/Today's sales/i).first().locator("xpath=ancestor::div[contains(@class,'grid')][1]");
  await highlight(cards, 4200);
  await scroll(430, 1200);
  await sleep(600);
  await highlight(page.getByText(/Sales – last 7 days/).locator("xpath=ancestor::*[contains(@class,'rounded')][1]"), 2600);
});

await beat("reports", async () => {
  await scroll(-600, 500);
  await sidebar("Reports");
  const tab = (name) => page.getByRole("tab", { name }).or(page.getByRole("button", { name, exact: true })).first();
  await page.getByText("Daily sales").first().waitFor();
  await sleep(1400);
  await click(tab("Profit & loss"));
  await sleep(1500);
  await click(tab("Top products"));
  await sleep(1200);
  await hover(page.getByRole("button", { name: "CSV" }).first(), 500);
  await highlight(page.getByRole("button", { name: "PDF" }).first().locator(".."), 1600);
});

await beat("lowstock", async () => {
  await sidebar("Products");
  await click(page.getByLabel("Low stock only"));
  await sleep(700);
  await highlight(page.locator("table").first(), 2400);
  await click(page.getByLabel("Low stock only"));
});

// Switch to the private test account: the demo shop has AI turned off.
await page.evaluate((token) => localStorage.setItem("inv_token", token), aiToken);
await page.goto(WEB + "/dashboard");
await page.getByText(/AI daily summary/).first().waitFor();

await beat("ai", async () => {
  const card = page.getByText(/AI daily summary/).first().locator("xpath=ancestor::*[contains(@class,'rounded')][1]");
  await card.locator("p.whitespace-pre-wrap").waitFor({ timeout: 25000 }).catch(() => {});
  await highlight(card, 5200);
  if (!dry) {
    // Each visit asks the AI, and the test account has 10 requests a day.
    await sidebar("Reorder \\(AI\\)");
    await sleep(2500);
    await highlight(page.locator("main").first(), 2000);
  }
});

await beat("ai-chat", async () => {
  await click(page.getByRole("button", { name: /assistant|AI|✨/i }).last());
  const q = page.getByPlaceholder("Type your question…");
  await type(q, "Which product sold the most this week?", { delay: 35 });
  if (!dry) await page.keyboard.press("Enter");
});
// Give the answer time to appear, with the voice silent.
await page.getByText(/sold|best|most/i).last().waitFor({ timeout: 30000 }).catch(() => {});
await sleep(4500);

await beat("warehouses", async () => {
  await page.keyboard.press("Escape");
  await sidebar("Warehouses");
  await highlight(page.getByRole("button", { name: /New warehouse/ }), 1200);
  await sidebar("Stock transfers");
  await sleep(1500);
  await sidebar("Near expiry");
  await sleep(1200);
});

await beat("help", async () => {
  await hover(page.getByRole("button", { name: "Help" }).first(), 700);
  await highlight(page.getByRole("button", { name: "Help" }).first(), 1800);
  await highlight(page.locator("aside").locator("svg, img").first(), 1800);
});

await beat("install", async () => {
  // A stage on the same origin: the app in a phone frame, next to the install steps.
  await page.evaluate((web) => {
    document.open();
    document.write(`<!doctype html><html><head><meta charset="utf-8"><style>
      body{margin:0;height:100vh;display:flex;align-items:center;justify-content:center;gap:40px;font-family:Geist,system-ui,sans-serif;
        background:radial-gradient(circle at 20% 20%,#d1fae5,transparent 55%),radial-gradient(circle at 85% 80%,#fef3c7,transparent 50%),#f8fafc;color:#0f172a}
      .phone{transform:scale(.84);flex:none;width:390px;height:844px;border:14px solid #0f172a;border-radius:54px;overflow:hidden;box-shadow:0 30px 80px rgba(15,23,42,.35);background:#fff}
      iframe{width:390px;height:844px;border:0}
      h1{font-size:48px;margin:0 0 10px;background:linear-gradient(90deg,#047857,#0d9488);-webkit-background-clip:text;color:transparent}
      p{font-size:26px;color:#475569;margin:0 0 34px;max-width:620px}
      .step{display:flex;gap:18px;align-items:center;font-size:23px;margin:18px 0;background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:18px 24px;box-shadow:0 6px 20px rgba(15,23,42,.06)}
      .n{flex:none;width:44px;height:44px;border-radius:50%;background:#059669;color:#fff;display:grid;place-items:center;font-weight:700}
      img{width:84px;height:84px;border-radius:20px;margin-bottom:16px}
    </style></head><body>
      <div class="phone"><iframe src="${web}/pos"></iframe></div>
      <div><img src="/icons/icon-192.png" alt=""><h1>Install StockSathi</h1><p>Use it like an app, on your phone or your computer.</p>
      <div class="step"><span class="n">1</span>Open the browser menu ⋮</div>
      <div class="step"><span class="n">2</span>Tap “Install app” or “Add to Home screen”</div>
      <div class="step"><span class="n">3</span>Or download the Android app (APK)</div></div>
    </body></html>`);
    document.close();
  }, WEB);
  await sleep(2500);
  await highlight(page.locator(".step").nth(1), 1800);
  await highlight(page.locator(".step").nth(2), 1800);
});

await beat("outro", async () => {
  await page.goto(WEB + "/dashboard");
  await click(page.getByRole("button", { name: "Logout" }).or(page.getByText("Logout")).first());
  await page.waitForURL(/login/);
  await sleep(1500);
  await highlight(page.getByRole("link", { name: /Create an account/ }), 1800);
  await highlight(page.locator("div.border-dashed").first(), 2200);
  await moveTo(1700, 900, 800);
}, { tail: 1.2 });

console.log(await s.stop());
