/**
 * Page Object trang Admin, tab Quản lý Người dùng (FR-19).
 * Trang Admin không có thẻ <main> và các tab là state React (URL không đổi), nên mọi locator neo vào
 * heading "Quản lý Người dùng" / bảng, và openUsers() chờ heading + dòng Admin hiển thị (pitfalls P3).
 */
import type { Locator, Page, Response } from '@playwright/test';
import { ADMIN_URL } from '../fixtures/base';

export class AdminUsersPage {
  readonly page: Page;
  readonly brandHeading: Locator;
  readonly usersTab: Locator;
  readonly heading: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly columnHeaders: Locator;
  readonly headings1: Locator;
  readonly loginEmail: Locator;

  constructor(page: Page) {
    this.page = page;
    this.brandHeading = page.getByRole('heading', { level: 1, name: 'EShop Admin' });
    this.usersTab = page.getByRole('listitem').filter({ hasText: /^Người dùng$/ });
    this.heading = page.getByRole('heading', { name: 'Quản lý Người dùng' });
    this.table = page.getByRole('table');
    this.rows = this.table.getByRole('row').filter({ has: page.getByRole('cell') });
    this.columnHeaders = this.table.getByRole('columnheader');
    this.headings1 = page.locator('h1');
    this.loginEmail = page.getByPlaceholder('Email');
  }

  /** Đặt token vào localStorage trước khi trang chạy (thay cho form đăng nhập, không thuộc FR-19). */
  async useToken(token: string): Promise<void> {
    await this.page.addInitScript((t) => localStorage.setItem('adminToken', t), token);
  }

  /** Mở Admin, không giả định trang render được (dùng cho case lỗi). */
  async goto(): Promise<void> {
    await this.page.goto(ADMIN_URL);
  }

  /** Mở tab Người dùng và chờ bảng có dòng của `anchorEmail` (thường là Admin). */
  async openUsers(anchorEmail: string): Promise<void> {
    await this.goto();
    await this.usersTab.click();
    await this.heading.waitFor({ state: 'visible' });
    await this.row(anchorEmail).waitFor({ state: 'visible' });
  }

  row(email: string): Locator {
    return this.rows.filter({ has: this.page.getByRole('cell', { name: email, exact: true }) });
  }

  deleteButton(email: string): Locator {
    return this.row(email).getByRole('button', { name: 'Xóa' });
  }

  /** Nội dung cột Email của mọi dòng, đọc một lần (nhanh với 1.001 dòng). */
  async emails(): Promise<string[]> {
    const headers = (await this.columnHeaders.allTextContents()).map((t) => t.trim());
    const col = headers.indexOf('Email');
    if (col < 0) throw new Error(`Bảng không có cột Email (cột: ${headers.join(', ')})`);
    return this.table.evaluate((t, i) =>
      Array.from((t as HTMLTableElement).tBodies[0]?.rows ?? []).map((r) => r.cells[i]?.textContent?.trim() ?? ''), col);
  }

  isUsersListRequest(r: Response): boolean {
    const u = new URL(r.url());
    return u.pathname === '/api/admin/users' && r.request().method() === 'GET';
  }

  /**
   * Bấm Xóa ở dòng `email` và chờ request DELETE cùng lượt tải lại danh sách sau đó, để các kiểm tra
   * "đã biến mất / vẫn còn" có điểm neo (pitfalls P2). Trả về response DELETE (null nếu không có request).
   */
  async deleteAndWait(email: string): Promise<Response | null> {
    const del = this.page
      .waitForResponse((r) => r.request().method() === 'DELETE' && new URL(r.url()).pathname.startsWith('/api/admin/users/'), { timeout: 5_000 })
      .catch(() => null);
    const reload = this.page.waitForResponse((r) => this.isUsersListRequest(r), { timeout: 5_000 }).catch(() => null);
    await this.deleteButton(email).click();
    const response = await del;
    if (response) await reload;
    return response;
  }
}
