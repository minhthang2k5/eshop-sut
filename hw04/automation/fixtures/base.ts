/**
 * Fixture dùng chung cho mọi spec. Fixture tự động `runInfo` gắn "Run by: <MSSV>" và timestamp ISO
 * vào từng test, nên dòng này hiện cả trong trang chi tiết của mỗi test trong báo cáo HTML.
 */
import { test as base, expect } from '@playwright/test';
import { run, runBy } from '../run-context';

export const API_URL = 'http://localhost:3000';
export const ADMIN_URL = 'http://localhost:5174';

export const test = base.extend<{ runInfo: void }>({
  runInfo: [async ({}, use, testInfo) => {
    testInfo.annotations.push(
      { type: 'Run by', description: run.studentId },
      { type: 'Run at (ISO 8601)', description: run.timestamp },
      { type: 'Browser', description: testInfo.project.name },
    );
    await use();
  }, { auto: true }],
});

export { expect, runBy };
