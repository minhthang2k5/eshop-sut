// hw05/scripts/idx_bench.js - micro-benchmark for Task 2 (checks the AI's index / WAL suggestions against the SUT schema).
// Builds a COPY of the SUT tables in a temp file (never touches backend/database.sqlite) at Soak size and times the three
// queries the SUT really runs. Usage: node hw05/scripts/idx_bench.js
// Micro-benchmark on a COPY of the SUT schema in a temp file (never touches backend/database.sqlite)
const sqlite3 = require(require("path").resolve(__dirname, "../../backend/node_modules/sqlite3"));
const fs = require("fs"), os = require("os"), path = require("path");
const f = path.join(os.tmpdir(), "idxbench.sqlite"); try { fs.unlinkSync(f); } catch {}
const db = new sqlite3.Database(f);
const run = (s, p = []) => new Promise((r, j) => db.run(s, p, e => e ? j(e) : r()));
const all = (s, p = []) => new Promise((r, j) => db.all(s, p, (e, x) => e ? j(e) : r(x)));
async function timeIt(label, sql, params, n = 200) {
  const t = process.hrtime.bigint();
  for (let i = 0; i < n; i++) await all(sql, params(i));
  console.log(label.padEnd(46), (Number(process.hrtime.bigint() - t) / 1e6 / n).toFixed(3), "ms/query");
}
(async () => {
  await run("CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT, password TEXT, role TEXT DEFAULT 'user', login_attempts INTEGER DEFAULT 0, locked_until DATETIME, reset_token TEXT, shipping_address TEXT, phone TEXT)");
  await run("CREATE TABLE orders (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, total_amount INTEGER, status TEXT DEFAULT 'pending', shipping_address TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)");
  await run("CREATE TABLE coupon_usage (id INTEGER PRIMARY KEY AUTOINCREMENT, coupon_id INTEGER, user_id INTEGER, used_at DATETIME DEFAULT CURRENT_TIMESTAMP)");
  await run("BEGIN");
  for (let i = 1; i <= 41000; i++) await run("INSERT INTO users (name,email,password) VALUES (?,?,?)", ["u" + i, `shopper${i}@perf.test`, "Pass1234!"]);
  for (let i = 1; i <= 35600; i++) { await run("INSERT INTO orders (user_id,total_amount,status,shipping_address) VALUES (?,?,?,?)", [1 + (i % 36000), 500000, "pending", "1 Le Loi"]); await run("INSERT INTO coupon_usage (coupon_id,user_id) VALUES (?,?)", [1 + i % 3, 1 + (i % 36000)]); }
  await run("COMMIT");
  console.log("rows: users 41,000 | orders 35,600 | coupon_usage 35,600 (Soak-sized)\n");
  const q = {
    login: ["SELECT * FROM users WHERE email = ?", i => [`shopper${1 + (i * 197) % 41000}@perf.test`]],
    myOrders: ["SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC", i => [1 + (i * 97) % 36000]],
    couponCount: ["SELECT COUNT(*) as usage_count FROM coupon_usage WHERE coupon_id = ? AND user_id = ?", i => [1 + i % 3, 1 + (i * 97) % 36000]],
  };
  console.log("EXPLAIN QUERY PLAN (no index):");
  for (const [k, [s, p]] of Object.entries(q)) console.log("  ", k.padEnd(12), (await all("EXPLAIN QUERY PLAN " + s, p(1))).map(r => r.detail).join(" | "));
  console.log("\nBEFORE (as shipped):");
  for (const [k, [s, p]] of Object.entries(q)) await timeIt(k, s, p);
  await run("CREATE INDEX idx_users_email ON users(email)");
  await run("CREATE INDEX idx_orders_user ON orders(user_id)");
  await run("CREATE INDEX idx_cu ON coupon_usage(coupon_id, user_id)");
  console.log("\nEXPLAIN QUERY PLAN (with indexes):");
  for (const [k, [s, p]] of Object.entries(q)) console.log("  ", k.padEnd(12), (await all("EXPLAIN QUERY PLAN " + s, p(1))).map(r => r.detail).join(" | "));
  console.log("\nAFTER indexes:");
  for (const [k, [s, p]] of Object.entries(q)) await timeIt(k, s, p);
  // write cost: journal modes
  console.log("\nINSERT orders, autocommit (each statement its own commit), 300 inserts:");
  for (const [label, pr] of [["journal_mode=DELETE (default), synchronous=FULL", ["PRAGMA journal_mode=DELETE", "PRAGMA synchronous=FULL"]], ["journal_mode=WAL, synchronous=NORMAL", ["PRAGMA journal_mode=WAL", "PRAGMA synchronous=NORMAL"]]]) {
    for (const p of pr) await all(p);
    const t = process.hrtime.bigint();
    for (let i = 0; i < 300; i++) await run("INSERT INTO orders (user_id,total_amount,status,shipping_address) VALUES (?,?,?,?)", [5, 1, "pending", "x"]);
    console.log("  ", label.padEnd(48), (Number(process.hrtime.bigint() - t) / 1e6 / 300).toFixed(3), "ms/insert");
  }
  db.close(); for (const s of ["", "-wal", "-shm", "-journal"]) try { fs.unlinkSync(f + s); } catch {}
})();
