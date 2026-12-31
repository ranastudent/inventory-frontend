import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";

describe("PWA manifest", () => {
  const m = manifest();
  it("has the StockSathi name, theme colour and standalone display", () => {
    expect(m.name).toBe("StockSathi");
    expect(m.theme_color).toBe("#059669");
    expect(m.display).toBe("standalone");
    expect(m.start_url).toBe("/dashboard");
  });

  it("lists 192 and 512 icons, including maskable ones, that exist in public/", () => {
    const icons = m.icons ?? [];
    for (const size of ["192x192", "512x512"]) {
      expect(icons.some((i) => i.sizes === size && i.purpose === "maskable")).toBe(true);
      expect(icons.some((i) => i.sizes === size && i.purpose === "any")).toBe(true);
    }
    for (const i of icons) expect(existsSync(`public${i.src}`)).toBe(true);
  });
});

describe("Android asset links", () => {
  it("delegates the site to the StockSathi app with a SHA-256 fingerprint", () => {
    const links = JSON.parse(readFileSync("public/.well-known/assetlinks.json", "utf8"));
    expect(links[0].target.package_name).toBe("com.stocksathi.app");
    expect(links[0].target.sha256_cert_fingerprints[0]).toMatch(/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
    const cfg = JSON.parse(readFileSync("android/twa-config.json", "utf8"));
    expect(cfg.packageId).toBe(links[0].target.package_name);
  });

  it("service worker precaches the offline page", () => {
    const sw = readFileSync("public/sw.js", "utf8");
    expect(sw).toContain('OFFLINE_URL = "/offline"');
  });
});
