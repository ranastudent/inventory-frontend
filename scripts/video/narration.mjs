// Narration for the two StockSathi videos.
//
// Each beat is what the voice says while one step happens on screen. `en` and
// `bn` hold the same sentences in the same order: one caption cue per sentence
// (long ones are split at a comma). `say` replaces `en` for the voice only,
// where the TTS needs a spelling hint; captions always show `en`.
//
// After changing a sentence, run `python3 scripts/video/tts.py` again: the
// recorder times every step to the length of its audio.

/** @typedef {{ id: string, en: string[], bn: string[], say?: string[] }} Beat */

/** @type {Beat[]} Home-page guide, about four minutes. */
export const guide = [
  {
    id: "intro",
    en: [
      "Welcome to StockSathi, a free inventory app made for shops in Bangladesh.",
      "It keeps your stock, sales, purchases and customer dues in one place, on your computer or your phone.",
      "Let's take a quick tour."
    ],
    bn: [
      "স্টকসাথীতে স্বাগতম, বাংলাদেশের দোকানের জন্য তৈরি একটি ফ্রি ইনভেন্টরি অ্যাপ।",
      "আপনার স্টক, বিক্রি, কেনা আর কাস্টমারের বাকি থাকে এক জায়গায়, কম্পিউটারে বা ফোনে।",
      "চলুন, ঝটপট একবার ঘুরে দেখি।"
    ]
  },
  {
    id: "register",
    en: ["To start, create a free account with your shop's name, your name, your email and a password."],
    bn: ["শুরু করতে দোকানের নাম, আপনার নাম, ইমেইল আর একটি পাসওয়ার্ড দিয়ে ফ্রি অ্যাকাউন্ট খুলুন।"]
  },
  {
    id: "demo",
    en: [
      "Just want to look around first?",
      "Open a demo shop from the login page.",
      "It comes with sample products, customers and sales, and it is deleted after twenty-four hours."
    ],
    bn: [
      "আগে শুধু একটু দেখে নিতে চান?",
      "লগইন পেজ থেকে একটি ডেমো শপ খুলুন।",
      "এতে নমুনা পণ্য, কাস্টমার আর বিক্রি দেওয়া থাকে, আর চব্বিশ ঘণ্টা পরে এটি মুছে যায়।"
    ]
  },
  {
    id: "language",
    en: ["StockSathi speaks both Bangla and English.", "Switch the language at the top, any time."],
    bn: ["স্টকসাথী বাংলা আর ইংরেজি দুই ভাষাতেই চলে।", "ওপরের বোতাম থেকে যেকোনো সময় ভাষা বদলান।"]
  },
  {
    id: "theme",
    en: ["You can also pick a light or a dark theme, or simply follow your device."],
    bn: ["চাইলে লাইট বা ডার্ক থিম বেছে নিন, অথবা ডিভাইসের সেটিং অনুযায়ী চলতে দিন।"]
  },
  {
    id: "category",
    en: ["Let's add some stock.", "First, create a category, for example, Tea and Coffee."],
    bn: ["এবার কিছু স্টক যোগ করি।", "প্রথমে একটি ক্যাটাগরি বানান, যেমন চা ও কফি।"]
  },
  {
    id: "product",
    en: [
      "Next, open Products and press New product.",
      "Type the name, scan or type the barcode, then set the cost price, the sale price and the opening stock.",
      "The reorder level tells StockSathi when to warn you about low stock."
    ],
    bn: [
      "এরপর Products খুলে New product চাপুন।",
      "নাম লিখুন, বারকোড স্ক্যান করুন বা টাইপ করুন, তারপর কেনা দাম, বিক্রির দাম আর শুরুর স্টক দিন।",
      "রিঅর্ডার লেভেল ঠিক করে দেয় কখন স্টকসাথী কম স্টকের সতর্কতা দেবে।"
    ]
  },
  {
    id: "product-saved",
    en: ["Save it, and the new product is ready to sell."],
    bn: ["সেভ করুন, নতুন পণ্যটি এখন বিক্রির জন্য তৈরি।"]
  },
  {
    id: "purchase",
    en: [
      "When goods arrive from a supplier, record a purchase.",
      "Choose the supplier, add the products and their cost, and enter what you paid.",
      "Anything unpaid is saved as supplier due, and the stock goes up automatically."
    ],
    bn: [
      "সাপ্লায়ারের কাছ থেকে মাল এলে একটি পারচেজ লিখে রাখুন।",
      "সাপ্লায়ার বাছুন, পণ্য আর তার দাম যোগ করুন, তারপর কত টাকা দিলেন তা লিখুন।",
      "বাকি টাকা সাপ্লায়ারের পাওনা হিসেবে থাকে, আর স্টক নিজে থেকেই বেড়ে যায়।"
    ]
  },
  {
    id: "pos",
    en: [
      "Now, let's sell.",
      "The point of sale screen is built for speed.",
      "Scan a barcode or tap a product, and it lands in the cart."
    ],
    bn: ["এবার বিক্রি করি।", "পয়েন্ট অফ সেল স্ক্রিনটি দ্রুত কাজের জন্য বানানো।", "বারকোড স্ক্যান করুন বা পণ্যে ট্যাপ করুন, সেটি কার্টে চলে আসবে।"]
  },
  {
    id: "checkout",
    en: [
      "Pick the payment method, cash, bKash, Nagad or card, enter the cash received, and check out.",
      "StockSathi shows the change to give back."
    ],
    say: ["Pick the payment method: cash, bee-Kash, Nogod, or card. Enter the cash received, and check out.", "Stock Saathi shows the change to give back."],
    bn: ["পেমেন্টের ধরন বাছুন, ক্যাশ, বিকাশ, নগদ বা কার্ড, কত টাকা পেলেন লিখুন, তারপর চেকআউট করুন।", "কত টাকা ফেরত দিতে হবে, স্টকসাথী তা দেখিয়ে দেয়।"]
  },
  {
    id: "invoice",
    en: ["The receipt is ready to print.", "From the sales list, you can also share the invoice with your customer on WhatsApp."],
    bn: ["রসিদ প্রিন্টের জন্য তৈরি।", "বিক্রির তালিকা থেকে ইনভয়েসটি হোয়াটসঅ্যাপে কাস্টমারকেও পাঠাতে পারেন।"]
  },
  {
    id: "credit",
    en: ["Many customers buy on credit, or baki.", "Choose the customer, select Due, and complete the sale."],
    say: ["Many customers buy on credit, or, bah-kee.", "Choose the customer, select Due, and complete the sale."],
    bn: ["অনেক কাস্টমার বাকিতে কেনেন।", "কাস্টমার বাছুন, Due সিলেক্ট করুন, তারপর বিক্রি শেষ করুন।"]
  },
  {
    id: "receive",
    en: [
      "Every due is tracked on the Customers page.",
      "When the customer pays, press Receive, enter the amount, and the balance updates at once."
    ],
    bn: ["প্রত্যেকের বাকি Customers পেজে হিসাব থাকে।", "কাস্টমার টাকা দিলে Receive চাপুন, টাকার পরিমাণ লিখুন, সঙ্গে সঙ্গে হিসাব ঠিক হয়ে যাবে।"]
  },
  {
    id: "dashboard",
    en: [
      "The dashboard shows today's sales and profit, what customers owe you, and what you owe suppliers.",
      "You also see your stock value, low stock items, and a chart of the last seven days."
    ],
    bn: [
      "ড্যাশবোর্ডে আজকের বিক্রি আর লাভ, কাস্টমারের কাছে পাওনা, আর সাপ্লায়ারের দেনা দেখা যায়।",
      "সঙ্গে থাকে স্টকের মূল্য, কম স্টকের পণ্য, আর গত সাত দিনের চার্ট।"
    ]
  },
  {
    id: "reports",
    en: [
      "Reports go deeper: sales, profit and loss, stock value, top products and more.",
      "Export any report as a CSV or a PDF file."
    ],
    bn: ["রিপোর্টে আরও বিস্তারিত: বিক্রি, লাভ-ক্ষতি, স্টকের মূল্য, সেরা পণ্য আর আরও অনেক কিছু।", "যেকোনো রিপোর্ট CSV বা PDF ফাইল হিসেবে নামিয়ে নিন।"]
  },
  {
    id: "lowstock",
    en: ["Low stock items are flagged on the products list and on the dashboard, so you can reorder in time."],
    bn: ["কম স্টকের পণ্য প্রোডাক্ট তালিকা আর ড্যাশবোর্ডে চিহ্নিত থাকে, যাতে সময়মতো আবার অর্ডার দিতে পারেন।"]
  },
  {
    id: "ai",
    en: [
      "In your own account, free AI from Google Gemini helps you run the shop.",
      "It writes a short daily summary, suggests what to reorder, and answers questions about your business.",
      "Each shop gets ten free AI requests every day."
    ],
    bn: [
      "নিজের অ্যাকাউন্টে গুগল জেমিনির ফ্রি AI দোকান চালাতে সাহায্য করে।",
      "এটি প্রতিদিনের ছোট সারাংশ লেখে, কী আবার কিনতে হবে তা জানায়, আর ব্যবসা নিয়ে প্রশ্নের উত্তর দেয়।",
      "প্রতিটি দোকান প্রতিদিন দশটি ফ্রি AI অনুরোধ পায়।"
    ]
  },
  {
    id: "ai-chat",
    en: ["Just ask, in English or in Bangla."],
    bn: ["শুধু জিজ্ঞেস করুন, ইংরেজিতে বা বাংলায়।"]
  },
  {
    id: "warehouses",
    en: [
      "Have more than one shop or godown?",
      "Add warehouses and move stock between them.",
      "For medicine and food, turn on batch and expiry tracking, and StockSathi lists what is close to expiry."
    ],
    say: [
      "Have more than one shop, or go-down?",
      "Add warehouses and move stock between them.",
      "For medicine and food, turn on batch and expiry tracking, and Stock Saathi lists what is close to expiry."
    ],
    bn: ["একাধিক দোকান বা গোডাউন আছে?", "ওয়্যারহাউস যোগ করুন আর এক জায়গা থেকে আরেক জায়গায় স্টক পাঠান।", "ওষুধ আর খাবারের জন্য ব্যাচ ও মেয়াদ ট্র্যাকিং চালু করুন, মেয়াদ শেষের কাছাকাছি পণ্যের তালিকা স্টকসাথী দেখাবে।"]
  },
  {
    id: "help",
    en: ["Need help?", "Step by step guides in Bangla and English are available, and our mascot Sathi is always nearby."],
    say: ["Need help?", "Step by step guides in Bangla and English are available, and our mascot, Saathi, is always nearby."],
    bn: ["সাহায্য দরকার?", "বাংলা আর ইংরেজিতে ধাপে ধাপে গাইড আছে, আর আমাদের মাসকট সাথী সবসময় পাশে আছে।"]
  },
  {
    id: "install",
    en: [
      "StockSathi works in any browser.",
      "Install it on your phone or computer as an app from the browser menu, or download the Android app."
    ],
    bn: ["স্টকসাথী যেকোনো ব্রাউজারে চলে।", "ব্রাউজারের মেনু থেকে ফোন বা কম্পিউটারে অ্যাপ হিসেবে ইনস্টল করুন, অথবা অ্যান্ড্রয়েড অ্যাপ ডাউনলোড করুন।"]
  },
  {
    id: "outro",
    en: [
      "That's StockSathi: stock, sales, purchases and dues, simple and in your language.",
      "Create your free account, or try the demo shop today.",
      "Thanks for watching!"
    ],
    bn: ["এই হলো স্টকসাথী: স্টক, বিক্রি, কেনা আর বাকি, সহজে আর আপনার ভাষায়।", "আজই ফ্রি অ্যাকাউন্ট খুলুন, অথবা ডেমো শপ চালিয়ে দেখুন।", "দেখার জন্য ধন্যবাদ!"]
  }
];

/** @type {Beat[]} LinkedIn promo, 45 to 60 seconds. */
export const promo = [
  { id: "hook", en: ["Still running your shop from a paper khata?"], say: ["Still running your shop from a paper, kha-ta?"], bn: ["এখনও কাগজের খাতায় দোকান চালাচ্ছেন?"] },
  { id: "what", en: ["Meet StockSathi, a free inventory app for shops in Bangladesh."], bn: ["পরিচিত হোন স্টকসাথীর সঙ্গে, বাংলাদেশের দোকানের জন্য ফ্রি ইনভেন্টরি অ্যাপ।"] },
  { id: "pos", en: ["Scan a barcode, and the sale is done in seconds."], bn: ["বারকোড স্ক্যান করুন, কয়েক সেকেন্ডেই বিক্রি শেষ।"] },
  { id: "dashboard", en: ["Sales, profit and every customer's due, live on one dashboard."], bn: ["বিক্রি, লাভ আর প্রত্যেক কাস্টমারের বাকি, এক ড্যাশবোর্ডে লাইভ।"] },
  { id: "ai", en: ["Free Gemini AI writes your daily summary and answers your questions."], bn: ["ফ্রি জেমিনি AI প্রতিদিনের সারাংশ লেখে আর আপনার প্রশ্নের উত্তর দেয়।"] },
  { id: "lang", en: ["It speaks Bangla and English, with a dark mode for late nights."], bn: ["বাংলা আর ইংরেজি দুই ভাষাতেই চলে, রাতের জন্য আছে ডার্ক মোড।"] },
  { id: "mobile", en: ["Install it on any phone, or get the Android app."], bn: ["যেকোনো ফোনে ইনস্টল করুন, অথবা অ্যান্ড্রয়েড অ্যাপ নিন।"] },
  {
    id: "stack",
    en: ["Built with Next.js, Express, PostgreSQL and Gemini AI.", "Try the live demo today."],
    say: ["Built with Next JS, Express, Postgres Q L, and Gemini A I.", "Try the live demo today."],
    bn: ["Next.js, Express, PostgreSQL আর Gemini AI দিয়ে তৈরি।", "আজই লাইভ ডেমো চালিয়ে দেখুন।"]
  }
];
