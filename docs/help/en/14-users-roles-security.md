# 14. Users, roles, security, alerts and activity
StockSathi lets several people use one business, each with their own login. Each user has a role: owner, manager or staff. The owner adds users on the **Users** page. Every user can protect their own login on **Security & devices**. Owners and managers watch for unusual activity on **Alerts** and see who did what on **Activity**. All four pages are in the menu under **Business**.

## What each role can do
- **OWNER** (the person who registered the business): everything, including Users, Settings (business, SMS, courier, chatbot), Subscription, API, webhooks & backup, approving purchase orders, making a warehouse the default and loyalty settings.
- **MANAGER**: products, imports, purchases, purchase orders (not approve), suppliers and supplier payments, expenses, stock transfers, reports, alerts, activity, coupons and price lists. A manager cannot add users or change business settings.
- **STAFF**: POS and sales, sale returns, customers and customer payments, stock counting, cashbook view and day close, the AI assistant. "Staff can sell and receive payments but cannot see cost prices or profit."

## How to add a user (owner)
1. Open **Business** → **Users** and tap **Add user**.
2. Enter **Name**, **Email** and a **Password** ("At least 8 characters").
3. Choose the **Role**: **MANAGER** or **STAFF**.
4. Optionally set **Sales commission (%)** ("Used in the Staff & commission report").
5. Tap **Save**. Tell the new user their email and password; they log in on the normal login page.
The number of users allowed depends on the plan (chapter 15). In a demo shop, adding users is switched off.

## How to edit, disable or reset a user (owner)
- **Edit**: change the name, role, commission, or set a **New password (optional)**. The email cannot be changed.
- **Disable**: stops the user from logging in, without deleting their history. **Enable** lets them log in again.
- **Devices**: see where the user is logged in (**Device**, **IP**, **Last active**). **Log out everywhere** logs the user out on every device. **Reset two-step login** turns off the user's two-step login, for example when they lost their phone ("Turn off two-step login for this person (lost phone)?").

## How to turn on two-step login (2FA)
Two-step login protects your account: "After your password, the app also asks for a 6-digit code from Google Authenticator, Microsoft Authenticator or Authy."
1. Open **Business** → **Security & devices** and tap **Turn on two-step login**.
2. "Open your authenticator app and add an account." On the same phone, tap **Open in authenticator app**; on another device, type the key shown into the app.
3. "Enter the 6-digit code it shows" in **Code** and tap **Confirm and turn on**.
4. StockSathi shows recovery codes: "Write these recovery codes down. Each works once if you lose your phone. They are shown only now."
From now on, login asks for the **Code** after the password. A recovery code can be used instead of the app code. The Security page shows how many recovery codes are left; **New recovery codes** makes a fresh set. **Turn off** needs your **Password** and a **Code**.
After 5 wrong codes, login is blocked for a while (about 15 minutes); wait and try again.

## How to see and log out devices
**Security & devices** → **Logged-in devices** lists every device where you are logged in, with **This device** marked. Tap **Log out** next to a device, or **Log out all other devices** to log out everywhere except this device.

## How to change your password
1. Open **Security & devices** → **Change password**.
2. Enter **Current password**, **New password** (at least 8 characters) and **Confirm new password**.
3. Tap **Change password**. StockSathi says "Password changed. Other devices were logged out."
In a demo shop, two-step login and password change are switched off.

## Google account and setting a password
- When you have logged in with Google at least once, **Security & devices** shows a **Google account** card with "Google account linked".
- An account created with Google has no password: the card is called **Set a password** and asks only for **New password** and **Confirm new password**. After **Set a password**, you can log in with email and password too. Turning off two-step login then needs only the **Code**.

## How to read alerts (owner and manager)
**Alerts** ("Unusual activity and expiry warnings") shows warnings such as:
- SALE_BELOW_COST — a product was sold below its cost price.
- LARGE_ADJUSTMENT — a stock adjustment worth more than the limit set in Settings ("Large adjustment alert (৳)", default 5000; 0 = off).
- ODD_HOUR_ACTIVITY — sales or changes during odd hours. The owner sets **Odd hours start (0-23)** and **Odd hours end (0-23)** in **Settings** → **SMS reminders & alerts** (Bangladesh time; default 23 to 6).
- NEAR_EXPIRY and EXPIRED_STOCK — batches close to or past their expiry date.
Use **Unread only** and **All types** to filter. **Mark read** marks one alert; **Mark all read** marks all.

## How to see who did what (Activity)
**Activity** ("Who did what, and when", owner and manager) lists actions with **Time**, **User**, **Action** and **Details**, for example sales, purchases, adjustments and user changes. Use **Filter** to narrow the list.

## Rules and limits
- Only the owner manages users and devices of other users.
- Each user can manage their own two-step login, devices and password.
- Alerts and Activity are for owners and managers.
- Staff never see cost prices or profit.
- The user limit depends on the plan: FREE 3, BASIC 10, PRO unlimited (current values on the Subscription page).

## FAQ
**Q: How do I give my salesman a login?**
A: The owner opens **Users**, taps **Add user**, enters the salesman's name, email and a password, chooses the role **STAFF**, and taps **Save**. The salesman logs in with that email and password.

**Q: What is the difference between manager and staff?**
A: A manager can handle products, purchases, suppliers, expenses, transfers and reports, and sees cost and profit. Staff can sell, take returns, add customers, receive customer payments and count stock, but never see cost or profit.

**Q: My staff forgot the password. What do I do?**
A: StockSathi has no "forgot password" button. The owner opens **Users** → **Edit** on that person, types a **New password (optional)**, and taps **Save**. Then tell the staff member the new password.

**Q: I am the owner and I forgot my password. What do I do?**
A: StockSathi has no self-service password reset. Contact StockSathi support through the help chat and ask for help with the owner account.

**Q: An employee left the shop. How do I stop their access?**
A: The owner opens **Users**, taps **Disable** on that person, and then **Devices** → **Log out everywhere**. Their past sales and actions stay in the history.

**Q: I lost my phone with the authenticator app. How do I log in?**
A: Use one of the recovery codes you wrote down, in the **Code** box at login. If you are staff or manager without codes, ask the owner to use **Users** → **Devices** → **Reset two-step login**.

**Q: Login says too many attempts. Why?**
A: After 5 wrong two-step codes, StockSathi blocks login for about 15 minutes to protect the account. Wait, then enter the current code from the app.

**Q: How do I know if someone sold below cost?**
A: Open **Alerts** and filter by the type SALE_BELOW_COST. StockSathi creates this alert whenever a product is sold below its cost price.

**Q: How do I see what my staff did today?**
A: Open **Activity** (owner or manager). It lists each action with time, user and details.

**Q: Why was I logged out suddenly?**
A: StockSathi logs you out when your password was changed, when someone used **Log out all other devices** or **Log out everywhere**, or when the owner disabled your user. Log in again with your current password.
