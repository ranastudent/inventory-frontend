import { expect, test } from "@playwright/test";
import { nav, registerAndLogin, wakeApi } from "./helpers";

test.beforeAll(wakeApi);

function inDays(n: number) {
  return new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
}

test("phase 3: warehouses, transfers, batches/expiry, serials, variants, SMS, import, alerts, scan", async ({ page }) => {
  await registerAndLogin(page);
  const dialog = page.getByRole("dialog");
  const stamp = Date.now().toString().slice(-6);
  const imei1 = `35${stamp}000001`;
  const imei2 = `35${stamp}000002`;

  await test.step("second warehouse", async () => {
    await nav(page, "Warehouses");
    await expect(page.getByText("Default")).toBeVisible();
    await page.getByRole("button", { name: "+ New warehouse" }).click();
    await dialog.getByLabel("Name").fill("Uttara Branch");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "Uttara Branch" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Branch / warehouse" })).toBeVisible();
  });

  await test.step("batch-tracked product expiring soon", async () => {
    await nav(page, "Products");
    await page.getByRole("button", { name: "+ New product" }).click();
    await dialog.getByLabel("Product name").fill("Napa 500mg Strip");
    await dialog.getByLabel("Sale price").fill("12");
    await dialog.getByLabel("Cost price").fill("10");
    await dialog.getByLabel("Opening stock").fill("40");
    await dialog.getByLabel("Track batches & expiry").check();
    await dialog.getByLabel("Batch no.").fill("NP-01");
    await dialog.getByLabel("Expiry date").fill(inDays(10));
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();

    await nav(page, "Near expiry");
    await expect(page.getByRole("link", { name: "Napa 500mg Strip" })).toBeVisible();
    await expect(page.getByRole("cell", { name: "NP-01" })).toBeVisible();
  });

  await test.step("transfer stock to the branch", async () => {
    await nav(page, "Stock transfers");
    await page.getByRole("button", { name: "+ New transfer" }).click();
    await dialog.getByRole("combobox", { name: "To" }).selectOption({ label: "Uttara Branch" });
    const search = dialog.getByPlaceholder("Search product to transfer");
    await search.fill("Napa");
    await page.getByRole("option", { name: /Napa 500mg Strip/ }).click();
    await dialog.getByLabel("Quantity Napa 500mg Strip").fill("15");
    await dialog.getByRole("button", { name: "Transfer stock" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: /^TRF-/ })).toBeVisible();

    await nav(page, "Products");
    await page.getByRole("link", { name: "Napa 500mg Strip" }).click();
    const byWh = page.locator("section,div").filter({ has: page.getByText("Stock by warehouse", { exact: true }) }).last();
    await expect(byWh.getByRole("row", { name: /Uttara Branch.*15/ })).toBeVisible();
  });

  await test.step("serial-tracked phone and warranty lookup", async () => {
    await nav(page, "Products");
    await page.getByRole("button", { name: "+ New product" }).click();
    await dialog.getByLabel("Product name").fill("Walton Primo X");
    await dialog.getByLabel("Sale price").fill("15000");
    await dialog.getByLabel("Cost price").fill("13000");
    await dialog.getByLabel("Track serial / IMEI").check();
    await dialog.getByLabel(/Opening serial \/ IMEI numbers/).fill(`${imei1}\n${imei2}`);
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();

    await nav(page, "Serial / IMEI");
    await page.getByLabel("Enter serial / IMEI").fill(imei1);
    await page.getByRole("button", { name: "Check" }).click();
    await expect(page.getByText("Not sold yet")).toBeVisible();
    await expect(page.getByRole("cell", { name: imei2 })).toBeVisible();
  });

  await test.step("variant", async () => {
    await nav(page, "Products");
    await page.getByRole("button", { name: "+ New product" }).click();
    await dialog.getByLabel("Product name").fill("Cotton T-Shirt");
    await dialog.getByLabel("Sale price").fill("450");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();
    await page.getByRole("link", { name: "Cotton T-Shirt" }).click();
    await page.getByRole("button", { name: "+ Add variant" }).click();
    await page.getByLabel("Size").fill("XL");
    await page.getByLabel("Colour").fill("Blue");
    await page.getByLabel("Opening stock").fill("5");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("link", { name: /Cotton T-Shirt.*XL/ })).toBeVisible();
  });

  await test.step("due reminder SMS", async () => {
    await nav(page, "Customers");
    await page.getByRole("button", { name: "+ New customer" }).click();
    await dialog.getByLabel("Name").fill("Karim Store");
    await dialog.getByLabel("Phone").fill("01711000000");
    await dialog.getByLabel("Opening due").fill("500");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();
    await page.getByRole("link", { name: "Karim Store" }).click();
    await page.getByRole("button", { name: /Send due reminder/ }).click();
    await expect(page.getByText(/Reminder (SMS sent|logged)/)).toBeVisible();
  });

  await test.step("import products from CSV with duplicate warning", async () => {
    await nav(page, "Import products");
    const csv = "Product,Price,Buying price,Qty\nNapa 500mg Strip,12,10,5\nMiniket Rice 5kg,350,320,8\n";
    await page.getByLabel("Choose file").setInputFiles({ name: "items.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
    await expect(page.getByRole("heading", { name: "2. Match columns" })).toBeVisible({ timeout: 60_000 });
    const productSelect = page.getByRole("combobox", { name: "Product name" });
    if ((await productSelect.inputValue()) === "") await productSelect.selectOption("Product");
    await page.getByRole("combobox", { name: "Sale price" }).selectOption("Price");
    await page.getByRole("button", { name: "Update preview" }).click();
    await expect(page.getByText(/same name/)).toBeVisible();
    await page.getByRole("button", { name: "Import products" }).click();
    await expect(page.getByText(/Import done/)).toBeVisible();
    await nav(page, "Products");
    await expect(page.getByRole("link", { name: "Miniket Rice 5kg" })).toBeVisible();
  });

  await test.step("alert thresholds and alerts page", async () => {
    await nav(page, "Settings");
    await page.getByLabel("Due reminder every (days)").fill("5");
    await page.getByLabel("Large adjustment alert (৳)").fill("1000");
    await page.locator("form").filter({ has: page.getByLabel("Due reminder every (days)") }).getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Settings saved").last()).toBeVisible();
    await page.goto("/alerts");
    await expect(page.getByRole("heading", { name: "Alerts" })).toBeVisible();
  });

  await test.step("scan memo page answers (AI may be off)", async () => {
    await nav(page, "Scan memo (AI)");
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
    await page.getByLabel("Take or choose photo").setInputFiles({ name: "memo.png", mimeType: "image/png", buffer: png });
    await expect(page.getByText(/AI not configured|Could not read|AI limit|Check the lines|Request failed|error/i).first()).toBeVisible({ timeout: 90_000 });
  });
});
