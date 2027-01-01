# StockSathi User Guide (complete)

<!-- This file is built from the topic files in docs/help/en/. Do not edit it directly; change a topic file and run `node scripts/help-guide.mjs`. -->

# 1. Getting started with StockSathi
StockSathi is an online app for shops in Bangladesh to manage stock, sales, purchases, customer dues (baki), supplier dues, cash and reports. StockSathi works in a web browser at https://stocksathi-web.onrender.com on a phone or computer, and the same site can be installed as an app. The mascot "Sathi" (সাথী) appears on loading screens and messages. StockSathi can be used in Bangla or English.

## How to create a StockSathi account (register)
1. Open https://stocksathi-web.onrender.com. The login page opens.
2. Under the Login button, tap **Create an account** (next to "New business?").
3. Choose the business type: **Shop / general** or **Pharmacy**.
4. Fill in **Business name**, **Your name**, **Email**, **Phone (optional)** and **Password**. The password needs at least 8 characters.
5. Tap **Create account**. StockSathi creates the business and logs you in as its owner (role OWNER), and the Dashboard opens.

## How to log in to StockSathi
1. Open https://stocksathi-web.onrender.com.
2. Enter your **Email** and **Password** and tap **Login**.
3. If two-step login is turned on for your account, StockSathi asks for a **Code**: type the 6-digit code from your authenticator app (or one recovery code) and tap **Verify and login**. The **Back** link returns to the email and password form.
4. To log out, open the menu and tap **Logout** at the bottom of the sidebar, under your name and role.
5. The eye button at the right of every password box shows the password you typed (**Show password**); tap it again to hide it (**Hide password**). Use it to check for typing mistakes.

## How to sign in or sign up with Google
The login and **Create an account** pages have a **Continue with Google** button above an "or" line. It works for new and existing users.
1. Tap **Continue with Google** and choose your Google account in the Google window.
2. If StockSathi already has an account with the same email, you are logged in and that Google account is linked to it. If two-step login is on, StockSathi then asks for the **Code**.
3. If the email is new, StockSathi shows **One last step**: choose **Shop / general** or **Pharmacy**, type the **Business name**, and tap **Create account**. You become the owner (OWNER) of the new business.
4. An account made with Google has no password. To also log in with email and password, open **Security & devices** → **Set a password**.
If the server is asleep, the sign-in waits for it and continues by itself. If the button is missing, Google sign-in is switched off at the moment: use email and password.

## How to try the StockSathi demo shop
The login page has a box "Just looking? Try a demo shop with sample data (deleted after 24 hours)." with two buttons: **Grocery shop demo** and **Pharmacy demo**.
1. Tap one demo button. StockSathi opens a private demo shop filled with about 30 days of sample products, customers and sales.
2. A yellow bar at the top says "Demo shop with sample data" with the date the demo shop will be deleted, and a link **Create your own free account**.
3. The demo shop runs on the PRO plan so every screen can be tried, but some things are switched off in the demo shop: SMS, AI features, API keys and webhooks, courier and chatbot setup, adding users, two-step login and password change. The demo shop is deleted after 24 hours.

## The StockSathi screen: menu, top bar and dashboard
- **Menu (sidebar):** on a computer the menu is always on the left. On a phone, tap **☰** (Open menu) at the top left to open the menu. The menu is grouped into sections: **Overview** (Dashboard, POS), **Sell** (Sales, Returns, Customers, Payments / Due, Installments, Coupons & loyalty, Price lists, Courier / delivery, Chatbot inbox), **Stock** (Products, Import products, Categories, Pharmacy (only in pharmacy mode), Warehouses, Stock transfers, Stock count, Near expiry, Serial / IMEI, Barcode labels), **Buy** (Suppliers, Purchases, Purchase orders, Scan memo (AI), Reorder (AI)), **Money** (Cashbook, Expenses, Reports, Demand forecast) and **Business** (Alerts, Users, Activity, Security & devices, API, webhooks & backup, Subscription, Settings).
- The StockSathi menu only shows the pages your role may open. For example, a STAFF user does not see Purchases, Expenses, Reports or Users.
- **Top bar:** the top bar shows the business name, the **Help** button (when the help desk is switched on), the theme switch (Light / Dark / System) and the language switch (**বাংলা / EN**).
- **Branch / warehouse:** when the business has two or more active warehouses, a "Branch / warehouse" selector appears at the top of the menu.
- **AI assistant:** the round ✨ button at the bottom right opens the AI assistant.

## How to read the StockSathi Dashboard
The Dashboard opens after login. The Dashboard shows "Welcome, <your name>", buttons **+ New sale** and (for owner and manager) **+ New purchase**, and these numbers:
- **Today's sales** with the number of invoices, **This month's sales**, **Receivable (customer due)**.
- For owner and manager only: **Today's profit**, **This month's profit**, **Payable (supplier due)**, **Stock value (cost)** and the **AI daily summary** card.
- **Low-stock items**, a chart **Sales – last 7 days**, a **Low stock alert** list (products at or below their reorder level) and **Recent sales**.

## How to change the StockSathi language, theme and digits
1. Tap **বাংলা** or **EN** in the top bar to switch the StockSathi screen language at once. The choice is saved on this device.
2. Tap the sun, moon or screen icon in the top bar for **Light**, **Dark** or **System** theme (System follows the phone or computer setting).
3. For Bangla digits (০১২৩…), open **Settings** → **Language & display** and tick **Bangla digits**. Bangla digits only work when the language is Bangla.
4. In the same card, **Default invoice paper** chooses **A4** or **80mm thermal** for printing invoices on this device.

## How to fill in the StockSathi business settings (owner)
Only the owner (OWNER) sees the **Business settings** card on the **Settings** page.
1. Open **Settings** (last item in the Business section of the menu).
2. In **Business settings**, fill in **Business name**, **Phone**, **Address**, **Default VAT (%)** and **Invoice footer** (a line printed at the bottom of every sale invoice, for example "Thank you, come again").
3. **Language for AI summaries and SMS** chooses whether the AI daily summary and SMS reminders are written in Bangla or English.
4. **Currency** is BDT and cannot be changed.
5. Tick **Pharmacy mode (generic names, alternatives, prescriptions)** to switch a shop to pharmacy mode, and optionally **Require a prescription when selling Rx medicines**.
6. Tap **Save**. The message "Settings saved" confirms it.
The Settings page also has cards for **AI features**, **SMS reminders & alerts**, **Courier accounts** and **Customer chatbot**; those are explained in their own chapters.

## Roles in StockSathi at a glance
- **OWNER (মালিক):** the person who registered the business. The owner can do everything, including Users, Settings, Subscription and backups.
- **MANAGER (ম্যানেজার):** can manage products, purchases, suppliers, expenses, reports and most settings pages, but cannot manage users or business settings.
- **STAFF (স্টাফ):** can sell, add customers, receive customer payments and count stock, but never sees cost prices or profit.

## FAQ
**Q: Can I log in to StockSathi with my Google account?**
A: Yes. Tap **Continue with Google** on the login page and choose your Google account. A new email gets one extra step to name the shop and choose Shop / general or Pharmacy. Google changes can take a while to reach every device; if the Google window shows an error, try again later or use email and password.

**Q: I signed up with Google and the login page says "This account signs in with Google". What do I do?**
A: That account has no password yet. Tap **Continue with Google**, or set a password in **Security & devices** → **Set a password** to also log in with email.

**Q: How do I open a new StockSathi account for my shop?**
A: To open a StockSathi account, go to https://stocksathi-web.onrender.com, tap **Create an account**, choose Shop / general or Pharmacy, fill in business name, your name, email and a password of at least 8 characters, then tap **Create account**.

**Q: Is StockSathi free?**
A: StockSathi has a FREE plan with limits on products, users, sales and other things. Paid plans BASIC and PRO give higher limits and more features. The **Subscription** page shows your current plan, limits and usage. See the chapter "Plans and limits".

**Q: Can I try StockSathi without registering?**
A: Yes. On the StockSathi login page tap **Grocery shop demo** or **Pharmacy demo**. A private demo shop with sample data opens and is deleted after 24 hours.

**Q: Why can't I send SMS or use AI in the demo shop?**
A: In the StockSathi demo shop, SMS, AI features, API keys and webhooks, courier and chatbot setup, adding users, two-step login and password change are switched off on purpose. Create your own free account to use them.

**Q: How do I change StockSathi to Bangla?**
A: Tap **বাংলা** in the top bar of StockSathi. To switch back to English tap **EN**. The language can also be chosen in **Settings** → **Language & display** → **Language**.

**Q: How do I show numbers in Bangla digits?**
A: Switch StockSathi to Bangla, then open **Settings** → **Language & display** and tick **Bangla digits**.

**Q: How do I turn on dark mode?**
A: Tap the moon icon (Dark) in the StockSathi top bar. The sun icon is Light and the screen icon (System) follows your phone's setting.

**Q: Where is the menu on my phone?**
A: On a phone, the StockSathi menu is hidden. Tap the **☰** button at the top left of the screen to open the menu, and tap outside it to close it.

**Q: Why don't I see some menu items like Reports or Purchases?**
A: StockSathi shows menu items by role. Reports, Purchases, Expenses, Purchase orders, Import products, Stock transfers, Alerts and Activity are for owner and manager. Users and API, webhooks & backup are for the owner only. Ask the owner to change your role if you need them.

**Q: How do I change my shop name or address on the invoice?**
A: The owner opens **Settings** → **Business settings**, changes **Business name**, **Phone** or **Address**, and taps **Save**. New and reprinted invoices show the new details.

**Q: How do I add a message at the bottom of the invoice?**
A: The owner writes the message in **Settings** → **Business settings** → **Invoice footer** and taps **Save**. Without an invoice footer, StockSathi prints "Thank you for your purchase!".

**Q: Can I change my business type from shop to pharmacy later?**
A: Yes. The owner opens **Settings** → **Business settings**, ticks **Pharmacy mode (generic names, alternatives, prescriptions)** and taps **Save**. Untick it to go back to a general shop.

**Q: The first page takes a long time to open. Is something wrong?**
A: Usually not. The StockSathi server sleeps after 15 minutes without use and takes about a minute to wake up. A "Waking up the server…" box with a countdown appears, and the page loads by itself. See the chapter "Troubleshooting".

---

# 2. Products, categories, import and barcode labels
In StockSathi every item you sell is a product. A StockSathi product has a name, an SKU, an optional barcode, a category, a unit, a cost price, a sale price, a reorder level and a stock quantity in each warehouse. Products are in the menu under **Stock** → **Products**. Owners and managers add and change products; staff can see products and their sale price but never the cost price.

## How to add a new product in StockSathi
1. Open **Products** and tap **New product**.
2. Fill in **Product name**. This is the only field you must fill.
3. **SKU** is your own short code for the product. Leave the SKU empty to let StockSathi create one automatically.
4. **Barcode**: scan the barcode printed on the packet into this field, or type the barcode number. Leave the barcode empty if the product has none; StockSathi can still print a label from the SKU.
5. Choose a **Category** (or "No category") and a **Unit**. The units are pcs, kg, g, litre, ml, box, pack, dozen, strip, bottle, bag and metre.
6. Enter **Cost price** (what you pay) and **Sale price** (what the customer pays).
7. **Reorder level**: StockSathi shows a low-stock alert when the stock is at or below the reorder level.
8. **Opening stock**: how many you have now. The opening stock goes into the warehouse selected in the menu.
9. Tick **Track batches & expiry** for products with batch numbers and expiry dates (medicine, food). Tick **Track serial / IMEI** for phones and electronics where every unit has its own number. See chapter 3 for batches and serials.
10. Tap **Save**.
In pharmacy mode the product form also has **Medicine details**: **Generic name**, **Strength**, **Form**, **Company** and **Prescription required (Rx)**.

## How to find a product in StockSathi
- On the **Products** page, type in the search box "Search product by name, SKU or barcode". A barcode scanner also works in the search box.
- Use the **All categories** list to see one category only.
- Tick **Low stock only** to see only products at or below their reorder level.
- The product list shows **Stock**, **Price** and, for owners and managers only, **Cost**. Tap a product name to open the product page.

## How to edit or deactivate a product
1. Open the product (tap its name) or tap **Edit** in the product list.
2. Change the details and tap **Save**.
3. To stop selling a product, open the product page and tap **Deactivate**. StockSathi asks "Deactivate this product? It will be hidden from lists but its history is kept." A deactivated product disappears from lists and the POS, but old sales and purchases of that product stay in the reports.
A product is not deleted completely because its sales history must stay correct.

## How to add or remove stock by hand (stock adjustment)
Use a stock adjustment when goods are damaged, lost, used in the shop, or when the count was wrong. For goods bought from a supplier, use a purchase instead (chapter 4), because a purchase also records the cost and the supplier due.
1. In **Products**, tap **Adjust** next to the product (or **Adjust stock** on the product page).
2. Choose **Add stock** or **Remove stock**.
3. Enter the **Quantity** and a **Reason / note**, for example "damaged" or "count correction".
4. Tap **Save**.
StockSathi does not let stock go below zero. A large stock adjustment creates an alert for the owner (see chapter 14, Alerts). Every adjustment is saved in the product's **Stock movement history** with the user's name.

## What the StockSathi product page shows
- **Stock**, **Reorder level**, **Sale price** and (owner/manager) **Cost price**.
- **Stock by warehouse**: how much of the product is in each warehouse.
- **Batches**: batch numbers, quantities and expiry dates, if batches are tracked.
- **Serials in stock**, if serials are tracked.
- **Variants (size / colour)**.
- **Stock movement history**: every sale, purchase, return, transfer and adjustment of the product, with date, type, quantity and reference.

## How to add size and colour variants
Variants are for the same product in different sizes or colours, such as a shirt in M and L, or red and blue. Each StockSathi variant is its own product with its own stock, SKU and barcode.
1. Open the main product page.
2. In **Variants (size / colour)**, tap **Add variant**.
3. Enter **Size**, **Colour** or both, a **Sale price** and an **Opening stock**.
4. Tap **Save**. The variant gets a name like "Shirt (M, Red)" and an SKU made from the main product's SKU, size and colour.
A variant shows "Variant of" with a link back to the base product.

## How to manage categories
Categories group products, for example "Rice", "Oil", "Soap". Open **Stock** → **Categories**.
1. Type a **New category name** and tap **Add**.
2. To rename a category, tap **Edit**, change the name and tap **Save**.
3. To remove a category, tap **Delete**. StockSathi asks "Delete this category? Its products are kept without a category." The products are not deleted.
Two categories cannot have the same name.

## How to import many products from a CSV or Excel file
**Import products** (owner and manager) adds up to 2000 products at once from a CSV or Excel file.
1. Open **Stock** → **Import products**.
2. If you have no file yet, tap **Download sample CSV**. The sample file has the columns name, sku, barcode, category, unit, costPrice, salePrice, stock and reorderLevel. Fill it in Excel or Google Sheets and save it.
3. Tap **Choose file** and pick your CSV or Excel file.
4. **Match columns**: StockSathi matches columns by name, in English or Bangla. Check each field. If a column was not found, pick the right column yourself, or tap **Let AI match columns**. If AI is off, StockSathi says "AI is not configured yet. Map the columns yourself."
5. **Preview** shows **Rows**, **New**, **Duplicates** and **Errors**. Rows with errors are not imported; fix them in the file and choose the file again.
6. If some rows match products you already have, choose **Skip them** or **Update existing**.
7. Tap the import button. StockSathi shows "Import done" with how many products were created, updated and skipped.
Categories that do not exist yet are created automatically. The stock column is added as opening stock in the warehouse selected in the menu. Imported products count towards the product limit of your plan.

## How to print barcode labels
**Barcode labels** prints Code 128 barcode stickers for A4 sheets or label rolls. Barcode labels are free on every plan.
1. Open **Stock** → **Barcode labels**.
2. Tap **Add product…** and choose products. Set **Copies** for each product.
3. Choose the **Layout** (the default is A4 3×8, which is 24 labels per A4 sheet).
4. Tick what to print: **Show product name**, **Show price**, **Show shop name**.
5. On an A4 sheet where some labels were already used, set **Skip used labels on the sheet** so printing starts at the first empty label.
6. Tap **Download label PDF** and print the PDF at 100% size.
The label uses the product's barcode. If a product has no barcode, the label uses the product's SKU, and the StockSathi POS can scan that label too.

## Rules and limits for products
- Only owners and managers can add, edit, deactivate, adjust, import and add variants. Staff can only see products and sell them.
- Staff never see the cost price or profit anywhere in StockSathi.
- The number of products allowed depends on the plan (see chapter 15). The Subscription page shows "used / limit".
- Stock can never go below zero in StockSathi.
- Serial / IMEI tracking can be switched on or off only while the product's stock is 0.

## FAQ
**Q: How do I add a new product?**
A: Open **Products**, tap **New product**, enter at least the product name, the cost price and the sale price, then tap **Save**. Only owners and managers can add products.

**Q: Do I have to give every product a barcode?**
A: No. The barcode is optional in StockSathi. Without a barcode you can search the product by name or SKU in the POS, or print a StockSathi label that carries the SKU as a barcode.

**Q: How do I add the barcode that is printed on the packet?**
A: Open the product, tap **Edit**, put the cursor in **Barcode** and scan the packet with the barcode scanner (or type the number). Then tap **Save**. After that, scanning the packet in the POS adds the product to the cart.

**Q: My staff can't see the cost price. Is that normal?**
A: Yes. StockSathi hides the cost price, the Cost column and all profit numbers from staff. Only owners and managers see cost and profit.

**Q: How do I change the price of a product?**
A: Open **Products**, tap **Edit** next to the product, change **Sale price** and tap **Save**. The new price is used in new sales only; old invoices keep their old price.

**Q: The cost price changed by itself. Why?**
A: When you save a purchase, StockSathi updates the product's cost price to the latest purchase cost. That keeps profit numbers close to what you really pay now.

**Q: Stock is wrong. How do I fix it?**
A: Use **Adjust** on the product: choose **Add stock** or **Remove stock**, enter the quantity and a reason such as "count correction", and tap **Save**. To check many products at once, use **Stock count** (chapter 9).

**Q: Why does StockSathi say the stock cannot go below zero?**
A: StockSathi never allows negative stock. You tried to remove or sell more than the stock in the selected warehouse. Check the warehouse selected in the menu, or first add the missing stock with a purchase or an adjustment.

**Q: How do I delete a product I added by mistake?**
A: Open the product and tap **Deactivate**. StockSathi hides the product from lists and the POS but keeps its history, so reports stay correct.

**Q: Can I sell one shirt in different sizes and colours?**
A: Yes. Open the shirt product and use **Variants (size / colour)** → **Add variant** for each size or colour. Each variant has its own stock, SKU and barcode.

**Q: How do I upload my product list from Excel?**
A: Open **Import products**, tap **Download sample CSV** to see the columns, fill in your products, then **Choose file**, check **Match columns** and **Preview**, and import. Up to 2000 products can be imported at a time.

**Q: My Excel columns have Bangla names. Will import work?**
A: Yes. StockSathi import matches columns by name in English or Bangla. If a column is not matched, choose it yourself in **Match columns** or tap **Let AI match columns**.

**Q: What happens to products that already exist when I import?**
A: The import preview shows them as **Duplicates**. Choose **Skip them** to leave the existing products unchanged, or **Update existing** to overwrite them with the file's data.

**Q: How do I print price stickers with barcodes?**
A: Open **Barcode labels**, add products, set copies, choose the layout, tick **Show price**, and tap **Download label PDF**. Print the PDF at actual size (100%).

**Q: I printed half an A4 label sheet. Can I use the rest?**
A: Yes. In **Barcode labels**, set **Skip used labels on the sheet** to the number of labels already used, so the next print starts on the first empty label.

**Q: What is the reorder level?**
A: The reorder level is the stock quantity at which StockSathi warns you to buy more. When stock is at or below the reorder level, the product shows "Low stock" on the dashboard and in the product list.

**Q: Can I delete a category that has products?**
A: Yes. When you delete a StockSathi category, its products are kept and simply have no category.

---

# 3. Batches, expiry dates and serial / IMEI numbers
StockSathi can track two extra things on a product. Batch tracking keeps stock in batches, each with a batch number and an expiry date; this is for medicine, food and cosmetics. Serial tracking gives every single unit its own serial or IMEI number; this is for mobile phones, electronics and anything with a warranty. Batch tracking and serial tracking are switched on per product in the product form.

## How to switch on batch and expiry tracking
1. Open **Products**, then **New product** (or **Edit** on an existing product).
2. Tick **Track batches & expiry**.
3. For a new product with opening stock, fill in **Batch no.** and **Expiry date** for the opening stock.
4. Tap **Save**.
From then on, every purchase of that product asks for a batch number and an expiry date on the purchase line. If you leave the batch number empty on a purchase, StockSathi uses the purchase invoice number as the batch number.

## How StockSathi sells from batches (first expiry, first out)
When you sell a batch-tracked product, StockSathi takes the stock from the batch that expires first. This is called first-expiry-first-out. An expired batch is never sold: if the only stock left is expired, StockSathi refuses the sale and says how many units are expired. Remove expired stock with a stock adjustment (**Adjust** → **Remove stock**) or return it to the supplier with a purchase return.
When a customer returns a batch-tracked product, the units go back into the batch they were sold from.

## How to see products that will expire soon
1. Open **Stock** → **Near expiry**. The page shows "Batches in stock that expire soon or have already expired".
2. Choose **Within** 7, 15, 30, 60, 90 or 180 **days**.
3. The list shows **Product**, **Batch**, **Expiry date**, **Days left**, **Quantity** and **Warehouse**. Each row is marked **Expiring soon** or **Expired**.
4. Use the CSV button to download the list, for example to send it to a supplier.
StockSathi can also show **Near expiry** and **Expired stock** alerts on the **Alerts** page for owners and managers.

## How to switch on serial / IMEI tracking
1. Open the product form and tick **Track serial / IMEI**. Serial tracking can only be switched on while the product's stock is 0.
2. For a new product with opening stock, write the **Opening serial / IMEI numbers**, one per line. The number of serials must equal the opening stock.
3. Tap **Save**.

## How to buy, sell and return serial / IMEI products
- **Purchase:** on the purchase line, write the serial / IMEI numbers, one per line. StockSathi shows "2 of 3 serials" (serials written of the quantity) so you can see when every unit has a number.
- **Sale (POS or New sale):** a box "Serial / IMEI numbers, one per line" appears under the product. Scan or type the serial of each unit you hand over. The count of serials must equal the quantity; otherwise StockSathi says "Enter one serial/IMEI per unit".
- **Sale return:** choose which serials come back. The serials become "In stock" again.
- **Purchase return:** the returned serials become "Returned to supplier".
- **Stock adjustment (remove):** removed serials are marked "Defective".
- **Stock transfer:** choose which serials move to the other warehouse.
Each serial / IMEI number can exist only once in the business.

## How to check warranty with a serial / IMEI number
1. Open **Stock** → **Serial / IMEI**. The page says "Track each unit and check warranty history".
2. In **Warranty check**, type or scan the number in **Enter serial / IMEI** and tap **Check**.
3. StockSathi shows the product, the status, **Purchased** (purchase invoice, date, supplier) and **Sold** (sale invoice, date, customer, price), or **Not sold yet**.
Below the warranty check is the list of all serials with search and a **Status** filter. The statuses are: In stock, Sold, Returned to supplier and Defective.

## Rules and limits for batches and serials
- Batch tracking and serial tracking are available on every plan.
- Only owners and managers can switch tracking on or off, because only they edit products.
- Serial tracking can be switched on only when the product's stock is 0.
- A serial-tracked product is sold in whole units only, and every unit needs one serial.
- Expired batches are never sold.
- Stock count (chapter 9) skips serial-tracked products; adjust them with their serial numbers instead.

## FAQ
**Q: How does StockSathi know which batch to sell first?**
A: StockSathi always sells from the batch with the earliest expiry date first (first-expiry-first-out). You do not need to pick the batch in the POS.

**Q: Why can't I sell a medicine that is in stock?**
A: The stock of that medicine is probably expired. StockSathi never sells an expired batch and tells you how many units are expired. Check **Near expiry** and remove or return the expired batch.

**Q: How do I see medicines that expire next month?**
A: Open **Near expiry** and choose **Within** 30 days (or 60 days). The list shows every batch in stock with its expiry date and days left.

**Q: What do I do with expired stock?**
A: Either return the expired stock to the supplier with a purchase return, or remove the expired stock with **Adjust** → **Remove stock** and a note such as "expired". Both are recorded in the stock movement history.

**Q: I forgot to enter the batch number on a purchase. What happens?**
A: If the batch number is empty, StockSathi uses the purchase invoice number as the batch number. The expiry date still needs to be entered for expiry tracking to work.

**Q: How do I enter IMEI numbers for a mobile phone?**
A: Tick **Track serial / IMEI** on the phone product. On each purchase and sale, write the IMEI numbers in the box under the product, one per line. A barcode scanner can scan the IMEI straight into the box.

**Q: StockSathi says "Enter one serial/IMEI per unit". What does it mean?**
A: The quantity and the number of serials do not match. If you sell 2 phones, write exactly 2 IMEI numbers, one per line.

**Q: A customer came back with a phone. How do I check when it was sold?**
A: Open **Serial / IMEI**, type the IMEI in **Warranty check** and tap **Check**. StockSathi shows the sale invoice, date, customer and price, and also the purchase from the supplier.

**Q: Can I turn on serial tracking for a product that already has stock?**
A: No. Serial tracking can only be switched on while the product's stock is 0. Bring the stock to 0 first, or create a new product with serial tracking and enter the serials as opening stock.

**Q: Why is my phone not counted in stock count?**
A: StockSathi stock count skips serial-tracked products, because each unit needs its serial number. Fix their stock with **Adjust** and the serial numbers.

---

# 4. Purchases, suppliers, purchase orders and memo scan
A purchase in StockSathi records goods you bought from a supplier. Saving a purchase adds the goods to stock, updates the product's cost price, and adds any unpaid amount to the supplier's due. Purchases, suppliers and purchase orders are in the menu under **Buy**. Only owners and managers can see and use purchases, purchase orders and supplier payments.

## How to add a supplier
1. Open **Buy** → **Suppliers** and tap **New supplier**.
2. Fill in **Name**, and if you want **Phone**, **Email** and **Address**.
3. **Delivery lead time (days)**: how many days the supplier usually takes to deliver. StockSathi uses the delivery lead time for reorder suggestions.
4. **Opening due**: the amount you already owe this supplier from before ("Amount you already owe").
5. Tap **Save**.
The **Suppliers** list shows each supplier's **Due (payable)**. Search suppliers by name or phone, or tick **With due only**.

## How to record a purchase (stock in)
1. Open **Buy** → **Purchases** and tap **New purchase** (or **+ New purchase** on the dashboard).
2. Search or scan each product to add it. For each line, enter **Qty** and **Unit cost**.
3. For batch-tracked products, fill in **Batch no.** and **Expiry date** on the line. For serial-tracked products, write the serial / IMEI numbers, one per line.
4. In **Summary**, choose the **Supplier**, the **Date**, a **Discount** and VAT if any.
5. Choose the **Payment method** and enter how much you **Paid**. StockSathi shows the **Due** (the amount you still owe the supplier).
6. Tap **Save purchase**.
StockSathi gives each purchase a number like PUR-000001. The goods go into the warehouse selected in the menu. A purchase with due needs a supplier; otherwise StockSathi says "Select a supplier for a purchase with due".

## What happens when a purchase is saved
- The stock of every product in the purchase goes up in the selected warehouse.
- Each product's cost price changes to the unit cost of this purchase.
- The unpaid amount is added to the supplier's due.
- The paid amount is written in the cashbook.
- The purchase page shows the purchase with **⬇ PDF**, **Return items** and **All purchases**.

## How to pay a supplier
1. Open **Suppliers** and tap **Pay** next to the supplier, or open **Payments / Due** and tap **Make payment**.
2. Enter the **Amount**, choose the **Payment method** (CASH, BKASH, NAGAD, CARD or BANK) and add a **Note** if you want.
3. Tap **Make payment**. The supplier's due goes down by the amount.
StockSathi does not allow paying more than the due. Open the supplier to see the **Ledger** with every purchase, payment and return, and the running **Balance**. The ledger can be exported with **Export CSV**.

## How to return goods to a supplier (purchase return)
1. Open the purchase (from **Purchases**) and tap **Return items**.
2. Enter the **Return qty** for each product. StockSathi shows the **Return value**.
3. For serial-tracked products, choose the serials you are sending back.
4. Add a **Reason / note** and tap **Save return**.
"The return first reduces what you owe the supplier; any remainder is received back." The returned goods leave the stock, and the return gets a number like PRET-000001. Purchase returns can only be made by owners and managers, and all purchase returns are listed on the **Returns** page under **Purchase returns**.

## How to use purchase orders
A purchase order (PO) is an order you send to a supplier before the goods arrive. Purchase orders are on the BASIC and PRO plans. Open **Buy** → **Purchase orders** ("Order from suppliers, approve, send and receive into stock").
1. Tap **New purchase order**. Choose the **Supplier** and an **Expected date**, tap **Add product…** to add lines with **Qty** and **Unit cost**, then tap **Save draft**. The order gets a number like PO-000001.
2. Or tap **Draft from reorder suggestions**. StockSathi creates one draft order per supplier for the products that need reordering.
3. The owner opens the draft and taps **Approve**. Only the owner can approve a purchase order.
4. Tap **Send to supplier**. StockSathi marks the order as sent and shows a ready message with WhatsApp and Email buttons. Use **⬇ PDF** to send the order as a PDF.
5. When the goods arrive, tap **Receive all remaining**. StockSathi asks "Receive everything still pending into stock?" and creates a purchase for the received goods.
A draft can be deleted with **Delete**; an order that is not yet fully received can be stopped with **Cancel order**.
The purchase order statuses are: Draft, Approved, Sent, Partial (some goods received), Received and Cancelled.

## How to scan a supplier's memo with AI (Scan memo)
**Scan memo (AI)** reads a photo of a supplier's paper memo and prepares a draft purchase. Owners and managers can use Scan memo. Scan memo uses the AI daily limit (chapter 12).
1. Open **Buy** → **Scan memo (AI)**.
2. Tap **Take or choose photo** and photograph the memo straight and clearly. StockSathi says "Reading the memo… this can take a few seconds".
3. **Check the lines**: for each line, check **Pick product**, **Quantity** and **Unit cost**. Lines marked **Check match** need a second look. Untick **Include** for lines you do not want.
4. Tap **Create draft purchase**. StockSathi opens **New purchase** with the lines filled in and says "Review the prepared items, then save the purchase."
5. Check everything and tap **Save purchase**. Nothing is saved before this step.
If the photo cannot be read, StockSathi says "Could not read this photo. Take a clearer, straight photo of the memo."

## Rules and limits for purchases
- Only owners and managers can see purchases, record purchases, return goods to suppliers, pay suppliers and use purchase orders.
- Purchase orders need the BASIC or PRO plan.
- Only the owner can approve a purchase order.
- A purchase with due needs a supplier.
- A purchase return cannot send back more than is in stock or more than was bought.
- Scan memo needs AI to be available and counts towards the AI daily limit.

## FAQ
**Q: How do I add stock that I bought from a supplier?**
A: Record a purchase: open **Purchases** → **New purchase**, add the products with quantity and unit cost, choose the supplier, enter the paid amount and tap **Save purchase**. The stock goes up automatically.

**Q: I bought on credit from a supplier. How do I record that?**
A: In **New purchase**, choose the supplier and enter only what you paid in **Paid** (or 0). StockSathi adds the rest to the supplier's due, which shows on **Suppliers** and **Payments / Due**.

**Q: How do I see how much I owe each supplier?**
A: Open **Payments / Due** and look at "Suppliers you owe", or open **Suppliers** and tick **With due only**. Open a supplier to see the full ledger.

**Q: How do I pay a supplier's due?**
A: Tap **Pay** next to the supplier on **Suppliers** (or **Make payment** on **Payments / Due**), enter the amount and payment method, then tap **Make payment**.

**Q: Why can't my staff see Purchases?**
A: In StockSathi, purchases show cost prices, so only owners and managers can see and record purchases. Staff can sell, take customer payments and count stock.

**Q: How do I return damaged goods to the supplier?**
A: Open the purchase, tap **Return items**, enter the return quantity, add a note and tap **Save return**. The amount first reduces what you owe the supplier; any remainder is counted as money received back.

**Q: Can I take a photo of the supplier's memo instead of typing?**
A: Yes, with **Scan memo (AI)**. Take a clear photo, check the lines, tap **Create draft purchase**, then review and tap **Save purchase**. Scan memo needs AI and uses the AI daily limit.

**Q: Scan memo says it could not read the photo. What do I do?**
A: Take a new photo with the memo flat, straight and in good light, with the whole memo in the picture. Handwriting that is hard to read may not work; then enter the purchase by hand.

**Q: What is the difference between a purchase order and a purchase?**
A: A purchase order is only an order to the supplier; it does not change stock. A purchase adds the goods to stock. When the goods of a purchase order arrive, **Receive all remaining** turns the order into a purchase.

**Q: Why can't I approve the purchase order?**
A: Only the owner can approve a purchase order in StockSathi. A manager can create, send and receive orders, but the owner must approve the draft first.

**Q: Purchase orders show an "Upgrade the plan on the Subscription page" message. Why?**
A: Purchase orders are on the BASIC and PRO plans. On the FREE plan, the **Purchase orders** page shows a plan message ending with "Upgrade the plan on the Subscription page." Check your plan on the **Subscription** page. Purchase orders are also only for owners and managers.

**Q: Can I order from the reorder list directly?**
A: Yes. On **Purchase orders** tap **Draft from reorder suggestions**, or on **Reorder (AI)** use **Make purchase orders**. StockSathi creates one draft per supplier.

---

# 5. Selling: POS, invoices, voice sale and returns
StockSathi has two ways to sell. The **POS** is a fast till screen for the counter: scan or tap products, take the money, print a receipt. **New sale** (under **Sales**) is a full form with unit prices, VAT and a note, for bigger or wholesale bills. Every role (owner, manager and staff) can sell. Each sale gets an invoice number like INV-000001, reduces the stock in the selected warehouse, and is written in the cashbook.

## How to sell with the POS
1. Open **Overview** → **POS**. On a computer, **F2** jumps to the search box and **F9** checks out.
2. Add products in any of these ways: scan the barcode with a scanner into the box "Scan barcode or type product name"; type part of the name and pick the product; tap **📷** (**Scan with camera**) to scan with the phone camera; tap one of the quick product buttons; or use **🎤 Voice sale**.
3. In the **Cart**, change the quantity with **−** and **+**, or type the quantity. Scanning the same product again adds one more.
4. Choose a customer if you want, in "Walk-in customer (search to select)". A customer is needed for a sale on due (baki), for loyalty points and for price-list prices.
5. Enter a **Discount** if any. On BASIC and PRO you can also type a **Coupon** code and tap **Apply**, or tick **Use … points** (the number of points the customer has) for a customer with loyalty points.
6. Choose the payment method: **CASH**, **BKASH**, **NAGAD**, **CARD**, **BANK** or **DUE**. In the Bangla app the same buttons read নগদ, বিকাশ, নগদ (মোবাইল), কার্ড, ব্যাংক and বাকি.
7. For cash, type **Cash received** or tap a quick amount (the bill total, 100, 200, 500, 1000). StockSathi shows **Change to return**. If the customer pays less than the total, the rest shows as **Due**.
8. Tap **Checkout**. StockSathi shows **Sale complete** 🎉 with the receipt. Tap **🖨️ Print receipt** for an 80 mm thermal receipt, or **New sale** to start the next customer.

## How to sell by voice (Voice sale)
1. In the POS, tap **🎤 Voice sale**. Allow the microphone the first time.
2. Say the products, for example "দুইটা সাবান আর এক কেজি চিনি". StockSathi listens in the language of the app (Bangla or English).
3. StockSathi understands Bangla number words (দুই, দেড়, আধা), units (কেজি, লিটার, টা, গ্রাম, ডজন), the customer ("রহিমকে") and the payment (বাকি, নগদ, বিকাশ, "২০০ টাকা দিয়েছে"). Example: "রহিমকে ২ কেজি চিনি বাকিতে".
4. The recognised products are added to the cart and the customer and payment are filled in. Check the cart and tap **Checkout**. Nothing is saved before checkout.
Voice sale works in Chrome on Android and on a computer. In other browsers StockSathi says "Voice input is not supported in this browser. Use Chrome on Android or desktop." If no product was understood, StockSathi says "Did not catch a product"; speak again more slowly or add the product by hand.

## How to make a sale with the New sale form
1. Open **Sell** → **Sales** and tap **New sale** (or **+ New sale** on the dashboard).
2. Search or scan products to add them to **Items**. For each line, check **Qty** and **Unit price**. StockSathi warns "Only … in stock" (with the number in stock) if the quantity is more than the stock.
3. In **Summary**, choose the **Customer** and **Date**, and enter a **Discount**.
4. **VAT**: switch between **VAT (%)** and **VAT (amount)**. The percentage starts from the **Default VAT (%)** in Settings.
5. Choose the **Payment method**, enter **Paid**, and add a **Note** if you want. StockSathi shows **Due** or **Change to return**.
6. Tap **Complete sale**. StockSathi opens the sale page.

## How to print, download or share an invoice
Open the sale from **Sales** (or right after saving). On the sale page:
- Choose the paper: **A4** or **80mm thermal**, then tap **Print**. The default paper for the device is set in **Settings** → **Language & display** → **Default invoice paper**.
- Tap **⬇ PDF** to download the invoice as a PDF. Bangla product names print correctly in the PDF.
- Tap **Share invoice** to get a link to the invoice. Send the link by WhatsApp, open it, download the PDF, or use **Share…** on the phone. "Anyone with this link can see it (no cost or profit is shown)." An owner or manager can stop the link with **Turn off link**.
- Tap **Return items** to take goods back (see below).
- Owners and managers can tap **Book delivery** to send the order by courier (chapter 13).
The invoice shows the shop name, address and phone from Business settings, the items, subtotal, discount, VAT, paid, due and change, and the invoice footer text (or "Thank you for your purchase!").

## How to find old sales
Open **Sell** → **Sales**. Search by **Invoice no.**, choose **From** and **To** dates, and tap **Export CSV** to download the list. Owners and managers also see the **Profit** column. Tap a sale to open it.

## How to take a return from a customer (sale return)
1. Open the sale (find it in **Sales** by invoice number) and tap **Return items**.
2. Enter the **Return qty** for each product. StockSathi shows the **Return value**. You cannot return more than was sold ("Cannot return more than was sold").
3. For serial-tracked products, choose the serials that come back.
4. Choose the **Refund method** and add a **Reason / note**.
5. Tap **Save return**.
"The return first reduces the customer's due; any remainder is refunded." The goods go back into stock in the sale's warehouse, loyalty points earned on the returned goods are taken back, and the return gets a number like SRET-000001. Staff can take sale returns too.
All returns are listed on **Sell** → **Returns**: the **Sales returns** tab, and for owners and managers the **Purchase returns** tab, with return number, invoice, amount, **Due adjusted** and **Refunded**. Returns can be exported as CSV or PDF.

## Rules and limits for sales
- Every role can sell, print invoices, share invoices and take sale returns.
- A sale with any due needs a customer ("Select a customer for a sale with due (baki)"), and the due must fit within the customer's **Credit limit**.
- StockSathi never sells more than the stock in the selected warehouse, and never sells expired batches.
- Selling below the cost price creates an alert for the owner and manager (**Alerts**, type SALE_BELOW_COST).
- Staff never see profit on sales.
- The number of sales per month depends on the plan (chapter 15).
- Coupons and loyalty points need the BASIC or PRO plan; price lists need BASIC or PRO (chapter 7).
- Price-list prices are applied automatically in the POS for customers on a price list.

## FAQ
**Q: How do I make a sale quickly at the counter?**
A: Use the **POS**: scan or tap the products, choose the payment method, enter the cash received, and tap **Checkout**. On a computer, **F9** also checks out.

**Q: How do I sell on due (baki)?**
A: Choose the customer first, then choose **DUE** as the payment method, or enter less cash than the total. The unpaid amount is added to the customer's due. A sale on due always needs a customer.

**Q: Why does StockSathi say "Select a customer for a sale with due (baki)"?**
A: The paid amount is less than the total, so part of the bill would be due. StockSathi needs to know whose due it is. Pick the customer in the customer box, or take the full payment.

**Q: The sale is blocked because of the credit limit. What do I do?**
A: The customer's due would go above the customer's **Credit limit**. Take more payment now, or ask the owner or manager to raise the credit limit on the customer (Customers → Edit).

**Q: How do I print a receipt on a thermal printer?**
A: After checkout, tap **🖨️ Print receipt** in the **Sale complete** window; the receipt is made for 80 mm thermal paper. For an old sale, open it, choose **80mm thermal** and tap **Print**.

**Q: How do I send the invoice to the customer on WhatsApp?**
A: Open the sale, tap **Share invoice**, then tap WhatsApp. The customer gets a link to the invoice. The link never shows your cost or profit.

**Q: Can I use the phone camera to scan barcodes?**
A: Yes. In the POS, tap **📷** (**Scan with camera**) and point the camera at the barcode. Allow camera access when the phone asks.

**Q: Voice sale is not working. Why?**
A: Voice sale needs Chrome on Android or on a computer, and microphone permission. If StockSathi says "Allow microphone access to use voice input", allow the microphone for the site in the browser settings.

**Q: How do I take back goods from a customer? (return)**
A: Find the sale in **Sales**, open it, tap **Return items**, enter the return quantity, choose the refund method and tap **Save return**. The goods go back into stock.

**Q: The customer had due. What happens to the money on a return?**
A: The return value first reduces the customer's due. Only the remainder, if any, is refunded in cash or by the chosen refund method.

**Q: How do I add VAT to a sale?**
A: Use **New sale**: switch **VAT (%)** or **VAT (amount)** and enter the VAT. The owner sets the usual rate in **Settings** → **Business settings** → **Default VAT (%)**.

**Q: Can I change the price of a product during a sale?**
A: Yes, in **New sale** you can change the **Unit price** on the line. In the POS, use **Discount** for a lower price.

**Q: Can I delete or edit a sale after saving?**
A: StockSathi has no button to edit or delete a saved sale. To correct a sale, take a return with **Return items** and make a new sale.

**Q: How do I see today's sales?**
A: The dashboard shows **Today's sales**. For a list, open **Sales** and set **From** and **To** to today. Owners and managers can also use **Reports** → **Sales report**.

**Q: Why did StockSathi warn "Only … in stock" (with the number in stock)?**
A: The quantity on the line is more than the stock in the selected warehouse. StockSathi does not sell more than the stock. Check the warehouse selected in the menu, or record the missing purchase first.

---

# 6. Customers, dues (baki), payments, reminders and installments
StockSathi keeps a list of your customers and how much each customer owes you (due, or baki). A customer's due goes up with every sale on due and goes down with every payment and return. Customers are in the menu under **Sell** → **Customers**, and all money owed to you and by you is on **Sell** → **Payments / Due**. Every role can add customers and receive customer payments.

## How to add a customer
1. Open **Customers** and tap **New customer**.
2. Fill in **Name**, and if you want **Phone** and **Address**.
3. **Opening due**: if the customer already owed you money before you started StockSathi, enter that amount ("Amount the customer already owes").
4. **Credit limit** (owner and manager only): the most due the customer may have. "Empty = no limit".
5. **Price list** (owner and manager only, BASIC and PRO): choose a price list such as wholesale, or leave "Regular prices".
6. Tap **Save**.
You can also add a customer while selling, from the customer box in the POS or the New sale form.

## How to see who owes you money
- **Customers** shows each customer's **Due (receivable)**. Tick **With due only** to see only customers who owe you. Search by name or phone.
- **Payments / Due** shows "Customers who owe you" and "Suppliers you owe".
- The dashboard shows **Receivable (customer due)** as one total.

## How to receive a payment from a customer
1. On **Customers**, tap **Receive** next to the customer. Or open **Payments / Due** and tap **Receive payment**, or open the customer and use **Receive payment**.
2. Enter the **Amount**, choose the **Payment method** (CASH, BKASH, NAGAD, CARD or BANK) and add a **Note** if you want.
3. Tap **Receive payment**. The customer's due goes down and the money is written in the cashbook.
StockSathi does not accept a payment larger than the due. If the customer has an installment plan, the payment is also applied to the earliest unpaid installments.

## How to read a customer's ledger (khata)
1. Open **Customers** and tap the customer's name.
2. The top shows **Due (receivable)**, **Credit limit** (or "No limit") and **Opening balance**.
3. The **Ledger** lists every sale, payment and return with **Date**, **Type**, **Description**, **Debit**, **Credit** and running **Balance**. Debit means the customer owes more; credit means the customer owes less.
4. Choose a **From** date to see only part of the ledger. The **Closing balance** is the customer's current due.
5. Tap **Export CSV** to download the ledger.
Tap **Share statement** to send the customer a link to their account statement, for example on WhatsApp. An owner or manager can stop the link with **Turn off link**.

## How to send a due reminder SMS
1. Open the customer (the customer must have due). Owners and managers see **📩 Send due reminder**.
2. Tap **Send due reminder**. If StockSathi's SMS service is connected, StockSathi says "Reminder SMS sent". If the SMS gateway is not set up on the server yet, StockSathi says "Reminder logged (SMS gateway not set up yet)" and no SMS is sent.
StockSathi can also send due reminders automatically. The owner sets this in **Settings** → **SMS reminders & alerts** → **Due reminder every (days)**: "Customers with due get an SMS at most this often. 0 = off." The default is every 7 days. The **SMS history** on the same card shows every SMS with status **Sent**, **Logged only** or **Failed**. The reminder language follows **Language for AI summaries and SMS** in Business settings. The number of SMS per month depends on the plan (chapter 15).

## How to split a big due into installments
Installments are on the BASIC and PRO plans. Owners and managers create installment plans; anyone can take installment payments.
1. Open the customer and tap **🗓️ Split into installments**, or open **Sell** → **Installments** and tap **New installment plan**.
2. Choose the **Customer**. StockSathi shows the **Current due**.
3. **Amount (default: full due)**: leave empty to split the whole due, or enter a part.
4. **Number of installments**: from 2 to 60.
5. **Every**: **Month**, **2 weeks**, **Week** or **Day**.
6. **First due date**. StockSathi shows "About … each" (the amount of each installment).
7. Tap **Create plan**.
The **Installments** page ("Split big dues into weekly or monthly installments and track who is late") has the tabs **Due this week**, **Active plans**, **Completed** and **Cancelled**. **Due this week** shows each installment's due date and how many days late it is, with **Take payment**. **Active plans** shows **Total**, **Paid**, **Remaining** and **Next due**. **Cancel** on a plan asks "Cancel this plan? The due stays on the customer."

## How to edit a customer
Open the customer and tap **Edit**. Anyone can change the name, phone and address. Only owners and managers can change the credit limit and the price list. StockSathi has no button to delete a customer, because the customer's sales history must stay.

## Rules and limits for customers and dues
- Every role can add and edit customers, see dues and receive customer payments.
- Only owners and managers can set the credit limit, assign a price list, send a due reminder, and create or cancel installment plans.
- A sale on due always needs a customer, and the new due must fit the credit limit.
- A payment cannot be larger than the customer's due.
- Installments need the BASIC or PRO plan. SMS counts towards the monthly SMS limit of the plan.
- Automatic due reminders are set only by the owner.

## FAQ
**Q: How do I see how much a customer owes?**
A: Open **Customers**; the **Due (receivable)** column shows each customer's due. Tap the customer for the full ledger with every sale and payment.

**Q: A customer paid part of the due. How do I enter it?**
A: Tap **Receive** next to the customer on **Customers** (or **Receive payment** on **Payments / Due**), enter the amount paid, choose the payment method and tap **Receive payment**.

**Q: The customer wants to pay more than the due. Can I take it?**
A: StockSathi does not accept a payment larger than the due. Take only the due amount.

**Q: How do I enter old baki from my paper khata?**
A: When you add the customer, put the old amount in **Opening due**. The opening due appears as the first line in the customer's ledger.

**Q: How do I stop a customer from taking too much on credit?**
A: The owner or manager sets a **Credit limit** on the customer (Customers → Edit). StockSathi then blocks any sale on due that would take the customer's due above the credit limit.

**Q: How do I send the customer a reminder about the due?**
A: Open the customer and tap **📩 Send due reminder** (owner or manager). For automatic reminders, the owner sets **Due reminder every (days)** in **Settings** → **SMS reminders & alerts**.

**Q: StockSathi says "Reminder logged (SMS gateway not set up yet)". Why was no SMS sent?**
A: The SMS service is not connected on the StockSathi server yet, so StockSathi only records the reminder. The SMS gateway is set up by StockSathi, not in your shop settings. Meanwhile, use **Share statement** to send the customer a WhatsApp link.

**Q: How do I send a customer their account statement?**
A: Open the customer and tap **Share statement**. Send the link by WhatsApp or copy it. The statement shows the customer's sales, payments and due.

**Q: Can I give a customer installments for a big due?**
A: Yes, on BASIC and PRO. Open the customer, tap **Split into installments**, choose the number of installments and how often, and tap **Create plan**.

**Q: How do I see which installments are late?**
A: Open **Installments** → **Due this week**. Each installment shows its due date and how many days late it is, with **Take payment**.

**Q: What happens to the due if I cancel an installment plan?**
A: Cancelling a plan does not remove the money owed: "The due stays on the customer." Only the installment schedule stops.

**Q: How do I delete a customer?**
A: StockSathi has no delete button for customers, because their sales history must stay correct. You can edit the customer's name and details.

**Q: My staff can receive payments. Is that allowed?**
A: Yes. In StockSathi every role can receive customer payments. Only owners and managers can pay suppliers.

---

# 7. Coupons, loyalty points and price lists
StockSathi has three ways to give customers better prices. Coupons are discount codes that a customer gives at the till. Loyalty points are earned on every purchase and can be spent as a discount later. Price lists give chosen customers, such as wholesale buyers or dealers, their own prices. Coupons, loyalty points and price lists are on the BASIC and PRO plans.

## How to create a coupon
Open **Sell** → **Coupons & loyalty** ("Discount codes for the till and points that bring customers back"). Owners and managers create coupons.
1. In **Coupons**, tap **New coupon**.
2. **Code**: the word the customer says, for example EID10. StockSathi saves coupon codes in capital letters.
3. **Type**: **Percent (%)** or **Fixed amount (৳)**. **Value**: how much discount, for example 10 (%) or 50 (৳).
4. Optional limits: **Minimum bill** (the coupon works only on bills of at least this amount), **Maximum discount** (the most a percent coupon can take off), **Usage limit** (how many times the coupon can be used in total), **Starts** and **Ends** dates, and a **Description**.
5. Keep **Active** ticked and tap **Save**.
The coupon list shows each coupon's **Discount**, **Valid** dates, **Used** count and **Status**, with **Edit** and **Delete**.

## How to use a coupon at the till
1. In the POS, add the products.
2. Type the code in **Coupon code** and tap **Apply**.
3. If the coupon can be used, the discount is added to the bill. If not, StockSathi says why, for example the bill is below the minimum, the coupon has expired, or the usage limit is reached.
4. Tap **Remove coupon** to take the coupon off, then **Checkout**.

## How to set up loyalty points
Only the owner changes the loyalty settings, on **Coupons & loyalty** → **Loyalty points**.
1. Tick **Customers earn points on every purchase**.
2. **Taka spent per point**: how many taka a customer spends to earn 1 point. The default is 100.
3. **Value of 1 point (৳)**: how many taka 1 point is worth as a discount. The default is 1.
4. **Minimum points to redeem**: a customer needs at least this many points before spending them.
5. Tap **Save**.
Points are earned on the bill total without VAT, and only for sales with a customer selected. When a customer returns goods, the points earned on those goods are taken back.

## How customers spend loyalty points
1. In the POS, choose the customer. If the customer has enough points, **⭐ Use … points** appears.
2. Tick **Use … points** (the number of points the customer has). The value of the points is taken off the bill.
3. Tap **Checkout**.
On the customer's page, the **Loyalty points** card shows the points and history. The owner can tap **Adjust points** and enter **Points (use minus to remove)** to add or remove points by hand.

## How to create a price list (wholesale or dealer prices)
Open **Sell** → **Price lists** ("Wholesale, dealer or quantity-break prices for chosen customers"). Owners and managers manage price lists.
1. Tap **New price list**, enter a **Name** (e.g. Wholesale) and tap **Create**.
2. Open the price list, tap **Add product…** and add products. Each line shows the **Regular price**.
3. Enter **From quantity** and **List price**. To give a lower price for bigger quantities, add the same product again with a higher **From quantity**. StockSathi uses the line with the highest "from quantity" that is not above the quantity sold.
4. Tap **Save prices**.
5. In **Customers on this list**, choose a customer and tap **Assign**. "Sales to these customers use the list price automatically." You can also set the price list on the customer (Customers → Edit → **Price list**).
6. **Deactivate** stops a price list without deleting it; **Activate** turns it back on; **Delete** removes it.
In the POS, choosing a customer on a price list changes the cart to the list prices automatically. In the **New sale** form, check the **Unit price** on each line.

## Rules and limits
- Coupons, loyalty points and price lists need the BASIC or PRO plan.
- Owners and managers create, edit and delete coupons and price lists.
- Only the owner changes loyalty settings and adjusts a customer's points by hand.
- Every role can apply a coupon and use a customer's points in the POS.
- Loyalty points need a customer on the sale. Points are earned on the total without VAT.

## FAQ
**Q: How do I give a discount code for Eid?**
A: Open **Coupons & loyalty**, tap **New coupon**, enter a code like EID10, choose **Percent (%)** with value 10, set **Starts** and **Ends**, and tap **Save**. Customers say the code and the cashier types it in **Coupon code** in the POS.

**Q: The coupon does not work at the till. Why?**
A: StockSathi shows the reason when a coupon cannot be used. Common reasons: the bill is below the **Minimum bill**, the date is outside **Starts**/**Ends**, the **Usage limit** is reached, or the coupon is not **Active**.

**Q: How do loyalty points work?**
A: With loyalty on, a customer earns 1 point for every "Taka spent per point" (default 100 taka), counted on the bill without VAT. Each point is worth "Value of 1 point" (default 1 taka) as a discount on a later bill.

**Q: How does a customer use their points?**
A: Choose the customer in the POS. When the customer has at least the minimum points, tick **Use … points** (the number of points the customer has) and the discount is taken off the bill.

**Q: A customer returned goods. What happens to their points?**
A: StockSathi takes back the points that were earned on the returned goods.

**Q: Can I give points to a customer by hand?**
A: Yes, the owner can. Open the customer, tap **Adjust points** on the **Loyalty points** card, enter the points (use minus to remove) and tap **Save**.

**Q: How do I give wholesale prices to some customers?**
A: Create a price list in **Price lists** (e.g. Wholesale), add products with the **List price**, tap **Save prices**, then assign the customers. In the POS, those customers get the wholesale prices automatically.

**Q: Can I give a lower price when someone buys 10 or more?**
A: Yes. In a price list, add the product with **From quantity** 10 and the lower **List price**. StockSathi uses the price for the highest "from quantity" that the sale reaches.

**Q: Coupons or price lists say "Upgrade the plan on the Subscription page". Why?**
A: Coupons, loyalty points and price lists are on the BASIC and PRO plans. On FREE, StockSathi shows this plan message. See chapter 15 and the **Subscription** page.

---

# 8. Warehouses, branches and stock transfers
StockSathi keeps stock separately for each warehouse. A warehouse can be a godown, a second shop or a branch. Every business starts with one warehouse called "Main", which is the default warehouse. Warehouses are in the menu under **Stock** → **Warehouses** ("Stock is kept per warehouse"), and moving stock between warehouses is under **Stock** → **Stock transfers**.

## How to add a warehouse or branch
1. Open **Stock** → **Warehouses** and tap **+ New warehouse** (owner and manager).
2. Enter the **Name** and, if you want, the **Address**.
3. Tap **Save**.
The **Warehouses / branches** page shows each warehouse's **Products**, **Units** and (owner/manager) **Stock value**. Tap a warehouse to see the products and quantities in it. The number of warehouses allowed depends on the plan (chapter 15).

## How to choose the warehouse you are working in
When the business has two or more active warehouses, the **Branch / warehouse** selector appears at the top of the menu, under the business name. The warehouse chosen there is used for:
- POS and New sale (stock goes out of this warehouse),
- purchases and receiving purchase orders (stock comes in here),
- stock adjustments and opening stock of new products,
- product imports,
- stock counts.
Each device remembers its own choice, so the branch phone can stay on the branch warehouse while the main shop computer stays on "Main".

## How to change the default warehouse, edit or deactivate a warehouse
- **Edit**: change the name or address (owner and manager).
- **Make default**: only the owner can make another active warehouse the default.
- **Deactivate**: owners and managers can deactivate a warehouse that is not the default. A warehouse that still holds stock cannot be deactivated; move the stock out first with a stock transfer.
- **Activate**: turns a deactivated warehouse back on.

## How to move stock from one warehouse to another (stock transfer)
Stock transfers are for owners and managers. You need at least two active warehouses; otherwise StockSathi says "Add a second warehouse first to transfer stock."
1. Open **Stock** → **Stock transfers** ("Move stock from one warehouse/branch to another") and tap **New transfer**.
2. Choose **From** and **To**. They must be different ("Pick two different warehouses").
3. Search each product in "Search product to transfer" and enter the **Quantity**. For serial-tracked products, write the serial / IMEI numbers that move, one per line.
4. Add a **Note** if you want and tap **Transfer stock**.
The transfer gets a number like TRF-000001. The stock goes down in the "From" warehouse and up in the "To" warehouse at once. Batch-tracked stock moves first-expiry-first. A transfer cannot move more than the "From" warehouse has.

## Rules and limits
- Every role can see warehouses and choose the working warehouse.
- Owners and managers add, edit, deactivate and activate warehouses, and make stock transfers.
- Only the owner can change the default warehouse.
- The default warehouse and warehouses that hold stock cannot be deactivated.
- FREE allows 2 warehouses and BASIC 5; PRO has no warehouse limit (see chapter 15 for the current limits).

## FAQ
**Q: I have two shops. Can StockSathi keep their stock separately?**
A: Yes. Add each shop as a warehouse in **Warehouses**. Stock, sales and purchases are then counted per warehouse, and each device chooses its shop in **Branch / warehouse**.

**Q: Where do I choose the branch?**
A: The **Branch / warehouse** selector is at the top of the menu, under the business name. It only appears when the business has two or more active warehouses.

**Q: Stock shows 0 in the POS but the product has stock. Why?**
A: The stock is probably in another warehouse. Check the **Branch / warehouse** selected in the menu, or open the product and look at **Stock by warehouse**. Move stock with a stock transfer if needed.

**Q: How do I send goods from the godown to the shop?**
A: Open **Stock transfers**, tap **New transfer**, choose the godown in **From** and the shop in **To**, add the products and quantities, then tap **Transfer stock**.

**Q: Why can't I deactivate a warehouse?**
A: StockSathi does not deactivate the default warehouse or a warehouse that still holds stock. Make another warehouse the default (owner), and move all stock out with a stock transfer first.

**Q: My staff can't make a transfer. Is that normal?**
A: Yes. Stock transfers are only for owners and managers in StockSathi.

**Q: StockSathi says I cannot add more warehouses. Why?**
A: Your plan's warehouse limit is reached. The message ends with "Upgrade the plan on the Subscription page." See the limits on the **Subscription** page.

---

# 9. Stock count (checking the shelves)
Stock count in StockSathi is for checking that the stock in the app matches the goods on your shelves. You count the shelves with a barcode scanner or a phone, StockSathi shows the differences, and when you finish, StockSathi turns the differences into stock adjustments. Stock count is in the menu under **Stock** → **Stock count** ("Count the shelves with a scanner or phone; differences become stock adjustments"). Stock count is available on every plan, including FREE.

## How to start a stock count
1. Choose the warehouse to count in the **Branch / warehouse** selector in the menu (if you have more than one warehouse).
2. Open **Stock** → **Stock count** and tap **+ Start a count** (owner and manager).
3. Choose a **Category (optional)** to count only one category, or keep **All products**. Add a **Note** if you want.
4. Tap **Start**. StockSathi says "Stock count opened" and gives the count a number like CNT-000001.
Only one count can be open per warehouse at a time.

## How to count products
Anyone (owner, manager or staff) can count in an open count.
1. Open the count from the list.
2. Scan a barcode with the scanner, or type a barcode or SKU, in the box "Scan or type a barcode / SKU and press Enter (+1)". Each scan adds 1 to the counted quantity.
3. On a phone, tap **Camera** to scan with the phone camera.
4. For products with many units, type the counted quantity directly in the product's row.
5. The top shows **Counted**, **Remaining**, **With difference** and (owner/manager) **Net value difference**.
6. Use the filters **All**, **Not counted** and **Differences** to see what is left or what is different. Each row shows **Expected**, **Counted** and **Difference**.
The expected quantity is the stock at the moment the product was first counted, so sales made during the count are not counted as differences.

## How to finish a stock count
1. When counting is done, the owner or manager taps **Finish and adjust stock**.
2. StockSathi asks "Finish the count and adjust stock to the counted quantities?" Confirm.
3. StockSathi says "Stock adjusted to the count". Every difference becomes a stock adjustment in the product's stock movement history.
To stop without changing stock, tap **Cancel count** and confirm "Cancel this count?".
Serial-tracked products are skipped when the count is finished; adjust them with their serial numbers instead (chapter 3).

## Rules and limits
- Stock count is on every plan.
- Only owners and managers start, finish and cancel counts. Every role can count.
- One open count per warehouse.
- Products not counted are not changed when the count is finished.
- Serial-tracked products are skipped.

## FAQ
**Q: How do I check if my stock is correct?**
A: Start a count in **Stock count**, scan or count every product on the shelves, then tap **Finish and adjust stock**. StockSathi shows the differences and fixes the stock to what you counted.

**Q: Can my staff count the stock?**
A: Yes. The owner or manager starts the count, then any staff member can open the count and scan products. Only the owner or manager can finish it.

**Q: Can I count with my phone?**
A: Yes. Open the count on the phone and tap **Camera** to scan barcodes with the phone camera. Each scan adds 1.

**Q: I have 50 packets of one product. Do I have to scan 50 times?**
A: No. Type the counted quantity in the product's row instead of scanning each packet.

**Q: Sales happened while we were counting. Will the count be wrong?**
A: No. StockSathi takes the expected quantity at the moment each product is first counted, so sales during the count are not shown as differences.

**Q: What happens to products I did not count?**
A: Products that were not counted are left unchanged when you finish the count. Use the **Not counted** filter before finishing to see which products are left.

**Q: Why can't I start a new count?**
A: Only one count can be open per warehouse. Finish or cancel the open count first. Also, only owners and managers can start counts.

**Q: Can I count only one shelf or category?**
A: Yes. When starting the count, choose a **Category (optional)**. Only products in that category are in the count.

---

# 10. Cashbook, day close and expenses
The StockSathi cashbook shows how much money you have in cash, bKash, Nagad, card and bank ("Cash, bKash, Nagad and bank balances, updated by every sale, payment and expense"). Every sale, customer payment, supplier payment, purchase, expense and return writes a cashbook entry automatically, so you do not need to enter them twice. Expenses such as rent, salary and bills are recorded on the **Expenses** page. Both are in the menu under **Money**. The cashbook is on every plan; expenses are for owners and managers.

## What the cashbook shows (Accounts tab)
Open **Money** → **Cashbook**. The **Accounts** tab shows **Total money** and one card per account, for example Cash, bKash, Nagad and Bank, with the balance of each. StockSathi creates an account for a payment method the first time it is used.
- **Manual entry** (owner and manager): add money that is not a sale or payment. Choose the **Account**, the **Direction** ("Money in (e.g. capital)" or "Money out (e.g. owner withdrawal)"), the **Amount** and a **Note**.
- **Move money** (owner and manager): move money between accounts, for example from bKash to Bank. Choose **From account**, **To account** and **Amount**.
- **Add account** (owner only): add another account, for example a second bank, with a **Name**, **Type** and **Opening balance** (money held before you started the cashbook).
- **Make default** (owner only): make an account the default one for its type.

## How to see cashbook entries (Entries tab)
The **Entries** tab (owner and manager) lists every entry with **Time**, account, **In**, **Out** and note. Choose one account or **All accounts** and a date range. The top shows **Money in**, **Money out**, **Net** and **Closing balance**.

## How to close the day (match the cash drawer)
Day close compares the cash in the drawer with what StockSathi expects. Every role can close the day.
1. Open **Cashbook** → **Day close**.
2. Choose the **Account** (normally Cash) and the **Date** (today).
3. StockSathi shows **Opening**, the money in and out of the day, and **Expected in drawer**.
4. Count the cash in the drawer and enter it in **Cash counted in drawer**. StockSathi shows **Matches**, **Short by …** or **Over by …**.
5. Add a **Note** if you want and tap **Close the day**.
StockSathi says "Day closed – cash matched", "Day closed – cash short" or "Day closed – cash over". If there is a difference, StockSathi books the difference as a day-close entry so the cashbook matches the drawer. A day can be closed only once; then StockSathi shows "This day is closed". Owners and managers see **Past closings** with expected and counted amounts.

## How to record an expense
1. Open **Money** → **Expenses** and tap **Add expense** (owner and manager).
2. **Expense category**: type a category or pick a suggestion: Rent, Salary, Electricity, Internet, Transport, Snacks / tea, Maintenance, Marketing, Other.
3. Enter the **Amount**, **Date** and **Payment method**, and a **Note** if you want.
4. Tap **Save**.
The expense is paid from the chosen account in the cashbook and is subtracted in the **Profit & loss** report. The Expenses page shows **Total expenses** for the chosen **From**/**To** dates, with each expense's **Category**, **Method** and amount. **Delete** removes an expense after "Delete this expense?".

## Rules and limits
- The cashbook is on every plan. Every role can see accounts and close the day.
- Owners and managers can see entries, make manual entries and move money.
- Only the owner can add accounts and change the default account.
- Expenses can be seen, added and deleted only by owners and managers.
- A day can be closed only once per account.

## FAQ
**Q: How much cash should be in my drawer now?**
A: Open **Cashbook** → **Day close**, choose Cash and today's date. **Expected in drawer** shows how much cash StockSathi expects from the opening balance and today's cash in and out.

**Q: The cash in the drawer is less than StockSathi says. What do I do?**
A: Enter the counted cash in **Day close** → **Cash counted in drawer** and tap **Close the day**. StockSathi shows "cash short", books the difference so the cashbook matches the drawer, and keeps the record in **Past closings**.

**Q: Do I have to enter sales in the cashbook myself?**
A: No. Every sale, payment, purchase, expense and return writes its cashbook entry automatically, in the account of its payment method.

**Q: I put my own money into the shop. How do I record it?**
A: Use **Manual entry** with the direction "Money in (e.g. capital)", choose the account, enter the amount and a note. Owners and managers can make manual entries.

**Q: I took money out of the shop for home. How do I record it?**
A: Use **Manual entry** with the direction "Money out (e.g. owner withdrawal)" and a note.

**Q: I sent bKash money to the bank. How do I record it?**
A: Use **Move money**: **From account** bKash, **To account** Bank, and the amount. The total money does not change.

**Q: How do I add shop rent or salary?**
A: Open **Expenses**, tap **Add expense**, pick Rent or Salary as the category, enter the amount and payment method, and tap **Save**. The expense shows in the Profit & loss report.

**Q: Why can't my staff see Expenses?**
A: In StockSathi, expenses are only for owners and managers. Staff can still see the cashbook accounts and close the day.

**Q: I closed the day by mistake. Can I close it again?**
A: No. A day can be closed only once per account; StockSathi then shows "This day is closed". If the count was wrong, the owner or manager can correct the cash with a **Manual entry** and a note.

---

# 11. Reports and exports
StockSathi reports show how the business is doing: sales, profit, stock value, best and slow products, and more. Reports are in the menu under **Money** → **Reports** and are only for owners and managers, because reports show cost and profit. Most reports can be downloaded as CSV (for Excel) or PDF.

## How to open a report and choose dates
1. Open **Money** → **Reports**.
2. Pick a tab: **Sales report**, **Profit & loss**, **Stock valuation**, **Top products** or **Dead stock**. On BASIC and PRO there are also **Busy hours**, **Staff & commission**, **Margins**, **ABC analysis** and **VAT**.
3. Choose the dates with **From** and **To**, or tap a quick button: **Today**, **7 days** or **30 days**. Dates follow Bangladesh time.
4. Tap the CSV or PDF button next to the report to download it.

## What each StockSathi report shows
- **Sales report**: **Invoices**, **Sales**, **Received**, **Due**, **Returns**, **Net sales** and **Profit** for the period, a **Daily sales** chart and a **By day** table.
- **Profit & loss**: **Gross sales**, **Sales returns**, **Discount**, **VAT collected**, **Net revenue**, **Cost of goods sold**, **Gross profit**, **Expenses** and **Net profit**, plus **Expenses by category**.
- **Stock valuation**: **Stock value (cost)** and **Stock value (sale price)** for all stock, with each product's stock, cost and value. Stock valuation is for today, not for a date range.
- **Top products**: best-selling products by **Qty sold**, **Revenue** and **Profit**.
- **Dead stock**: products with "No sales in the last" 30, 60, 90 or 180 days, with **Last sold** (or **Never**) and the value stuck in them.
- **Busy hours** (BASIC, PRO): **Busiest hours**, **Sales by hour** and a **Week heatmap**, to plan staff and opening hours.
- **Staff & commission** (BASIC, PRO): each user's **Invoices**, **Net sales**, **Average sale**, **Discount given**, **Profit** and **Commission**, and the **Total commission**. "Set each person's commission % on the Users page."
- **Margins** (BASIC, PRO): revenue, cost, profit and **Margin** per product, sorted by most profit, highest or lowest margin, or most revenue, and a list of **Loss-making products**.
- **ABC analysis** (BASIC, PRO): products in class A, B and C **By revenue** or **By profit**; class A products bring most of the money.
- **VAT** (BASIC, PRO): **Current VAT rate**, **VAT collected**, **VAT refunded**, **Net VAT payable**, and a table by **Month** with **Gross sales**, **Taxable value** and **Net VAT**.

## Other downloads in StockSathi
- **Sales** and **Purchases** lists: **Export CSV**.
- A single sale or purchase: **⬇ PDF**.
- Customer and supplier ledgers: **Export CSV**.
- **Returns**, **Expenses** and **Near expiry**: CSV (and PDF for returns and expenses).
- Purchase orders: **⬇ PDF**.
- Full backup of the business as JSON or Excel: owner only, on **API, webhooks & backup** (chapter 18).

## Rules and limits
- Reports are only for owners and managers. Staff never see profit or cost.
- Sales report, Profit & loss, Stock valuation, Top products and Dead stock are on every plan.
- Busy hours, Staff & commission, Margins, ABC analysis and VAT are advanced reports on BASIC and PRO.
- Report dates use Bangladesh days; the "To" date is included.

## FAQ
**Q: How much profit did I make this month?**
A: Open **Reports** → **Profit & loss**, set **From** to the 1st of the month and **To** to today. **Net profit** is profit after cost of goods and expenses. The dashboard also shows **This month's profit** (gross, before expenses).

**Q: Why is the dashboard profit different from Net profit in Profit & loss?**
A: The dashboard profit is sales minus cost of goods. **Net profit** in Profit & loss also subtracts expenses (and accounts for returns), so it is usually lower.

**Q: Which products sell the most?**
A: Open **Reports** → **Top products** and choose the dates. The list shows quantity sold, revenue and profit for each product.

**Q: Which products are not selling?**
A: Open **Reports** → **Dead stock** and choose 30, 60, 90 or 180 days. You see products with no sales in that time and the money stuck in them.

**Q: How much is my total stock worth?**
A: Open **Reports** → **Stock valuation**. It shows the stock value at cost price and at sale price. The dashboard also shows **Stock value (cost)**.

**Q: How do I send a report to my accountant in Excel?**
A: Open the report, choose the dates and tap CSV. A CSV file opens in Excel and Google Sheets. Tap PDF for a printable version.

**Q: How do I calculate sales commission for my staff?**
A: The owner sets each user's **Sales commission (%)** in **Users** → **Edit**. Then **Reports** → **Staff & commission** shows each person's net sales and commission for the chosen dates (BASIC and PRO).

**Q: Where can I see the VAT I collected?**
A: **Profit & loss** shows **VAT collected** on every plan. On BASIC and PRO, the **VAT** tab shows VAT collected, refunded and payable by month.

**Q: My manager can see reports but staff cannot. Why?**
A: Reports show cost and profit, so StockSathi shows them only to owners and managers.

---

# 12. AI features: assistant, daily summary, reorder, forecast and memo scan
StockSathi has AI features that read your own shop data and answer in Bangla or English. The AI features are: the **AI assistant** (the ✨ button), the **AI daily summary** on the dashboard, **Reorder (AI)** explanations, **Scan memo (AI)**, and AI column matching in **Import products**. **Demand forecast** uses statistics and does not need AI. Each business has a daily AI limit; every AI request counts 1 against the limit, and the limit starts again the next day.

## How to check if AI is available and how much is used today
The owner opens **Settings** → **AI features**. If AI is on, the card says "AI is available. Used today: … of … requests." (for example "AI is available. Used today: 3 of 10 requests."). If AI is not set up on the server, the card says **AI not configured**.
The daily AI limit depends on the plan: FREE 10 requests a day, BASIC 50, PRO 200 (see chapter 15 for the current limits).

## How to use the AI assistant
1. Tap the round **✨** button at the bottom right of any page. The **AI assistant** panel opens ("Ask in Bangla or English").
2. Type a question in "Type your question…" and tap **Send**, or tap an example: "How much did I sell today?", "Which products are running low?", "Who owes me the most?".
3. The assistant answers from your live shop data. The assistant never invents numbers.
The AI assistant works for every role. For staff, the assistant never shows cost or profit.
Good questions to ask: "আজ কত বিক্রি হলো?", "কোন পণ্যের স্টক কমে যাচ্ছে?", "কার কাছে সবচেয়ে বেশি পাওনা?", "What were my top 5 products this week?".

## How the AI daily summary works
Owners and managers see the **AI daily summary** card on the dashboard. The AI daily summary writes today's numbers in a few simple sentences. Tap **Refresh** to write it again with the latest numbers (this uses one AI request). The language of the summary follows **Language for AI summaries and SMS** in Business settings.

## How to use reorder suggestions (Reorder (AI))
**Reorder (AI)** (owner and manager) shows what to buy next ("AI looks at sales speed and stock to suggest what to buy").
1. Open **Buy** → **Reorder (AI)**.
2. Choose **Cover** 7, 14 or 30 **days**: how many days of sales the new stock should last.
3. The list shows each product's **Stock**, **Days left**, **Suggested qty**, **Unit cost** and **Why**, grouped by supplier ("No supplier yet" for products without a supplier).
4. Tap **Create draft purchase (…)** (with the number of lines) to open a new purchase with the suggested lines, or **Make purchase orders** to create draft purchase orders, one per supplier (BASIC and PRO).
The suggested quantities come from sales statistics; the AI only writes the explanation. When AI is off or the daily limit is used up, StockSathi still shows the statistical suggestions without the AI explanation. If nothing is needed, the page says "Nothing needs reordering right now".

## How to read the demand forecast
**Demand forecast** ("Expected sales of your best sellers, from recent sales and weekday patterns") is open to every role and does not use AI or the AI limit.
1. Open **Money** → **Demand forecast**.
2. Choose **Forecast days**: **Next** 7, 14, 30 or 60 **days**.
3. The table shows each best-selling product's **Trend** (up, down or flat), **Expected sales**, **Stock**, **Days of cover** and when it **Runs out**. Products marked **May run out soon** need buying.
4. Tap a product to see **Daily sales and forecast**: "Solid line: sales so far. Dashed: forecast, with the likely range shaded."
The forecast needs about two weeks of sales. Before that, StockSathi says "Not enough sales yet. The forecast needs about two weeks of sales."

## Scan memo and import column matching
- **Scan memo (AI)** reads a photo of a supplier's memo into a draft purchase (chapter 4). Each scan uses one AI request.
- **Import products** can match file columns with **Let AI match columns** (chapter 2). Without AI, match the columns yourself.

## Messages you may see from the AI features
- **AI not configured** — "Ask the business owner to add an AI API key on the server to use this feature." The AI key is set on the StockSathi server, not in your shop settings. A shop owner cannot turn AI on from the app; ask StockSathi support. Everything else in StockSathi keeps working without AI.
- **"Today's AI limit is used up. Try again tomorrow."** — the business used all AI requests for today. The limit resets the next day. A bigger plan has a bigger daily limit.
- **"Could not read this photo. Take a clearer, straight photo of the memo."** — Scan memo could not read the picture.
- In a demo shop, AI features are switched off.

## Rules and limits
- Every AI request (assistant question, summary refresh, reorder explanation, memo scan, AI column matching) counts 1 against the daily AI limit.
- Daily AI limit: FREE 10, BASIC 50, PRO 200 (current values on the Subscription page).
- AI assistant: every role; staff never get cost or profit.
- AI daily summary, Reorder (AI) and Scan memo: owners and managers.
- Demand forecast: every role, no AI needed.
- AI never saves anything by itself: drafts from Scan memo and Reorder must be checked and saved by a person.

## FAQ
**Q: What can I ask the AI assistant?**
A: Ask about your own shop in Bangla or English, for example "আজ কত বিক্রি হলো?", "Which products are running low?" or "Who owes me the most?". The assistant answers from your live StockSathi data.

**Q: The AI says "AI not configured". How do I turn AI on?**
A: AI is switched on with a key on the StockSathi server, not in the shop's settings. Contact StockSathi support. All other features keep working without AI.

**Q: It says "Today's AI limit is used up". What now?**
A: Your business used today's AI requests. Try again tomorrow, when the limit starts again. To get more AI requests per day, move to a bigger plan (see **Subscription**).

**Q: How many AI questions can I ask per day?**
A: It depends on the plan: 10 a day on FREE, 50 on BASIC and 200 on PRO. The owner sees today's usage in **Settings** → **AI features**.

**Q: Does the demand forecast use my AI limit?**
A: No. The demand forecast uses sales statistics, not AI, so it works even when AI is off or the limit is used up.

**Q: The forecast page says not enough sales. Why?**
A: The forecast needs about two weeks of sales for a product. Keep selling through StockSathi and check again later.

**Q: Will the AI change my stock or make purchases by itself?**
A: No. The AI only reads data and prepares drafts. A person must check and save every purchase or purchase order.

**Q: Can my staff use the AI assistant?**
A: Yes. Every role can use the AI assistant. For staff, the assistant never shows cost prices or profit.

**Q: Does the AI answer in Bangla?**
A: Yes. Ask in Bangla and the assistant answers in Bangla. The daily summary language is set by the owner in **Settings** → **Business settings** → **Language for AI summaries and SMS**.

---

# 13. Customer chatbot and courier delivery
StockSathi can answer your customers automatically and send orders by courier. The **customer chatbot** answers customers on your website chat link, Facebook Messenger and WhatsApp with prices and stock from your live data, and takes orders. **Courier / delivery** books Steadfast or Pathao deliveries for sales and tracks them. The chatbot inbox is under **Sell** → **Chatbot inbox** and deliveries under **Sell** → **Courier / delivery**.

## How to switch on the customer chatbot (owner)
1. Open **Settings** → **Customer chatbot**.
2. Tick **Answer customers automatically (price, stock, orders)**.
3. Write a **Greeting**, for example "আসসালামু আলাইকুম! কী জানতে চান?".
4. Tap **Save**.
5. Copy the **Website chat link (share or embed)** with **Copy**. Share the link on your Facebook page, in WhatsApp status or on a website. Customers open the link and chat with your shop.
6. For Messenger and WhatsApp: "In your Meta app, set these as the webhook callback URL and verify token." Copy the **Messenger webhook URL**, **WhatsApp webhook URL** and **Verify token** into your Meta app, and paste the **Messenger page access token**, **WhatsApp access token** and **WhatsApp phone number ID** into StockSathi. "Tokens are saved on the server and never shown again." Each channel shows **connected** or **not connected**.
7. **New chat link** makes a new link; "The old link and webhook URLs stop working."
Without Messenger or WhatsApp tokens, replies to those channels are saved but not delivered. The website chat link works without any tokens.

## What the chatbot can answer
- Greetings, with your greeting text.
- Product questions: the price and whether the product is in stock, from your live StockSathi data. The chatbot never shows cost prices.
- Orders: the customer says what they want; the chatbot creates a chat order and asks for the phone number and address.
- Handover: when the customer asks for a person, a person takes over and the bot stays silent.
- Other questions: a free answer when AI is available; otherwise the bot hands over.

## How to reply to customers in the Chatbot inbox
Open **Sell** → **Chatbot inbox** ("Messages from your website chat, Messenger and WhatsApp, and the orders customers placed"). Every role can read and reply.
1. In **Conversations**, tick **Only chats waiting for a person** to see chats marked **Needs reply**.
2. Pick a conversation to read it. **Orders in this chat** shows the customer's orders.
3. Type in "Type a reply…" and tap **Send**. After you reply, the bot stays quiet in that chat so you can talk to the customer. Tick **Let the bot continue after this reply** to let the bot answer again, or tap **Hand back to bot** later. "Bot is answering" shows that the bot is active.
If a reply shows "Saved, but not delivered", the Messenger or WhatsApp token is missing or wrong.

## How to confirm or reject a chat order
Chat orders are on the **Chat orders** tab. Owners and managers confirm and reject orders.
1. Open the order. It shows the **Items**, the **Estimated total** and any item that is **out of stock**.
2. Tap **Confirm**. Choose **Cash on delivery (customer owes the total)** or **Already paid** (with **Paid amount** — "Empty = full total" — and **Payment method**). Tick **Tell the customer** to send the customer a message.
3. Tap **Confirm and create sale**. StockSathi says "Order confirmed and sale created.", creates the sale (and the customer from the phone number), and offers **Open sale** and **Book delivery**.
4. To refuse an order, tap **Reject** and write a **Reason (sent to the customer)**.

## How to connect a courier account (owner)
1. Open **Settings** → **Courier accounts**. Steadfast and Pathao are listed, each as **Live** or **Test mode**.
2. Tap **Connect** (or **Change keys**), paste the API keys from your courier account, and tap **Save**. "Keys are stored on the server and never shown again."
3. **Remove** deletes the saved keys: "This courier goes back to test mode."
"Without keys, bookings run in test mode." In test mode nothing is really booked with the courier; StockSathi only simulates the delivery, so you can try the flow safely.

## How to book and track a delivery
Owners and managers book deliveries; everyone can see and update tracking.
1. Open the sale and tap **Book delivery**, or open **Courier / delivery** and tap **+ Book delivery**.
2. Choose the **Courier**. Check **Recipient name**, **Recipient phone** and **Delivery address** (filled from the sale's customer).
3. **Cash on delivery (৳)**: how much the courier collects. "Empty = the sale's due amount."
4. Add a **Note** if you want and tap **Book delivery**. In test mode StockSathi warns "Test mode: no courier account is connected, so nothing is really booked."
The **Courier / delivery** page lists deliveries with **Courier**, **Tracking**, **Recipient**, **COD** and **Status**. Tap **Update** to get the latest status from the courier. The statuses are PENDING, PICKED_UP, IN_TRANSIT, DELIVERED, RETURNED and CANCELLED. **Cancel** works only while the delivery is PENDING (not picked up yet). A sale can have only one active delivery.

## Rules and limits
- Only the owner changes chatbot settings and courier accounts.
- Every role can read the chatbot inbox and reply to customers.
- Owners and managers confirm or reject chat orders, book deliveries and cancel deliveries.
- The number of chatbot messages and courier shipments per month depends on the plan (chapter 15).
- In a demo shop, chatbot and courier setup is switched off.

## FAQ
**Q: How do customers chat with my shop?**
A: The owner turns on the chatbot in **Settings** → **Customer chatbot** and shares the **Website chat link**. Customers open the link and ask about prices, stock and orders. Messenger and WhatsApp can also be connected with Meta tokens.

**Q: Will the chatbot tell customers my cost price?**
A: No. The StockSathi chatbot only gives the sale price and whether a product is in stock. It never shows cost or profit.

**Q: A customer wants to talk to a person. What happens?**
A: The chat is marked **Needs reply** in the **Chatbot inbox** and the bot stays silent. Reply from the inbox; tap **Hand back to bot** when you are done.

**Q: My reply says "Saved, but not delivered". Why?**
A: The Messenger or WhatsApp token is missing or no longer valid, so StockSathi could not send the reply. The owner should check the tokens in **Settings** → **Customer chatbot**.

**Q: How do I turn a chat order into a sale?**
A: Open **Chatbot inbox** → **Chat orders**, open the order, tap **Confirm**, choose cash on delivery or already paid, and tap **Confirm and create sale**. Then tap **Book delivery** to send it by courier.

**Q: Which couriers work with StockSathi?**
A: Steadfast and Pathao. The owner connects them with API keys in **Settings** → **Courier accounts**.

**Q: I booked a delivery but the courier knows nothing about it. Why?**
A: The courier is probably in **Test mode** because no API keys are saved. In test mode nothing is really booked. The owner must connect the courier with API keys in **Settings** → **Courier accounts**.

**Q: How do I know where the parcel is?**
A: Open **Courier / delivery** and tap **Update** on the delivery. StockSathi gets the latest status from the courier, such as PICKED_UP, IN_TRANSIT or DELIVERED.

**Q: Can I cancel a delivery?**
A: Yes, an owner or manager can cancel while the delivery is still PENDING (not picked up). After pickup, contact the courier.

**Q: How much cash will the courier collect?**
A: The **Cash on delivery (৳)** amount you set when booking. If you leave it empty, StockSathi uses the sale's due amount.

---

# 14. Users, roles, security, alerts and activity
StockSathi lets several people use one business, each with their own login. Each user has a role: owner, manager or staff. The owner adds users on the **Users** page. Every user can protect their own login on **Security & devices**. Owners and managers watch for unusual activity on **Alerts** and see who did what on **Activity**. All four pages are in the menu under **Business**.

## What each role can do
- **OWNER** (the person who registered the business): everything, including Users, Settings (business, SMS, courier, chatbot), Subscription, API, webhooks & backup, approving purchase orders, making a warehouse the default and loyalty settings.
- **MANAGER**: products, imports, purchases, purchase orders (not approve), suppliers and supplier payments, expenses, stock transfers, reports, alerts, activity, coupons and price lists. A manager cannot add users or change business settings.
- **STAFF**: POS and sales, sale returns, customers and customer payments, stock counting, cashbook view and day close, the AI assistant. "Staff can sell and receive payments but cannot see cost prices or profit."

## How to add a user (owner)
1. Open **Business** → **Users** and tap **Add user**.
2. Enter **Name**, **Email** and a **Password** ("At least 8 characters").
3. Choose the **Role**: **MANAGER** or **STAFF**.
4. Optionally set **Sales commission (%)** ("Used in the Staff & commission report").
5. Tap **Save**. Tell the new user their email and password; they log in on the normal login page.
The number of users allowed depends on the plan (chapter 15). In a demo shop, adding users is switched off.

## How to edit, disable or reset a user (owner)
- **Edit**: change the name, role, commission, or set a **New password (optional)**. The email cannot be changed.
- **Disable**: stops the user from logging in, without deleting their history. **Enable** lets them log in again.
- **Devices**: see where the user is logged in (**Device**, **IP**, **Last active**). **Log out everywhere** logs the user out on every device. **Reset two-step login** turns off the user's two-step login, for example when they lost their phone ("Turn off two-step login for this person (lost phone)?").

## How to turn on two-step login (2FA)
Two-step login protects your account: "After your password, the app also asks for a 6-digit code from Google Authenticator, Microsoft Authenticator or Authy."
1. Open **Business** → **Security & devices** and tap **Turn on two-step login**.
2. "Open your authenticator app and add an account." On the same phone, tap **Open in authenticator app**; on another device, type the key shown into the app.
3. "Enter the 6-digit code it shows" in **Code** and tap **Confirm and turn on**.
4. StockSathi shows recovery codes: "Write these recovery codes down. Each works once if you lose your phone. They are shown only now."
From now on, login asks for the **Code** after the password. A recovery code can be used instead of the app code. The Security page shows how many recovery codes are left; **New recovery codes** makes a fresh set. **Turn off** needs your **Password** and a **Code**.
After 5 wrong codes, login is blocked for a while (about 15 minutes); wait and try again.

## How to see and log out devices
**Security & devices** → **Logged-in devices** lists every device where you are logged in, with **This device** marked. Tap **Log out** next to a device, or **Log out all other devices** to log out everywhere except this device.

## How to change your password
1. Open **Security & devices** → **Change password**.
2. Enter **Current password**, **New password** (at least 8 characters) and **Confirm new password**.
3. Tap **Change password**. StockSathi says "Password changed. Other devices were logged out."
In a demo shop, two-step login and password change are switched off.

## Google account and setting a password
- When you have logged in with Google at least once, **Security & devices** shows a **Google account** card with "Google account linked".
- An account created with Google has no password: the card is called **Set a password** and asks only for **New password** and **Confirm new password**. After **Set a password**, you can log in with email and password too. Turning off two-step login then needs only the **Code**.

## How to read alerts (owner and manager)
**Alerts** ("Unusual activity and expiry warnings") shows warnings such as:
- SALE_BELOW_COST — a product was sold below its cost price.
- LARGE_ADJUSTMENT — a stock adjustment worth more than the limit set in Settings ("Large adjustment alert (৳)", default 5000; 0 = off).
- ODD_HOUR_ACTIVITY — sales or changes during odd hours. The owner sets **Odd hours start (0-23)** and **Odd hours end (0-23)** in **Settings** → **SMS reminders & alerts** (Bangladesh time; default 23 to 6).
- NEAR_EXPIRY and EXPIRED_STOCK — batches close to or past their expiry date.
Use **Unread only** and **All types** to filter. **Mark read** marks one alert; **Mark all read** marks all.

## How to see who did what (Activity)
**Activity** ("Who did what, and when", owner and manager) lists actions with **Time**, **User**, **Action** and **Details**, for example sales, purchases, adjustments and user changes. Use **Filter** to narrow the list.

## Rules and limits
- Only the owner manages users and devices of other users.
- Each user can manage their own two-step login, devices and password.
- Alerts and Activity are for owners and managers.
- Staff never see cost prices or profit.
- The user limit depends on the plan: FREE 3, BASIC 10, PRO unlimited (current values on the Subscription page).

## FAQ
**Q: How do I give my salesman a login?**
A: The owner opens **Users**, taps **Add user**, enters the salesman's name, email and a password, chooses the role **STAFF**, and taps **Save**. The salesman logs in with that email and password.

**Q: What is the difference between manager and staff?**
A: A manager can handle products, purchases, suppliers, expenses, transfers and reports, and sees cost and profit. Staff can sell, take returns, add customers, receive customer payments and count stock, but never see cost or profit.

**Q: My staff forgot the password. What do I do?**
A: StockSathi has no "forgot password" button. The owner opens **Users** → **Edit** on that person, types a **New password (optional)**, and taps **Save**. Then tell the staff member the new password.

**Q: I am the owner and I forgot my password. What do I do?**
A: StockSathi has no self-service password reset. Contact StockSathi support through the help chat and ask for help with the owner account.

**Q: An employee left the shop. How do I stop their access?**
A: The owner opens **Users**, taps **Disable** on that person, and then **Devices** → **Log out everywhere**. Their past sales and actions stay in the history.

**Q: I lost my phone with the authenticator app. How do I log in?**
A: Use one of the recovery codes you wrote down, in the **Code** box at login. If you are staff or manager without codes, ask the owner to use **Users** → **Devices** → **Reset two-step login**.

**Q: Login says too many attempts. Why?**
A: After 5 wrong two-step codes, StockSathi blocks login for about 15 minutes to protect the account. Wait, then enter the current code from the app.

**Q: How do I know if someone sold below cost?**
A: Open **Alerts** and filter by the type SALE_BELOW_COST. StockSathi creates this alert whenever a product is sold below its cost price.

**Q: How do I see what my staff did today?**
A: Open **Activity** (owner or manager). It lists each action with time, user and details.

**Q: Why was I logged out suddenly?**
A: StockSathi logs you out when your password was changed, when someone used **Log out all other devices** or **Log out everywhere**, or when the owner disabled your user. Log in again with your current password.

---

# 15. Plans, limits and upgrading
StockSathi has three plans: FREE, BASIC and PRO. Each plan has limits (how many products, users, warehouses, sales and so on) and a set of features. The **Subscription** page ("Your plan, its limits and how much you have used") shows your current plan, every limit with how much you have used, and all plans side by side. The Subscription page is in the menu under **Business** → **Subscription**, for owners and managers.

## StockSathi plans (as of January 2027)
The numbers below were correct in January 2027. The **Subscription** page always shows the current prices and limits.
- **FREE** — ৳0. Products 200, users 3, warehouses 2, sales per month 500, AI requests per day 10, SMS per month 50, courier bookings per month 30, chatbot messages per month 300. Features: Invoice & statement links, Stock count, Cashbook, Barcode labels.
- **BASIC** — ৳499 per month. Products 2,000, users 10, warehouses 5, sales per month 5,000, AI requests per day 50, SMS per month 500, courier bookings per month 500, chatbot messages per month 5,000. Features: everything in FREE plus Purchase orders, Price lists, Coupons & loyalty, Installments and Advanced reports.
- **PRO** — ৳1,499 per month. No limit on products, users, warehouses, sales, courier bookings and chatbot messages; AI requests per day 200 and SMS per month 3,000. Features: everything in BASIC plus API keys & webhooks.
Every plan includes the POS, sales, purchases, customers and dues, suppliers, returns, multiple warehouses (up to the limit), batches and expiry, serial / IMEI, basic reports, the AI assistant (up to the daily limit), the customer chatbot and courier booking (up to the monthly limits), users and roles, two-step login and backup.

## How to see your plan and usage
1. Open **Business** → **Subscription**.
2. **Current plan** shows the plan name and, for a paid plan, **Valid until** (the end date).
3. Each limit shows "used / limit", for example "Products 150 / 200", with a bar that turns amber near the limit and red when the limit is reached. "Unlimited" means there is no limit.
4. **Your plan** below compares FREE, BASIC and PRO with price per month, limits and features.

## What happens when you reach a limit
When a limit is reached, StockSathi stops that one action and shows the reason with the usage, ending with "Upgrade the plan on the Subscription page." For example, adding product 201 on FREE shows a message with "(200/200)". Everything else keeps working: you can still sell, see reports and use other features.
- Monthly limits (sales, SMS, courier bookings, chatbot messages) start again at the start of the next month.
- The daily AI limit starts again the next day ("Today's AI limit is used up. Try again tomorrow.").
- Products, users and warehouses are totals, not monthly.
When a feature is not in your plan (for example purchase orders on FREE), the page for that feature shows the plan message instead.

## How to upgrade
The Subscription page says "To upgrade, contact us", followed by StockSathi's contact details when they are set. Upgrades are done by StockSathi: contact StockSathi with your business name and the plan you want. After the upgrade, the new plan and **Valid until** date appear on the Subscription page.
When a paid plan expires, StockSathi shows "Your paid plan has expired, so the FREE limits apply until it is renewed." No data is deleted; only the FREE limits apply until renewal.

## Rules
- Only owners and managers see the Subscription page.
- Upgrades, renewals and plan changes are made by StockSathi, not inside the shop's settings.
- An expired paid plan falls back to FREE limits; no data is lost.
- Demo shops run on PRO with some features switched off, and are deleted after 24 hours.

## FAQ
**Q: Is StockSathi free?**
A: Yes, the FREE plan costs ৳0 and includes the POS, sales, purchases, customers, dues, stock count, cashbook, barcode labels and more, with limits such as 200 products and 500 sales per month. Bigger shops can move to BASIC or PRO.

**Q: What does the message "Upgrade the plan on the Subscription page" mean?**
A: A limit or feature of your plan was reached, so StockSathi stopped that one action. The numbers in brackets show used and limit, for example "(500/500)". Open **Subscription** to see your limits and the other plans.

**Q: I reached 500 sales this month on FREE. Can I still sell?**
A: New sales are blocked until the next month starts or the plan is upgraded. Everything else keeps working. Contact StockSathi to upgrade if you need more sales now.

**Q: How do I upgrade to BASIC or PRO?**
A: Open **Subscription** and follow "To upgrade, contact us". StockSathi changes the plan for your business. The new plan shows on the Subscription page with its **Valid until** date.

**Q: My paid plan expired. Will I lose my data?**
A: No. StockSathi keeps all data; only the FREE limits and features apply until the plan is renewed.

**Q: Which plan do I need for purchase orders, coupons or installments?**
A: BASIC or PRO. Purchase orders, price lists, coupons & loyalty, installments and advanced reports are in BASIC and PRO. API keys & webhooks are in PRO only.

**Q: How many staff can I add?**
A: FREE allows 3 users, BASIC 10 and PRO unlimited. The Subscription page shows your current number.

**Q: How many products can I add?**
A: FREE allows 200 products, BASIC 2,000 and PRO unlimited. Check **Subscription** → Products for how many you have.

**Q: My staff can't open Subscription. Why?**
A: The Subscription page is only for owners and managers.

---

# 16. Pharmacy mode: medicine finder, alternatives and prescriptions
StockSathi has a pharmacy mode for medicine shops. Pharmacy mode adds generic names, strength, form and company to products, a medicine finder with cheaper alternatives, prescription records, and an option to block Rx medicines from being sold without a prescription. Choose **Pharmacy** when registering, or the owner turns on pharmacy mode later in **Settings** → **Business settings** → **Pharmacy mode (generic names, alternatives, prescriptions)**. The **Pharmacy** page appears in the menu under **Stock** only in pharmacy mode ("Find medicines by generic name, cheaper alternatives, prescriptions and expiry").

## How to add medicine details to a product
1. Open **Products** → **New product** (or **Edit**).
2. In **Medicine details**, fill in **Generic name** (e.g. Paracetamol), **Strength** (e.g. 500 mg), **Form** (e.g. tablet, syrup) and **Company**.
3. Tick **Prescription required (Rx)** for medicines that need a prescription.
4. Tick **Track batches & expiry** so StockSathi tracks batch numbers and expiry dates, and sells the earliest expiry first.
5. Tap **Save**.
The generic name is what links a brand to its alternatives. The Pharmacy page warns "… medicines have no generic name yet – add it so alternatives can be found." (with the number of medicines)

## How to find a medicine and its alternatives (Medicine finder)
1. Open **Stock** → **Pharmacy** → **Medicine finder**.
2. Type a brand or generic name in "Brand or generic name, e.g. Napa or Paracetamol". Tick **In stock only** to hide medicines you do not have.
3. The list shows **Brand**, **Strength**, **Form**, **Company**, **Price** and **Stock**.
4. Tap **Alternatives** on a medicine to see other brands with the same generic name, with the price **Difference**, so you can offer a cheaper or available brand. Medicines with no stock show **Out of stock**.

## How to save a prescription
1. Open **Pharmacy** → **Prescriptions** and tap **New prescription**.
2. Fill in **Patient name**, **Age**, **Doctor**, **BMDC reg. no.**, **Customer (optional)** and **Notes**.
3. Add a **Photo (optional, max 1.5 MB)** of the prescription.
4. Tap **Save**. StockSathi says "Prescription saved".
Search saved prescriptions by **Patient or doctor**.

## How to sell with a prescription
In pharmacy mode, the POS shows **💊 Prescription** with a list of recent prescriptions (patient name and date). Choose the prescription before **Checkout**; "None" means no prescription.
If the owner ticked **Require a prescription when selling Rx medicines** in Business settings, StockSathi refuses to sell a medicine marked **Prescription required (Rx)** unless a prescription is chosen.

## Expiry & overview
The **Expiry & overview** tab shows stock that is **Expired**, or expires in 30, 60 or 90 days, prescription sales in the **Last 30 days**, and **Top generics**. Tap **See near-expiry batches** to open the **Near expiry** page (chapter 3).

## Rules
- Pharmacy tools appear only when pharmacy mode is on ("Turn on pharmacy mode in Settings to use these tools.").
- Only the owner turns pharmacy mode and the Rx rule on or off.
- The prescription photo can be at most 1.5 MB.
- Expired batches are never sold.

## FAQ
**Q: How do I turn my shop into a pharmacy in StockSathi?**
A: The owner opens **Settings** → **Business settings**, ticks **Pharmacy mode (generic names, alternatives, prescriptions)** and taps **Save**. The **Pharmacy** menu item and medicine fields appear.

**Q: A customer asks for Napa but it is out of stock. How do I find another brand?**
A: Open **Pharmacy** → **Medicine finder**, search "Napa" and tap **Alternatives**. StockSathi lists other brands with the same generic name (Paracetamol), with stock and price difference. The medicine needs a generic name for this to work.

**Q: Why does the medicine finder show no alternatives?**
A: Alternatives are found by generic name. Add the **Generic name** to the medicines in **Products** → **Edit**. The Pharmacy page shows how many medicines still have no generic name.

**Q: StockSathi refuses to sell a medicine without a prescription. Why?**
A: The medicine is marked **Prescription required (Rx)** and the owner turned on **Require a prescription when selling Rx medicines**. Save the prescription in **Pharmacy** → **Prescriptions**, then choose it in **💊 Prescription** in the POS.

**Q: Can I keep a photo of the prescription?**
A: Yes. In **New prescription**, add a **Photo (optional, max 1.5 MB)**. Take the photo at a lower resolution if it is too big.

**Q: How do I see medicines that are expiring?**
A: Open **Pharmacy** → **Expiry & overview**, or **Near expiry** in the Stock menu. Both show batches that are expired or expire soon.

---

# 17. Using StockSathi on a phone: install as an app (PWA) and the Android app
StockSathi works in the browser of any phone, tablet or computer at https://stocksathi-web.onrender.com. StockSathi can also be installed on the phone's home screen like an app (a PWA, progressive web app), and there is an Android app that opens the same StockSathi. The app and the website use the same account and the same data.

## How to install StockSathi on an Android phone (Chrome)
1. Open https://stocksathi-web.onrender.com in Chrome and log in.
2. Tap the Chrome menu (⋮) and choose "Install app" or "Add to Home screen".
3. Confirm. The StockSathi icon appears on the home screen and opens full screen, without the browser bar.
Long-press the StockSathi icon for shortcuts to **POS**, **New sale** and **Products** (on phones that support app shortcuts).

## How to install StockSathi on an iPhone (Safari)
1. Open https://stocksathi-web.onrender.com in Safari and log in.
2. Tap the Share button and choose "Add to Home Screen".
3. Tap "Add". StockSathi opens from the home screen like an app.

## How to install StockSathi on a computer
In Chrome or Edge, open the site and click the install icon in the address bar (or the browser menu → "Install StockSathi"). StockSathi then opens in its own window.

## The StockSathi Android app
The StockSathi Android app opens the live StockSathi site inside an app, so it always has the newest version and uses the same login and data. Ask StockSathi for the Android app file (APK) if you want it instead of the PWA. To install an APK, Android may ask you to allow "Install unknown apps" for the browser or file manager you use.
Any change to StockSathi (including new settings such as the Help button) reaches the Android app automatically, because the app shows the live site.

## Internet and offline
StockSathi needs the internet to load and save your shop's data. Without internet, StockSathi shows **You are offline**: "StockSathi needs the internet to load your shop's data. Check your connection and try again." Tap **Try again** when the connection is back. StockSathi does not save sales while offline, so keep mobile data or Wi-Fi on at the counter.

## Tips for phone use
- The menu opens with **☰** at the top left.
- The POS works well on a phone: tap **📷** to scan barcodes with the camera, and **🎤 Voice sale** to sell by voice (Chrome on Android).
- Stock count on a phone: open the count and tap **Camera** to scan.
- Thermal printers: print from the phone's print dialog after **Print receipt**; the receipt is made for 80 mm paper.
- The first page may take up to about a minute when the server has been asleep; see chapter 19.

## FAQ
**Q: Is there a StockSathi mobile app?**
A: Yes. You can install StockSathi from the browser to the home screen (Chrome: menu → "Install app" or "Add to Home screen"; iPhone Safari: Share → "Add to Home Screen"). There is also an Android app; ask StockSathi for the APK file.

**Q: Do I need a separate account for the app?**
A: No. The app and the website use the same StockSathi account, the same login and the same data.

**Q: Can I use StockSathi without internet?**
A: No. StockSathi needs the internet to load and save data. Without internet you see **You are offline**; tap **Try again** when you are back online.

**Q: The app shows "You are offline" but my internet works. What do I do?**
A: Tap **Try again**. If the page still does not load, open https://stocksathi-web.onrender.com in the browser to check, and wait up to a minute in case the server is waking up.

**Q: How do I update the app?**
A: You do not need to. The app always opens the live StockSathi, so it is always the newest version.

**Q: Can several phones use the same shop at the same time?**
A: Yes. Each person logs in with their own user on their own phone. All phones see the same stock and sales. The number of users depends on your plan.

---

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

---

# 19. Troubleshooting and common messages
This chapter explains the messages StockSathi shows when something does not work, and what to do. Most problems are one of these: the server is waking up, the internet is off, a plan limit is reached, AI is not available, or the user's role does not allow the action.

## "Waking up the server…" (first load is slow)
StockSathi's server is on Render's free plan: "Our server is on Render's free plan, so it goes to sleep after 15 minutes without use. It is waking up now, please wait a moment." Waking up usually takes about 30 to 60 seconds.
- While the server wakes, StockSathi shows **Waking up the server…** with Sathi the mascot and a countdown ("About …s left", then "Almost there…"). "Loading will continue automatically when the server wakes up."
- Pages that only show data wait and load by themselves. Login and registration wait too: "Waiting for the server to wake up…" and "Your request will be sent as soon as the server is ready."
- Other saving actions (for example a sale) may say "The server is waking up. Please try again in a moment." Wait a few seconds and tap the button again.
- When the server is up, StockSathi shows **Server is ready ✓**.
- If waking takes more than about 2 minutes, StockSathi shows **Server is taking longer than usual** ("Still checking every few seconds. The page will update by itself."). If it finally gives up, it says "The server is not answering. Please try again later." Wait a few minutes and reload the page.
Tip: open StockSathi a minute before the shop opens, so the server is awake when the first customer comes.

## "You are offline"
StockSathi needs the internet. **You are offline** means the phone or computer has no connection. Turn on mobile data or Wi-Fi and tap **Try again**. Nothing is saved while offline.

## "AI not configured" and the AI limit
- **AI not configured** — "Ask the business owner to add an AI API key on the server to use this feature." AI is switched on with a key on the StockSathi server, not in the shop settings. Contact StockSathi support. All non-AI features keep working, and reorder suggestions and the demand forecast still work without AI.
- **"Today's AI limit is used up. Try again tomorrow."** — the business used all AI requests for today. The limit starts again tomorrow; bigger plans have bigger limits (chapter 15).

## "Upgrade the plan on the Subscription page" (plan limit)
This message means a plan limit or a plan feature was reached. The message shows the reason and often the usage in brackets, for example "(200/200)". Only that action is stopped. Open **Subscription** to see your limits, and contact StockSathi to upgrade (chapter 15). Monthly limits start again next month; the AI limit starts again tomorrow.

## Login problems
- **Login failed** or a wrong email/password message: check the email and password, and that Caps Lock is off.
- **Forgot password:** StockSathi has no "forgot password" button. Staff and managers ask the owner to set a new password in **Users** → **Edit** → **New password (optional)**. An owner who forgot the password contacts StockSathi support through the help chat.
- **Two-step login code not accepted:** use the current 6-digit code from the authenticator app (check the phone's time is correct), or a recovery code. After 5 wrong codes, wait about 15 minutes.
- **Lost the phone with the authenticator app:** use a recovery code; staff and managers can ask the owner for **Reset two-step login** in **Users** → **Devices**.
- **Logged out suddenly:** happens after a password change, after **Log out all other devices** / **Log out everywhere**, or when the owner disabled the user. Log in again.
- **Your business is suspended:** if every page says the business is suspended, contact StockSathi support.

## "I can't see a menu item or button"
StockSathi shows each role only what it may use. Staff do not see Purchases, Expenses, Reports, Import products, Stock transfers, Alerts, Activity, Users, Subscription or cost/profit numbers. Managers do not see Users or API, webhooks & backup, and cannot change business settings. The **Pharmacy** page appears only in pharmacy mode. Ask the owner to change your role if you need more access.

## Stock and sales problems
- **"Only … in stock" (with the number in stock) or stock below zero is not allowed:** StockSathi never sells or removes more than the stock in the selected warehouse. Check **Branch / warehouse** in the menu, or record the missing purchase or adjustment first.
- **A medicine in stock cannot be sold:** the batch may be expired; see **Near expiry**.
- **"Select a customer for a sale with due (baki)":** choose a customer or take full payment.
- **The sale is blocked by the credit limit:** take more payment, or ask the owner/manager to raise the customer's credit limit.
- **"No product with barcode …":** the barcode is not saved on any product. Add the barcode to the product (Products → Edit → Barcode).
- **"Enter one serial/IMEI per unit":** the number of serials must equal the quantity.

## Printing problems
- For a thermal receipt, choose **80mm thermal** (or use **Print receipt** in the POS) and set the printer's paper to 80 mm in the print dialog.
- For A4, choose **A4**. Set the default paper for the device in **Settings** → **Language & display** → **Default invoice paper**.
- Barcode label PDFs must be printed at 100% / actual size, not "fit to page".

## The Help (সাহায্য) button
When StockSathi's help desk is switched on, a **Help** button (**সাহায্য** in Bangla, with a "?") appears in the top bar, and **🛟 Help** in the phone menu. Tapping it opens a help chat that answers questions about using StockSathi. If StockSathi says "Help could not be opened. Check your internet and try again.", check the internet and tap **Help** again. If there is no Help button, the help desk is not switched on yet.

## Other messages
- **Page not found:** "Sathi searched every shelf but could not find this page." Tap **Back to dashboard**.
- **Demo shop does not start:** too many demo shops were started from the same network in the last hour. Try again later, or create your own free account.
- **Reminder logged (SMS gateway not set up yet):** no SMS was sent because the SMS service is not connected on the server (chapter 6).
- **Test mode** on courier bookings: no courier keys are saved, so nothing is really booked (chapter 13).
- **Saved, but not delivered** in the chatbot inbox: the Messenger or WhatsApp token is missing (chapter 13).

## FAQ
**Q: StockSathi is very slow to open in the morning. Is something broken?**
A: No. The StockSathi server sleeps after 15 minutes without use and takes about a minute to wake up. Wait for **Server is ready ✓**; pages load by themselves.

**Q: A sale failed with "The server is waking up. Please try again in a moment." Was the sale saved?**
A: No, that sale was not saved. Wait a few seconds until the server is ready and tap **Checkout** again. Check **Sales** if you are unsure.

**Q: What does "AI not configured" mean?**
A: AI is not switched on for StockSathi's server. Only StockSathi can turn it on. Everything except AI answers keeps working.

**Q: I forgot my password. How do I reset it?**
A: There is no self-service reset. Staff and managers ask the owner to set a new password in **Users**. The owner contacts StockSathi support.

**Q: The app shows a number in brackets like (500/500). What is it?**
A: It is "used / limit" for your plan. The limit is reached, so StockSathi stopped that action. See **Subscription**.

**Q: Why can my manager see profit but my staff cannot?**
A: StockSathi hides all cost and profit numbers from the STAFF role. Managers and owners see them.

**Q: Where do I get more help?**
A: Tap the **Help** (সাহায্য) button in the top bar when it is available, or ask StockSathi support.
