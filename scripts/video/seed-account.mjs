// Fills a fresh StockSathi test account with invented shop data, so the AI
// scenes of the guide video have something to talk about. The demo shop has
// AI switched off, which is why the video uses a second, private test account.
//
//   VIDEO_EMAIL=you@example.com VIDEO_PASSWORD=... node scripts/video/seed-account.mjs
//
// Every name and number here is made up. Never point this at a real shop.
const API = process.env.API_URL || "https://stocksathi-api.onrender.com";
const { VIDEO_EMAIL: email, VIDEO_PASSWORD: password } = process.env;
if (!email || !password) throw new Error("Set VIDEO_EMAIL and VIDEO_PASSWORD");

async function call(path, body, token, method = body ? "POST" : "GET") {
  const res = await fetch(API + path, {
    method,
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : null;
}

let session;
try {
  session = await call("/api/auth/login", { email, password });
} catch {
  session = await call("/api/auth/register", { businessName: "Padma General Store", name: "Rafiq Ahmed", email, password, phone: "01700000000" });
}
const token = session.token;
const existing = await call("/api/products?limit=5", null, token);
if ((existing.items ?? existing.data ?? existing).length) {
  console.log("Account already has products; nothing to seed.");
  process.exit(0);
}

const cats = {};
for (const name of ["Rice & Flour", "Oil & Spices", "Snacks", "Daily"]) cats[name] = (await call("/api/categories", { name }, token)).id;

const products = [
  ["Miniket Rice 5 kg", "Rice & Flour", "bag", 340, 380, 40, 8],
  ["Atta 2 kg", "Rice & Flour", "pack", 110, 125, 30, 6],
  ["Soybean Oil 1 L", "Oil & Spices", "bottle", 168, 182, 24, 6],
  ["Red Chilli Powder", "Oil & Spices", "pack", 55, 70, 3, 5],
  ["Tea 400 g", "Daily", "pack", 190, 220, 18, 4],
  ["Sugar 1 kg", "Daily", "kg", 120, 135, 2, 5],
  ["Biscuits", "Snacks", "pack", 20, 25, 60, 12],
  ["Noodles 8-pack", "Snacks", "pack", 160, 180, 20, 5]
];
const ids = [];
for (const [name, cat, unit, cost, price, stock, reorder] of products) {
  const p = await call("/api/products", { name, categoryId: cats[cat], unit, costPrice: String(cost), salePrice: String(price), openingStock: String(stock), reorderLevel: String(reorder) }, token);
  ids.push({ id: p.id, price });
}

const supplier = await call("/api/suppliers", { name: "Meghna Traders", phone: "01800000001" }, token);
const customer = await call("/api/customers", { name: "Karim Mia", phone: "01900000002" }, token);
await call("/api/purchases", { supplierId: supplier.id, items: [{ productId: ids[0].id, quantity: "10", unitCost: "340" }], discount: "0", paid: "2000", method: "CASH" }, token);

const baskets = [[0, 2, 6], [1, 4], [2, 6, 7], [0, 5], [6, 7, 4], [3, 1]];
for (const [i, basket] of baskets.entries()) {
  const items = basket.map((k) => ({ productId: ids[k].id, quantity: String(k === 3 || k === 5 ? 1 : 1 + ((i + k) % 3)), unitPrice: String(ids[k].price) }));
  const total = items.reduce((s, x) => s + Number(x.quantity) * Number(x.unitPrice), 0);
  const credit = i === 3;
  await call("/api/sales", { customerId: credit ? customer.id : null, items, discount: "0", vat: "0", paid: credit ? "0" : String(total), paymentMethod: credit ? "DUE" : "CASH", note: null }, token);
}
console.log("Seeded", products.length, "products and", baskets.length, "sales.");
