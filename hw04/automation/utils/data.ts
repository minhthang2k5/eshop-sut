/**
 * Đọc dữ liệu test từ file JSON trong thư mục data/. Script không được chứa dữ liệu viết cứng,
 * mọi test case data-driven đều lấy từ đây.
 */
import fs from 'node:fs';
import path from 'node:path';

export interface BaseCase {
  id: string;
  title: string;
  type: 'positive' | 'negative' | 'edge';
  /** Mã bug đã biết (GitHub Issue) nếu test này đang fail vì lỗi thật của SUT. */
  knownBug?: string;
}

export function loadCases<T extends BaseCase>(file: string): T[] {
  const full = path.join(__dirname, '..', 'data', file);
  const parsed = JSON.parse(fs.readFileSync(full, 'utf-8'));
  const cases: T[] = Array.isArray(parsed) ? parsed : parsed.cases;
  if (!Array.isArray(cases) || cases.length === 0) {
    throw new Error(`${file}: không có test case nào`);
  }
  const ids = new Set<string>();
  for (const c of cases) {
    if (!c.id || !c.title || !c.type) throw new Error(`${file}: case thiếu id/title/type: ${JSON.stringify(c)}`);
    if (ids.has(c.id)) throw new Error(`${file}: trùng id ${c.id}`);
    ids.add(c.id);
  }
  return cases;
}
