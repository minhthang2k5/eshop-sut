/**
 * Page Object trang chủ Web (FR-05). Ưu tiên locator theo vai trò / chữ hiển thị, tránh class Tailwind.
 */
import type { Locator, Page, Response } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  /** Mỗi thẻ sản phẩm có tên là heading cấp 2; thẻ = phần tử cha của heading. */
  readonly productNames: Locator;
  readonly cards: Locator;
  readonly headings1: Locator;
  readonly keywordEcho: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByPlaceholder('Tìm kiếm');
    this.searchButton = page.getByRole('button', { name: 'Tìm', exact: true });
    this.productNames = page.getByRole('main').getByRole('heading', { level: 2 });
    this.cards = this.productNames.locator('xpath=..');
    this.headings1 = page.locator('h1');
    this.keywordEcho = page.getByText('Kết quả tìm kiếm cho:');
  }

  /** Locator theo regex lấy từ data JSON (empty state, loading, lỗi...). */
  textMatching(pattern: string): Locator {
    return this.page.getByRole('main').getByText(new RegExp(pattern, 'i'));
  }

  loadingIndicator(pattern: string): Locator {
    return this.page
      .getByRole('status')
      .or(this.page.locator('[aria-busy="true"]'))
      .or(this.textMatching(pattern));
  }

  errorMessage(pattern: string): Locator {
    return this.page.getByRole('alert').or(this.textMatching(pattern));
  }

  isProductsRequest(url: string, withSearch: boolean): boolean {
    const u = new URL(url);
    return u.pathname === '/api/products' && (withSearch ? u.searchParams.has('search') : !u.searchParams.has('search'));
  }

  /** Mở trang chủ và chờ request danh sách sản phẩm ban đầu. */
  async open(): Promise<Response> {
    const [response] = await Promise.all([
      this.page.waitForResponse((r) => this.isProductsRequest(r.url(), true) || this.isProductsRequest(r.url(), false)),
      this.page.goto('/'),
    ]);
    return response;
  }

  /** Gõ từ khóa và bấm Tìm. Trả về response tìm kiếm, hoặc null nếu không có request nào được gửi. */
  async search(query: string, timeout = 5_000): Promise<Response | null> {
    await this.searchInput.fill(query);
    const responsePromise = this.page
      .waitForResponse((r) => this.isProductsRequest(r.url(), true), { timeout })
      .catch(() => null);
    await this.searchButton.click();
    return responsePromise;
  }
}
