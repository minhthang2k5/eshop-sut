#!/usr/bin/env node
/**
 * Reproduce the functional / security bugs found while testing WF3 (cart + coupon purchase)
 * against the EShop backend. Each check prints the request, the EXPECTED and the ACTUAL result,
 * and ends with BUG CONFIRMED or OK, so the terminal output can be screenshotted as evidence
 * for a GitHub Issue.
 *
 *   node hw05/scripts/bug_repro.js [baseUrl]        (default http://localhost:3000)
 *   node hw05/scripts/bug_repro.js [baseUrl] B01    (only one check; ids: B01 ... B14)
 *
 * Start the backend first (cd backend && node server.js). The checks create test accounts and a
 * few orders; restart the backend (it re-seeds the database) to get a clean state again.
 */
const BASE = process.argv[2] && process.argv[2].startsWith("http") ? process.argv[2] : "http://localhost:3000";
const ONLY = process.argv.find((a) => /^B\d\d$/.test(a));
const PASSWORD = "Bug@12345";
let seq = 0;
const uid = () => `bug${Date.now().toString(36)}${seq++}`;

async function call(method, path, { body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: res.status, json, text };
}

async function newUser() {
  const email = `${uid()}@eshop.test`;
  await call("POST", "/api/register", { body: { name: "Bug Tester", email, password: PASSWORD } });
  const r = await call("POST", "/api/login", { body: { email, password: PASSWORD } });
  return { email, token: r.json.token, id: r.json.user.id, loginResponse: r };
}

const show = (r) => `HTTP ${r.status} ${r.json ? JSON.stringify(r.json) : JSON.stringify(r.text.slice(0, 120))}`;
const results = [];

async function check(id, title, severity, fn) {
  if (ONLY && ONLY !== id) return;
  console.log(`\n=== ${id} [${severity}] ${title}`);
  try {
    const { steps, expected, actual, bug } = await fn();
    steps.forEach((s) => console.log("  " + s));
    console.log(`  EXPECTED: ${expected}`);
    console.log(`  ACTUAL  : ${actual}`);
    console.log(bug ? "  >>> BUG CONFIRMED" : "  >>> OK (not reproduced)");
    results.push({ id, title, severity, bug });
  } catch (e) {
    console.log("  ERROR while running the check: " + e.message);
    results.push({ id, title, severity, bug: null });
  }
}

(async () => {
  console.log(`EShop bug reproduction — target ${BASE} — ${new Date().toISOString()}`);
  try { await call("GET", "/api/products"); } catch { console.error(`Cannot reach ${BASE}. Start the backend first.`); process.exit(2); }

  await check("B01", "apply-coupon: percentage discount is computed wrongly (final amount is 10x the order total)", "Critical", async () => {
    const u = await newUser();
    const r = await call("POST", "/api/apply-coupon", { body: { code: "SAVE10", total_amount: 1000000, user_id: u.id } });
    return {
      steps: [`POST /api/apply-coupon {code:"SAVE10", total_amount:1000000, user_id:${u.id}}  (SAVE10 = 10% off)`, "-> " + show(r)],
      expected: "discount_amount = 100000, final_amount = 900000",
      actual: `discount_amount = ${r.json.discount_amount}, final_amount = ${r.json.final_amount}`,
      bug: r.json.final_amount > 1000000,
    };
  });

  await check("B02", "apply-coupon: an order exactly equal to the minimum amount is rejected ('>' instead of '>=')", "Major", async () => {
    const u = await newUser();
    const eq = await call("POST", "/api/apply-coupon", { body: { code: "VIP100", total_amount: 300000, user_id: u.id } });
    const above = await call("POST", "/api/apply-coupon", { body: { code: "VIP100", total_amount: 300001, user_id: u.id } });
    return {
      steps: ["VIP100 has min_order_amount = 300000 ('minimum 300,000')",
        `POST /api/apply-coupon {code:"VIP100", total_amount:300000} -> ${show(eq)}`,
        `POST /api/apply-coupon {code:"VIP100", total_amount:300001} -> HTTP ${above.status}`],
      expected: "total 300000 is accepted (it meets the minimum)",
      actual: `total 300000 -> HTTP ${eq.status}${eq.json && eq.json.error ? " (" + eq.json.error + ")" : ""}; total 300001 -> HTTP ${above.status}`,
      bug: eq.status !== 200 && above.status === 200,
    };
  });

  await check("B03", "apply-coupon: per-user usage limit can be bypassed (user_id is taken from the body, no authentication)", "Major", async () => {
    const u = await newUser();
    const use = await call("POST", "/api/coupon-usage", { token: u.token, body: { coupon_id: 1 } }); // SAVE10, max 1 use per user
    const withId = await call("POST", "/api/apply-coupon", { body: { code: "SAVE10", total_amount: 500000, user_id: u.id } });
    const noId = await call("POST", "/api/apply-coupon", { body: { code: "SAVE10", total_amount: 500000 } });
    const other = await call("POST", "/api/apply-coupon", { body: { code: "SAVE10", total_amount: 500000, user_id: 99999 } });
    return {
      steps: [`user ${u.id} already used SAVE10 once (max_uses_per_user = 1): POST /api/coupon-usage -> HTTP ${use.status}`,
        `apply-coupon with user_id=${u.id} -> ${show(withId)}`,
        `apply-coupon WITHOUT user_id and WITHOUT token -> HTTP ${noId.status} success=${noId.json && noId.json.success}`,
        `apply-coupon with a made-up user_id=99999 -> HTTP ${other.status} success=${other.json && other.json.success}`],
      expected: "the limit is enforced for the authenticated user (400); a request without a valid token is rejected (401)",
      actual: `limit enforced only when user_id is sent; without user_id the coupon is applied again (HTTP ${noId.status})`,
      bug: withId.status === 400 && noId.status === 200,
    };
  });

  await check("B04", "coupon-usage: accepts an unknown or missing coupon_id and records it", "Major", async () => {
    const u = await newUser();
    const unknown = await call("POST", "/api/coupon-usage", { token: u.token, body: { coupon_id: 99999 } });
    const empty = await call("POST", "/api/coupon-usage", { token: u.token, body: {} });
    return {
      steps: [`POST /api/coupon-usage {coupon_id:99999} -> ${show(unknown)}`, `POST /api/coupon-usage {} -> ${show(empty)}`],
      expected: "400/404 for a coupon that does not exist or a missing coupon_id",
      actual: `unknown coupon -> HTTP ${unknown.status}; empty body -> HTTP ${empty.status}`,
      bug: unknown.status === 200 || empty.status === 200,
    };
  });

  await check("B05", "checkout: accepts a negative total, an empty address, and trusts the client-supplied total", "Major", async () => {
    const u = await newUser();
    const neg = await call("POST", "/api/checkout", { token: u.token, body: { total_amount: -5000, shipping_address: "1 Le Loi" } });
    const noAddr = await call("POST", "/api/checkout", { token: u.token, body: { total_amount: 100000 } });
    const zero = await call("POST", "/api/checkout", { token: u.token, body: { total_amount: 0, shipping_address: "1 Le Loi" } });
    return {
      steps: [`POST /api/checkout {total_amount:-5000, shipping_address:"1 Le Loi"} -> ${show(neg)}`,
        `POST /api/checkout {total_amount:100000} (no address) -> ${show(noAddr)}`,
        `POST /api/checkout {total_amount:0} -> ${show(zero)}`],
      expected: "400 for a negative/zero total or a missing shipping address; total computed server-side from the cart",
      actual: `negative total -> HTTP ${neg.status}; missing address -> HTTP ${noAddr.status}; zero total -> HTTP ${zero.status}`,
      bug: neg.status === 200,
    };
  });

  await check("B06", "checkout: the cart is not emptied after a successful order", "Minor", async () => {
    const u = await newUser();
    await call("POST", "/api/cart", { token: u.token, body: { id: 1, name: "iPhone 15 Pro Max", price: 30000000, quantity: 1 } });
    const co = await call("POST", "/api/checkout", { token: u.token, body: { total_amount: 30000000, shipping_address: "1 Le Loi" } });
    const cart = await call("GET", "/api/cart", { token: u.token });
    return {
      steps: ["POST /api/cart (1 item), then POST /api/checkout -> " + show(co), "GET /api/cart -> " + show(cart)],
      expected: "cart is empty after checkout",
      actual: `cart still has ${Array.isArray(cart.json) ? cart.json.length : "?"} item(s)`,
      bug: Array.isArray(cart.json) && cart.json.length > 0,
    };
  });

  await check("B07", "login: the account is locked after 2 failed attempts, not 3 (login_attempts += 2)", "Major", async () => {
    const u = await newUser();
    const codes = [];
    for (let i = 1; i <= 4; i++) {
      const r = await call("POST", "/api/login", { body: { email: u.email, password: "wrong-password" } });
      codes.push(r.status);
    }
    const right = await call("POST", "/api/login", { body: { email: u.email, password: PASSWORD } });
    return {
      steps: [`4 wrong-password logins in a row for ${u.email} -> HTTP ${codes.join(", ")}`, `then the CORRECT password -> HTTP ${right.status}`],
      expected: "3-fail lockout (assignment/FR-02): attempts 1-3 -> 401, the lock starts after the 3rd failure, attempt 4 -> 403",
      actual: `the 3rd attempt is already refused with ${codes[2]} (locked after only 2 failures); even the correct password gets HTTP ${right.status}`,
      bug: codes[2] === 403,
    };
  });

  await check("B08", "GET /api/products/:id: price is a string for even ids, and an unknown id returns 200 {}", "Minor", async () => {
    const p1 = await call("GET", "/api/products/1");
    const p2 = await call("GET", "/api/products/2");
    const none = await call("GET", "/api/products/99999");
    return {
      steps: [`GET /api/products/1 -> price ${JSON.stringify(p1.json.price)} (${typeof p1.json.price})`,
        `GET /api/products/2 -> price ${JSON.stringify(p2.json.price)} (${typeof p2.json.price})`, `GET /api/products/99999 -> ${show(none)}`],
      expected: "price is always a number; unknown id -> 404",
      actual: `id 1: ${typeof p1.json.price}, id 2: ${typeof p2.json.price}; unknown id -> HTTP ${none.status} body ${JSON.stringify(none.json)}`,
      bug: typeof p2.json.price === "string" || (none.status === 200 && Object.keys(none.json || {}).length === 0),
    };
  });

  await check("B09", "login response leaks the plaintext password (and reset_token) of the user", "Critical", async () => {
    const u = await newUser();
    const user = u.loginResponse.json.user;
    return {
      steps: [`POST /api/login for ${u.email} -> user object keys: ${Object.keys(user).join(", ")}`, `user.password = ${JSON.stringify(user.password)}`],
      expected: "the response never contains the password; passwords are stored hashed",
      actual: `user.password is returned in clear text (${JSON.stringify(user.password)})`,
      bug: user.password === PASSWORD,
    };
  });

  await check("B10", "GET /api/orders/:id needs no token: any caller can read any order (IDOR)", "Critical", async () => {
    const u = await newUser();
    const co = await call("POST", "/api/checkout", { token: u.token, body: { total_amount: 123456, shipping_address: "Private address 1" } });
    const anon = await call("GET", `/api/orders/${co.json.orderId}`);
    return {
      steps: [`user ${u.id} creates order ${co.json.orderId}`, `GET /api/orders/${co.json.orderId} WITHOUT any Authorization header -> ${show(anon)}`],
      expected: "401 without a token; 403/404 for another user's order",
      actual: `HTTP ${anon.status} with the order's user_id and shipping_address`,
      bug: anon.status === 200 && anon.json && anon.json.shipping_address === "Private address 1",
    };
  });

  await check("B11", "product create/update/delete need no authentication", "Critical", async () => {
    const created = await call("POST", "/api/products", { body: { name: "Anonymous product", price: 1, description: "created without token", imageUrl: "", category_id: 1 } });
    const upd = await call("PUT", `/api/products/${created.json && created.json.id ? created.json.id : 1}`, { body: { name: "Hacked", price: 1, description: "x", imageUrl: "", category_id: 1 } });
    const del = await call("DELETE", `/api/products/${created.json && created.json.id ? created.json.id : 1}`);
    return {
      steps: [`POST /api/products (no token) -> ${show(created)}`, `PUT  /api/products/:id (no token) -> HTTP ${upd.status}`, `DELETE /api/products/:id (no token) -> HTTP ${del.status}`],
      expected: "401 without a token; 403 for a non-admin",
      actual: `create HTTP ${created.status}, update HTTP ${upd.status}, delete HTTP ${del.status} without any Authorization header`,
      bug: created.status === 200,
    };
  });

  await check("B12", "register: the same e-mail can be registered many times", "Minor", async () => {
    const email = `${uid()}@eshop.test`;
    const a = await call("POST", "/api/register", { body: { name: "A", email, password: PASSWORD } });
    const b = await call("POST", "/api/register", { body: { name: "B", email, password: "Other@12345" } });
    const loginOld = await call("POST", "/api/login", { body: { email, password: PASSWORD } });
    const loginNew = await call("POST", "/api/login", { body: { email, password: "Other@12345" } });
    return {
      steps: [`register ${email} twice -> HTTP ${a.status}, HTTP ${b.status}`, `login with the 1st password -> HTTP ${loginOld.status}; with the 2nd password -> HTTP ${loginNew.status}`],
      expected: "second registration -> 409 (e-mail already used)",
      actual: `both registrations succeed (ids ${a.json && a.json.id}, ${b.json && b.json.id}); only the first account can log in`,
      bug: a.status === 200 && b.status === 200,
    };
  });

  await check("B13", "JWT has no expiry (no exp claim) and uses a hard-coded secret", "Minor", async () => {
    const u = await newUser();
    const payload = JSON.parse(Buffer.from(u.token.split(".")[1], "base64url").toString());
    return {
      steps: [`decoded token payload: ${JSON.stringify(payload)}`],
      expected: "token carries an exp claim (short lifetime)",
      actual: `payload keys: ${Object.keys(payload).join(", ")} — no "exp"`,
      bug: payload.exp === undefined,
    };
  });

  await check("B14", "apply-coupon needs no authentication", "Minor", async () => {
    const r = await call("POST", "/api/apply-coupon", { body: { code: "BIGBUY", total_amount: 600000 } });
    return {
      steps: ["POST /api/apply-coupon (no Authorization header) -> " + show(r)],
      expected: "401 without a token (the other cart/checkout endpoints require one)",
      actual: `HTTP ${r.status}`,
      bug: r.status === 200,
    };
  });

  const bugs = results.filter((r) => r.bug === true);
  console.log("\n================ SUMMARY ================");
  results.forEach((r) => console.log(`${r.bug ? "BUG   " : r.bug === null ? "ERROR " : "ok    "} ${r.id} [${r.severity}] ${r.title}`));
  console.log(`\n${bugs.length} bug(s) confirmed out of ${results.length} checks.`);
})();
