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

  /** Thẻ sản phẩm có tên đúng bằng `name` (so khớp chính xác để "A" không khớp nhầm "Xóa"). */
  card(name: string): Locator {
    return this.cards.filter({ has: this.page.getByRole('heading', { level: 2, name, exact: true }) });
  }

  /** FR-07: bấm "Thêm vào giỏ" trên thẻ ở trang chủ (thêm số lượng 1). */
  async addToCartFromHome(name: string): Promise<void> {
    await this.card(name).getByRole('button', { name: 'Thêm vào giỏ', exact: true }).click();
  }

  /**
   * FR-07: mở trang chi tiết bằng link trong app (không goto, để giữ state giỏ của React).
   * Sửa sau review: chờ trang chi tiết render xong (có ô số lượng). Bản AI sinh chỉ bấm link; trên WebKit
   * assertion tiếp theo chạy khi trang chủ còn hiển thị, gặp 2 thẻ <h1> của trang chủ và lỗi strict mode.
   */
  async openDetail(name: string): Promise<void> {
    await this.card(name).getByRole('link', { name: 'Xem chi tiết' }).click();
    await this.page.waitForURL(/\/product\/\d+$/);
    await this.page.getByRole('spinbutton').waitFor({ state: 'visible' });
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

  /**
   * Nhập từ khóa sao cho React nhận được giá trị.
   * Sửa sau review: trên Firefox stable (BiDi), fill() gán value nhưng không kích hoạt onChange của
   * React, nên app tìm với từ khóa rỗng và test pass/fail sai. Gõ phím thật ký tự cuối khiến React đọc
   * lại toàn bộ value; phần còn lại vẫn dùng fill() để chuỗi 10.000 ký tự không bị chậm.
   */
  async typeQuery(query: string): Promise<void> {
    await this.searchInput.fill(query.slice(0, -1));
    if (query.length > 0) await this.searchInput.pressSequentially(query.slice(-1));
  }

  /**
   * Gõ từ khóa và bấm Tìm. Trả về response tìm kiếm, hoặc null nếu không có request nào được gửi.
   * Kiểm tra điều kiện tiên quyết: từ khóa gửi lên API phải đúng bằng từ khóa đã nhập.
   */
  async search(query: string, timeout = 5_000): Promise<Response | null> {
    await this.typeQuery(query);
    const responsePromise = this.page
      .waitForResponse((r) => this.isProductsRequest(r.url(), true), { timeout })
      .catch(() => null);
    await this.searchButton.click();
    const response = await responsePromise;
    if (response && query.trim() !== '') {
      const sent = new URL(response.url()).searchParams.get('search');
      if (sent !== query) {
        throw new Error(`Điều kiện tiên quyết sai: đã nhập ${JSON.stringify(query.slice(0, 40))} nhưng request gửi search=${JSON.stringify(sent?.slice(0, 40))}`);
      }
    }
    return response;
  }
}
