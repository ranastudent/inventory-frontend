import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { HELP_DIR, LANGS, LIMITS, combined, combinedPath, passageCount, topicFiles } from "../scripts/help-guide.mjs";

const read = (lang: string, f: string) => readFileSync(path.join(HELP_DIR, lang, f), "utf8");
const headings = (text: string) => text.split("\n").filter((l) => /^#{1,2} /.test(l)).length;

describe("user guide (docs/help)", () => {
  it("has the same topic files in Bangla and English", () => {
    expect(topicFiles("bn").length).toBeGreaterThan(10);
    expect(topicFiles("bn")).toEqual(topicFiles("en"));
  });

  it("keeps the same sections and number of FAQ entries in both languages", () => {
    for (const f of topicFiles("en")) {
      const en = read("en", f);
      const bn = read("bn", f);
      expect({ f, h: headings(bn) }).toEqual({ f, h: headings(en) });
      const qEn = en.match(/^\*\*Q: /gm)?.length ?? 0;
      const qBn = bn.match(/^\*\*প্রশ্ন: /gm)?.length ?? 0;
      expect({ f, q: qBn }).toEqual({ f, q: qEn });
      expect(qEn).toBeGreaterThan(0);
    }
  });

  it("has no unfilled {placeholders}", () => {
    for (const lang of LANGS) for (const f of topicFiles(lang)) expect({ f, m: read(lang, f).match(/\{[a-z]+\}/g) }).toEqual({ f, m: null });
  });

  it("has up-to-date combined files that fit one support-agent document each", () => {
    for (const lang of LANGS) {
      const text = combined(lang);
      expect(existsSync(combinedPath(lang))).toBe(true);
      // If this fails, run: node scripts/help-guide.mjs
      expect(readFileSync(combinedPath(lang), "utf8") === text).toBe(true);
      expect(passageCount(text)).toBeLessThanOrEqual(LIMITS.MAX_PASSAGES);
      expect(Buffer.byteLength(text)).toBeLessThanOrEqual(LIMITS.MAX_BYTES);
    }
  });
});
