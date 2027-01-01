// Builds the static home site: copies src/ to dist/, fills in the site URL and gives the
// CSS and JS file names a content hash so they can be cached for a year.
// No dependencies: `npm run build` works without `npm ci`.
import { createHash } from "node:crypto";
import { cpSync, readFileSync, rmSync, writeFileSync, renameSync } from "node:fs";
import { join } from "node:path";

const root = import.meta.dirname;
const src = join(root, "src");
const dist = join(root, "dist");
const SITE_URL = (process.env.SITE_URL || "https://stocksathi-4jy0.onrender.com").replace(/\/$/, "");

rmSync(dist, { recursive: true, force: true });
cpSync(src, dist, { recursive: true });

const hashed = {};
for (const name of ["styles.css", "app.js"]) {
  const body = readFileSync(join(dist, name));
  const hash = createHash("sha256").update(body).digest("hex").slice(0, 10);
  const out = name.replace(/\.(\w+)$/, `.${hash}.$1`);
  renameSync(join(dist, name), join(dist, out));
  hashed[name] = out;
}

for (const name of ["index.html", "robots.txt", "sitemap.xml"]) {
  let text = readFileSync(join(dist, name), "utf8").replaceAll("%SITE_URL%", SITE_URL);
  if (name === "index.html") for (const [from, to] of Object.entries(hashed)) text = text.replace(`"/${from}"`, `"/${to}"`);
  writeFileSync(join(dist, name), text);
}

console.log(`Built landing/dist for ${SITE_URL}:`, Object.values(hashed).join(", "));
