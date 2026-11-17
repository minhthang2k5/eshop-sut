#!/usr/bin/env node
/**
 * Tóm tắt kết quả một tính năng trên các trình duyệt đã chạy và gắn cờ đỏ cần điều tra.
 *
 *   node .claude/skills/playwright-feature-automation/scripts/summarize.mjs fr19 [--root hw04/automation]
 *
 * Đọc reports/<feature>-<browser>/results.json (reporter JSON của Playwright) và data/<feature>.json
 * (trường hw02Result của từng case, nếu có). Cờ đỏ:
 *   LỆCH-HW02     kết quả khác kết quả chạy tay HW02 (nghi pass sai / fail sai, pitfalls P2, P4)
 *   KHÁC-TRÌNH-DUYỆT  pass/fail không giống nhau giữa các trình duyệt (P4, P5, P9)
 *   CHẬM          > 20 s, gần timeout 30 s (P1)
 *   HARNESS       lỗi của script, không phải của SUT: strict mode, timeout, điều kiện tiên quyết...
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const feature = args.find((a) => !a.startsWith('--'));
if (!feature) {
  console.error('Cách dùng: summarize.mjs <feature> [--root <thư mục automation>]');
  process.exit(2);
}
const rootIdx = args.indexOf('--root');
const root = path.resolve(rootIdx >= 0 ? args[rootIdx + 1] : 'hw04/automation');
const BROWSERS = ['chromium', 'firefox', 'webkit'];
const SLOW_MS = 20_000;
const HARNESS = [
  /strict mode violation/i,
  /Test timeout/i,
  /Target (page|context|browser).*closed/i,
  /Điều kiện tiên quyết/i,
  /Response body is unavailable/i,
  /Executable doesn't exist/i,
  /ECONNREFUSED/i,
];

// hw02Result theo id, lấy từ mọi mảng case trong data/<feature>.json
const baseline = {};
try {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'data', `${feature}.json`), 'utf-8'));
  for (const v of Object.values(data)) {
    if (Array.isArray(v)) for (const c of v) if (c?.id && c.hw02Result) baseline[c.id] = c.hw02Result.toUpperCase();
  }
} catch { /* không có file dữ liệu: bỏ qua so sánh HW02 */ }

const strip = (s) => (s ?? '').replace(/\x1b\[[0-9;]*m/g, '');
const rows = new Map(); // id -> { title, byBrowser: { b: {status, ms, errors[]} } }
const runs = [];

for (const b of BROWSERS) {
  const file = path.join(root, 'reports', `${feature}-${b}`, 'results.json');
  if (!fs.existsSync(file)) continue;
  const r = JSON.parse(fs.readFileSync(file, 'utf-8'));
  const title = r.config?.reporter?.find?.((x) => x[0] === 'html')?.[1]?.title ?? '';
  runs.push({ browser: b, title, stats: r.stats });
  const walk = (s) => {
    for (const x of s.suites ?? []) walk(x);
    for (const sp of s.specs ?? []) {
      const id = sp.title.split(':')[0].trim();
      for (const t of sp.tests) {
        const res = t.results.at(-1);
        if (!res) continue;
        const row = rows.get(id) ?? { title: sp.title.slice(id.length + 1).replace(/\s+@.*$/, '').trim(), byBrowser: {} };
        row.byBrowser[b] = {
          status: res.status === 'passed' ? 'pass' : res.status,
          ms: res.duration,
          errors: (res.errors ?? []).map((e) => strip(e.message).split('\n').find(Boolean) ?? ''),
        };
        rows.set(id, row);
      }
    }
  };
  walk(r);
}

if (runs.length === 0) {
  console.error(`Không tìm thấy reports/${feature}-<browser>/results.json trong ${root}. Đã chạy test chưa (không dùng --reporter=list)?`);
  process.exit(1);
}

const browsers = runs.map((r) => r.browser);
const out = [];
out.push(`# Tóm tắt ${feature.toUpperCase()}`, '');
for (const r of runs) {
  const p = [...rows.values()].filter((x) => x.byBrowser[r.browser]?.status === 'pass').length;
  const total = [...rows.values()].filter((x) => x.byBrowser[r.browser]).length;
  out.push(`- **${r.browser}**: ${p} pass / ${total - p} fail, ${Math.round((r.stats?.duration ?? 0) / 1000)} s. ${r.title}`);
}
out.push('', `| Test ID | ${browsers.join(' | ')} | HW02 | Cờ đỏ |`, `|---|${browsers.map(() => '---').join('|')}|---|---|`);

let flagged = 0;
for (const [id, row] of rows) {
  const cells = browsers.map((b) => {
    const x = row.byBrowser[b];
    return x ? `${x.status === 'pass' ? '✔' : '✘'} ${(x.ms / 1000).toFixed(1)}s` : '–';
  });
  const statuses = new Set(browsers.map((b) => row.byBrowser[b]?.status).filter(Boolean));
  const flags = [];
  const hw = baseline[id];
  if (hw) {
    const expectPass = hw === 'PASS';
    const mismatch = browsers.filter((b) => row.byBrowser[b] && (row.byBrowser[b].status === 'pass') !== expectPass);
    if (mismatch.length) flags.push(`LỆCH-HW02 (${mismatch.join(',')})`);
  }
  if (statuses.size > 1) flags.push('KHÁC-TRÌNH-DUYỆT');
  const slow = browsers.filter((b) => (row.byBrowser[b]?.ms ?? 0) > SLOW_MS);
  if (slow.length) flags.push(`CHẬM (${slow.join(',')})`);
  const harness = browsers.filter((b) => row.byBrowser[b]?.errors.some((e) => HARNESS.some((re) => re.test(e))));
  if (harness.length) flags.push(`HARNESS (${harness.join(',')})`);
  if (flags.length) flagged++;
  out.push(`| ${id} | ${cells.join(' | ')} | ${hw ?? ''} | ${flags.join('; ')} |`);
}

out.push('', flagged ? `**${flagged} case có cờ đỏ, cần điều tra trước khi tin kết quả.**` : 'Không có cờ đỏ.');

// Lỗi đầu tiên của từng case fail (trình duyệt đầu tiên có lỗi) để đọc nhanh
out.push('', '## Lỗi chính của các case fail', '');
for (const [id, row] of rows) {
  const b = browsers.find((x) => row.byBrowser[x]?.status !== 'pass' && row.byBrowser[x]?.errors.length);
  if (b) out.push(`- **${id}** (${b}): ${row.byBrowser[b].errors.slice(0, 3).map((e) => e.slice(0, 120)).join(' · ')}`);
}

console.log(out.join('\n'));
