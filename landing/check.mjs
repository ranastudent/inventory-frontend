// Checks landing/dist after `npm run build`: every local asset path exists, external links
// are https and point where we expect, every text has a Bangla translation, the chapter
// list and video files match the app, and the JS/CSS stay small.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = import.meta.dirname;
const dist = join(root, "dist");
const errors = [];
const fail = (msg) => errors.push(msg);

if (!existsSync(join(dist, "index.html"))) {
  console.error("landing/dist/index.html is missing: run `npm run build` first.");
  process.exit(1);
}
const html = readFileSync(join(dist, "index.html"), "utf8");
const files = readdirSync(dist);
const cssName = files.find((f) => /^styles\.[0-9a-f]{10}\.css$/.test(f));
const jsName = files.find((f) => /^app\.[0-9a-f]{10}\.js$/.test(f));
if (!cssName || !jsName) fail("hashed styles.*.css / app.*.js not found in dist");
const css = cssName ? readFileSync(join(dist, cssName), "utf8") : "";
const js = jsName ? readFileSync(join(dist, jsName), "utf8") : "";

for (const f of ["index.html", "robots.txt", "sitemap.xml"]) {
  if (readFileSync(join(dist, f), "utf8").includes("%SITE_URL%")) fail(`${f}: %SITE_URL% was not replaced`);
}

// 1. Local paths in HTML attributes and CSS url()
const refs = new Set();
for (const m of html.matchAll(/\s(?:src|href|poster|data-src|data-poster)="([^"]+)"/g)) refs.add(m[1]);
for (const m of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) refs.add(m[1]);
const siteUrl = (/<link rel="canonical" href="([^"]+)\/"/.exec(html) || [])[1] || "";
const EXTERNAL_HOSTS = new Set(["stocksathi-web.onrender.com", "github.com", siteUrl && new URL(siteUrl).host].filter(Boolean));
for (const ref of refs) {
  if (ref.startsWith("#")) {
    if (ref.length > 1 && !html.includes(`id="${ref.slice(1)}"`)) fail(`anchor ${ref} has no matching id`);
    continue;
  }
  if (/^https?:/.test(ref)) {
    const u = new URL(ref);
    if (u.protocol !== "https:") fail(`not https: ${ref}`);
    if (!EXTERNAL_HOSTS.has(u.host)) fail(`unexpected external host: ${ref}`);
    if (u.host === siteUrl.replace(/^https:\/\//, "")) refs.add(u.pathname);
    continue;
  }
  if (!ref.startsWith("/")) { fail(`use a root-relative path: ${ref}`); continue; }
  const path = join(dist, ref === "/" ? "index.html" : ref.split(/[?#]/)[0]);
  if (!existsSync(path) || !statSync(path).isFile()) fail(`missing file for ${ref}`);
}
// og:image etc. on the site URL
for (const m of html.matchAll(/content="(https:[^"]+)"/g)) {
  const u = new URL(m[1]);
  if (siteUrl && m[1].startsWith(siteUrl) && u.pathname !== "/" && !existsSync(join(dist, u.pathname))) fail(`missing file for meta ${m[1]}`);
}
// Links that open the app must go to the app's domain
for (const m of html.matchAll(/<a [^>]*data-go="(\w+)"[^>]*>/g)) {
  const href = (/href="([^"]+)"/.exec(m[0]) || [])[1] || "";
  if (!href.startsWith("https://stocksathi-web.onrender.com/")) fail(`data-go="${m[1]}" link does not open the app: ${href}`);
}
for (const m of html.matchAll(/<a [^>]*target="_blank"[^>]*>/g)) {
  if (!m[0].includes('rel="noopener noreferrer"')) fail(`target=_blank without rel=noopener: ${m[0]}`);
}

// 2. Translations: every English text used has a Bangla entry
const bnBlock = (/var BN = \{([\s\S]*?)\n  \};/.exec(js) || [])[1] || "";
const bnKeys = new Set([...bnBlock.matchAll(/^\s*"((?:[^"\\]|\\.)*)":/gm)].map((m) => m[1]));
if (bnKeys.size < 50) fail(`Bangla dictionary not found or too small (${bnKeys.size})`);
const used = new Set();
for (const m of html.matchAll(/data-i18n="([^"]+)"/g)) used.add(m[1]);
for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) for (const pair of m[1].split(";")) used.add(pair.slice(pair.indexOf(":") + 1));
for (const m of js.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)) used.add(m[1]);
for (const name of ["FEATURES", "TECH", "CHAPTERS"]) {
  const block = (new RegExp(`var ${name} = \\[([\\s\\S]*?)\\n  \\];`).exec(js) || [])[1] || "";
  if (!block) fail(`${name} list not found in app.js`);
  for (const row of block.matchAll(/\[([^\]]+)\]/g)) {
    const strings = [...row[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
    if (name === "FEATURES") strings.slice(1).forEach((s) => used.add(s));
    if (name === "TECH") used.add(strings[1]);
    if (name === "CHAPTERS") used.add(strings[0]);
  }
}
for (const key of used) if (!bnKeys.has(key)) fail(`no Bangla text for "${key}"`);

// 3. Same chapters and video files as the app
const appChapters = join(root, "..", "src/components/landing/guide-chapters.ts");
if (existsSync(appChapters)) {
  const ts = readFileSync(appChapters, "utf8");
  const want = [...ts.matchAll(/start: ([\d.]+),\s*title: "([^"]+)"/g)].map((m) => `${m[1]}|${m[2]}`);
  const block = (/var CHAPTERS = \[([\s\S]*?)\n  \];/.exec(js) || [])[1] || "";
  const have = [...block.matchAll(/\[([\d.]+), "([^"]+)"\]/g)].map((m) => `${m[1]}|${m[2]}`);
  if (want.join() !== have.join()) fail("CHAPTERS in app.js differ from src/components/landing/guide-chapters.ts");
}
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
for (const f of ["stocksathi-guide.mp4", "stocksathi-guide-poster.jpg", "stocksathi-guide.en.vtt", "stocksathi-guide.bn.vtt"]) {
  const mine = join(dist, "videos", f);
  const app = join(root, "..", "public/videos", f);
  if (!existsSync(mine)) fail(`videos/${f} is missing`);
  else if (existsSync(app) && sha(mine) !== sha(app)) fail(`videos/${f} differs from public/videos/${f}: copy it again`);
}

// 4. Size budget (the page must stay fast on a phone)
const kb = (s) => Buffer.byteLength(s) / 1024;
if (kb(js) > 40) fail(`app.js is ${kb(js).toFixed(1)} KB (budget 40 KB)`);
if (kb(css) > 30) fail(`styles.css is ${kb(css).toFixed(1)} KB (budget 30 KB)`);
if (kb(html) > 40) fail(`index.html is ${kb(html).toFixed(1)} KB (budget 40 KB)`);

if (errors.length) {
  console.error(`landing check failed (${errors.length}):\n - ` + errors.join("\n - "));
  process.exit(1);
}
console.log(`landing check passed: ${refs.size} paths, ${used.size} texts translated, js ${kb(js).toFixed(1)} KB, css ${kb(css).toFixed(1)} KB.`);
