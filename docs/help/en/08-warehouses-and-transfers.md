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
