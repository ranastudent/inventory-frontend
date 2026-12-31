// Lists every literal t("...") key used in src/ (and nav labels) — used by tests and to find untranslated strings.
import fs from "node:fs";
import path from "node:path";

export function collectKeys(root = path.resolve(import.meta.dirname, "../src")) {
  const keys = new Set();
  const walk = (dir) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.(tsx?|mts)$/.test(f.name) && !p.endsWith("bn.ts")) {
        const s = fs.readFileSync(p, "utf8");
        for (const m of s.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) keys.add(JSON.parse(`"${m[1]}"`));
        for (const m of s.matchAll(/\blabel:\s*"((?:[^"\\]|\\.)*)"/g)) keys.add(JSON.parse(`"${m[1]}"`));
      }
    }
  };
  walk(root);
  return [...keys].sort();
}

if (process.argv[1] === import.meta.filename) {
  const { bn } = await import("../src/lib/bn.ts").catch(() => ({ bn: {} }));
  const missing = collectKeys().filter((k) => !(k in bn));
  console.log(missing.map((k) => JSON.stringify(k)).join("\n"));
  console.error(`${missing.length} missing`);
}
