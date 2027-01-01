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
