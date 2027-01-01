# 1. Getting started with StockSathi
StockSathi is an online app for shops in Bangladesh to manage stock, sales, purchases, customer dues (baki), supplier dues, cash and reports. StockSathi works in a web browser at https://stocksathi-web.onrender.com on a phone or computer, and the same site can be installed as an app. The mascot "Sathi" (সাথী) appears on loading screens and messages. StockSathi can be used in Bangla or English.

## How to create a StockSathi account (register)
1. Open https://stocksathi-web.onrender.com. The login page opens.
2. Under the Login button, tap **Create an account** (next to "New business?").
3. Choose the business type: **Shop / general** or **Pharmacy**.
4. Fill in **Business name**, **Your name**, **Email**, **Phone (optional)** and **Password**. The password needs at least 8 characters.
5. Tap **Create account**. StockSathi creates the business and logs you in as its owner (role OWNER), and the Dashboard opens.

## How to log in to StockSathi
1. Open https://stocksathi-web.onrender.com.
2. Enter your **Email** and **Password** and tap **Login**.
3. If two-step login is turned on for your account, StockSathi asks for a **Code**: type the 6-digit code from your authenticator app (or one recovery code) and tap **Verify and login**. The **Back** link returns to the email and password form.
4. To log out, open the menu and tap **Logout** at the bottom of the sidebar, under your name and role.
5. The eye button at the right of every password box shows the password you typed (**Show password**); tap it again to hide it (**Hide password**). Use it to check for typing mistakes.

## How to sign in or sign up with Google
The login and **Create an account** pages have a **Continue with Google** button above an "or" line. It works for new and existing users.
1. Tap **Continue with Google** and choose your Google account in the Google window.
2. If StockSathi already has an account with the same email, you are logged in and that Google account is linked to it. If two-step login is on, StockSathi then asks for the **Code**.
3. If the email is new, StockSathi shows **One last step**: choose **Shop / general** or **Pharmacy**, type the **Business name**, and tap **Create account**. You become the owner (OWNER) of the new business.
4. An account made with Google has no password. To also log in with email and password, open **Security & devices** → **Set a password**.
If the server is asleep, the sign-in waits for it and continues by itself. If the button is missing, Google sign-in is switched off at the moment: use email and password.

## How to try the StockSathi demo shop
The login page has a box "Just looking? Try a demo shop with sample data (deleted after 24 hours)." with two buttons: **Grocery shop demo** and **Pharmacy demo**.
1. Tap one demo button. StockSathi opens a private demo shop filled with about 30 days of sample products, customers and sales.
2. A yellow bar at the top says "Demo shop with sample data" with the date the demo shop will be deleted, and a link **Create your own free account**.
3. The demo shop runs on the PRO plan so every screen can be tried, but some things are switched off in the demo shop: SMS, AI features, API keys and webhooks, courier and chatbot setup, adding users, two-step login and password change. The demo shop is deleted after 24 hours.

## The StockSathi screen: menu, top bar and dashboard
- **Menu (sidebar):** on a computer the menu is always on the left. On a phone, tap **☰** (Open menu) at the top left to open the menu. The menu is grouped into sections: **Overview** (Dashboard, POS), **Sell** (Sales, Returns, Customers, Payments / Due, Installments, Coupons & loyalty, Price lists, Courier / delivery, Chatbot inbox), **Stock** (Products, Import products, Categories, Pharmacy (only in pharmacy mode), Warehouses, Stock transfers, Stock count, Near expiry, Serial / IMEI, Barcode labels), **Buy** (Suppliers, Purchases, Purchase orders, Scan memo (AI), Reorder (AI)), **Money** (Cashbook, Expenses, Reports, Demand forecast) and **Business** (Alerts, Users, Activity, Security & devices, API, webhooks & backup, Subscription, Settings).
- The StockSathi menu only shows the pages your role may open. For example, a STAFF user does not see Purchases, Expenses, Reports or Users.
- **Top bar:** the top bar shows the business name, the **Help** button (when the help desk is switched on), the theme switch (Light / Dark / System) and the language switch (**বাংলা / EN**).
- **Branch / warehouse:** when the business has two or more active warehouses, a "Branch / warehouse" selector appears at the top of the menu.
- **AI assistant:** the round ✨ button at the bottom right opens the AI assistant.

## How to read the StockSathi Dashboard
The Dashboard opens after login. The Dashboard shows "Welcome, <your name>", buttons **+ New sale** and (for owner and manager) **+ New purchase**, and these numbers:
- **Today's sales** with the number of invoices, **This month's sales**, **Receivable (customer due)**.
- For owner and manager only: **Today's profit**, **This month's profit**, **Payable (supplier due)**, **Stock value (cost)** and the **AI daily summary** card.
- **Low-stock items**, a chart **Sales – last 7 days**, a **Low stock alert** list (products at or below their reorder level) and **Recent sales**.

## How to change the StockSathi language, theme and digits
1. Tap **বাংলা** or **EN** in the top bar to switch the StockSathi screen language at once. The choice is saved on this device.
2. Tap the sun, moon or screen icon in the top bar for **Light**, **Dark** or **System** theme (System follows the phone or computer setting).
3. For Bangla digits (০১২৩…), open **Settings** → **Language & display** and tick **Bangla digits**. Bangla digits only work when the language is Bangla.
4. In the same card, **Default invoice paper** chooses **A4** or **80mm thermal** for printing invoices on this device.

## How to fill in the StockSathi business settings (owner)
Only the owner (OWNER) sees the **Business settings** card on the **Settings** page.
1. Open **Settings** (last item in the Business section of the menu).
2. In **Business settings**, fill in **Business name**, **Phone**, **Address**, **Default VAT (%)** and **Invoice footer** (a line printed at the bottom of every sale invoice, for example "Thank you, come again").
3. **Language for AI summaries and SMS** chooses whether the AI daily summary and SMS reminders are written in Bangla or English.
4. **Currency** is BDT and cannot be changed.
5. Tick **Pharmacy mode (generic names, alternatives, prescriptions)** to switch a shop to pharmacy mode, and optionally **Require a prescription when selling Rx medicines**.
6. Tap **Save**. The message "Settings saved" confirms it.
The Settings page also has cards for **AI features**, **SMS reminders & alerts**, **Courier accounts** and **Customer chatbot**; those are explained in their own chapters.

## Roles in StockSathi at a glance
- **OWNER (মালিক):** the person who registered the business. The owner can do everything, including Users, Settings, Subscription and backups.
- **MANAGER (ম্যানেজার):** can manage products, purchases, suppliers, expenses, reports and most settings pages, but cannot manage users or business settings.
- **STAFF (স্টাফ):** can sell, add customers, receive customer payments and count stock, but never sees cost prices or profit.

## FAQ
**Q: Can I log in to StockSathi with my Google account?**
A: Yes. Tap **Continue with Google** on the login page and choose your Google account. A new email gets one extra step to name the shop and choose Shop / general or Pharmacy. Google changes can take a while to reach every device; if the Google window shows an error, try again later or use email and password.

**Q: I signed up with Google and the login page says "This account signs in with Google". What do I do?**
A: That account has no password yet. Tap **Continue with Google**, or set a password in **Security & devices** → **Set a password** to also log in with email.

**Q: How do I open a new StockSathi account for my shop?**
A: To open a StockSathi account, go to https://stocksathi-web.onrender.com, tap **Create an account**, choose Shop / general or Pharmacy, fill in business name, your name, email and a password of at least 8 characters, then tap **Create account**.

**Q: Is StockSathi free?**
A: StockSathi has a FREE plan with limits on products, users, sales and other things. Paid plans BASIC and PRO give higher limits and more features. The **Subscription** page shows your current plan, limits and usage. See the chapter "Plans and limits".

**Q: Can I try StockSathi without registering?**
A: Yes. On the StockSathi login page tap **Grocery shop demo** or **Pharmacy demo**. A private demo shop with sample data opens and is deleted after 24 hours.

**Q: Why can't I send SMS or use AI in the demo shop?**
A: In the StockSathi demo shop, SMS, AI features, API keys and webhooks, courier and chatbot setup, adding users, two-step login and password change are switched off on purpose. Create your own free account to use them.

**Q: How do I change StockSathi to Bangla?**
A: Tap **বাংলা** in the top bar of StockSathi. To switch back to English tap **EN**. The language can also be chosen in **Settings** → **Language & display** → **Language**.

**Q: How do I show numbers in Bangla digits?**
A: Switch StockSathi to Bangla, then open **Settings** → **Language & display** and tick **Bangla digits**.

**Q: How do I turn on dark mode?**
A: Tap the moon icon (Dark) in the StockSathi top bar. The sun icon is Light and the screen icon (System) follows your phone's setting.

**Q: Where is the menu on my phone?**
A: On a phone, the StockSathi menu is hidden. Tap the **☰** button at the top left of the screen to open the menu, and tap outside it to close it.

**Q: Why don't I see some menu items like Reports or Purchases?**
A: StockSathi shows menu items by role. Reports, Purchases, Expenses, Purchase orders, Import products, Stock transfers, Alerts and Activity are for owner and manager. Users and API, webhooks & backup are for the owner only. Ask the owner to change your role if you need them.

**Q: How do I change my shop name or address on the invoice?**
A: The owner opens **Settings** → **Business settings**, changes **Business name**, **Phone** or **Address**, and taps **Save**. New and reprinted invoices show the new details.

**Q: How do I add a message at the bottom of the invoice?**
A: The owner writes the message in **Settings** → **Business settings** → **Invoice footer** and taps **Save**. Without an invoice footer, StockSathi prints "Thank you for your purchase!".

**Q: Can I change my business type from shop to pharmacy later?**
A: Yes. The owner opens **Settings** → **Business settings**, ticks **Pharmacy mode (generic names, alternatives, prescriptions)** and taps **Save**. Untick it to go back to a general shop.

**Q: The first page takes a long time to open. Is something wrong?**
A: Usually not. The StockSathi server sleeps after 15 minutes without use and takes about a minute to wake up. A "Waking up the server…" box with a countdown appears, and the page loads by itself. See the chapter "Troubleshooting".
