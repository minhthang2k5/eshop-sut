#!/usr/bin/env node
/**
 * Functional pre-check of the WF3 workflow with the CSV data (one user, no load).
 * Run it before every JMeter run to make sure the SUT and the data still match the test design.
 *
 *   node hw05/scripts/flow_check.js [baseUrl]      (default http://localhost:3000)
 *
 * Prints one line per request: step, HTTP status, and the values the test plan will extract.
 */
const fs = require("fs");
const path = require("path");

const BASE = process.argv[2] || "http://localhost:3000";
const DATA = path.resolve(__dirname, "..", "data");

function readCsv(name) {
  const [header, ...lines] = fs.readFileSync(path.join(DATA, name), "utf8").trim().split(/\r?\n/);
  const cols = header.split(",");
  return lines.map((line) => {
    const cells = line.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"'));
    return Object.fromEntries(cols.map((c, i) => [c, cells[i]]));
  });
}

async function call(step, method, url, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const t0 = Date.now();
  const res = await fetch(BASE + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = undefined; }
  return { step, status: res.status, ms: Date.now() - t0, json, text };
}

const show = (r, extra = "") => console.log(`${r.step.padEnd(34)} ${String(r.status).padEnd(4)} ${String(r.ms).padStart(4)} ms  ${extra}`);

async function main() {
  const user = readCsv("users.csv")[0];
  const lock = readCsv("lockout_users.csv")[0];
  const kw = readCsv("search_terms.csv");
  const items = readCsv("cart_items.csv")[0];
  const coupons = [...new Map(readCsv("coupons.csv").map((c) => [c.code, c])).values()];
  const addr = readCsv("addresses.csv")[0].shipping_address;

  // 0. setUp
  for (const u of [user, lock]) show(await call(`0 register ${u.email}`, "POST", "/api/register", u));

  // 1. login
  const login = await call("1 login", "POST", "/api/login", { email: user.email, password: user.password });
  const token = login.json?.token, userId = login.json?.user?.id;
  show(login, `user.id=${userId} token=${token ? token.slice(0, 12) + "…" : "MISSING"}`);

  // 1b. wrong password twice -> 401 then 403 (account locked after 2 failures, not 3)
  for (const n of [1, 2, 3]) {
    const r = await call(`1b bad login #${n}`, "POST", "/api/login", { email: lock.email, password: lock.wrong_password });
    show(r, r.json?.error || "");
  }

  // 2. search
  for (const k of kw) {
    const r = await call(`2 search "${k.keyword}"`, "GET", `/api/products?search=${encodeURIComponent(k.keyword)}`);
    const n = Array.isArray(r.json) ? r.json.length : "not JSON";
    show(r, `results=${n} expected>=${k.min_results}${n !== "not JSON" && n < +k.min_results ? "  <-- FEWER THAN EXPECTED" : ""}`);
  }

  // 3-4. view + add two products
  let total = 0;
  for (const [id, qty] of [[items.product_id_1, items.qty_1], [items.product_id_2, items.qty_2]]) {
    const p = await call(`3 product ${id}`, "GET", `/api/products/${id}`);
    show(p, `price=${JSON.stringify(p.json?.price)} (${typeof p.json?.price})`);
    total += Number(p.json.price) * Number(qty);
    show(await call(`4 add to cart ${id} x${qty}`, "POST", "/api/cart",
      { id: p.json.id, name: p.json.name, price: Number(p.json.price), quantity: Number(qty) }, token));
  }

  // 5. read cart
  const cart = await call("5 get cart", "GET", "/api/cart", null, token);
  show(cart, `items=${cart.json?.length} cart total this iteration=${total}`);

  // 6-8. every distinct coupon once, checkout with the first valid one
  let ordered = false;
  for (const c of coupons) {
    const r = await call(`6 apply-coupon ${c.code} (${c.expected})`, "POST", "/api/apply-coupon",
      { code: c.code, total_amount: total, user_id: userId });
    const fa = r.json?.final_amount;
    show(r, r.json?.success ? `final=${fa} discount=${r.json.discount_amount}${fa > total ? "  <-- FINAL > TOTAL (bug)" : ""}` : r.json?.error || r.text.slice(0, 60));
    if (r.json?.success && !ordered) {
      const co = await call("7 checkout", "POST", "/api/checkout", { total_amount: fa, shipping_address: addr }, token);
      show(co, `orderId=${co.json?.orderId}`);
      show(await call("8 coupon-usage", "POST", "/api/coupon-usage", { coupon_id: r.json.coupon_id }, token));
      const again = await call(`6' apply ${c.code} again`, "POST", "/api/apply-coupon", { code: c.code, total_amount: total, user_id: userId });
      show(again, again.json?.error || "");
      const orders = await call("9 my-orders", "GET", "/api/orders/my-orders", null, token);
      show(orders, `orders=${orders.json?.length} contains new order=${orders.json?.some((o) => o.id === co.json?.orderId)}`);
      ordered = true;
    }
  }
}

main().catch((e) => { console.error(`FAILED: ${e.message} (is the backend running on ${BASE}?)`); process.exitCode = 1; });
