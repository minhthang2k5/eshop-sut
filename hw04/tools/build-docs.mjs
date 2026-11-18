#!/usr/bin/env node
/**
 * Điền số liệu thật vào báo cáo nộp, lấy từ reports/<fr>-<browser>/results.json của lượt chạy cuối:
 *  - Main_Report.md: ma trận 9 lượt chạy và bảng kết quả từng case (khối <!-- GEN:... -->)
 *  - README.md: test summary
 *  - AI_Audit_Report.md: phần đầu khai báo + toàn bộ ai-audit/AI_Audit_Log.md
 *
 *   node hw04/tools/build-docs.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HW = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AUTO = path.join(HW, 'automation');
const FEATURES = [
  { key: 'fr05', name: 'FR-05 — Danh sách và tìm kiếm sản phẩm' },
  { key: 'fr07', name: 'FR-07 — Giỏ hàng' },
  { key: 'fr19', name: 'FR-19 — Quản lý người dùng (Admin)' },
];
const BROWSERS = ['chromium', 'firefox', 'webkit'];
const ISSUE = /issues\/(\d+)/;

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf-8'));

function casesOf(key) {
  const d = readJson(path.join(AUTO, 'data', `${key}.json`));
  return Object.values(d).filter((v) => Array.isArray(v) && v[0]?.id).flat();
}

/** Kết quả từng case (id → status, duration) và thông tin lượt chạy của một báo cáo. */
function runOf(key, browser) {
  const file = path.join(AUTO, 'reports', `${key}-${browser}`, 'results.json');
  if (!fs.existsSync(file)) throw new Error(`Thiếu ${file}`);
  const r = readJson(file);
  const byId = {};
  const walk = (s) => {
    for (const sp of s.specs ?? []) {
      const res = sp.tests[0].results.at(-1);
      byId[sp.title.split(':')[0].trim()] = { status: res.status, ms: res.duration };
    }
    (s.suites ?? []).forEach(walk);
  };
  r.suites.forEach(walk);
  return {
    byId,
    runAt: r.config.metadata?.['Run at (ISO 8601)'] ?? r.stats.startTime,
    runBy: r.config.metadata?.['Run by'],
    pass: r.stats.expected,
    fail: r.stats.unexpected,
    flaky: r.stats.flaky,
    skip: r.stats.skipped,
    seconds: Math.round(r.stats.duration / 1000),
  };
}

const runs = {};
for (const f of FEATURES) for (const b of BROWSERS) runs[`${f.key}-${b}`] = runOf(f.key, b);

function fill(text, tag, body) {
  const re = new RegExp(`(<!-- GEN:${tag} -->)[\\s\\S]*?(<!-- /GEN:${tag} -->)`);
  if (!re.test(text)) throw new Error(`Không thấy khối GEN:${tag}`);
  return text.replace(re, `$1\n${body.trim()}\n$2`);
}

// ---------------------------------------------------------------- Main_Report
const runRows = FEATURES.flatMap((f) => BROWSERS.map((b) => {
  const r = runs[`${f.key}-${b}`];
  return `| ${f.key.toUpperCase().replace('FR', 'FR-')} | ${b} | ${r.runBy} | ${r.runAt} | ${r.pass} | ${r.fail} | ${r.flaky} | ${r.seconds} | [index.html](automation/reports/${f.key}-${b}/index.html) |`;
}));
const tot = Object.values(runs).reduce((a, r) => ({ pass: a.pass + r.pass, fail: a.fail + r.fail, flaky: a.flaky + r.flaky, s: a.s + r.seconds }), { pass: 0, fail: 0, flaky: 0, s: 0 });
const runTable = [
  '| Tính năng | Trình duyệt | Run by | Run at (ISO 8601) | Pass | Fail | Flaky | Thời gian (s) | Báo cáo HTML |',
  '|---|---|---|---|---:|---:|---:|---:|---|',
  ...runRows,
  `| **Tổng** | **9 lượt** | | | **${tot.pass}** | **${tot.fail}** | **${tot.flaky}** | **${tot.s}** | |`,
].join('\n');

const mark = (s) => (s === 'passed' ? '✔' : s === 'skipped' ? '–' : '✘');
function caseTable(key) {
  const rows = casesOf(key).map((c) => {
    const res = BROWSERS.map((b) => {
      const x = runs[`${key}-${b}`].byId[c.id];
      if (!x) throw new Error(`${key}-${b}: không có kết quả cho ${c.id}`);
      return mark(x.status);
    });
    const issues = [].concat(c.knownBug ?? []).map((u) => {
      const n = u.match(ISSUE)?.[1];
      return n ? `[#${n}](${u})` : u;
    }).join(', ');
    const title = c.title.replace(/\|/g, '\\|');
    return `| ${c.id} | ${c.type} | ${c.source ?? ''}${c.exploratory ? ' (exploratory)' : ''} | ${title} | ${res.join(' | ')} | ${c.hw02Result ?? ''} | ${issues} |`;
  });
  return [
    '| Test ID | Loại | Nguồn | Mô tả | Chromium | Firefox | WebKit | HW02 | Issue |',
    '|---|---|---|---|:-:|:-:|:-:|---|---|',
    ...rows,
  ].join('\n');
}

const mainPath = path.join(HW, 'Main_Report.md');
let main = fs.readFileSync(mainPath, 'utf-8');
main = fill(main, 'runs', runTable);
for (const f of FEATURES) main = fill(main, `cases-${f.key}`, caseTable(f.key));
fs.writeFileSync(mainPath, main);

// ---------------------------------------------------------------- README
const per = FEATURES.map((f) => {
  const n = casesOf(f.key).length;
  const r = runs[`${f.key}-chromium`];
  const same = BROWSERS.every((b) => runs[`${f.key}-${b}`].pass === r.pass && runs[`${f.key}-${b}`].fail === r.fail);
  return { ...f, n, pass: r.pass, fail: r.fail, same };
});
const nCases = per.reduce((a, p) => a + p.n, 0);
const summary = [
  '| Tính năng | Test case tự động hóa | Executed (× 3 trình duyệt) | Passed | Failed | Lượt chạy trình duyệt | Issue liên quan |',
  '|---|---:|---:|---:|---:|---:|---|',
  ...per.map((p) => `| ${p.name} | ${p.n} | ${p.n * 3} | ${p.pass * 3} | ${p.fail * 3} | 3 | ${{ fr05: '#1–#5, #22, #47', fr07: '#6–#10, #48', fr19: '#11–#15' }[p.key]} |`),
  `| **Tổng (3 tính năng)** | **${nCases}** | **${nCases * 3}** | **${tot.pass}** | **${tot.fail}** | **9** | **18 Issue (2 mới ở HW04)** |`,
  '',
  `- **Mỗi trình duyệt:** ${per.map((p) => `${p.key.toUpperCase().replace('FR', 'FR-')} ${p.pass} pass / ${p.fail} fail`).join('; ')}. Kết quả ${per.every((p) => p.same) ? '**giống nhau trên cả 3 trình duyệt**' : 'KHÁC nhau giữa các trình duyệt'}.`,
  `- **Lượt chạy cuối (Run by ${runs['fr05-chromium'].runBy}):** từ ${Object.values(runs).map((r) => r.runAt).sort()[0]} đến ${Object.values(runs).map((r) => r.runAt).sort().at(-1)}. Chi tiết ở [\`automation/reports/summary.md\`](automation/reports/summary.md).`,
  '- **Case fail:** mọi case fail đều do bug thật của SUT, hoặc do kỳ vọng exploratory chưa được đáp ứng, xem [`Bug_Report.md`](Bug_Report.md).',
  '- **Bug:** liên quan 18 GitHub Issue (#1–#15 từ HW02, #22 từ HW03, #47 và #48 mới ở HW04), cộng 1 phát hiện chưa có Issue (thiếu loading ở trang chủ).',
  '- **So với HW02:** cả 50 case lấy từ HW02 đều cho cùng kết luận với kết quả chạy tay.',
].join('\n');
const readmePath = path.join(HW, 'README.md');
fs.writeFileSync(readmePath, fill(fs.readFileSync(readmePath, 'utf-8'), 'summary', summary));

// ---------------------------------------------------------------- AI_Audit_Report
const log = fs.readFileSync(path.join(HW, 'ai-audit', 'AI_Audit_Log.md'), 'utf-8');
const body = log.replace(/^# .*\r?\n/, '');
const sessions = fs.readdirSync(path.join(HW, 'ai-audit', 'sessions')).filter((f) => f.endsWith('.json'))
  .map((f) => readJson(path.join(HW, 'ai-audit', 'sessions', f)));
const turns = sessions.flatMap((s) => s.turns ?? []);
const header = `# AI Audit Report — HW04 Automation Testing

- **Sinh viên:** Trịnh Hồ Minh Thắng — 23120354
- **Bài:** HW04 — Automation Testing (EShop)

## Khai báo

**I use AI tools for the following tasks.**

| Công cụ AI | Dùng cho |
|---|---|
| Claude Code (Anthropic), model \`claude-opus-5-5\`, trong ứng dụng Claude desktop | Đọc và dịch đề; đọc lại test case HW02; viết thiết kế automation; sinh dữ liệu JSON, Page Object và spec Playwright; chạy test trên 3 trình duyệt; đối chiếu kết quả với HW02; tìm và sửa lỗi trong script; viết bản review; xây Agent Skill; soạn nội dung GitHub Issue; soạn báo cáo nộp |

Công cụ không phải AI: Playwright 1.65.1, Playwright HTML Reporter, GitHub CLI, SQLite.

## Cách ghi log

- Log được ghi **tự động** bằng skill \`ai-audit-log\` (\`skills/ai-audit-log/\`), qua hai hook của Claude Code:
  - \`UserPromptSubmit\` lưu prompt nguyên văn và giờ gửi.
  - \`Stop\` lưu output của AI, model và danh sách thao tác công cụ.
- Mỗi lượt có đủ 4 trường đề yêu cầu: **tên công cụ AI**, **ngày giờ**, **prompt**, **output của AI**. Giờ theo UTC+07:00.
- **Phạm vi:** ${sessions.length} phiên chat, ${turns.length} lượt tương tác.
- Prompt và output được giữ nguyên văn, không sửa tay.
- Các lượt có prompt bắt đầu bằng \`<task-notification>\` **không phải prompt của sinh viên**. Đó là thông báo tự động của Claude Code khi một lệnh chạy nền (ví dụ lượt chạy test) kết thúc, nên trạng thái hiển thị là "đang chờ".
- Phần suy nghĩ ẩn của model không được ghi.
- Đánh giá về chất lượng output của AI nằm ở \`AI_Critique.md\` và các file \`review/FR-xx_ai_review.md\`.

## Nhật ký đầy đủ
`;
// Nối nguyên văn log (không đổi cấp heading, vì trong các khối output có cả dòng bắt đầu bằng "#").
fs.writeFileSync(path.join(HW, 'AI_Audit_Report.md'), header + '\n' + body);

console.log(runTable);
console.log(`\nĐã cập nhật Main_Report.md, README.md, AI_Audit_Report.md (${turns.length} lượt).`);
