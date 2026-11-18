#!/usr/bin/env node
/**
 * Xuất các báo cáo Markdown của hw04 sang PDF:
 *  Markdown → HTML bằng thư viện Python `markdown` (bảng, code block),
 *  HTML → PDF bằng Chromium của Playwright (đã cài sẵn cho bộ test).
 *
 *   node hw04/tools/export-pdf.mjs                       # mọi file mặc định
 *   node hw04/tools/export-pdf.mjs Main_Report.md        # một file
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HW = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(HW, 'automation', 'package.json'));
const { chromium } = require('@playwright/test');

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ['Main_Report.md', 'Bug_Report.md', 'AI_Critique.md', 'AI_Audit_Report.md'];

const CSS = `
  body { font-family: "Segoe UI", Arial, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #1a1a1a; }
  h1 { font-size: 18pt; border-bottom: 2px solid #333; padding-bottom: 4px; }
  h2 { font-size: 14pt; border-bottom: 1px solid #bbb; padding-bottom: 2px; margin-top: 18pt; }
  h3 { font-size: 12pt; } h4 { font-size: 11pt; }
  table { border-collapse: collapse; width: 100%; margin: 8pt 0; font-size: 9pt; page-break-inside: auto; }
  tr { page-break-inside: avoid; }
  th, td { border: 1px solid #999; padding: 3px 5px; vertical-align: top; text-align: left; }
  th { background: #eee; }
  code { font-family: Consolas, monospace; font-size: 9pt; background: #f3f3f3; padding: 0 2px; }
  pre { background: #f6f6f6; border: 1px solid #ddd; padding: 6px; white-space: pre-wrap; word-break: break-word; font-size: 8.5pt; }
  pre code { background: none; }
  blockquote { border-left: 3px solid #999; margin: 6pt 0; padding-left: 8pt; color: #444; }
  a { color: #0645ad; text-decoration: none; }
`;

const PY = `
import sys, re, markdown
raw = open(sys.argv[1], encoding='utf-8').read().splitlines()
# Python-Markdown khác GitHub ở hai điểm: danh sách cần một dòng trống phía trước,
# và danh sách con cần thụt 4 dấu cách. Chuẩn hóa trước khi chuyển (bỏ qua code block).
out, fence, prev = [], False, ''
item = re.compile(r'^( *)([-*]|\\d+\\.) ')
for line in raw:
    if line.lstrip().startswith('\`\`\`'):
        fence = not fence
    if not fence:
        m = item.match(line)
        if m:
            line = ' ' * (len(m.group(1)) * 2) + line[len(m.group(1)):]
            if prev.strip() and not item.match(prev) and not prev.startswith(' '):
                out.append('')
    out.append(line)
    prev = line
src = '\\n'.join(out)
html = markdown.markdown(src, extensions=['tables', 'fenced_code', 'sane_lists', 'toc'])
open(sys.argv[2], 'w', encoding='utf-8').write(html)
`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hw04-pdf-'));
const pyFile = path.join(tmp, 'md2html.py');
fs.writeFileSync(pyFile, PY);

const browser = await chromium.launch();
try {
  for (const name of files) {
    const src = path.join(HW, name);
    const frag = path.join(tmp, `${path.basename(name, '.md')}.frag.html`);
    const r = spawnSync('python', ['-I', pyFile, src, frag], { encoding: 'utf-8' });
    if (r.status !== 0) throw new Error(`Chuyển ${name} sang HTML thất bại: ${r.stderr}`);
    // Trang HTML đặt cạnh file .md (qua <base>) để link/ảnh tương đối vẫn đúng.
    const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><base href="${pathToFileURL(HW + path.sep).href}"><style>${CSS}</style></head><body>${fs.readFileSync(frag, 'utf-8')}</body></html>`;
    // Mở bằng file:// (không dùng setContent) để Chromium được phép tải ảnh cục bộ.
    const htmlFile = path.join(HW, `.export-${path.basename(name, '.md')}.html`);
    fs.writeFileSync(htmlFile, html);
    const page = await browser.newPage();
    await page.goto(pathToFileURL(htmlFile).href, { waitUntil: 'load' });
    fs.rmSync(htmlFile, { force: true });
    const out = path.join(HW, `${path.basename(name, '.md')}.pdf`);
    await page.pdf({
      path: out, format: 'A4', printBackground: true,
      margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' },
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#666">23120354 — HW04 — <span class="pageNumber"></span>/<span class="totalPages"></span></div>',
    });
    await page.close();
    console.log(`${name} → ${path.relative(HW, out)}`);
  }
} finally {
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
