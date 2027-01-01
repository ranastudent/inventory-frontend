# 18. API keys, webhooks and backup
The **API, webhooks & backup** page ("Connect other software and download a full copy of your data") is for the owner. API keys let another program, such as your website or accounting software, read or write your shop data. Webhooks let StockSathi tell another program when something happens, such as a new sale. Backup downloads a full copy of your business data. The page is in the menu under **Business** → **API, webhooks & backup**. API keys and webhooks are on the PRO plan; backup is for every owner.

## How to download a backup of all your data
1. Open **Business** → **API, webhooks & backup**.
2. Tap **Backup (Excel)** for a spreadsheet you can open in Excel, or **Backup (JSON)** for a full technical copy.
3. StockSathi says "Backup downloaded". Keep the file somewhere safe.
The backup contains your business data (products, stock, sales, purchases, customers, suppliers and more). For safety, the backup never includes passwords, two-step login secrets, API keys, webhook secrets, courier keys, chatbot tokens or prescription images.

## How to create an API key (PRO)
"Let another program (website, accounting software) read or write your shop data. Send the key as the X-API-Key header."
1. In **API keys**, enter a **Name** (e.g. Website).
2. Choose **Acts as**: **STAFF** or **MANAGER**. The key can do what that role can do; a STAFF key never sees cost or profit.
3. Tick **Read only** if the program should only read data.
4. Tap **Create key**. "Copy this key now. It will not be shown again."
The key list shows each key's **Access** (Read only or Read & write) and **Last used**. **Revoke** stops a key: "Revoke this key? Programs using it stop working." API keys cannot manage users, API keys, webhooks or backups. A business can have at most 10 active API keys.

## How to add a webhook (PRO)
"StockSathi sends a signed POST to your https address when these things happen."
1. In **Webhooks**, enter the **URL** (an https address of your program) and a **Description**.
2. Tick the **Events**: sale.created, sale_return.created, purchase.created, payment.created, stock.low and order_request.created.
3. Tap **Add webhook**. "Signing secret: copy it now. It will not be shown again." Your program uses the signing secret to check that messages really come from StockSathi.
Each webhook shows **Last sent** and failures. **Test** sends a test message; **Log** opens the **Delivery log** with each attempt's **Event**, **Status** and **Attempts**, and **Send again**; **New secret** makes a new signing secret; **Pause** and **Resume** stop and restart sending; **Delete** removes the webhook. A business can have at most 5 webhooks. Local or private network addresses are not accepted.

## Rules
- Only the owner sees this page.
- API keys and webhooks need the PRO plan. Backup works on every plan.
- Keys and secrets are shown only once. If you lose one, revoke it and make a new one.
- In a demo shop, API keys and webhooks are switched off.

## FAQ
**Q: How do I take a backup of my shop data?**
A: The owner opens **API, webhooks & backup** and taps **Backup (Excel)** or **Backup (JSON)**. The file downloads to your device. Passwords and secret keys are never in the backup.

**Q: Can I open the backup in Excel?**
A: Yes. **Backup (Excel)** downloads an Excel file. **Backup (JSON)** is a technical format for programs.

**Q: How do I connect my website to StockSathi?**
A: On PRO, the owner creates an API key in **API, webhooks & backup** and gives the key to the website developer. The website sends the key in the X-API-Key header. Use **Read only** if the website only needs to read products and stock.

**Q: I lost my API key. Can I see it again?**
A: No. StockSathi shows an API key only once. **Revoke** the old key and tap **Create key** for a new one.

**Q: API keys or webhooks show "Upgrade the plan on the Subscription page". Why?**
A: API keys and webhooks are on the PRO plan only. See **Subscription**.

**Q: My webhook shows failures. What do I do?**
A: Open **Log** to see each attempt's status. Check that your URL is a public https address and that your program answers. Then use **Send again** or **Test**.
