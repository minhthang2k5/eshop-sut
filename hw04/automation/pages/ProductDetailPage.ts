/**
 * Page Object trang chi tiết sản phẩm (FR-06), dùng cho FR-07: nhập số lượng và thêm vào giỏ.
 */
import type { Locator, Page } from '@playwright/test';

export class ProductDetailPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly quantityInput: Locator;
  readonly addButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('main').getByRole('heading', { level: 1 });
    this.quantityInput = page.getByRole('spinbutton');
    this.addButton = page.getByRole('button', { name: /Thêm vào giỏ hàng|Đã thêm/ });
  }

  /**
   * Phản hồi trực quan sau khi thêm (FR-06, FR-24): toast (role status/alert hoặc chữ khớp regex)
   * hoặc badge số trên link Giỏ hàng. Sửa sau review: chữ trên chính nút "Thêm vào giỏ hàng" đổi thành
   * "Đã thêm" không phải toast hay badge, nên loại phần tử button khỏi phần so khớp chữ.
   */
  feedback(pattern: string): Locator {
    return this.page
      .getByRole('status')
      .or(this.page.getByRole('alert'))
      .or(this.page.getByText(new RegExp(pattern, 'i')).and(this.page.locator(':not(button)')))
      .or(this.page.getByRole('banner').getByRole('link', { name: /Giỏ hàng/ }).filter({ hasText: /\d/ }));
  }

  /** Gõ số lượng như người dùng (xóa rồi gõ từng phím) để React nhận onChange trên mọi trình duyệt. */
  async setQuantity(q: string): Promise<void> {
    await this.quantityInput.clear();
    await this.quantityInput.pressSequentially(q);
  }

  async add(clicks = 1): Promise<void> {
    for (let i = 0; i < clicks; i++) await this.addButton.click();
  }
}
