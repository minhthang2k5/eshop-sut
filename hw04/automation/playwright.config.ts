import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';
import { run, runBy } from './run-context';

const ROOT = path.resolve(__dirname, '../..');
// Mặc định mỗi lượt chạy tự bật server mới. Backend xoá và seed lại database.sqlite mỗi khi khởi động,
// nên mỗi lượt đều bắt đầu từ cùng một bộ dữ liệu. Đặt REUSE_SERVERS=1 khi đang viết test cho nhanh.
const reuse = process.env.REUSE_SERVERS === '1';

const specByFeature: Record<string, string> = {
  smoke: 'smoke.spec.ts',
  fr05: 'fr05-*.spec.ts',
  fr07: 'fr07-*.spec.ts',
  fr19: 'fr19-*.spec.ts',
  all: '*.spec.ts',
};

const reportDir = path.join(__dirname, 'reports', `${run.feature}-${run.browser}`);

export default defineConfig({
  testDir: './tests',
  testMatch: specByFeature[run.feature],
  // Các test dùng chung một database nên chạy tuần tự để kết quả ổn định giữa các lần chạy.
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  globalSetup: './global-setup.ts',
  outputDir: path.join(__dirname, 'test-results', `${run.feature}-${run.browser}`),

  reporter: [
    ['list'],
    ['html', {
      outputFolder: reportDir,
      open: 'never',
      title: `${runBy} | ${run.featureTitle} | ${run.browser} | ${run.timestamp}`,
    }],
    ['json', { outputFile: path.join(reportDir, 'results.json') }],
  ],

  metadata: {
    'Run by': run.studentId,
    'Run at (ISO 8601)': run.timestamp,
    Feature: run.featureTitle,
    Browser: run.browser,
    Host: run.host,
    'OS user': run.osUser,
  },

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Bản Firefox do Playwright tải về không chạy được trên máy này (Windows báo lỗi side-by-side,
    // không nạp được mozglue). Mặc định dùng Firefox stable đã cài sẵn qua WebDriver BiDi (channel
    // "moz-firefox"). Đặt FIREFOX_CHANNEL=bundled để dùng lại bản của Playwright trên máy khác.
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        ...(process.env.FIREFOX_CHANNEL === 'bundled' ? {} : { channel: process.env.FIREFOX_CHANNEL || 'moz-firefox' }),
      },
    },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],

  webServer: [
    {
      name: 'backend',
      command: 'node server.js',
      cwd: path.join(ROOT, 'backend'),
      url: 'http://localhost:3000/api/products',
      reuseExistingServer: reuse,
      timeout: 60_000,
    },
    {
      name: 'web',
      command: 'npm run dev -- --port 5173 --strictPort',
      cwd: path.join(ROOT, 'frontend-web'),
      url: 'http://localhost:5173',
      reuseExistingServer: reuse,
      timeout: 120_000,
    },
    {
      name: 'admin',
      command: 'npm run dev -- --port 5174 --strictPort',
      cwd: path.join(ROOT, 'frontend-admin'),
      url: 'http://localhost:5174',
      reuseExistingServer: reuse,
      timeout: 120_000,
    },
  ],
});
