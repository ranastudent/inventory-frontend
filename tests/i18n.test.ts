import { describe, expect, it } from "vitest";
import { bn, dynamicKeys } from "@/lib/bn";
import { translate } from "@/lib/i18n";
import { toBanglaDigits } from "@/lib/format";
import { collectKeys } from "../scripts/i18n-keys.mjs";

describe("i18n", () => {
  it("has a Bangla translation for every UI string used with t()", () => {
    const keys: string[] = [...collectKeys(), ...dynamicKeys];
    const missing = keys.filter((k) => !(k in bn));
    expect(missing).toEqual([]);
  });

  it("translates with interpolation and falls back to English", () => {
    expect(translate("bn", "Welcome, {name}", { name: "রহিম" })).toBe("স্বাগতম, রহিম");
    expect(translate("en", "Welcome, {name}", { name: "Rahim" })).toBe("Welcome, Rahim");
    expect(translate("bn", "Some new string")).toBe("Some new string");
  });

  it("converts digits to Bangla", () => {
    expect(toBanglaDigits("৳1,234.50")).toBe("৳১,২৩৪.৫০");
  });
});
