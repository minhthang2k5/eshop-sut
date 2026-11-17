/**
 * FR-05: Xem danh sách & Tìm kiếm sản phẩm (Web).
 * 18 test case (15 từ HW02 + 3 bổ sung ở HW04), dữ liệu trong data/fr05.json.
 * Thiết kế: hw04/design/FR-05_test_design.md.
 */
import { test, expect } from '../fixtures/base';
import { HomePage } from '../pages/HomePage';
import { loadSuite, tagsOf, annotationsOf, type BaseCase } from '../utils/data';
import { replaceProducts, type ProductRow } from '../utils/db';

// ---------------------------------------------------------------- kiểu dữ liệu
interface ApiProduct { id: number; name: string; price: number; imageUrl: string | null }
interface ListingCase extends BaseCase { delayMs: number; expectLoading: boolean; expectedCount: number; checkCards: boolean; expectedH1: number }
interface FoundCase extends BaseCase { query: string; mustInclude: string[] }
interface NoResultCase extends BaseCase { query?: string; queryRepeat?: { char: string; count: number }; checkKeywordEcho: boolean }
interface QueryCase extends BaseCase { query: string }
interface ApiFailureCase extends BaseCase { query: string; failure: 'abort' }
interface MalformedCase extends BaseCase { mockProducts: ProductRow[] }
interface DbFixtureCase extends BaseCase { products: ProductRow[]; query: string; expectedCount: number; checkCards: boolean }

interface Fr05Suite extends Record<string, unknown> {
  patterns: Record<'price' | 'priceDigitSeparator' | 'emptyState' | 'loading' | 'errorState' | 'askKeyword' | 'technicalError', string>;
  fixtureImage: string;
  noRequestWindowMs: number;
  listing: ListingCase[];
  searchFound: FoundCase[];
  searchNoResult: NoResultCase[];
  invalidQuery: QueryCase[];
  apiFailure: ApiFailureCase[];
  malformedData: MalformedCase[];
  sqlRobustness: QueryCase[];
  dbFixture: DbFixtureCase[];
}

const data = loadSuite<Fr05Suite>('fr05.json', [
  'listing', 'searchFound', 'searchNoResult', 'invalidQuery', 'apiFailure', 'malformedData', 'sqlRobustness', 'dbFixture',
]);
const P = data.patterns;

/** Thay "@fixtureImage" trong JSON bằng ảnh SVG dựng sẵn (không phụ thuộc mạng). */
const withImage = (rows: ProductRow[]): ProductRow[] =>
  rows.map((r, i) => ({
    description: 'fixture',
    category_id: 1,
    ...r,
    id: r.id ?? 9000 + i,
    imageUrl: r.imageUrl === undefined || r.imageUrl === '@fixtureImage' ? data.fixtureImage : r.imageUrl,
  }));

const details = (c: BaseCase) => ({ tag: tagsOf('FR-05', c), annotation: annotationsOf(c) });
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Regex tìm ô giá theo số tiền API trả về, ví dụ 34990000 khớp "34.990.000 ₫" lẫn "34,990,000 VND".
 * Chỉ dùng để định vị phần tử; định dạng đúng hay sai do P.price kiểm tra.
 */
function priceValueRegex(price: number): RegExp {
  const groups = String(Math.trunc(price)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ').split(' ');
  return new RegExp(`(^|\\D)${groups.join(P.priceDigitSeparator)}(\\D|$)`);
}

/**
 * Kiểm tra từng thẻ theo R2: tên khớp API, ảnh tải được, alt mô tả, giá dạng "1.000 ₫".
 * Sửa sau review: bản AI sinh dùng expect.soft có retry (7 s/lần) cho giá trị tĩnh, nên khi SUT sai
 * thì 10 lần chờ làm test chạm timeout 30 s và các kiểm tra phía sau không chạy. Nay đọc giá trị
 * một lần sau khi danh sách đã render, rồi so sánh không retry.
 */
async function expectCardsWellFormed(home: HomePage, products: ApiProduct[]) {
  await expect(home.cards).toHaveCount(products.length);
  for (let i = 0; i < products.length; i++) {
    const card = home.cards.nth(i);
    const name = products[i].name;
    const img = card.locator('img');
    const shownName = (await card.getByRole('heading', { level: 2 }).textContent())?.trim();
    const alt = (await img.getAttribute('alt')) ?? '';
    // Sửa sau review: bản trước lấy giá bằng card.locator('p').first(), phụ thuộc thẻ <p> và thứ tự của nó.
    // Nay tìm phần tử theo chữ chứa đúng số tiền API trả về, rồi yêu cầu khớp đúng một phần tử
    // (không dùng .first() để che việc khớp nhiều phần tử).
    const priceTexts = (await card.getByText(priceValueRegex(products[i].price)).allTextContents()).map((t) => t.trim());
    expect.soft(priceTexts, `Thẻ "${name}" phải hiện đúng một giá ${products[i].price} (FR-05 R2)`).toHaveLength(1);
    const price = priceTexts[0] ?? '';
    // Chờ đúng sự kiện load/error của ảnh thay vì poll naturalWidth.
    const naturalWidth = await img.evaluate((el: HTMLImageElement) =>
      el.complete
        ? el.naturalWidth
        : new Promise<number>((resolve) => {
            el.addEventListener('load', () => resolve(el.naturalWidth), { once: true });
            el.addEventListener('error', () => resolve(0), { once: true });
          }),
    );
    expect.soft(shownName, `Tên thẻ #${i + 1}`).toBe(name);
    expect.soft(alt, `Alt của ảnh "${name}" phải mô tả sản phẩm (FR-05, FR-24)`).toMatch(new RegExp(escapeRegex(name), 'i'));
    expect.soft(naturalWidth, `Ảnh "${name}" phải tải được`).toBeGreaterThan(0);
    expect.soft(price, `Giá của "${name}" (FR-05, FR-21)`).toMatch(new RegExp(P.price));
  }
}

// ---------------------------------------------------------------- test
test.describe('FR-05 — Danh sách & tìm kiếm sản phẩm', () => {
  let home: HomePage;
  test.beforeEach(async ({ page }) => {
    home = new HomePage(page);
  });

  test.describe('Danh sách trang chủ', () => {
    for (const c of data.listing) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page }) => {
        // Sửa sau review: đếm số request bị làm chậm để chắc chắn route thật sự áp dụng;
        // nếu không, test loading có thể fail "đúng" chỉ vì tình cờ.
        let delayed = 0;
        if (c.delayMs > 0) {
          await page.route((url) => url.pathname === '/api/products', async (route) => {
            delayed++;
            await new Promise((r) => setTimeout(r, c.delayMs));
            await route.fallback(); // đi tiếp qua fixture freshApi (bỏ header cache)
          });
        }
        const responsePromise = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/products');
        await page.goto('/', { waitUntil: 'domcontentloaded' });

        if (c.expectLoading) {
          await expect.soft(home.loadingIndicator(P.loading), 'R5: phải có loading khi đang tải').toBeVisible({ timeout: c.delayMs - 300 });
        }
        const response = await responsePromise;
        if (c.delayMs > 0) expect(delayed, 'Request danh sách phải đi qua route làm chậm').toBeGreaterThan(0);
        expect(response.status()).toBe(200);
        const products: ApiProduct[] = await response.json();
        expect(products).toHaveLength(c.expectedCount);
        await expect(home.cards, 'R1: số thẻ bằng số sản phẩm API trả về').toHaveCount(products.length);

        if (c.expectLoading) {
          await expect.soft(home.loadingIndicator(P.loading), 'Loading phải biến mất khi có dữ liệu').toBeHidden();
        }
        if (c.checkCards) await expectCardsWellFormed(home, products);
        await expect.soft(home.headings1, 'R7: đúng một thẻ <h1>').toHaveCount(c.expectedH1);
      });
    }
  });

  test.describe('Tìm kiếm có kết quả', () => {
    for (const c of data.searchFound) {
      test(`${c.id}: ${c.title}`, details(c), async () => {
        await home.open();
        const response = await home.search(c.query);
        expect(response, 'Phải gửi request tìm kiếm').not.toBeNull();
        expect(response!.status()).toBe(200);
        const products: ApiProduct[] = await response!.json();
        expect(products.length).toBeGreaterThan(0);
        await expect(home.cards).toHaveCount(products.length);
        for (const name of c.mustInclude) {
          await expect(home.productNames.filter({ hasText: name })).toHaveCount(1);
        }
      });
    }
  });

  test.describe('Tìm kiếm không có kết quả', () => {
    for (const c of data.searchNoResult) {
      test(`${c.id}: ${c.title}`, details(c), async () => {
        const query = c.query ?? c.queryRepeat!.char.repeat(c.queryRepeat!.count);
        await home.open();
        const response = await home.search(query);
        expect(response, 'Phải gửi request tìm kiếm').not.toBeNull();
        await expect(home.cards, 'Không được hiện thẻ sản phẩm nào').toHaveCount(0);
        // Sửa sau review (phát hiện bằng skill, cờ CHẬM ~22 s): kết quả đã render xong nên đọc một lần,
        // không dùng expect.soft có retry 7 s cho từng yêu cầu (pitfalls P1).
        const emptyShown = (await home.textMatching(P.emptyState).count()) > 0;
        expect.soft(emptyShown, 'R6: phải có empty state').toBe(true);
        if (c.checkKeywordEcho) {
          await home.keywordEcho.waitFor({ state: 'visible' });
          expect.soft((await home.keywordEcho.textContent()) ?? '', 'R4: từ khóa hiện nguyên văn').toContain(query);
          expect.soft(await home.keywordEcho.locator('b, img, script').count(), 'R4: không được render thẻ HTML từ từ khóa').toBe(0);
        }
        await expect(home.searchInput, 'UI không vỡ').toBeVisible();
      });
    }
  });

  test.describe('Từ khóa rỗng / chỉ có khoảng trắng', () => {
    for (const c of data.invalidQuery) {
      test(`${c.id}: ${c.title}`, details(c), async () => {
        await home.open();
        const response = await home.search(c.query, data.noRequestWindowMs);
        // Sửa sau review: bản trước kiểm tra toBeHidden ngay, nên có thể pass chỉ vì React chưa kịp
        // render lại. Nay neo dương trước: ô tìm kiếm đã nhận đúng từ khóa, và nếu app vẫn gửi request
        // thì danh sách đã render xong theo response đó. Sau đó mới đọc các điều kiện phủ định một lần.
        await expect(home.searchInput, 'Điều kiện: ô tìm kiếm nhận đúng từ khóa đã nhập').toHaveValue(c.query);
        if (response) {
          const products: ApiProduct[] = await response.json();
          await expect(home.cards, 'Điều kiện: trang đã render xong kết quả của request vừa gửi').toHaveCount(products.length);
        }
        await expect.soft(home.textMatching(P.askKeyword), 'Exploratory (EC03, EC04): phải yêu cầu nhập từ khóa').toBeVisible();
        expect.soft(response, 'Exploratory (EC03, EC04): không được gửi request tìm kiếm rỗng').toBeNull();
        expect.soft(await home.keywordEcho.count(), 'Exploratory (EC03, EC04): không hiện dòng kết quả cho từ khóa rỗng').toBe(0);
      });
    }
  });

  test.describe('API tìm kiếm lỗi', () => {
    for (const c of data.apiFailure) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page }) => {
        await home.open();
        await page.route((url) => url.pathname === '/api/products' && url.searchParams.get('search') !== '', (route) => route.abort('failed'));
        // Sửa sau review: bản trước chờ response (luôn null vì request bị abort) rồi kiểm tra toBeHidden
        // cho empty state; assertion này pass ngay cả khi trang chưa xử lý xong lỗi. Nay neo dương vào sự
        // kiện requestfailed của đúng request tìm kiếm (chứng minh nhánh lỗi đã chạy), chờ thông báo lỗi
        // (có retry), rồi mới đọc empty state một lần.
        const failed = page.waitForEvent('requestfailed', (r) =>
          home.isProductsRequest(r.url(), true) && new URL(r.url()).searchParams.get('search') === c.query);
        await home.typeQuery(c.query);
        await home.searchButton.click();
        await failed;
        await expect.soft(home.errorMessage(P.errorState), 'Exploratory (EC08): phải có thông báo lỗi dễ hiểu').toBeVisible();
        expect.soft(await home.textMatching(P.emptyState).count(), 'Exploratory (EC08): không được thay lỗi bằng empty state').toBe(0);
        await expect(home.searchInput, 'UI không vỡ').toBeVisible();
      });
    }
  });

  test.describe('Dữ liệu sản phẩm lỗi', () => {
    for (const c of data.malformedData) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page }) => {
        const products = withImage(c.mockProducts);
        await page.route('**/api/products*', (route) => route.fulfill({ json: products }));
        await home.open();
        await expect(home.headings1.first(), 'UI không vỡ').toBeVisible();
        const complete = products.filter((p) => p.imageUrl).length;
        const shown = await home.cards.count();
        expect(shown, 'Thẻ hiển thị phải nằm giữa số bản ghi hợp lệ và tổng số bản ghi').toBeGreaterThanOrEqual(complete);
        expect(shown).toBeLessThanOrEqual(products.length);
        const images = home.cards.locator('img');
        for (let i = 0; i < (await images.count()); i++) {
          await expect.soft(images.nth(i), 'Ảnh phải có nguồn (hoặc ảnh thay thế)').toHaveAttribute('src', /\S/);
        }
      });
    }
  });

  test.describe('Ký tự đặc biệt của SQL', () => {
    for (const c of data.sqlRobustness) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page }) => {
        await home.open();
        const response = await home.search(c.query);
        expect(response, 'Phải gửi request tìm kiếm').not.toBeNull();
        expect.soft(response!.status(), 'API không được lỗi 5xx').toBeLessThan(500);
        await expect.soft(page.locator('body'), 'Không lộ lỗi kỹ thuật').not.toContainText(new RegExp(P.technicalError, 'i'));
      });
    }
  });

  test.describe('Biên với fixture DB', () => {
    for (const c of data.dbFixture) {
      test(`${c.id}: ${c.title}`, details(c), async () => {
        const restore = await replaceProducts(withImage(c.products));
        try {
          await home.open();
          const response = await home.search(c.query);
          expect(response, 'Phải gửi request tìm kiếm').not.toBeNull();
          const products: ApiProduct[] = await response!.json();
          expect(products, 'API trả đúng số sản phẩm của fixture').toHaveLength(c.expectedCount);
          await expect(home.cards).toHaveCount(c.expectedCount);
          if (c.checkCards) await expectCardsWellFormed(home, products);
        } finally {
          await restore();
        }
      });
    }
  });
});
