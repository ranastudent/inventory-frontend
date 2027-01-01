#!/usr/bin/env node
/**
 * Builds the combined user guides from the topic files and checks that each one fits the
 * support agent's document limits.
 *
 *   node scripts/help-guide.mjs          write docs/help/StockSathi-Guide-{bn,en}.md
 *   node scripts/help-guide.mjs --check  fail if a combined file is out of date or too big
 *
 * The support agent (ranastudent/ai-support-agent-backend, src/documents/passages.ts) splits a
 * document into passages of at most 450 estimated tokens and refuses more than 300 passages,
 * and files over 10 MB. Its token estimate: 1 per 4 Latin characters, 1 per 2 Bengali ones.
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const HELP_DIR = path.join(ROOT, "docs", "help");
export const LANGS = ["bn", "en"];
const MAX_TOKENS = 450;
const MAX_PASSAGES = 300;
const MAX_BYTES = 10 * 1024 * 1024;

const TITLE = {
  bn: "StockSathi ব্যবহার নির্দেশিকা (সম্পূর্ণ)",
  en: "StockSathi User Guide (complete)"
};
const NOTE = {
  bn: "এই ফাইলটি docs/help/bn/ ফোল্ডারের টপিক ফাইলগুলো জুড়ে তৈরি। এখানে সরাসরি এডিট করবেন না; টপিক ফাইল বদলে `node scripts/help-guide.mjs` চালান।",
  en: "This file is built from the topic files in docs/help/en/. Do not edit it directly; change a topic file and run `node scripts/help-guide.mjs`."
};

export function topicFiles(lang) {
  return readdirSync(path.join(HELP_DIR, lang))
    .filter((f) => /^\d\d-.+\.md$/.test(f))
    .sort();
}

export function combined(lang) {
  const parts = topicFiles(lang).map((f) => readFileSync(path.join(HELP_DIR, lang, f), "utf8").trim());
  return `# ${TITLE[lang]}\n\n<!-- ${NOTE[lang]} -->\n\n${parts.join("\n\n---\n\n")}\n`;
}

export const combinedPath = (lang) => path.join(HELP_DIR, `StockSathi-Guide-${lang}.md`);

// --- The agent's passage estimate (same rules as passages.ts) ---
export function countTokens(text) {
  const other = text.match(/[\u0250-\u{10FFFF}]/gu)?.length ?? 0;
  return (text.length - other) / 4 + other / 2;
}
const SPLITS = [
  { at: /\n{2,}/, joiner: "\n\n" },
  { at: /(?<=[.!?।])\s+/, joiner: " " },
  { at: /\s+/, joiner: " " }
];
function join(parts, joiner) {
  const out = [];
  let cur = [];
  let tokens = 0;
  for (const p of parts) {
    const add = countTokens(p);
    if (cur.length && tokens + countTokens(joiner) + add > MAX_TOKENS) {
      out.push(cur.join(joiner));
      cur = [];
      tokens = 0;
    }
    tokens += add + (cur.length ? countTokens(joiner) : 0);
    cur.push(p);
  }
  if (cur.length) out.push(cur.join(joiner));
  return out;
}
function split(text, level = 0) {
  if (!text) return [];
  if (countTokens(text) <= MAX_TOKENS) return [text];
  const rule = SPLITS[level];
  if (!rule) return [text];
  return join(text.split(rule.at).flatMap((p) => split(p, level + 1)), rule.joiner);
}
export function passageCount(text) {
  const clean = text
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return split(clean).length;
}
export const LIMITS = { MAX_PASSAGES, MAX_BYTES };

function main() {
  const check = process.argv.includes("--check");
  let ok = true;
  const a = topicFiles("bn").join(",");
  const b = topicFiles("en").join(",");
  if (a !== b) {
    console.error(`Topic files differ between bn and en:\n bn: ${a}\n en: ${b}`);
    ok = false;
  }
  for (const lang of LANGS) {
    const text = combined(lang);
    const passages = passageCount(text);
    const bytes = Buffer.byteLength(text);
    console.log(`${lang}: ${topicFiles(lang).length} topics, ${bytes} bytes, ~${passages} passages (limit ${MAX_PASSAGES})`);
    if (passages > MAX_PASSAGES || bytes > MAX_BYTES) {
      console.error(`${lang}: too big for one support-agent document`);
      ok = false;
    }
    const file = combinedPath(lang);
    if (check) {
      if (!existsSync(file) || readFileSync(file, "utf8") !== text) {
        console.error(`${path.relative(ROOT, file)} is out of date: run node scripts/help-guide.mjs`);
        ok = false;
      }
    } else writeFileSync(file, text);
  }
  if (!ok) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
