/**
 * Thông tin của một lượt chạy: ai chạy, lúc nào, tính năng nào, trình duyệt nào.
 * Giá trị được đặt một lần ở tiến trình chính rồi truyền xuống worker qua biến môi trường,
 * nên mọi nơi (tiêu đề báo cáo, metadata, annotation của từng test) dùng cùng một timestamp.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** MSSV: lấy từ biến môi trường STUDENT_ID nếu có, nếu không thì từ student.json. */
function readStudentId(): string {
  const fromEnv = process.env.STUDENT_ID?.trim();
  if (fromEnv) return fromEnv;
  try {
    const file = path.join(__dirname, 'student.json');
    return String(JSON.parse(fs.readFileSync(file, 'utf-8')).studentId ?? '').trim();
  } catch {
    return '';
  }
}

export const FEATURES = {
  smoke: 'Smoke — kiểm tra môi trường',
  fr05: 'FR-05 — Danh sách & tìm kiếm sản phẩm',
  fr07: 'FR-07 — Giỏ hàng',
  fr19: 'FR-19 — Quản lý người dùng (Admin)',
  all: 'Toàn bộ suite',
} as const;
export type FeatureKey = keyof typeof FEATURES;

process.env.RUN_TIMESTAMP ??= new Date().toISOString();

const feature = (process.env.FEATURE ?? 'all').toLowerCase() as FeatureKey;
if (!(feature in FEATURES)) {
  throw new Error(`FEATURE="${process.env.FEATURE}" không hợp lệ. Dùng: ${Object.keys(FEATURES).join(', ')}`);
}

export const run = {
  studentId: readStudentId() || 'CHUA_NHAP_MSSV',
  timestamp: process.env.RUN_TIMESTAMP,
  feature,
  featureTitle: FEATURES[feature],
  browser: process.env.RUN_BROWSER ?? 'all-browsers',
  host: os.hostname(),
  osUser: os.userInfo().username,
};

export const runBy = `Run by: ${run.studentId}`;
