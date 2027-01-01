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
