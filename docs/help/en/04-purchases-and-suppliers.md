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
