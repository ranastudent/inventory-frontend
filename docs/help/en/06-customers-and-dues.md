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
