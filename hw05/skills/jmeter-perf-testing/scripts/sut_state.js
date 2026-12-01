#!/usr/bin/env node
/**
 * Inspect or reset SUT state between JMeter runs (HW05).
 *
 *   node .claude/skills/jmeter-perf-testing/scripts/sut_state.js status [--plain]         -> counts of users, locked users, orders, coupon usage, failed attempts
 *   node .claude/skills/jmeter-perf-testing/scripts/sut_state.js reset-lockout  -> UPDATE users SET login_attempts = 0, locked_until = NULL
 *
 * Works while the backend is running (SQLite allows a second connection).
 * For a full reset (users, orders, coupon usage, in-memory carts), restart the backend instead:
 * it drops and re-seeds the database on every start (backend/database.js -> initDatabase()).
 */
const path = require("path");

// Backend folder: env SUT_BACKEND_DIR, else <repo>/backend (this file lives in <repo>/.claude/skills/<skill>/scripts)
const backendDir = process.env.SUT_BACKEND_DIR || path.resolve(__dirname, "..", "..", "..", "..", "backend");
const sqlite3 = require(path.join(backendDir, "node_modules", "sqlite3"));
const db = new sqlite3.Database(path.join(backendDir, "database.sqlite"));

const get = (sql, params = []) =>
  new Promise((ok, fail) => db.get(sql, params, (e, row) => (e ? fail(e) : ok(row))));
const run = (sql, params = []) =>
  new Promise((ok, fail) => db.run(sql, params, function (e) { return e ? fail(e) : ok(this.changes); }));

async function status() {
  const now = new Date().toISOString();
  const row = {
    time: now,
    users: (await get("SELECT COUNT(*) n FROM users")).n,
    locked_now: (await get("SELECT COUNT(*) n FROM users WHERE locked_until IS NOT NULL AND locked_until > ?", [now])).n,
    with_failed_attempts: (await get("SELECT COUNT(*) n FROM users WHERE login_attempts > 0")).n,
    orders: (await get("SELECT COUNT(*) n FROM orders")).n,
    coupon_usage: (await get("SELECT COUNT(*) n FROM coupon_usage")).n,
  };
  if (process.argv.includes("--plain")) {
    // plain ASCII for log files (console.table draws box characters that PowerShell 5.1 re-encodes badly)
    for (const [k, v] of Object.entries(row)) console.log(`${k}=${v}`);
  } else {
    console.table([row]);
  }
  return row;
}

async function main() {
  const cmd = process.argv[2] || "status";
  if (cmd === "status") {
    await status();
  } else if (cmd === "reset-lockout") {
    console.log("Before:");
    await status();
    const changed = await run(
      "UPDATE users SET login_attempts = 0, locked_until = NULL WHERE login_attempts > 0 OR locked_until IS NOT NULL",
    );
    console.log(`Reset ${changed} account(s).`);
    console.log("After:");
    await status();
  } else {
    console.error("Usage: node .claude/skills/jmeter-perf-testing/scripts/sut_state.js [status|reset-lockout]");
    process.exitCode = 2;
  }
}

main()
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(() => db.close());
