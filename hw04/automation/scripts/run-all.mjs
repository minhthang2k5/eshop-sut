#!/usr/bin/env node
/**
 * Chạy đủ ma trận tính năng × trình duyệt, mỗi ô là một lượt chạy riêng với báo cáo HTML riêng
 * (reports/<feature>-<browser>/index.html) và timestamp ISO riêng. Mỗi lượt tự bật server mới,
 * nên database được seed lại từ đầu.
 *
 *   STUDENT_ID=<MSSV> node scripts/run-all.mjs                 # 3 tính năng × 3 trình duyệt = 9 lượt
 *   STUDENT_ID=<MSSV> node scripts/run-all.mjs fr05 chromium   # chỉ một số tính năng / trình duyệt
 *
 * Test fail không làm dừng ma trận: mọi lượt đều chạy, kết quả gom vào reports/summary.md.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALL_FEATURES = ['fr05', 'fr07', 'fr19'];
const ALL_BROWSERS = ['chromium', 'firefox', 'webkit'];

const args = process.argv.slice(2);
const features = args.filter((a) => [...ALL_FEATURES, 'smoke'].includes(a));
const browsers = args.filter((a) => ALL_BROWSERS.includes(a));
const runFeatures = features.length ? features : ALL_FEATURES;
const runBrowsers = browsers.length ? browsers : ALL_BROWSERS;

let studentId = process.env.STUDENT_ID?.trim();
if (!studentId) {
  try {
    studentId = String(JSON.parse(fs.readFileSync(path.join(ROOT, 'student.json'), 'utf-8')).studentId ?? '').trim();
  } catch {
    studentId = '';
  }
}
if (!studentId) {
  console.error('Thiếu MSSV: điền "studentId" trong student.json hoặc đặt biến môi trường STUDENT_ID.');
  process.exit(2);
}

const results = [];
for (const feature of runFeatures) {
  for (const browser of runBrowsers) {
    const timestamp = new Date().toISOString();
    console.log(`\n=== ${feature} × ${browser} — Run by: ${studentId} — ${timestamp} ===`);
    const proc = spawnSync('npx', ['playwright', 'test', `--project=${browser}`], {
      cwd: ROOT,
      stdio: 'inherit',
      shell: process.platform === 'win32',
      env: { ...process.env, FEATURE: feature, RUN_BROWSER: browser, RUN_TIMESTAMP: timestamp, REUSE_SERVERS: '0' },
    });
    const reportDir = path.join(ROOT, 'reports', `${feature}-${browser}`);
    const stats = readStats(path.join(reportDir, 'results.json'));
    results.push({ feature, browser, timestamp, exitCode: proc.status, ...stats });
  }
}

function readStats(file) {
  try {
    const { stats } = JSON.parse(fs.readFileSync(file, 'utf-8'));
    return {
      passed: stats.expected,
      failed: stats.unexpected,
      flaky: stats.flaky,
      skipped: stats.skipped,
      durationSec: Math.round(stats.duration / 1000),
    };
  } catch {
    return { passed: 0, failed: 0, flaky: 0, skipped: 0, durationSec: 0, note: 'không đọc được results.json' };
  }
}

const total = (k) => results.reduce((s, r) => s + (r[k] || 0), 0);
const lines = [
  '# Tổng hợp các lượt chạy',
  '',
  `Run by: ${studentId}  `,
  `Tạo lúc: ${new Date().toISOString()}`,
  '',
  '| Tính năng | Trình duyệt | Run at (ISO 8601) | Pass | Fail | Flaky | Skip | Thời gian (s) | Báo cáo |',
  '|---|---|---|---|---|---|---|---|---|',
  ...results.map((r) =>
    `| ${r.feature} | ${r.browser} | ${r.timestamp} | ${r.passed} | ${r.failed} | ${r.flaky} | ${r.skipped} | ${r.durationSec} | [index.html](${r.feature}-${r.browser}/index.html) |`),
  `| **Tổng** | **${results.length} lượt** | | **${total('passed')}** | **${total('failed')}** | **${total('flaky')}** | **${total('skipped')}** | **${total('durationSec')}** | |`,
  '',
];
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'summary.md'), lines.join('\n'), 'utf-8');
fs.writeFileSync(path.join(ROOT, 'reports', 'summary.json'), JSON.stringify({ studentId, results }, null, 2), 'utf-8');
console.log('\n' + lines.join('\n'));
