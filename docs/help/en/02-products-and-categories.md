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
