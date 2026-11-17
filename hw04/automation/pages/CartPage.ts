/**
 * Page Object trang Giỏ hàng (FR-07). Giỏ của SUT chỉ nằm trong state React, nên luôn vào giỏ bằng
 * link "Giỏ hàng" trên header thay vì page.goto('/cart') (tải lại trang sẽ làm mất giỏ).
 */
import type { Locator, Page } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly main: Locator;
  readonly headerCartLink: Locator;
  readonly columnHeaders: Locator;
  readonly rows: Locator;
  readonly totalBlock: Locator;
  readonly headings1: Locator;
  readonly breadcrumb: Locator;
  readonly continueShopping: Locator;
  readonly illustration: Locator;
  readonly emptyState: Locator;

  constructor(page: Page, emptyPattern: string) {
    this.page = page;
    this.main = page.getByRole('main');
    this.headerCartLink = page.getByRole('banner').getByRole('link', { name: /Giỏ hàng/ });
    this.columnHeaders = this.main.getByRole('columnheader');
    // Dòng dữ liệu = dòng có ô (cell); dòng tiêu đề chỉ có columnheader.
    this.rows = this.main.getByRole('row').filter({ has: page.getByRole('cell') });
    this.totalBlock = this.main.getByText(/^\s*Tổng/);
    this.headings1 = page.locator('h1');
    this.breadcrumb = page
      .getByRole('navigation', { name: /breadcrumb/i })
      .or(this.main.getByText(/Trang chủ\s*[›>/»]/));
    this.continueShopping = this.main.getByRole('link', { name: 'Tiếp tục mua sắm' })
      .or(this.main.getByRole('button', { name: 'Tiếp tục mua sắm' }));
    this.illustration = this.main.locator('img, svg');
    this.emptyState = this.main.getByText(new RegExp(emptyPattern, 'i'));
  }

  /**
   * Vào giỏ bằng link trên header và chờ trang giỏ render xong (bảng hoặc empty state).
   * Sửa sau review: bản AI sinh chỉ chờ URL đổi sang /cart. React Router đổi URL trước khi render
   * trang mới, nên assertion phủ định ngay sau đó (toHaveCount(0)) kiểm tra trên trang cũ và pass sai.
   */
  async open(): Promise<void> {
    await this.headerCartLink.click();
    await this.page.waitForURL('**/cart');
    await this.main.getByRole('table').or(this.emptyState).first().waitFor({ state: 'visible' });
  }

  /** Dòng của sản phẩm có tên đúng bằng `name` (ô tên so khớp chính xác). */
  row(name: string): Locator {
    return this.rows.filter({ has: this.page.getByRole('cell', { name, exact: true }) });
  }

  /** Ô theo thứ tự cột của đặc tả: 0 Sản phẩm, 1 Đơn giá, 2 Số lượng, 3 Thành tiền, 4 Thao tác. */
  cell(name: string, column: 0 | 1 | 2 | 3 | 4): Locator {
    return this.row(name).getByRole('cell').nth(column);
  }

  plus(name: string): Locator {
    return this.row(name).getByRole('button', { name: /^\+$|tăng/i });
  }

  minus(name: string): Locator {
    return this.row(name).getByRole('button', { name: /^[-−]$|giảm/i });
  }

  /** Số tiền trong khối tổng, ví dụ "10.000 ₫" (không phụ thuộc nhãn). */
  async totalAmount(): Promise<string> {
    const text = (await this.totalBlock.first().textContent()) ?? '';
    return text.match(/[\d.,]+\s*₫/)?.[0].trim() ?? '';
  }

  /**
   * Bấm Xóa ở dòng `name` rồi chọn "confirm" hoặc "cancel" trên dialog.
   * Chấp nhận cả window.confirm lẫn dialog HTML (role dialog/alertdialog).
   * Trả về true nếu có dialog xác nhận xuất hiện.
   */
  async remove(name: string, choice: 'confirm' | 'cancel'): Promise<boolean> {
    let nativeDialog = false;
    const handler = async (d: import('@playwright/test').Dialog) => {
      nativeDialog = true;
      if (choice === 'confirm') await d.accept();
      else await d.dismiss();
    };
    this.page.once('dialog', handler);
    await this.row(name).getByRole('button', { name: /Xóa/ }).click();

    const htmlDialog = this.page.getByRole('alertdialog').or(this.page.getByRole('dialog'));
    let html = false;
    try {
      await htmlDialog.waitFor({ state: 'visible', timeout: 2_000 });
      html = true;
    } catch {
      /* không có dialog HTML */
    }
    if (html) {
      const button = choice === 'confirm' ? /xóa|đồng ý|xác nhận|ok|có/i : /hủy|đóng|không|cancel/i;
      await htmlDialog.getByRole('button', { name: button }).first().click();
    }
    this.page.off('dialog', handler);
    return nativeDialog || html;
  }
}
