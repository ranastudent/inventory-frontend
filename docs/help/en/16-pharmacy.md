# 16. Pharmacy mode: medicine finder, alternatives and prescriptions
StockSathi has a pharmacy mode for medicine shops. Pharmacy mode adds generic names, strength, form and company to products, a medicine finder with cheaper alternatives, prescription records, and an option to block Rx medicines from being sold without a prescription. Choose **Pharmacy** when registering, or the owner turns on pharmacy mode later in **Settings** → **Business settings** → **Pharmacy mode (generic names, alternatives, prescriptions)**. The **Pharmacy** page appears in the menu under **Stock** only in pharmacy mode ("Find medicines by generic name, cheaper alternatives, prescriptions and expiry").

## How to add medicine details to a product
1. Open **Products** → **New product** (or **Edit**).
2. In **Medicine details**, fill in **Generic name** (e.g. Paracetamol), **Strength** (e.g. 500 mg), **Form** (e.g. tablet, syrup) and **Company**.
3. Tick **Prescription required (Rx)** for medicines that need a prescription.
4. Tick **Track batches & expiry** so StockSathi tracks batch numbers and expiry dates, and sells the earliest expiry first.
5. Tap **Save**.
The generic name is what links a brand to its alternatives. The Pharmacy page warns "… medicines have no generic name yet – add it so alternatives can be found." (with the number of medicines)

## How to find a medicine and its alternatives (Medicine finder)
1. Open **Stock** → **Pharmacy** → **Medicine finder**.
2. Type a brand or generic name in "Brand or generic name, e.g. Napa or Paracetamol". Tick **In stock only** to hide medicines you do not have.
3. The list shows **Brand**, **Strength**, **Form**, **Company**, **Price** and **Stock**.
4. Tap **Alternatives** on a medicine to see other brands with the same generic name, with the price **Difference**, so you can offer a cheaper or available brand. Medicines with no stock show **Out of stock**.

## How to save a prescription
1. Open **Pharmacy** → **Prescriptions** and tap **New prescription**.
2. Fill in **Patient name**, **Age**, **Doctor**, **BMDC reg. no.**, **Customer (optional)** and **Notes**.
3. Add a **Photo (optional, max 1.5 MB)** of the prescription.
4. Tap **Save**. StockSathi says "Prescription saved".
Search saved prescriptions by **Patient or doctor**.

## How to sell with a prescription
In pharmacy mode, the POS shows **💊 Prescription** with a list of recent prescriptions (patient name and date). Choose the prescription before **Checkout**; "None" means no prescription.
If the owner ticked **Require a prescription when selling Rx medicines** in Business settings, StockSathi refuses to sell a medicine marked **Prescription required (Rx)** unless a prescription is chosen.

## Expiry & overview
The **Expiry & overview** tab shows stock that is **Expired**, or expires in 30, 60 or 90 days, prescription sales in the **Last 30 days**, and **Top generics**. Tap **See near-expiry batches** to open the **Near expiry** page (chapter 3).

## Rules
- Pharmacy tools appear only when pharmacy mode is on ("Turn on pharmacy mode in Settings to use these tools.").
- Only the owner turns pharmacy mode and the Rx rule on or off.
- The prescription photo can be at most 1.5 MB.
- Expired batches are never sold.

## FAQ
**Q: How do I turn my shop into a pharmacy in StockSathi?**
A: The owner opens **Settings** → **Business settings**, ticks **Pharmacy mode (generic names, alternatives, prescriptions)** and taps **Save**. The **Pharmacy** menu item and medicine fields appear.

**Q: A customer asks for Napa but it is out of stock. How do I find another brand?**
A: Open **Pharmacy** → **Medicine finder**, search "Napa" and tap **Alternatives**. StockSathi lists other brands with the same generic name (Paracetamol), with stock and price difference. The medicine needs a generic name for this to work.

**Q: Why does the medicine finder show no alternatives?**
A: Alternatives are found by generic name. Add the **Generic name** to the medicines in **Products** → **Edit**. The Pharmacy page shows how many medicines still have no generic name.

**Q: StockSathi refuses to sell a medicine without a prescription. Why?**
A: The medicine is marked **Prescription required (Rx)** and the owner turned on **Require a prescription when selling Rx medicines**. Save the prescription in **Pharmacy** → **Prescriptions**, then choose it in **💊 Prescription** in the POS.

**Q: Can I keep a photo of the prescription?**
A: Yes. In **New prescription**, add a **Photo (optional, max 1.5 MB)**. Take the photo at a lower resolution if it is too big.

**Q: How do I see medicines that are expiring?**
A: Open **Pharmacy** → **Expiry & overview**, or **Near expiry** in the Stock menu. Both show batches that are expired or expire soon.
