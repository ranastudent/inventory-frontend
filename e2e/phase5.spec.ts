import { expect, test } from "@playwright/test";

test("phase 5: installable PWA with service worker, offline page and asset links", async ({ page, context }) => {
  await page.goto("/login");
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);

  // Fetch from the page (works behind proxies, same as a real browser)
  const info = await page.evaluate(async () => {
    const m = await (await fetch("/manifest.webmanifest")).json();
    const iconsOk = (await Promise.all(m.icons.map((i: { src: string }) => fetch(i.src).then((r) => r.ok)))).every(Boolean);
    const links = await (await fetch("/.well-known/assetlinks.json")).json();
    return { m, iconsOk, pkg: links[0].target.package_name };
  });
  expect(info.m.name).toBe("StockSathi");
  expect(info.m.theme_color).toBe("#059669");
  expect(info.m.icons.filter((i: { purpose?: string }) => i.purpose === "maskable").length).toBeGreaterThanOrEqual(2);
  expect(info.iconsOk).toBe(true);
  expect(info.pkg).toBe("com.stocksathi.app");

  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  expect(scope).toMatch(/\/$/);

  // Let the worker take control, then go offline: navigations fall back to the offline page
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.goto("/some-page-never-visited").catch(() => {});
  await expect(page.getByRole("heading", { name: /You are offline|আপনি অফলাইনে আছেন/ })).toBeVisible();
  await context.setOffline(false);
});
