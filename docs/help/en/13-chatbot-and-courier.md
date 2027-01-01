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
