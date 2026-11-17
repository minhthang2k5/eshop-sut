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
  /** HW02 = test case thiết kế ở HW02; HW04 = bổ sung ở HW04. */
  source?: 'HW02' | 'HW04';
  /** Kỳ vọng do người kiểm thử bổ sung, đặc tả không quy định. */
  exploratory?: boolean;
  /** Lớp tương đương / điểm biên mà case phủ. */
  partitions?: string;
  /** Link GitHub Issue nếu case đang fail vì lỗi đã biết của SUT. */
  knownBug?: string;
}

function readJson(file: string): any {
  const full = path.join(__dirname, '..', 'data', file);
  return JSON.parse(fs.readFileSync(full, 'utf-8'));
}

function validate<T extends BaseCase>(file: string, cases: T[], ids: Set<string>): T[] {
  for (const c of cases) {
    if (!c.id || !c.title || !c.type) throw new Error(`${file}: case thiếu id/title/type: ${JSON.stringify(c)}`);
    if (!['positive', 'negative', 'edge'].includes(c.type)) throw new Error(`${file}: ${c.id} có type không hợp lệ "${c.type}"`);
    if (ids.has(c.id)) throw new Error(`${file}: trùng id ${c.id}`);
    ids.add(c.id);
  }
  return cases;
}

/** File dạng mảng hoặc { cases: [...] }. */
export function loadCases<T extends BaseCase>(file: string): T[] {
  const parsed = readJson(file);
  const cases: T[] = Array.isArray(parsed) ? parsed : parsed.cases;
  if (!Array.isArray(cases) || cases.length === 0) throw new Error(`${file}: không có test case nào`);
  return validate(file, cases, new Set());
}

/**
 * File chia theo nhóm kịch bản: { patterns, <nhóm>: [case...] }.
 * Trả về toàn bộ file, đã kiểm tra id không trùng giữa các nhóm.
 */
export function loadSuite<S extends Record<string, unknown>>(file: string, groups: (keyof S & string)[]): S {
  const parsed = readJson(file);
  const ids = new Set<string>();
  for (const g of groups) {
    if (!Array.isArray(parsed[g])) throw new Error(`${file}: thiếu nhóm "${g}"`);
    validate(file, parsed[g], ids);
  }
  return parsed as S;
}

/** Tag hiển thị trong báo cáo HTML: loại case, nguồn, exploratory. */
export function tagsOf(feature: string, c: BaseCase): string[] {
  const tags = [`@${feature}`, `@${c.type}`];
  if (c.source) tags.push(`@${c.source.toLowerCase()}`);
  if (c.exploratory) tags.push('@exploratory');
  return tags;
}

/** Annotation hiển thị trong trang chi tiết của test: EC được phủ, bug đã biết. */
export function annotationsOf(c: BaseCase): { type: string; description: string }[] {
  const list: { type: string; description: string }[] = [];
  if (c.partitions) list.push({ type: 'Partitions', description: c.partitions });
  if (c.exploratory) list.push({ type: 'Oracle', description: 'Exploratory: kỳ vọng bổ sung, đặc tả không quy định' });
  if (c.knownBug) list.push({ type: 'issue', description: c.knownBug });
  return list;
}

/** Đọc một file JSON bất kỳ trong data/ (ví dụ env.json chứa tài khoản seed). */
export function loadJson<T = any>(file: string): T {
  return readJson(file) as T;
}
