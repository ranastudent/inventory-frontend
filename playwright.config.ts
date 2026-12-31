import { defineConfig, devices } from "@playwright/test";

// Smoke tests against a deployed site: PLAYWRIGHT_BASE_URL=https://stocksathi-web.onrender.com npx playwright test
export default defineConfig({
  testDir: "./e2e",
  timeout: 6 * 60 * 1000,
  expect: { timeout: 60_000 },
  retries: 1,
  workers: 1,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000",
    trace: "off",
    screenshot: "only-on-failure",
    navigationTimeout: 120_000,
    actionTimeout: 60_000
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, grepInvert: /@mobile/ },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ }
  ]
});
