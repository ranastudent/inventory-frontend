import { expect, test } from "@playwright/test";
import { nav, registerAndLogin, wakeApi } from "./helpers";

test.beforeAll(wakeApi);

test("phase 2: POS, returns, expenses, P&L, exports, settings, Bangla, AI, reorder", async ({ page }) => {
  await registerAndLogin(page);
  const dialog = page.getByRole("dialog");
  const barcode = `89${Date.now()}`.slice(0, 13);

  await test.step("setup: product and supplier", async () => {
    await nav(page, "Suppliers");
    await page.getByRole("button", { name: "+ New supplier" }).click();
    await dialog.getByLabel("Name").fill("Meghna Distributors");
    await dialog.getByLabel("Delivery lead time (days)").fill("3");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();

    await nav(page, "Products");
    await page.getByRole("button", { name: "+ New product" }).click();
    await dialog.getByLabel("Product name").fill("Fresh Soybean Oil 1L");
    await dialog.getByLabel("Barcode").fill(barcode);
    await dialog.getByLabel("Cost price").fill("160");
    await dialog.getByLabel("Sale price").fill("185");
    await dialog.getByLabel("Reorder level").fill("50");
    await dialog.getByLabel("Opening stock").fill("12");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();
  });

  await test.step("POS: barcode wedge, cash tendered, change, receipt", async () => {
    await nav(page, "POS");
    const search = page.getByRole("textbox", { name: "Search product" });
    await search.fill(barcode);
    await search.press("Enter");
    await expect(page.getByRole("list", { name: "Cart" }).getByText("Fresh Soybean Oil 1L")).toBeVisible();
    await page.getByRole("button", { name: "Increase" }).click();
    await page.getByLabel("Cash received").fill("500");
    await expect(page.getByText("৳130.00")).toBeVisible(); // 500 - 2 x 185
    await page.getByRole("button", { name: /^Checkout/ }).click();
    await expect(dialog.getByText("Sale complete").or(page.getByRole("heading", { name: "Sale complete" }))).toBeVisible();
    await expect(dialog.getByText(/^#INV/)).toBeVisible();
    await expect(dialog.getByRole("button", { name: /Print receipt/ })).toBeVisible();
    await dialog.getByRole("button", { name: "New sale" }).click();
  });

  await test.step("sale return", async () => {
    await nav(page, "Sales");
    await page.getByRole("link", { name: /^INV/ }).first().click();
    await page.getByRole("button", { name: /Return items/ }).click();
    await dialog.getByLabel("Return qty Fresh Soybean Oil 1L").fill("1");
    await dialog.getByRole("button", { name: "Save return" }).click();
    await expect(dialog).toBeHidden();
    await nav(page, "Returns");
    await expect(page.getByText(/^SRET-/).first()).toBeVisible();
  });

  await test.step("expense with a new category", async () => {
    await nav(page, "Expenses");
    await page.getByRole("button", { name: "+ Add expense" }).click();
    await dialog.getByLabel("Expense category").fill("Shop rent");
    await dialog.getByLabel("Amount").fill("50");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("cell", { name: "Shop rent" })).toBeVisible();
  });

  await test.step("profit & loss + server exports", async () => {
    await nav(page, "Reports");
    await page.getByRole("button", { name: "Profit & loss" }).click();
    await expect(page.getByText("Net profit")).toBeVisible();
    await expect(page.getByRole("cell", { name: "Shop rent" })).toBeVisible();
    const csv = page.waitForEvent("download");
    await page.getByRole("button", { name: "CSV" }).click();
    expect((await csv).suggestedFilename()).toMatch(/\.csv$/);
    const pdf = page.waitForEvent("download");
    await page.getByRole("button", { name: "PDF" }).click();
    expect((await pdf).suggestedFilename()).toMatch(/\.pdf$/);
  });

  await test.step("reorder suggestions → draft purchase", async () => {
    await nav(page, "Reorder (AI)");
    await expect(page.getByText("Fresh Soybean Oil 1L")).toBeVisible({ timeout: 90_000 });
    await page.getByRole("button", { name: /Create draft purchase/ }).first().click();
    await expect(page).toHaveURL(/\/purchases\/new/);
    await expect(page.getByText("Fresh Soybean Oil 1L")).toBeVisible();
  });

  await test.step("AI assistant answers or says AI is not configured", async () => {
    await page.getByRole("button", { name: "AI assistant" }).click();
    await page.getByLabel("Type your question…").fill("How much did I sell today?");
    await page.getByRole("button", { name: "Send" }).click();
    const panel = page.getByRole("dialog", { name: "AI assistant" });
    await expect(panel.locator(".bg-slate-100.whitespace-pre-wrap").or(panel.getByText("AI not configured")).or(panel.getByText(/AI limit/)).first()).toBeVisible({ timeout: 90_000 });
    await page.getByRole("button", { name: "AI assistant" }).click();
  });

  await test.step("settings: default VAT and Bangla UI", async () => {
    await nav(page, "Settings");
    await page.getByLabel("Default VAT (%)").fill("5");
    await page.locator("form").filter({ has: page.getByLabel("Default VAT (%)") }).getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Settings saved").first()).toBeVisible();
    await page.getByRole("combobox", { name: "Language", exact: true }).selectOption("bn");
    await expect(page.getByRole("navigation").getByRole("link", { name: "পণ্য", exact: true })).toBeVisible();
    await page.getByRole("combobox", { name: "ভাষা", exact: true }).selectOption("en");
    await expect(page.getByRole("navigation").getByRole("link", { name: "Products", exact: true })).toBeVisible();
  });

  await test.step("dashboard AI summary card", async () => {
    await nav(page, "Dashboard");
    await expect(page.getByText("AI daily summary")).toBeVisible();
  });
});
