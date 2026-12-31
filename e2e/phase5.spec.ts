import { expect, test } from "@playwright/test";

test("phase 5: installable PWA with service worker, offline page and asset links", async ({ page, context, request }) => {
  const res = await request.get("/manifest.webmanifest");
  expect(res.ok()).toBeTruthy();
  const m = await res.json();
  expect(m.name).toBe("StockSathi");
  expect(m.theme_color).toBe("#059669");
  expect(m.icons.filter((i: { purpose?: string }) => i.purpose === "maskable").length).toBeGreaterThanOrEqual(2);
  for (const icon of m.icons) expect((await request.get(icon.src)).ok()).toBeTruthy();

  const links = await request.get("/.well-known/assetlinks.json");
  expect(links.ok()).toBeTruthy();
  expect((await links.json())[0].target.package_name).toBe("com.stocksathi.app");

  await page.goto("/login");
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);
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
