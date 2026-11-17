/**
 * Fixture dùng chung cho mọi spec. Fixture tự động `runInfo` gắn "Run by: <MSSV>" và timestamp ISO
 * vào từng test, nên dòng này hiện cả trong trang chi tiết của mỗi test trong báo cáo HTML.
 */
import { test as base, expect } from '@playwright/test';
import { run, runBy } from '../run-context';

export const API_URL = 'http://localhost:3000';
export const ADMIN_URL = 'http://localhost:5174';

export const test = base.extend<{ runInfo: void; freshApi: void }>({
  runInfo: [async ({}, use, testInfo) => {
    testInfo.annotations.push(
      { type: 'Run by', description: run.studentId },
      { type: 'Run at (ISO 8601)', description: run.timestamp },
      { type: 'Browser', description: testInfo.project.name },
    );
    await use();
  }, { auto: true }],

  /**
   * Firefox stable (channel moz-firefox, qua BiDi) giữ HTTP cache giữa các test, nên backend trả
   * 304 Not Modified không có body và test không đọc được dữ liệu API. Bỏ header điều kiện để mọi
   * request API đều nhận 200 đầy đủ. Route riêng trong test phải gọi route.fallback() để đi qua đây.
   */
  freshApi: [async ({ page }, use) => {
    await page.route((url) => url.port === '3000' && url.pathname.startsWith('/api/'), async (route) => {
      const headers = { ...route.request().headers() };
      delete headers['if-none-match'];
      delete headers['if-modified-since'];
      await route.continue({ headers });
    });
    await use();
  }, { auto: true }],
});

export { expect, runBy };
