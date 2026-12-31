import { expect, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";

export const API_URL = process.env.SMOKE_API_URL ?? "https://stocksathi-api.onrender.com";

export function throwaway() {
  const id = `${Date.now().toString(36)}${randomBytes(3).toString("hex")}`;
  return {
    businessName: `Smoke Shop ${id}`,
    name: "Smoke Owner",
    email: `smoke-${id}@example.com`,
    password: `Sm0ke-${randomBytes(9).toString("base64url")}`
  };
}

/** Render free services sleep: wake the API before the UI depends on it. */
export async function wakeApi() {
  for (let i = 0; i < 8; i++) {
    try {
      const r = await fetch(`${API_URL}/health`, { signal: AbortSignal.timeout(60_000) });
      if (r.ok) return;
    } catch {
      /* retry */
    }
  }
}

export async function registerAndLogin(page: Page) {
  const acct = throwaway();
  await page.goto("/register");
  await page.getByLabel("Business name").fill(acct.businessName);
  await page.getByLabel("Your name").fill(acct.name);
  await page.getByLabel("Email").fill(acct.email);
  await page.getByLabel("Password").fill(acct.password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 120_000 });
  // Log out and back in to exercise the login form too
  await openMenuIfMobile(page);
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel("Email").fill(acct.email);
  await page.getByLabel("Password").fill(acct.password);
  await page.getByRole("button", { name: "Login" }).click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 120_000 });
  return acct;
}

export async function nav(page: Page, label: string) {
  await openMenuIfMobile(page);
  const link = page.getByRole("navigation").getByRole("link", { name: label, exact: true });
  const href = (await link.getAttribute("href")) ?? "";
  await link.click();
  await page.waitForURL((u) => u.pathname === href);
  await page.waitForLoadState("networkidle").catch(() => {});
}

export async function openMenuIfMobile(page: Page) {
  const menu = page.getByRole("button", { name: "Open menu" });
  if (await menu.isVisible()) await menu.click();
}
