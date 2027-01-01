/*
 * StockSathi home site: language and theme switches, the guide video, and waking the
 * app and the API (both on Render's free plan) while the visitor reads. No framework.
 */
(function () {
  "use strict";

  var WEB = "https://stocksathi-web.onrender.com";
  var API = "https://stocksathi-api.onrender.com";
  var THEME_KEY = "inv_theme"; // same keys as the app
  var LANG_KEY = "inv_lang";
  var POLL_MS = 3000;
  var GIVE_UP_MS = 150000;
  var COUNTDOWN_S = 60;
  var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var html = document.documentElement;

  // ---------- Bangla text (keys are the English text, as in the app's src/lib/bn.ts) ----------
  var BN = {
    "Skip to content": "মূল অংশে যান",
    "Page sections": "পেজের অংশ",
    "Video guide": "ভিডিও গাইড",
    "Features": "সুবিধাসমূহ",
    "Tech": "প্রযুক্তি",
    "Get the app": "অ্যাপ নিন",
    "Theme": "থিম",
    "Light": "লাইট",
    "Dark": "ডার্ক",
    "System": "ডিভাইস অনুযায়ী",
    "Login": "লগইন",
    "Free for shops in Bangladesh": "বাংলাদেশের দোকানের জন্য ফ্রি",
    "Your shop's stock, sales and dues,": "আপনার দোকানের স্টক, বিক্রি আর বাকি,",
    "in one simple app.": "একটি সহজ অ্যাপে।",
    "StockSathi is an inventory, POS and due (baki) app for grocery shops, pharmacies and small businesses. In Bangla and English, on your computer or phone.": "স্টকসাথী মুদি দোকান, ফার্মেসি আর ছোট ব্যবসার জন্য ইনভেন্টরি, POS আর বাকির হিসাবের অ্যাপ। বাংলা আর ইংরেজিতে, কম্পিউটারে বা ফোনে।",
    "Create free account": "ফ্রি অ্যাকাউন্ট খুলুন",
    "Try the demo shop": "ডেমো শপ চালিয়ে দেখুন",
    "The demo shop has sample data and is deleted after 24 hours. No card, no setup.": "ডেমো শপে নমুনা ডেটা থাকে, ২৪ ঘণ্টা পরে মুছে যায়। কোনো কার্ড বা সেটআপ লাগে না।",
    "How to use – watch the video": "কীভাবে ব্যবহার করবেন – ভিডিও দেখুন",
    "Hi, I'm Sathi!": "হ্যালো, আমি সাথী!",
    "I'll help you keep every taka in order.": "প্রতিটি টাকার হিসাব ঠিক রাখতে আমি সাহায্য করব।",
    "Today's sales": "আজকের বিক্রয়",
    "Customer due": "কাস্টমারের বাকি",
    "See how it works in {n} minutes": "{n} মিনিটে দেখে নিন কীভাবে কাজ করে",
    "From the first login to the daily work: products, purchases, selling, dues, reports and AI. English voice, with English and Bangla captions (CC button).": "প্রথম লগইন থেকে প্রতিদিনের কাজ: পণ্য, কেনা, বিক্রি, বাকি, রিপোর্ট আর AI। ইংরেজি ভয়েস, সঙ্গে ইংরেজি আর বাংলা ক্যাপশন (CC বোতাম)।",
    "StockSathi video guide": "স্টকসাথী ভিডিও গাইড",
    "Parts of the video": "ভিডিওর অংশগুলো",
    "Jump to a part": "যেকোনো অংশে যান",
    "Recorded on the live site with a demo shop: all names and numbers are invented. The voice is made by a computer.": "লাইভ সাইটে ডেমো শপ দিয়ে রেকর্ড করা: সব নাম আর সংখ্যা বানানো। কণ্ঠটি কম্পিউটারে তৈরি।",
    "Everything a shop needs, nothing it doesn't": "দোকানের যা দরকার সব আছে, অপ্রয়োজনীয় কিছু নেই",
    "Fast POS with barcode": "বারকোডসহ দ্রুত POS",
    "Scan with a barcode reader or the phone camera, take cash, bKash, Nagad or card, and print or share the receipt.": "বারকোড রিডার বা ফোনের ক্যামেরায় স্ক্যান করুন, ক্যাশ, বিকাশ, নগদ বা কার্ডে টাকা নিন, আর রসিদ প্রিন্ট বা শেয়ার করুন।",
    "Customer due (baki)": "কাস্টমারের বাকি",
    "Sell on credit, see what every customer owes, take part payments and share a statement.": "বাকিতে বিক্রি করুন, কার কাছে কত পাওনা দেখুন, আংশিক টাকা নিন আর স্টেটমেন্ট শেয়ার করুন।",
    "Purchases and suppliers": "কেনা আর সাপ্লায়ার",
    "Record what you buy, what you paid and what you still owe. Stock goes up by itself.": "কী কিনলেন, কত দিলেন আর কত দেনা রইল লিখে রাখুন। স্টক নিজে থেকেই বাড়ে।",
    "Reports and export": "রিপোর্ট আর এক্সপোর্ট",
    "Sales, profit and loss, stock value, top products and more, as CSV or PDF.": "বিক্রি, লাভ-ক্ষতি, স্টকের মূল্য, সেরা পণ্য আর আরও অনেক কিছু, CSV বা PDF-এ।",
    "Free AI helper": "ফ্রি AI সহকারী",
    "Google Gemini writes a daily summary, suggests what to reorder and answers your questions.": "গুগল জেমিনি প্রতিদিনের সারাংশ লেখে, কী আবার কিনতে হবে জানায় আর আপনার প্রশ্নের উত্তর দেয়।",
    "Bangla and English": "বাংলা আর ইংরেজি",
    "Switch the language at any time, with a light or dark theme that is easy on the eyes.": "যেকোনো সময় ভাষা বদলান, চোখের আরামের জন্য আছে লাইট আর ডার্ক থিম।",
    "Warehouses and batches": "ওয়্যারহাউস আর ব্যাচ",
    "Several shops or godowns, stock transfers, batch and expiry tracking for medicine and food.": "একাধিক দোকান বা গোডাউন, স্টক ট্রান্সফার, ওষুধ আর খাবারের ব্যাচ ও মেয়াদের হিসাব।",
    "Works on any phone": "যেকোনো ফোনে চলে",
    "Install it as an app from the browser, or get the Android app. No setup, nothing to buy.": "ব্রাউজার থেকে অ্যাপ হিসেবে ইনস্টল করুন, অথবা অ্যান্ড্রয়েড অ্যাপ নিন। কোনো সেটআপ নেই, কিছু কিনতে হয় না।",
    "Dashboard": "ড্যাশবোর্ড",
    "Reports": "রিপোর্ট",
    "POS on a phone": "ফোনে POS",
    "Dashboard in dark mode, in Bangla": "ডার্ক মোডে বাংলা ড্যাশবোর্ড",
    "Reports with charts": "চার্টসহ রিপোর্ট",
    "Built with": "যা দিয়ে তৈরি",
    "The tech behind StockSathi": "স্টকসাথীর পেছনের প্রযুক্তি",
    "Modern, free tools. Every push is tested by GitHub Actions before Render deploys it.": "আধুনিক, ফ্রি টুল। প্রতিটি পুশ GitHub Actions-এ টেস্ট হয়, তারপর Render ডিপ্লয় করে।",
    "Web app, App Router": "ওয়েব অ্যাপ, App Router",
    "User interface": "ইউজার ইন্টারফেস",
    "Design, light and dark themes": "ডিজাইন, লাইট আর ডার্ক থিম",
    "Type-safe code, front and back": "ফ্রন্টএন্ড আর ব্যাকএন্ডে টাইপ-সেফ কোড",
    "REST API": "REST API",
    "Database access and migrations": "ডেটাবেস অ্যাক্সেস আর মাইগ্রেশন",
    "Serverless database": "সার্ভারলেস ডেটাবেস",
    "AI summaries and answers": "AI সারাংশ আর উত্তর",
    "Installable app and signed APK": "ইনস্টলযোগ্য অ্যাপ আর সাইন করা APK",
    "Tests before every deploy": "প্রতিটি ডিপ্লয়ের আগে টেস্ট",
    "Hosting on the free plan": "ফ্রি প্ল্যানে হোস্টিং",
    "Web app (frontend)": "ওয়েব অ্যাপ (ফ্রন্টএন্ড)",
    "API (backend)": "API (ব্যাকএন্ড)",
    "Guide video release": "গাইড ভিডিও রিলিজ",
    "Keep your shop in your pocket": "দোকান থাকুক আপনার পকেটে",
    "Install StockSathi from the browser (Chrome: menu ⋮ → Install app, iPhone Safari: Share → Add to Home Screen), or download the Android app.": "ব্রাউজার থেকে স্টকসাথী ইনস্টল করুন (Chrome: মেনু ⋮ → Install app, iPhone Safari: Share → Add to Home Screen), অথবা অ্যান্ড্রয়েড অ্যাপ ডাউনলোড করুন।",
    "Download Android app": "অ্যান্ড্রয়েড অ্যাপ ডাউনলোড",
    "Open the app to install it": "ইনস্টল করতে অ্যাপ খুলুন",
    "Sathi celebrates": "সাথী আনন্দ করছে",
    "Ready to try it?": "চালিয়ে দেখতে তৈরি?",
    "Open the demo shop in one click, or create your free account.": "এক ক্লিকে ডেমো শপ খুলুন, অথবা ফ্রি অ্যাকাউন্ট তৈরি করুন।",
    "Made for shops in Bangladesh": "বাংলাদেশের দোকানের জন্য তৈরি",
    "More links": "আরও লিংক",
    "Open the app": "অ্যাপ খুলুন",
    "Android app": "অ্যান্ড্রয়েড অ্যাপ",
    "This home page is always on. The app and its API run on Render's free plan and wake up when you need them.": "এই হোম পেজ সবসময় চালু থাকে। অ্যাপ আর এর API Render-এর ফ্রি প্ল্যানে চলে, দরকার হলে জেগে ওঠে।",
    "We wake the app and the API in the background, so they are ready when you need them.": "আমরা পেছনে অ্যাপ আর API জাগিয়ে রাখছি, যাতে দরকারের সময় তৈরি থাকে।",
    "Server: waking…": "সার্ভার: জাগছে…",
    "Server: ready ✓": "সার্ভার: প্রস্তুত ✓",
    "Server: not answering": "সার্ভার: সাড়া দিচ্ছে না",
    "The server is waking up": "সার্ভার ঘুম থেকে উঠছে",
    "Our server is on Render's free plan and sleeps after 15 minutes without use. It is waking up now, please wait a moment…": "আমাদের সার্ভার Render-এর ফ্রি প্ল্যানে চলে, ১৫ মিনিট ব্যবহার না হলে ঘুমিয়ে পড়ে। এখন জাগছে, একটু অপেক্ষা করুন…",
    "sec": "সেকেন্ড",
    "About {n} seconds left": "আনুমানিক {n} সেকেন্ড বাকি",
    "Taking a little longer than usual. Still trying…": "স্বাভাবিকের চেয়ে একটু বেশি সময় লাগছে। চেষ্টা চলছে…",
    "The server has not answered yet. Tap “Go anyway” or try again in a minute.": "সার্ভার এখনো সাড়া দেয়নি। “তবুও যান” চাপুন অথবা এক মিনিট পরে আবার চেষ্টা করুন।",
    "Ready ✓ Opening…": "প্রস্তুত ✓ খোলা হচ্ছে…",
    "Elapsed {t}": "পার হয়েছে {t}",
    "Progress": "অগ্রগতি",
    "Web app": "ওয়েব অ্যাপ",
    "API": "API",
    "waking…": "জাগছে…",
    "ready ✓": "প্রস্তুত ✓",
    "Go anyway": "তবুও যান",
    "Cancel": "বাতিল",
    "What StockSathi is": "স্টকসাথী কী",
    "Create an account or open the demo": "অ্যাকাউন্ট খোলা বা ডেমো",
    "Language and theme": "ভাষা আর থিম",
    "Add a category and a product": "ক্যাটাগরি আর পণ্য যোগ",
    "Record a purchase": "পারচেজ লেখা",
    "Sell at the POS": "POS-এ বিক্রি",
    "Print or share the invoice": "ইনভয়েস প্রিন্ট বা শেয়ার",
    "Credit sale and taking payment": "বাকিতে বিক্রি আর টাকা নেওয়া",
    "Dashboard and reports": "ড্যাশবোর্ড আর রিপোর্ট",
    "Low stock and AI": "কম স্টক আর AI",
    "Warehouses and expiry": "ওয়্যারহাউস আর মেয়াদ",
    "Help and the mobile app": "সাহায্য আর মোবাইল অ্যাপ"
  };

  var TITLE = {
    en: "StockSathi – Free inventory, POS and due management for shops in Bangladesh",
    bn: "স্টকসাথী – বাংলাদেশের দোকানের জন্য ফ্রি ইনভেন্টরি, POS আর বাকির হিসাব"
  };

  // From src/components/landing/guide-chapters.ts (start of each part, in seconds).
  var CHAPTERS = [
    [0, "What StockSathi is"],
    [14.5, "Create an account or open the demo"],
    [33.3, "Language and theme"],
    [45.1, "Add a category and a product"],
    [70.3, "Record a purchase"],
    [86.6, "Sell at the POS"],
    [105.6, "Print or share the invoice"],
    [115.6, "Credit sale and taking payment"],
    [133.6, "Dashboard and reports"],
    [157.1, "Low stock and AI"],
    [191.4, "Warehouses and expiry"],
    [205.2, "Help and the mobile app"]
  ];

  var FEATURES = [
    ["🧮", "Fast POS with barcode", "Scan with a barcode reader or the phone camera, take cash, bKash, Nagad or card, and print or share the receipt."],
    ["💳", "Customer due (baki)", "Sell on credit, see what every customer owes, take part payments and share a statement."],
    ["🚚", "Purchases and suppliers", "Record what you buy, what you paid and what you still owe. Stock goes up by itself."],
    ["📈", "Reports and export", "Sales, profit and loss, stock value, top products and more, as CSV or PDF."],
    ["✨", "Free AI helper", "Google Gemini writes a daily summary, suggests what to reorder and answers your questions."],
    ["🌐", "Bangla and English", "Switch the language at any time, with a light or dark theme that is easy on the eyes."],
    ["🏬", "Warehouses and batches", "Several shops or godowns, stock transfers, batch and expiry tracking for medicine and food."],
    ["📱", "Works on any phone", "Install it as an app from the browser, or get the Android app. No setup, nothing to buy."]
  ];

  var TECH = [
    ["Next.js 16", "Web app, App Router", "#111827"],
    ["React 19", "User interface", "#087ea4"],
    ["Tailwind CSS 4", "Design, light and dark themes", "#0891b2"],
    ["TypeScript", "Type-safe code, front and back", "#3178c6"],
    ["Node.js + Express 5", "REST API", "#3c873a"],
    ["Prisma", "Database access and migrations", "#2d3748"],
    ["PostgreSQL on Neon", "Serverless database", "#336791"],
    ["Google Gemini AI", "AI summaries and answers", "#7c3aed"],
    ["PWA + Android TWA", "Installable app and signed APK", "#3ddc84"],
    ["GitHub Actions CI/CD", "Tests before every deploy", "#2088ff"],
    ["Render", "Hosting on the free plan", "#4f46e5"]
  ];

  // ---------- helpers ----------
  var lang = html.lang === "bn" ? "bn" : "en";
  var BN_DIGITS = "০১২৩৪৫৬৭৮৯";
  function digits(s) {
    s = String(s);
    return lang === "bn" ? s.replace(/[0-9]/g, function (d) { return BN_DIGITS[+d]; }) : s;
  }
  function t(key, vars) {
    var s = lang === "bn" && BN[key] ? BN[key] : key;
    if (vars) for (var k in vars) s = s.split("{" + k + "}").join(digits(vars[k]));
    return s;
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clock(s) {
    var w = Math.max(0, Math.floor(s));
    return digits(Math.floor(w / 60) + ":" + String(w % 60).padStart(2, "0"));
  }
  function save(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } }
  function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

  // ---------- mascot "Sathi" (same drawing as src/components/Mascot.tsx) ----------
  var MOUTH = {
    wave: "M52 78 Q60 86 68 78", happy: "M51 77 Q60 88 69 77", celebrate: "M50 76 Q60 92 70 76 Z",
    think: "M55 80 Q60 81 65 79", idle: "M53 78 Q60 84 67 78"
  };
  var BODY_ANIM = { wave: "m-bob", happy: "m-bob", celebrate: "m-jump", think: "m-bob", idle: "m-bob", sleepy: "m-droop" };
  function mascotSvg(mood, size, label) {
    var up = mood === "celebrate";
    var arm = function (side, raised, waving) {
      var x = side === "l" ? [30, 16, 15, 18, 17] : [90, 104, 105, 102, 103];
      return raised
        ? '<g' + (waving ? ' class="m-wave"' : "") + '><path d="M' + x[0] + ' 70 L' + x[1] + ' 50" stroke="#b7793a" stroke-width="6" stroke-linecap="round"/><circle cx="' + x[2] + '" cy="48" r="5" fill="#f2c98a" stroke="#b7793a" stroke-width="2"/></g>'
        : '<g><path d="M' + x[0] + ' 72 L' + x[3] + ' 86" stroke="#b7793a" stroke-width="6" stroke-linecap="round"/><circle cx="' + x[4] + '" cy="88" r="5" fill="#f2c98a" stroke="#b7793a" stroke-width="2"/></g>';
    };
    var eyes;
    if (mood === "sleepy") eyes = '<g stroke="#1f2937" stroke-width="3" stroke-linecap="round" fill="none"><path d="M42 68 Q47 73 52 68"/><path d="M68 68 Q73 73 78 68"/></g>';
    else if (mood === "happy" || up) eyes = '<g class="m-blink" stroke="#1f2937" stroke-width="3" stroke-linecap="round" fill="none"><path d="M42 69 Q47 63 52 69"/><path d="M68 69 Q73 63 78 69"/></g>';
    else eyes = '<g class="m-blink"><ellipse cx="47" cy="69" rx="5" ry="6" fill="#1f2937"/><ellipse cx="73" cy="69" rx="5" ry="6" fill="#1f2937"/><circle cx="48.8" cy="66.8" r="1.8" fill="#fff"/><circle cx="74.8" cy="66.8" r="1.8" fill="#fff"/></g>';
    var mouth = mood === "sleepy"
      ? '<ellipse cx="60" cy="81" rx="4.5" ry="5.5" fill="#7c2d12" stroke="#3b2a1a" stroke-width="2" class="m-yawn"/>'
      : '<path d="' + (MOUTH[mood] || MOUTH.idle) + '" stroke="#3b2a1a" stroke-width="2.6" stroke-linecap="round" fill="' + (up ? "#c2410c" : "none") + '"/>';
    var extra = "";
    if (mood === "think") extra = '<g class="m-think" fill="#0d9488"><circle cx="96" cy="26" r="3"/><circle cx="104" cy="20" r="3.5"/><circle cx="113" cy="13" r="4"/></g>';
    if (mood === "sleepy") extra = '<g class="m-zzz" fill="#0d9488" font-weight="700" font-family="system-ui, sans-serif"><text x="92" y="32" font-size="11">z</text><text x="100" y="22" font-size="14">z</text><text x="110" y="10" font-size="17">Z</text></g>';
    return '<svg viewBox="0 0 120 120" width="' + size + '" height="' + size + '" role="img" aria-label="' + (label || "Sathi") + '" data-mood="' + mood + '" style="overflow:visible">' +
      '<ellipse cx="60" cy="113" rx="26" ry="4" fill="currentColor" opacity="0.12"/>' +
      '<g class="' + (BODY_ANIM[mood] || "m-bob") + '">' +
      '<rect x="42" y="99" width="14" height="9" rx="4.5" fill="#115e59"/><rect x="64" y="99" width="14" height="9" rx="4.5" fill="#115e59"/>' +
      arm("l", up, false) + arm("r", up || mood === "wave", mood === "wave") +
      '<rect x="28" y="44" width="64" height="58" rx="9" fill="#e9b872" stroke="#b7793a" stroke-width="2.5"/>' +
      '<path d="M28 58 H92" stroke="#b7793a" stroke-width="2" opacity="0.5"/><rect x="53" y="44" width="14" height="14" fill="#f7e3b5" opacity="0.8"/>' +
      '<path d="M34 46 Q34 24 60 24 Q86 24 86 46 Z" fill="#0f766e"/><path d="M30 46 H96 Q98 50 94 51 H30 Q26 50 30 46 Z" fill="#115e59"/>' +
      '<circle cx="60" cy="34" r="5" fill="#f59e0b"/><path d="M60 30.5 L61.2 33 L64 33.3 L62 35.2 L62.5 38 L60 36.6 L57.5 38 L58 35.2 L56 33.3 L58.8 33 Z" fill="#fff7d6"/>' +
      eyes +
      '<circle cx="39" cy="78" r="4" fill="#f29e8e" opacity="0.75"/><circle cx="81" cy="78" r="4" fill="#f29e8e" opacity="0.75"/>' +
      mouth + "</g>" + extra + "</svg>";
  }
  function drawMascot(el, mood) {
    if (mood) el.dataset.mood = mood;
    el.innerHTML = mascotSvg(el.dataset.mood, +el.dataset.size || 120, el.dataset.label ? t(el.dataset.label) : "Sathi");
  }

  // ---------- lists built from data ----------
  function buildLists() {
    $("#features-list").innerHTML = FEATURES.map(function (f) {
      return '<li class="card feature"><span class="feature-icon" aria-hidden="true">' + f[0] + '</span><h3 data-i18n="' + f[1] + '">' + f[1] + '</h3><p class="muted small" data-i18n="' + f[2] + '">' + f[2] + "</p></li>";
    }).join("");
    $("#tech-list").innerHTML = TECH.map(function (x) {
      return '<li class="card tech-item"><span class="tech-dot" style="background:' + x[2] + '" aria-hidden="true"></span><span><strong>' + x[0] + '</strong><span class="muted small" data-i18n="' + x[1] + '">' + x[1] + "</span></span></li>";
    }).join("");
    $("#chapters").innerHTML = CHAPTERS.map(function (c) {
      return '<li><button type="button" data-start="' + c[0] + '"><time data-clock="' + c[0] + '"></time><span data-i18n="' + c[1] + '">' + c[1] + "</span></button></li>";
    }).join("");
  }

  // ---------- language ----------
  function applyLang() {
    html.lang = lang;
    document.title = TITLE[lang];
    $all("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var n = el.getAttribute("data-i18n-n");
      el.textContent = t(key, n ? { n: n } : undefined);
    });
    $all("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var i = pair.indexOf(":");
        if (i > 0) el.setAttribute(pair.slice(0, i), t(pair.slice(i + 1)));
      });
    });
    $all("[data-clock]").forEach(function (el) { el.textContent = clock(+el.getAttribute("data-clock")); });
    $all("#lang-toggle button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    $all(".mascot").forEach(function (el) { drawMascot(el); });
    setCaptions();
    renderStatus();
    if (overlay.open) renderOverlay();
  }

  // ---------- theme ----------
  var darkQuery = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  function themePref() {
    var v = load(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  }
  function applyTheme() {
    var pref = themePref();
    var dark = pref === "dark" || (pref === "system" && !!darkQuery && darkQuery.matches);
    html.classList.toggle("dark", dark);
    html.dataset.themePref = pref;
    html.style.colorScheme = dark ? "dark" : "light";
    $all("#theme-toggle button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.theme === pref)); });
  }

  // ---------- guide video ----------
  var video = $("#guide-video");
  var videoReady = false;
  function loadVideo() {
    if (videoReady) return;
    videoReady = true;
    video.poster = video.dataset.poster;
    // Setting src on <video> (not <source> + load()) keeps Chromium to preload="none":
    // nothing is downloaded until the visitor presses Play.
    var src = $("source", video);
    video.src = src.dataset.src;
    src.remove();
  }
  function setCaptions() {
    if (!video || !video.textTracks) return;
    for (var i = 0; i < video.textTracks.length; i++) {
      var tr = video.textTracks[i];
      // Show the captions in the page's language; the CC menu can still change them.
      tr.mode = tr.language === lang ? "showing" : "disabled";
    }
  }
  function playFrom(start) {
    loadVideo();
    var play = function () {
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    };
    if (video.readyState >= 1) {
      video.currentTime = start;
      play();
    } else {
      // With preload="none" nothing loads until play(); jump once the length is known.
      video.addEventListener("loadedmetadata", function () { video.currentTime = start; }, { once: true });
      play();
    }
  }
  function initVideo() {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { loadVideo(); io.disconnect(); }
      }, { rootMargin: "400px" });
      io.observe(video);
    } else loadVideo();
    if (location.hash === "#guide") loadVideo();
    $("#chapters").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-start]");
      if (b) playFrom(+b.dataset.start);
    });
    video.addEventListener("timeupdate", function () {
      var now = video.currentTime + 0.2, cur = 0;
      CHAPTERS.forEach(function (c) { if (c[0] <= now) cur = c[0]; });
      $all("#chapters button").forEach(function (b) {
        if (+b.dataset.start === cur) b.setAttribute("aria-current", "step");
        else b.removeAttribute("aria-current");
      });
    });
    video.addEventListener("loadedmetadata", setCaptions);
  }

  // ---------- waking the servers ----------
  var wake = { web: false, api: false, start: Date.now(), gaveUp: false, running: false, listeners: [] };
  function ready() { return wake.web && wake.api; }
  function withTimeout(ms) {
    if (window.AbortSignal && AbortSignal.timeout) return AbortSignal.timeout(ms);
    return undefined;
  }
  function checkWeb() {
    // Real check: /api/ping answers with CORS only when our Next.js server is up (Render's
    // own "waking" page has no CORS header, so it fails here). ?api=1 also asks the API.
    return fetch(WEB + "/api/ping?api=1", { cache: "no-store", signal: withTimeout(20000) })
      .then(function (r) {
        if (!r.ok) return;
        wake.web = true;
        return r.json().then(function (j) { if (j && j.api) wake.api = true; }, function () {});
      })
      .catch(function () {});
  }
  function checkApi() {
    // The API's CORS does not allow this site, so this is a no-cors request: the response is
    // opaque, but it only arrives once Render has started the service.
    return fetch(API + "/health", { mode: "no-cors", cache: "no-store", signal: withTimeout(20000) })
      .then(function () { wake.api = true; })
      .catch(function () {});
  }
  function notify() {
    renderStatus();
    wake.listeners.forEach(function (fn) { fn(); });
  }
  function poll() {
    if (wake.running) return;
    wake.running = true;
    wake.gaveUp = false;
    wake.start = Date.now();
    (function tick() {
      var jobs = [];
      if (!wake.web || !wake.api) jobs.push(checkWeb());
      if (!wake.api) jobs.push(checkApi());
      Promise.all(jobs).then(function () {
        notify();
        if (ready()) { wake.running = false; return; }
        if (Date.now() - wake.start > GIVE_UP_MS) { wake.running = false; wake.gaveUp = true; notify(); return; }
        setTimeout(tick, POLL_MS);
      });
    })();
  }

  var statusBtn = $("#server-status");
  function renderStatus() {
    var state = ready() ? "ready" : wake.gaveUp ? "down" : "waking";
    statusBtn.dataset.state = state;
    $(".status-text", statusBtn).textContent = t(state === "ready" ? "Server: ready ✓" : state === "down" ? "Server: not answering" : "Server: waking…");
  }
  statusBtn.addEventListener("click", function () { if (wake.gaveUp) poll(); });

  // ---------- links into the app ----------
  function appUrl(href) {
    var u = new URL(href);
    u.searchParams.set("lang", lang);
    u.searchParams.set("theme", themePref());
    return u.toString();
  }
  var overlay = $("#wake");
  var target = "";
  var timer = 0;
  var sleepyUntil = 0;
  function go(href) { window.location.assign(appUrl(href)); }

  function renderOverlay() {
    var elapsed = (Date.now() - wake.start) / 1000;
    var left = Math.max(0, Math.ceil(COUNTDOWN_S - elapsed));
    var done = ready();
    $("#wake-count").textContent = digits(done ? 0 : left);
    var msg = done ? t("Ready ✓ Opening…")
      : wake.gaveUp ? t("The server has not answered yet. Tap “Go anyway” or try again in a minute.")
      : left > 0 ? t("About {n} seconds left", { n: left })
      : t("Taking a little longer than usual. Still trying…");
    var leftEl = $("#wake-left");
    if (leftEl.textContent !== msg) leftEl.textContent = msg;
    $("#wake-elapsed").textContent = t("Elapsed {t}", { t: clock(elapsed) });
    var pct = done ? 100 : Math.min(95, Math.round((elapsed / COUNTDOWN_S) * 90));
    var bar = $("#wake-bar");
    bar.setAttribute("aria-valuenow", String(pct));
    $("span", bar).style.width = pct + "%";
    ["web", "api"].forEach(function (k) {
      var li = $('[data-check="' + k + '"]', overlay);
      li.dataset.state = wake[k] ? "ready" : "waking";
      $("em", li).textContent = t(wake[k] ? "ready ✓" : "waking…");
    });
    overlay.dataset.state = done ? "ready" : wake.gaveUp ? "down" : "waking";
    var mascot = $("#wake-mascot");
    var mood = done ? "celebrate" : Date.now() < sleepyUntil ? "sleepy" : "think";
    if (mascot.dataset.mood !== mood) drawMascot(mascot, mood);
  }
  function onWakeChange() {
    if (!overlay.open) return;
    renderOverlay();
    if (ready()) {
      clearInterval(timer);
      var href = target;
      setTimeout(function () { if (overlay.open && target === href) go(href); }, reduceMotion ? 300 : 900);
    }
  }
  wake.listeners.push(onWakeChange);

  function openOverlay(href) {
    target = href;
    $("#wake-go").href = appUrl(href);
    if (!wake.running && !ready()) poll();
    sleepyUntil = Date.now() + 2500; // a yawn first, then Sathi wakes up
    drawMascot($("#wake-mascot"), "sleepy");
    if (typeof overlay.showModal === "function") overlay.showModal();
    else overlay.setAttribute("open", "");
    renderOverlay();
    clearInterval(timer);
    timer = setInterval(renderOverlay, 500);
  }
  function closeOverlay() {
    clearInterval(timer);
    target = "";
    if (overlay.open) { if (overlay.close) overlay.close(); else overlay.removeAttribute("open"); }
  }
  $("#wake-cancel").addEventListener("click", closeOverlay);
  overlay.addEventListener("close", function () { clearInterval(timer); target = ""; });
  overlay.addEventListener("click", function (e) { if (e.target === overlay) closeOverlay(); });

  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-go]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (ready()) go(a.href);
    else openOverlay(a.href);
  });
  // Middle-click / open in new tab still carries the language and theme.
  document.addEventListener("auxclick", function (e) {
    var a = e.target.closest("a[data-go]");
    if (a) a.href = appUrl(a.href);
  });

  // ---------- start ----------
  var saved = load(LANG_KEY);
  if (saved === "bn" || saved === "en") lang = saved;
  buildLists();
  $("#year").textContent = String(new Date().getFullYear());
  $("#lang-toggle").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-lang]");
    if (!b) return;
    lang = b.dataset.lang;
    save(LANG_KEY, lang);
    applyLang();
  });
  $("#theme-toggle").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-theme]");
    if (!b) return;
    save(THEME_KEY, b.dataset.theme);
    applyTheme();
  });
  if (darkQuery && darkQuery.addEventListener) darkQuery.addEventListener("change", applyTheme);
  applyTheme();
  initVideo();
  applyLang();
  poll();
})();
