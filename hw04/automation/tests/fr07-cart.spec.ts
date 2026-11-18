/**
 * FR-07: Giỏ hàng (Web).
 * 19 test case (16 từ HW02 + 3 bổ sung ở HW04), dữ liệu trong data/fr07.json.
 * Thiết kế: hw04/design/FR-07_test_design.md.
 */
import type { APIRequestContext, Locator } from '@playwright/test';
import { test, expect, API_URL } from '../fixtures/base';
import { HomePage } from '../pages/HomePage';
import { CartPage } from '../pages/CartPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { loadSuite, loadJson, tagsOf, annotationsOf, type BaseCase } from '../utils/data';
import { replaceProducts, type ProductRow } from '../utils/db';

// ---------------------------------------------------------------- kiểu dữ liệu
type Key = 'A' | 'B';
interface Amounts { quantity: string; lineTotal: string; total: string }
interface EmptyCase extends BaseCase {}
interface DetailCase extends BaseCase {
  product: Key; quantity: string; clicks: number; checkLayout: boolean; expected: Amounts;
  adjust?: (Amounts & { press: '+' | '-' })[];
}
interface InvalidQtyCase extends BaseCase { product: Key; quantity: string; clicks: number }
interface DuplicateCase extends BaseCase { seedCart: Key[]; addAgain: Key; expected: Amounts & { rows: number } }
interface LayoutCase extends BaseCase {
  seedCart: Key[]; total: string;
  expectedRows: { name: string; unitPrice: string; quantity: string; lineTotal: string }[];
}
interface DeleteCase extends BaseCase {
  seedCart: Key[]; remove: Key; choice: 'confirm' | 'cancel'; requireDialog: boolean;
  expectedRemaining: Key[]; total?: string; expectEmpty: boolean;
}
interface NavCase extends BaseCase { expectedPath: string }
interface ApiAuthCase extends BaseCase {
  requests: { method: 'GET' | 'POST'; auth: 'none' | 'invalid'; body?: object }[];
  invalidToken: string;
}
interface ApiMergeCase extends BaseCase {
  account: 'admin' | 'user'; item: object; times: number; expected: { lines: number; quantity: number };
}

interface Fr07Suite extends Record<string, unknown> {
  patterns: Record<'price' | 'emptyCart' | 'addedFeedback' | 'totalLabel', string>;
  columns: string[];
  fixtureImage: string;
  feedbackTimeoutMs: number;
  products: Record<Key, ProductRow>;
  emptyCart: EmptyCase[];
  addFromDetail: DetailCase[];
  invalidQuantity: InvalidQtyCase[];
  duplicateAdd: DuplicateCase[];
  cartLayout: LayoutCase[];
  deletion: DeleteCase[];
  navigation: NavCase[];
  apiAuth: ApiAuthCase[];
  apiMerge: ApiMergeCase[];
}

const data = loadSuite<Fr07Suite>('fr07.json', [
  'emptyCart', 'addFromDetail', 'invalidQuantity', 'duplicateAdd', 'cartLayout', 'deletion', 'navigation', 'apiAuth', 'apiMerge',
]);
const env = loadJson<{ accounts: Record<'admin' | 'user', { email: string; password: string }> }>('env.json');
const P = data.patterns;
const details = (c: BaseCase) => ({ tag: tagsOf('FR-07', c), annotation: annotationsOf(c) });
const fixtureProducts = (Object.values(data.products) as ProductRow[]).map((p) => ({ ...p, imageUrl: data.fixtureImage }));

async function loginToken(request: APIRequestContext, account: 'admin' | 'user'): Promise<string> {
  const res = await request.post(`${API_URL}/api/login`, { data: env.accounts[account] });
  expect(res.ok(), `Đăng nhập ${account} để lấy token`).toBeTruthy();
  return (await res.json()).token;
}

/** Phần tử có đang hiển thị không, đọc một lần (trang đã render xong), không retry. */
async function shown(l: Locator): Promise<boolean> {
  return (await l.count()) > 0 && (await l.first().isVisible());
}

/**
 * Kiểm tra bố cục chung của trang giỏ có hàng (FR-07, FR-21, FR-23).
 * Sửa sau review: bản AI sinh dùng expect.soft có retry 7 s cho từng yêu cầu. Khi SUT thiếu 4–5 yêu cầu,
 * test chờ hơn 30 s và chạm timeout. Trang giỏ là dữ liệu tĩnh sau khi CartPage.open() trả về, nên đọc
 * giá trị một lần rồi so sánh không retry.
 */
async function expectCartLayout(cart: CartPage) {
  expect.soft(await cart.columnHeaders.allTextContents(), 'R1: đủ 5 cột đúng tên').toEqual(data.columns);
  expect.soft((await cart.totalBlock.first().textContent()) ?? '', 'R5: nhãn "Tổng cộng"').toMatch(new RegExp(P.totalLabel));
  expect.soft(await cart.headings1.count(), 'FR-21: đúng một <h1>').toBe(1);
  expect.soft(await shown(cart.breadcrumb), 'FR-23: có breadcrumb').toBe(true);
  expect.soft((await cart.headerCartLink.textContent()) ?? '', 'FR-23: link Giỏ hàng có badge số').toMatch(/\d/);
}

async function expectRow(cart: CartPage, name: string, a: { quantity: string; lineTotal: string; unitPrice?: string }) {
  await expect(cart.row(name), `Có đúng một dòng ${name}`).toHaveCount(1);
  await expect(cart.cell(name, 2), `Số lượng của ${name}`).toHaveText(new RegExp(`\\b${a.quantity}\\b`));
  await expect(cart.cell(name, 3), `Thành tiền của ${name}`).toHaveText(a.lineTotal);
  if (a.unitPrice) await expect(cart.cell(name, 1), `Đơn giá của ${name}`).toHaveText(a.unitPrice);
}

// ---------------------------------------------------------------- test UI
test.describe('FR-07 — Giỏ hàng', () => {
  let home: HomePage;
  let cart: CartPage;
  let detail: ProductDetailPage;
  let restore: () => Promise<void>;

  test.beforeEach(async ({ page, request }) => {
    restore = await replaceProducts(fixtureProducts);
    const token = await loginToken(request, 'user');
    await page.addInitScript((t) => localStorage.setItem('token', t), token);
    home = new HomePage(page);
    cart = new CartPage(page, P.emptyCart);
    detail = new ProductDetailPage(page);
    await home.open();
    await expect(home.cards).toHaveCount(fixtureProducts.length);
  });

  test.afterEach(async () => {
    await restore?.();
  });

  /** Dựng giỏ bằng nút ở trang chủ (thêm ngay số lượng 1), rồi vào trang giỏ. */
  async function seedCart(keys: Key[]) {
    for (const k of keys) await home.addToCartFromHome(data.products[k].name);
    await cart.open();
  }

  test.describe('Giỏ trống', () => {
    for (const c of data.emptyCart) {
      test(`${c.id}: ${c.title}`, details(c), async () => {
        await cart.open();
        await expect(cart.emptyState, 'R6: thông báo giỏ trống').toBeVisible();
        await expect(cart.rows, 'Không có dòng hàng').toHaveCount(0);
        expect.soft(await shown(cart.illustration), 'R6, FR-24: có hình minh họa').toBe(true);
        expect.soft(await cart.headings1.count(), 'FR-21: đúng một <h1>').toBe(1);
        expect.soft(await shown(cart.breadcrumb), 'FR-23: có breadcrumb').toBe(true);
      });
    }
  });

  test.describe('Thêm từ trang chi tiết', () => {
    for (const c of data.addFromDetail) {
      test(`${c.id}: ${c.title}`, details(c), async () => {
        const name = data.products[c.product].name;
        await home.openDetail(name);
        await expect(detail.heading).toHaveText(name);
        await detail.setQuantity(c.quantity);
        // Sửa sau review: bản trước chỉ bắt đầu chờ toast SAU khi bấm xong, với timeout 3 s viết cứng.
        // Toast hiện chậm hơn 3 s bị báo thiếu, còn toast ngắn có thể biến mất trước khi kịp kiểm tra.
        // Nay xác nhận chưa có phản hồi nào trước khi bấm (để phần tử có sẵn không làm pass sai), bắt đầu
        // theo dõi trước khi bấm, timeout lấy từ data. .first() giữ lại có chủ đích: toast và badge có thể
        // cùng hiện, và chỉ cần một trong hai.
        // Sửa sau review (sinh viên): điều kiện "chưa có phản hồi" chỉ áp cho toast/alert/chữ. Badge có sẵn
        // (ví dụ "Giỏ hàng (0)") không làm test dừng; badge chỉ tính là phản hồi khi chữ của nó đổi sau khi bấm.
        expect(await detail.transientFeedback(P.addedFeedback).count(), 'Điều kiện: chưa có toast/thông báo nào trước khi thêm').toBe(0);
        const feedback = await detail.feedbackSince(P.addedFeedback);
        const feedbackSeen = feedback.first()
          .waitFor({ state: 'visible', timeout: data.feedbackTimeoutMs })
          .then(() => true, () => false);
        await detail.add(c.clicks);
        expect.soft(await feedbackSeen, `FR-06, FR-24: có phản hồi (toast/badge) trong ${data.feedbackTimeoutMs} ms sau khi thêm`).toBe(true);

        await cart.open();
        await expectRow(cart, name, c.expected);
        expect(await cart.totalAmount(), 'Tổng tiền').toBe(c.expected.total);
        if (c.checkLayout) await expectCartLayout(cart);

        for (const step of c.adjust ?? []) {
          const button = step.press === '+' ? cart.plus(name) : cart.minus(name);
          await expect(button, `R1: có nút ${step.press}`).toBeVisible();
          await button.click();
          await expectRow(cart, name, step);
          expect(await cart.totalAmount()).toBe(step.total);
        }
      });
    }
  });

  test.describe('Số lượng không hợp lệ', () => {
    for (const c of data.invalidQuantity) {
      test(`${c.id}: ${c.title}`, details(c), async () => {
        const name = data.products[c.product].name;
        await home.openDetail(name);
        await detail.setQuantity(c.quantity);
        // Bấm nhiều lần (theo data) để vượt qua lỗi "lần bấm đầu bị bỏ qua" (#10);
        // nếu chỉ bấm một lần, không có gì được thêm và test sẽ pass sai.
        await detail.add(c.clicks);
        await cart.open();
        await expect(cart.row(name), `FR-06: không được thêm ${name} với số lượng ${c.quantity}`).toHaveCount(0);
      });
    }
  });

  test.describe('Thêm trùng sản phẩm', () => {
    for (const c of data.duplicateAdd) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page }) => {
        await seedCart(c.seedCart);
        await page.getByRole('banner').getByRole('link', { name: 'EShop' }).click();
        await home.addToCartFromHome(data.products[c.addAgain].name);
        await cart.open();
        const name = data.products[c.addAgain].name;
        await expect(cart.rows, 'R2: không tạo dòng mới').toHaveCount(c.expected.rows);
        await expectRow(cart, name, c.expected);
        expect(await cart.totalAmount()).toBe(c.expected.total);
      });
    }
  });

  test.describe('Bố cục giỏ có hàng', () => {
    for (const c of data.cartLayout) {
      test(`${c.id}: ${c.title}`, details(c), async () => {
        await seedCart(c.seedCart);
        await expect(cart.rows).toHaveCount(c.expectedRows.length);
        for (const r of c.expectedRows) await expectRow(cart, r.name, r);
        expect(await cart.totalAmount(), 'Tổng = tổng thành tiền').toBe(c.total);
        await expectCartLayout(cart);
        expect.soft(await shown(cart.plus(c.expectedRows[0].name)), 'R1: có nút +').toBe(true);
        expect.soft(await shown(cart.minus(c.expectedRows[0].name)), 'R1: có nút -').toBe(true);
      });
    }
  });

  test.describe('Xóa sản phẩm', () => {
    for (const c of data.deletion) {
      test(`${c.id}: ${c.title}`, details(c), async () => {
        await seedCart(c.seedCart);
        const dialogShown = await cart.remove(data.products[c.remove].name, c.choice);
        if (c.requireDialog) expect.soft(dialogShown, 'R3, FR-24: phải có dialog xác nhận trước khi xóa').toBe(true);

        await expect(cart.rows).toHaveCount(c.expectedRemaining.length);
        for (const k of c.expectedRemaining) await expect(cart.row(data.products[k].name)).toHaveCount(1);
        if (c.expectEmpty) {
          await expect(cart.emptyState, 'Giỏ chuyển sang empty state').toBeVisible();
        } else {
          expect(await cart.totalAmount(), 'Tổng được tính lại').toBe(c.total);
        }
      });
    }
  });

  test.describe('Điều hướng', () => {
    for (const c of data.navigation) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page }) => {
        await cart.open();
        // Sửa sau review: bản trước bấm continueShopping.first(), nên nếu trang có nhiều nút
        // "Tiếp tục mua sắm" thì test vẫn chạy và không biết đã bấm nút nào. Giỏ trống phải có đúng
        // một nút; kiểm tra số lượng trước rồi bấm không qua .first().
        await expect(cart.emptyState, 'Điều kiện: giỏ trống đã render').toBeVisible();
        await expect(cart.continueShopping, 'R4: có đúng một nút "Tiếp tục mua sắm"').toHaveCount(1);
        await cart.continueShopping.click();
        await expect(page, 'R4: quay về trang chủ').toHaveURL((url) => url.pathname === c.expectedPath);
        await expect(home.cards).toHaveCount(fixtureProducts.length);
      });
    }
  });
});

// ---------------------------------------------------------------- test API
test.describe('FR-07 — API giỏ hàng', () => {
  for (const c of data.apiAuth) {
    test(`${c.id}: ${c.title}`, details(c), async ({ request }) => {
      for (const r of c.requests) {
        const headers = r.auth === 'invalid' ? { Authorization: `Bearer ${c.invalidToken}` } : undefined;
        const res = r.method === 'GET'
          ? await request.get(`${API_URL}/api/cart`, { headers })
          : await request.post(`${API_URL}/api/cart`, { headers, data: r.body });
        const label = `${r.method} /api/cart, token ${r.auth}`;
        expect.soft(res.status(), `${label}: phải bị từ chối (4xx)`).toBeGreaterThanOrEqual(400);
        expect.soft(res.status(), label).toBeLessThan(500);
        const body = await res.json().catch(() => null);
        expect.soft(Array.isArray(body), `${label}: không được trả danh sách giỏ`).toBe(false);
      }
    });
  }

  for (const c of data.apiMerge) {
    test(`${c.id}: ${c.title}`, details(c), async ({ request }) => {
      const token = await loginToken(request, c.account);
      const headers = { Authorization: `Bearer ${token}` };
      const before = await (await request.get(`${API_URL}/api/cart`, { headers })).json();
      expect(before, 'Điều kiện tiên quyết: giỏ API của tài khoản đang rỗng').toEqual([]);

      for (let i = 0; i < c.times; i++) {
        const res = await request.post(`${API_URL}/api/cart`, { headers, data: c.item });
        expect(res.ok()).toBeTruthy();
      }
      const items: { id: number; quantity: number }[] = await (await request.get(`${API_URL}/api/cart`, { headers })).json();
      expect(items, 'R2: cùng sản phẩm chỉ có một dòng').toHaveLength(c.expected.lines);
      expect(items[0].quantity, 'R2: số lượng được cộng dồn').toBe(c.expected.quantity);
    });
  }
});
