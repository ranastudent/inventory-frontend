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
