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
