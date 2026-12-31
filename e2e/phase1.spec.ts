import { expect, test } from "@playwright/test";
import { nav, registerAndLogin, wakeApi } from "./helpers";

test.beforeAll(wakeApi);

test("phase 1: products, parties, purchase, sale, invoice, payment, reports, users", async ({ page }) => {
  await registerAndLogin(page);
  const dialog = page.getByRole("dialog");

  await test.step("dashboard", async () => {
    await expect(page.getByText("Today's sales")).toBeVisible();
    await expect(page.getByText("Sales – last 7 days")).toBeVisible();
  });

  await test.step("category", async () => {
    await nav(page, "Categories");
    await page.getByLabel("New category name").fill("Grocery");
    await page.getByRole("button", { name: "Add" }).click();
    await expect(page.getByRole("cell", { name: "Grocery" })).toBeVisible();
  });

  await test.step("product with opening stock", async () => {
    await nav(page, "Products");
    await page.getByRole("button", { name: "+ New product" }).click();
    await dialog.getByLabel("Product name").fill("Miniket Rice 5kg");
    await dialog.getByLabel("Barcode").fill("8941000000017");
    await dialog.getByLabel("Category").selectOption({ label: "Grocery" });
    await dialog.getByLabel("Cost price").fill("300");
    await dialog.getByLabel("Sale price").fill("350");
    await dialog.getByLabel("Reorder level").fill("5");
    await dialog.getByLabel("Opening stock").fill("10");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("link", { name: "Miniket Rice 5kg" })).toBeVisible();
  });

  await test.step("stock adjust + movement history", async () => {
    await page.getByRole("link", { name: "Miniket Rice 5kg" }).click();
    await expect(page.getByText("Stock movement history")).toBeVisible();
    await page.getByRole("button", { name: "Adjust stock" }).click();
    await dialog.getByRole("button", { name: "− Remove stock" }).click();
    await dialog.getByLabel("Quantity").fill("1");
    await dialog.getByLabel("Reason / note").fill("damaged");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("cell", { name: "damaged" })).toBeVisible();
    await expect(page.getByText("9 pcs").first()).toBeVisible();
  });

  await test.step("supplier and customer", async () => {
    await nav(page, "Suppliers");
    await page.getByRole("button", { name: "+ New supplier" }).click();
    await dialog.getByLabel("Name").fill("Rahman Traders");
    await dialog.getByLabel("Phone").fill("01711000000");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("link", { name: "Rahman Traders" })).toBeVisible();

    await nav(page, "Customers");
    await page.getByRole("button", { name: "+ New customer" }).click();
    await dialog.getByLabel("Name").fill("Karim Mia");
    await dialog.getByLabel("Phone").fill("01811000000");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("link", { name: "Karim Mia" })).toBeVisible();
  });

  await test.step("purchase with due", async () => {
    await nav(page, "Purchases");
    await page.getByRole("button", { name: "+ New purchase" }).click();
    await page.getByRole("textbox", { name: "Search product" }).fill("8941000000017");
    await page.getByRole("textbox", { name: "Search product" }).press("Enter");
    await expect(page.getByLabel("Qty")).toBeVisible();
    await page.getByLabel("Qty").fill("20");
    await page.getByLabel("Supplier").fill("Rahman");
    await page.getByText("Rahman Traders").click();
    await page.getByLabel("Paid", { exact: true }).fill("1000");
    await page.getByRole("button", { name: "Save purchase" }).click();
    await expect(page).toHaveURL(/\/purchases\/[^/]+$/);
    await expect(page.getByText(/^#PUR/)).toBeVisible();
  });

  await test.step("sale with VAT and due, printable invoice", async () => {
    await nav(page, "Sales");
    await page.getByRole("button", { name: "+ New sale" }).click();
    await page.getByRole("textbox", { name: "Search product" }).fill("Miniket");
    await page.getByRole("option", { name: /Miniket Rice 5kg/ }).click();
    await page.getByLabel("Qty").fill("2");
    await page.getByLabel("VAT (%)").fill("5");
    await page.getByLabel("Customer").fill("Karim");
    await page.getByText("Karim Mia").click();
    await page.getByLabel("Paid", { exact: true }).fill("500");
    await page.getByRole("button", { name: "Complete sale" }).click();
    await expect(page).toHaveURL(/\/sales\/[^/]+/);
    await expect(page.getByText(/^#INV/)).toBeVisible();
    await expect(page.getByText("৳735.00").first()).toBeVisible(); // 700 + 5% VAT
    await page.getByRole("button", { name: "80mm thermal" }).click();
    await expect(page.locator("style[data-print-paper='thermal']")).toHaveCount(1);
  });

  await test.step("customer ledger and receive payment", async () => {
    await nav(page, "Customers");
    await page.getByRole("link", { name: "Karim Mia" }).click();
    await expect(page.getByText("৳235.00").first()).toBeVisible();
    await page.getByRole("button", { name: "Receive payment" }).click();
    await dialog.getByLabel("Amount").fill("100");
    await dialog.getByLabel("Payment method").selectOption("BKASH");
    await dialog.getByRole("button", { name: "Receive payment" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText("৳135.00").first()).toBeVisible();
  });

  await test.step("payments page", async () => {
    await nav(page, "Payments / Due");
    await expect(page.getByText("Customers who owe you")).toBeVisible();
    await expect(page.getByRole("cell", { name: "Karim Mia" }).first()).toBeVisible();
  });

  await test.step("reports", async () => {
    await nav(page, "Reports");
    await expect(page.getByText("Invoices").first()).toBeVisible();
    for (const tab of ["Stock valuation", "Top products", "Dead stock"]) {
      await page.getByRole("button", { name: tab }).click();
      await expect(page.getByRole("heading", { name: tab })).toBeVisible();
    }
    await page.getByRole("button", { name: "Top products" }).click();
    await expect(page.getByRole("cell", { name: "Miniket Rice 5kg" })).toBeVisible();
  });

  await test.step("users and activity", async () => {
    await nav(page, "Users");
    await page.getByRole("button", { name: "+ Add user" }).click();
    await dialog.getByLabel("Name").fill("Shop Staff");
    await dialog.getByLabel("Email").fill(`staff-${Date.now()}@example.com`);
    await dialog.getByLabel("Password").fill(`St-${Date.now()}-pw`);
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("cell", { name: "Shop Staff" })).toBeVisible();
    await nav(page, "Activity");
    await expect(page.getByText("Who did what, and when")).toBeVisible();
    await expect(page.getByRole("cell", { name: /sale|Sale/ }).first()).toBeVisible();
  });

  await test.step("dashboard shows the sale", async () => {
    await nav(page, "Dashboard");
    await expect(page.getByText("Recent sales")).toBeVisible();
    await expect(page.getByRole("link", { name: /^INV/ }).first()).toBeVisible();
  });
});

test("phase 1: mobile layout @mobile", async ({ page }) => {
  await registerAndLogin(page);
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation").getByRole("link", { name: "Products", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();
});
