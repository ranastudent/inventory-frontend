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
