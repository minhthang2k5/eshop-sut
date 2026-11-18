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
   * Phản hồi thoáng qua sau khi thêm (FR-06, FR-24): toast (role status/alert hoặc chữ khớp regex).
   * Badge số trên link Giỏ hàng xem feedbackSince(). Sửa sau review: chữ trên chính nút "Thêm vào giỏ hàng" đổi thành
   * "Đã thêm" không phải toast hay badge, nên loại phần tử button khỏi phần so khớp chữ.
   */
  transientFeedback(pattern: string): Locator {
    return this.page
      .getByRole('status')
      .or(this.page.getByRole('alert'))
      .or(this.page.getByText(new RegExp(pattern, 'i')).and(this.page.locator(':not(button)')));
  }

  /** Link Giỏ hàng trên header (nơi đặt badge số lượng). */
  get cartLink(): Locator {
    return this.page.getByRole('banner').getByRole('link', { name: /Giỏ hàng/ });
  }

  /**
   * Phản hồi xuất hiện SAU thời điểm gọi hàm: toast/alert/chữ báo đã thêm, hoặc link Giỏ hàng có số
   * và có chữ khác lúc gọi hàm. Gọi trước khi bấm Thêm.
   * Sửa sau review (sinh viên): bản trước coi mọi badge có số là phản hồi và yêu cầu "chưa có phản hồi"
   * trước khi bấm. Nếu SUT hiện sẵn badge "Giỏ hàng (0)" thì test dừng ở điều kiện tiên quyết (fail sai).
   * Nay badge chỉ được tính khi chữ của nó thay đổi so với trước khi bấm.
   */
  async feedbackSince(pattern: string): Promise<Locator> {
    const before = (await this.cartLink.count()) > 0 ? ((await this.cartLink.first().textContent()) ?? '').trim() : '';
    const escaped = before.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const badgeChanged = this.cartLink
      .filter({ hasText: /\d/ })
      .filter({ hasNotText: new RegExp(`^\\s*${escaped}\\s*$`) });
    return this.transientFeedback(pattern).or(badgeChanged);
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
