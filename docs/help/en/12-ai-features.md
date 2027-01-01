# 12. AI features: assistant, daily summary, reorder, forecast and memo scan
StockSathi has AI features that read your own shop data and answer in Bangla or English. The AI features are: the **AI assistant** (the ✨ button), the **AI daily summary** on the dashboard, **Reorder (AI)** explanations, **Scan memo (AI)**, and AI column matching in **Import products**. **Demand forecast** uses statistics and does not need AI. Each business has a daily AI limit; every AI request counts 1 against the limit, and the limit starts again the next day.

## How to check if AI is available and how much is used today
The owner opens **Settings** → **AI features**. If AI is on, the card says "AI is available. Used today: … of … requests." (for example "AI is available. Used today: 3 of 10 requests."). If AI is not set up on the server, the card says **AI not configured**.
The daily AI limit depends on the plan: FREE 10 requests a day, BASIC 50, PRO 200 (see chapter 15 for the current limits).

## How to use the AI assistant
1. Tap the round **✨** button at the bottom right of any page. The **AI assistant** panel opens ("Ask in Bangla or English").
2. Type a question in "Type your question…" and tap **Send**, or tap an example: "How much did I sell today?", "Which products are running low?", "Who owes me the most?".
3. The assistant answers from your live shop data. The assistant never invents numbers.
The AI assistant works for every role. For staff, the assistant never shows cost or profit.
Good questions to ask: "আজ কত বিক্রি হলো?", "কোন পণ্যের স্টক কমে যাচ্ছে?", "কার কাছে সবচেয়ে বেশি পাওনা?", "What were my top 5 products this week?".

## How the AI daily summary works
Owners and managers see the **AI daily summary** card on the dashboard. The AI daily summary writes today's numbers in a few simple sentences. Tap **Refresh** to write it again with the latest numbers (this uses one AI request). The language of the summary follows **Language for AI summaries and SMS** in Business settings.

## How to use reorder suggestions (Reorder (AI))
**Reorder (AI)** (owner and manager) shows what to buy next ("AI looks at sales speed and stock to suggest what to buy").
1. Open **Buy** → **Reorder (AI)**.
2. Choose **Cover** 7, 14 or 30 **days**: how many days of sales the new stock should last.
3. The list shows each product's **Stock**, **Days left**, **Suggested qty**, **Unit cost** and **Why**, grouped by supplier ("No supplier yet" for products without a supplier).
4. Tap **Create draft purchase (…)** (with the number of lines) to open a new purchase with the suggested lines, or **Make purchase orders** to create draft purchase orders, one per supplier (BASIC and PRO).
The suggested quantities come from sales statistics; the AI only writes the explanation. When AI is off or the daily limit is used up, StockSathi still shows the statistical suggestions without the AI explanation. If nothing is needed, the page says "Nothing needs reordering right now".

## How to read the demand forecast
**Demand forecast** ("Expected sales of your best sellers, from recent sales and weekday patterns") is open to every role and does not use AI or the AI limit.
1. Open **Money** → **Demand forecast**.
2. Choose **Forecast days**: **Next** 7, 14, 30 or 60 **days**.
3. The table shows each best-selling product's **Trend** (up, down or flat), **Expected sales**, **Stock**, **Days of cover** and when it **Runs out**. Products marked **May run out soon** need buying.
4. Tap a product to see **Daily sales and forecast**: "Solid line: sales so far. Dashed: forecast, with the likely range shaded."
The forecast needs about two weeks of sales. Before that, StockSathi says "Not enough sales yet. The forecast needs about two weeks of sales."

## Scan memo and import column matching
- **Scan memo (AI)** reads a photo of a supplier's memo into a draft purchase (chapter 4). Each scan uses one AI request.
- **Import products** can match file columns with **Let AI match columns** (chapter 2). Without AI, match the columns yourself.

## Messages you may see from the AI features
- **AI not configured** — "Ask the business owner to add an AI API key on the server to use this feature." The AI key is set on the StockSathi server, not in your shop settings. A shop owner cannot turn AI on from the app; ask StockSathi support. Everything else in StockSathi keeps working without AI.
- **"Today's AI limit is used up. Try again tomorrow."** — the business used all AI requests for today. The limit resets the next day. A bigger plan has a bigger daily limit.
- **"Could not read this photo. Take a clearer, straight photo of the memo."** — Scan memo could not read the picture.
- In a demo shop, AI features are switched off.

## Rules and limits
- Every AI request (assistant question, summary refresh, reorder explanation, memo scan, AI column matching) counts 1 against the daily AI limit.
- Daily AI limit: FREE 10, BASIC 50, PRO 200 (current values on the Subscription page).
- AI assistant: every role; staff never get cost or profit.
- AI daily summary, Reorder (AI) and Scan memo: owners and managers.
- Demand forecast: every role, no AI needed.
- AI never saves anything by itself: drafts from Scan memo and Reorder must be checked and saved by a person.

## FAQ
**Q: What can I ask the AI assistant?**
A: Ask about your own shop in Bangla or English, for example "আজ কত বিক্রি হলো?", "Which products are running low?" or "Who owes me the most?". The assistant answers from your live StockSathi data.

**Q: The AI says "AI not configured". How do I turn AI on?**
A: AI is switched on with a key on the StockSathi server, not in the shop's settings. Contact StockSathi support. All other features keep working without AI.

**Q: It says "Today's AI limit is used up". What now?**
A: Your business used today's AI requests. Try again tomorrow, when the limit starts again. To get more AI requests per day, move to a bigger plan (see **Subscription**).

**Q: How many AI questions can I ask per day?**
A: It depends on the plan: 10 a day on FREE, 50 on BASIC and 200 on PRO. The owner sees today's usage in **Settings** → **AI features**.

**Q: Does the demand forecast use my AI limit?**
A: No. The demand forecast uses sales statistics, not AI, so it works even when AI is off or the limit is used up.

**Q: The forecast page says not enough sales. Why?**
A: The forecast needs about two weeks of sales for a product. Keep selling through StockSathi and check again later.

**Q: Will the AI change my stock or make purchases by itself?**
A: No. The AI only reads data and prepares drafts. A person must check and save every purchase or purchase order.

**Q: Can my staff use the AI assistant?**
A: Yes. Every role can use the AI assistant. For staff, the assistant never shows cost prices or profit.

**Q: Does the AI answer in Bangla?**
A: Yes. Ask in Bangla and the assistant answers in Bangla. The daily summary language is set by the owner in **Settings** → **Business settings** → **Language for AI summaries and SMS**.
