/**
 * Chạy một lần trước mỗi lượt test, sau khi webServer đã bật.
 * Kiểm tra database đang ở trạng thái seed ban đầu. Nếu không (ví dụ do REUSE_SERVERS=1 và lượt trước
 * đã xoá user, hoặc admin bị khoá vì nhập sai mật khẩu), dừng ngay với thông báo rõ ràng thay vì để
 * hàng loạt test fail khó hiểu.
 */
import fs from 'node:fs';
import path from 'node:path';
import { request } from '@playwright/test';
import { run } from './run-context';

const API_URL = 'http://localhost:3000';

export default async function globalSetup() {
  if (run.studentId === 'CHUA_NHAP_MSSV') {
    console.warn('\n[!] Chưa đặt STUDENT_ID: báo cáo sẽ ghi "Run by: CHUA_NHAP_MSSV". Không dùng báo cáo này để nộp.\n');
  }
  const env = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'env.json'), 'utf-8'));
  const api = await request.newContext({ baseURL: API_URL });
  try {
    const products = await api.get('/api/products');
    if (!products.ok()) throw new Error(`GET /api/products trả về ${products.status()}`);
    const count = (await products.json()).length;
    if (count !== env.seed.productCount) {
      throw new Error(`DB có ${count} sản phẩm, seed là ${env.seed.productCount}. Hãy khởi động lại backend (tắt REUSE_SERVERS).`);
    }

    const { email, password } = env.accounts.admin;
    const login = await api.post('/api/login', { data: { email, password } });
    if (!login.ok()) {
      throw new Error(`Admin seed không đăng nhập được (${login.status()}): ${await login.text()}. Khởi động lại backend để seed lại DB.`);
    }
    const { token } = await login.json();
    const users = await api.get('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } });
    const userCount = (await users.json()).length;
    if (userCount !== env.seed.userCount) {
      throw new Error(`DB có ${userCount} user, seed là ${env.seed.userCount}. Khởi động lại backend để seed lại DB.`);
    }
  } finally {
    await api.dispose();
  }
  console.log(`[setup] DB sạch. ${run.studentId} | ${run.featureTitle} | ${run.browser} | ${run.timestamp}`);
}
