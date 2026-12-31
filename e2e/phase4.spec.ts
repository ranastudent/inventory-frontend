import { expect, test } from "@playwright/test";
import { nav, registerAndLogin, wakeApi } from "./helpers";

test.beforeAll(wakeApi);

test("phase 4: plan & usage, courier booking and tracking, chatbot and web chat, forecast, voice button", async ({ page, context }) => {
  await registerAndLogin(page);
  const dialog = page.getByRole("dialog");

  await test.step("subscription page shows the plan and usage", async () => {
    await nav(page, "Subscription");
    await expect(page.getByRole("heading", { name: "Current plan" })).toBeVisible();
    await expect(page.getByTestId("usage-products")).toBeVisible();
    await expect(page.getByText("FREE").first()).toBeVisible();
    await expect(page.getByRole("navigation").getByRole("link", { name: "Super admin" })).toHaveCount(0);
  });

  await test.step("setup: product, customer and a sale on due", async () => {
    await nav(page, "Products");
    await page.getByRole("button", { name: "+ New product" }).click();
    await dialog.getByLabel("Product name").fill("Radhuni Chili Powder 200g");
    await dialog.getByLabel("Sale price").fill("95");
    await dialog.getByLabel("Opening stock").fill("30");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();

    await nav(page, "Customers");
    await page.getByRole("button", { name: "+ New customer" }).click();
    await dialog.getByLabel("Name").fill("Salma Akter");
    await dialog.getByLabel("Phone").fill("01812345678");
    await dialog.getByLabel("Address").fill("House 12, Road 5, Mirpur, Dhaka");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();

    await nav(page, "POS");
    await page.getByRole("button", { name: "Voice sale" }).isVisible();
    const search = page.getByRole("textbox", { name: "Search product" });
    await search.fill("Radhuni");
    await page.getByRole("option", { name: /Radhuni Chili Powder/ }).click();
    await page.getByLabel("Customer").fill("Salma");
    await page.getByRole("listitem").filter({ hasText: "Salma Akter" }).click();
    await page.getByRole("button", { name: "DUE", exact: true }).or(page.getByRole("button", { name: "Due", exact: true })).first().click();
    await page.getByRole("button", { name: /^Checkout/ }).click();
    await expect(dialog.getByText(/^#INV/)).toBeVisible();
    await dialog.getByRole("button", { name: "New sale" }).click();
  });

  await test.step("book a courier delivery for the sale and track it (test mode)", async () => {
    await nav(page, "Sales");
    await page.getByRole("link", { name: /^INV/ }).first().click();
    await page.getByRole("button", { name: /Book delivery/ }).click();
    await expect(dialog.getByText(/Test mode/)).toBeVisible();
    await expect(dialog.getByLabel("Delivery address")).toHaveValue(/Mirpur/);
    await dialog.getByRole("button", { name: "Book delivery" }).click();
    await expect(page.getByText(/Delivery booked/)).toBeVisible();

    await nav(page, "Courier / delivery");
    const row = page.getByRole("row", { name: /Salma Akter/ });
    await expect(row.getByText("PENDING")).toBeVisible();
    await row.getByRole("button", { name: /Update/ }).click();
    await expect(row.getByText(/PICKED_UP|IN_TRANSIT/)).toBeVisible();
  });

  let chatUrl = "";
  await test.step("turn on the chatbot", async () => {
    await nav(page, "Settings");
    const card = page.locator("form").filter({ has: page.getByLabel("Greeting") });
    await card.getByLabel(/Answer customers automatically/).check();
    await card.getByLabel("Greeting").fill("Welcome to our shop!");
    await card.getByRole("button", { name: "Save" }).click();
    await expect(card.getByText("Settings saved")).toBeVisible();
    chatUrl = await page.getByLabel("Website chat link (share or embed)").inputValue();
    expect(chatUrl).toMatch(/\/webchat\//);
  });

  await test.step("a customer asks about a product on the web chat", async () => {
    const customer = await context.newPage();
    await customer.goto(chatUrl);
    await expect(customer.getByText("Welcome to our shop!")).toBeVisible();
    await customer.getByLabel("Message").fill("Radhuni chili powder price?");
    await customer.getByRole("button", { name: "Send" }).click();
    await expect(customer.getByText(/95/).last()).toBeVisible({ timeout: 60_000 });
    await customer.close();

    await nav(page, "Chatbot inbox");
    await page.getByRole("button", { name: /WEB/ }).first().click();
    await expect(page.getByText("Radhuni chili powder price?")).toBeVisible();
    await page.getByRole("textbox", { name: "Reply" }).fill("Yes, in stock. Delivery all over Dhaka.");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.locator("p", { hasText: "Yes, in stock. Delivery all over Dhaka." }).first()).toBeVisible();
    await page.getByRole("button", { name: /Chat orders/ }).click();
    await expect(page.getByRole("combobox", { name: "Status" })).toBeVisible();
  });

  await test.step("demand forecast page", async () => {
    await nav(page, "Demand forecast");
    await expect(page.getByText(/Not enough sales yet|Expected sales/).first()).toBeVisible();
  });
});
