/**
 * FR-xx: <tên tính năng>.
 * <n> test case (<a> từ HW02 + <b> bổ sung ở HW04), dữ liệu trong data/frxx.json.
 * Thiết kế: hw04/design/FR-xx_test_design.md.
 */
import type { Locator } from '@playwright/test';
import { test, expect } from '../fixtures/base'; // có "Run by" + freshApi (P5)
import { loadSuite, tagsOf, annotationsOf, type BaseCase } from '../utils/data';
// import { XxxPage } from '../pages/XxxPage';

interface GroupACase extends BaseCase { input: string; expected: Record<string, string> }

interface FrxxSuite extends Record<string, unknown> {
  patterns: Record<string, string>;
  scenarioGroupA: GroupACase[];
}

const data = loadSuite<FrxxSuite>('frxx.json', ['scenarioGroupA']);
const P = data.patterns;
const details = (c: BaseCase) => ({ tag: tagsOf('FR-xx', c), annotation: annotationsOf(c) });

/** P1: đọc một lần sau khi trang đã render, không retry. */
async function shown(l: Locator): Promise<boolean> {
  return (await l.count()) > 0 && (await l.first().isVisible());
}

test.describe('FR-xx — <tên tính năng>', () => {
  test.beforeEach(async ({ page }) => {
    // Dựng trạng thái: fixture DB (có khôi phục trong afterEach), token qua addInitScript, mở trang.
    // open() của Page Object phải chờ phần tử đặc trưng của trang (P3), không chỉ chờ URL.
  });

  test.describe('<Kịch bản A>', () => {
    for (const c of data.scenarioGroupA) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page }) => {
        // 1. Thao tác (nhập liệu theo P4, kiểm tra input đã tới request nếu có).
        // 2. Chờ điều kiện DƯƠNG chứng tỏ kết quả đã sẵn sàng (P2) trước mọi assertion phủ định.
        // 3. Assertion chính (cứng): điều làm nên kết luận pass/fail.
        // 4. Yêu cầu giao diện phụ: expect.soft(await ...).toBe(...) (đọc một lần).
        expect.soft(await shown(page.getByRole('main')), 'ví dụ').toBe(true);
      });
    }
  });
});
