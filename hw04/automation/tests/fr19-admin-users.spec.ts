/**
 * FR-19: Quản lý người dùng trên Admin.
 * 22 test case (19 từ HW02 + 3 bổ sung ở HW04), dữ liệu trong data/fr19.json.
 * Thiết kế: hw04/design/FR-19_test_design.md. Sinh bằng skill playwright-feature-automation.
 */
import type { APIRequestContext, Dialog, Page, Response } from '@playwright/test';
import { test, expect, API_URL } from '../fixtures/base';
import { AdminUsersPage } from '../pages/AdminUsersPage';
import { loadSuite, loadJson, tagsOf, annotationsOf, type BaseCase } from '../utils/data';
import { replaceUsers, readUsers, blockUserDelete, breakUsersTable, type UserRow } from '../utils/db';

// ---------------------------------------------------------------- kiểu dữ liệu
type UserKey = string; // khóa trong data.users, hoặc "A" = Admin đang đăng nhập
type Check = 'completeness' | 'noPassword' | 'redButton' | 'vietnamese' | 'singleH1' | 'tabOrder';
interface FixtureCase extends BaseCase {
  fixture?: UserKey[];
  generate?: { count: number; emailPattern: string; passwordPattern: string };
}
interface ListCase extends FixtureCase { checks: Check[] }
interface XssCase extends FixtureCase { payloadUser: UserKey }
interface UiDeleteCase extends FixtureCase { target: UserKey; remaining: UserKey[]; reload: boolean; loginAfter?: boolean }
interface ApiCase extends FixtureCase { as: 'admin' | 'none' | 'invalid' | UserKey; method: 'GET' | 'DELETE'; target?: UserKey }
interface DeleteFailureCase extends FixtureCase { target: UserKey }
interface RoleGuardCase extends FixtureCase { as: UserKey }

interface Fr19Suite extends Record<string, unknown> {
  adminId: number;
  patterns: Record<'errorFeedback' | 'deletedClaim', string>;
  englishLabels: string[];
  red: { minR: number; maxG: number; maxB: number };
  invalidToken: string;
  missingUserId: number;
  loadFailureSettleMs: number;
  users: Record<string, UserRow>;
  listView: ListCase[];
  safeRendering: XssCase[];
  uiDelete: UiDeleteCase[];
  selfDeleteUi: FixtureCase[];
  apiAccess: ApiCase[];
  deleteMissing: FixtureCase[];
  loadFailure: FixtureCase[];
  deleteFailure: DeleteFailureCase[];
  roleGuardUi: RoleGuardCase[];
}

const data = loadSuite<Fr19Suite>('fr19.json', [
  'listView', 'safeRendering', 'uiDelete', 'selfDeleteUi', 'apiAccess', 'deleteMissing', 'loadFailure', 'deleteFailure', 'roleGuardUi',
]);
const env = loadJson<{ accounts: Record<'admin', { email: string; password: string }> }>('env.json');
const ADMIN = env.accounts.admin;
const P = data.patterns;
const details = (c: BaseCase) => ({ tag: tagsOf('FR-19', c), annotation: annotationsOf(c) });

/** User fixture của một case: từ danh sách khóa và/hoặc mẫu sinh tự động (K = 10, 1.000). */
function fixtureUsers(c: FixtureCase): UserRow[] {
  const rows = (c.fixture ?? []).map((k) => data.users[k]);
  if (c.generate) {
    for (let i = 1; i <= c.generate.count; i++) {
      rows.push({
        name: `FR19 K${i}`,
        email: c.generate.emailPattern.replace('{i}', String(i)),
        password: c.generate.passwordPattern.replace('{i}', String(i)),
        role: 'user',
      });
    }
  }
  return rows;
}

const emailOf = (k: UserKey) => (k === 'A' ? ADMIN.email : data.users[k].email);

async function login(request: APIRequestContext, email: string, password: string): Promise<string> {
  const res = await request.post(`${API_URL}/api/login`, { data: { email, password } });
  expect(res.ok(), `Điều kiện tiên quyết: đăng nhập ${email}`).toBeTruthy();
  return (await res.json()).token;
}

async function idOf(email: string): Promise<number> {
  const u = (await readUsers()).find((x) => x.email === email);
  if (!u) throw new Error(`Điều kiện tiên quyết sai: không có user ${email} trong DB`);
  return u.id;
}

/** Ghi lại mọi dialog của trình duyệt (alert/confirm) và đóng chúng để trang không bị treo. */
function recordDialogs(page: Page): string[] {
  const seen: string[] = [];
  page.on('dialog', async (d: Dialog) => {
    seen.push(`${d.type()}: ${d.message()}`);
    await d.dismiss().catch(() => {});
  });
  return seen;
}

// ---------------------------------------------------------------- test
test.describe('FR-19 — Quản lý người dùng (Admin)', () => {
  let restore: (() => Promise<void>) | undefined;
  let admin: AdminUsersPage;
  let adminToken: string;

  /** Nạp fixture user (giữ Admin seed), lấy token Admin. */
  async function setup(c: FixtureCase, request: APIRequestContext, page: Page) {
    restore = await replaceUsers(fixtureUsers(c), [data.adminId]);
    adminToken = await login(request, ADMIN.email, ADMIN.password);
    admin = new AdminUsersPage(page);
  }

  test.afterEach(async () => {
    await restore?.();
    restore = undefined;
  });

  test.describe('Xem danh sách', () => {
    for (const c of data.listView) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page, request }) => {
        test.setTimeout(c.generate && c.generate.count > 100 ? 90_000 : 30_000);
        await setup(c, request, page);
        const fixture = fixtureUsers(c);
        const expectedEmails = [ADMIN.email, ...fixture.map((u) => u.email)].sort();
        const apiRes = await request.get(`${API_URL}/api/admin/users`, { headers: { Authorization: `Bearer ${adminToken}` } });
        expect(apiRes.status()).toBe(200);
        const apiUsers: Record<string, unknown>[] = await apiRes.json();

        await admin.useToken(adminToken);
        await admin.openUsers(ADMIN.email);

        if (c.checks.includes('completeness')) {
          expect(apiUsers, 'R1: API trả đủ K + 1 user').toHaveLength(expectedEmails.length);
          await expect(admin.rows, 'R1: bảng có K + 1 dòng').toHaveCount(expectedEmails.length);
          expect((await admin.emails()).sort(), 'R1: tập email trên UI đúng bằng tập user').toEqual(expectedEmails);
        }
        if (c.checks.includes('noPassword')) {
          const secrets = [ADMIN.password, ...fixture.map((u) => u.password)];
          const keys = apiUsers.flatMap((u) => Object.keys(u)).filter((k) => /pass/i.test(k));
          const apiText = JSON.stringify(apiUsers);
          const uiText = await page.locator('body').innerText();
          expect.soft([...new Set(keys)], 'R2: API không có trường mật khẩu').toEqual([]);
          expect.soft(secrets.filter((s) => apiText.includes(s)), 'R2: API không chứa giá trị mật khẩu').toEqual([]);
          expect.soft(secrets.filter((s) => uiText.includes(s)), 'R2: UI không chứa giá trị mật khẩu').toEqual([]);
        }
        if (c.checks.includes('redButton')) {
          const bg = await admin.deleteButton(ADMIN.email).evaluate((e) => getComputedStyle(e).backgroundColor);
          const [r, g, b] = (bg.match(/\d+/g) ?? []).map(Number);
          expect.soft(r >= data.red.minR && g <= data.red.maxG && b <= data.red.maxB, `FR-21: nút Xóa màu đỏ (thực tế ${bg})`).toBe(true);
        }
        if (c.checks.includes('vietnamese')) {
          const found: string[] = [];
          for (const label of data.englishLabels) {
            if ((await page.getByText(label, { exact: true }).count()) > 0) found.push(label);
          }
          expect.soft(found, 'FR-21: giao diện không còn nhãn tiếng Anh').toEqual([]);
        }
        if (c.checks.includes('singleH1')) {
          expect.soft(await admin.headings1.count(), 'FR-21: đúng một <h1>').toBe(1);
        }
        if (c.checks.includes('tabOrder')) {
          const focusables = admin.table.locator('input, button');
          const n = await focusables.count();
          await focusables.first().focus();
          // Sửa sau review: bản AI sinh so tọa độ top/left bằng pixel. Nút Xóa cao hơn checkbox cùng dòng nên
          // top nhỏ hơn vài pixel và bị coi là "đi lên trên" (fail sai). Nay so theo vị trí logic trong bảng
          // (chỉ số dòng, chỉ số ô): thứ tự đúng khi (row, cell) tăng dần.
          const positions: { row: number; cell: number; inTable: boolean }[] = [];
          for (let i = 0; i < n; i++) {
            positions.push(await page.evaluate(() => {
              const el = document.activeElement as HTMLElement;
              const tr = el.closest('tr') as HTMLTableRowElement | null;
              const td = el.closest('td, th') as HTMLTableCellElement | null;
              return { row: tr?.rowIndex ?? -1, cell: td?.cellIndex ?? -1, inTable: !!el.closest('table') };
            }));
            await page.keyboard.press('Tab');
          }
          const outOfOrder = positions.slice(1).filter((p, i) => {
            const prev = positions[i];
            return !p.inTable || !(p.row > prev.row || (p.row === prev.row && p.cell > prev.cell));
          });
          expect.soft(outOfOrder, 'FR-21: Tab đi từ trên xuống, trái sang phải trong bảng').toEqual([]);
        }
      });
    }
  });

  test.describe('Hiển thị an toàn', () => {
    for (const c of data.safeRendering) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page, request }) => {
        await setup(c, request, page);
        const dialogs = recordDialogs(page);
        await admin.useToken(adminToken);
        await admin.openUsers(ADMIN.email);
        const payload = emailOf(c.payloadUser);
        await expect(admin.row(payload), 'SEC-04: chuỗi hiển thị nguyên văn như chữ').toHaveCount(1);
        expect(await admin.table.locator('img').count(), 'SEC-04: không tạo thẻ <img> từ dữ liệu').toBe(0);
        expect(dialogs, 'SEC-04: không chạy script/handler').toEqual([]);
      });
    }
  });

  test.describe('Xóa người dùng khác (UI)', () => {
    for (const c of data.uiDelete) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page, request }) => {
        await setup(c, request, page);
        await admin.useToken(adminToken);
        await admin.openUsers(ADMIN.email);
        const target = emailOf(c.target);
        const response = await admin.deleteAndWait(target);
        expect(response, 'Phải gửi request DELETE').not.toBeNull();

        if (c.reload) {
          await page.reload();
          await admin.usersTab.click();
          await admin.row(ADMIN.email).waitFor({ state: 'visible' });
        }
        await expect(admin.row(target), 'R3: user bị xóa không còn trong danh sách').toHaveCount(0);
        const remaining = c.remaining.map(emailOf).sort();
        expect((await readUsers()).map((u) => u.email).sort(), 'R3: DB chỉ còn đúng các user khác').toEqual(remaining);
        expect((await admin.emails()).sort(), 'R3: danh sách còn đúng các user khác').toEqual(remaining);

        if (c.loginAfter) {
          const u = data.users[c.target];
          const res = await request.post(`${API_URL}/api/login`, { data: { email: u.email, password: u.password } });
          expect(res.ok(), 'User đã bị xóa không đăng nhập được').toBe(false);
        }
      });
    }
  });

  test.describe('Tự xóa Admin (UI)', () => {
    for (const c of data.selfDeleteUi) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page, request }) => {
        await setup(c, request, page);
        await admin.useToken(adminToken);
        await admin.openUsers(ADMIN.email);
        const button = admin.deleteButton(ADMIN.email);
        const usable = (await button.count()) > 0 && (await button.isEnabled());
        if (usable) await admin.deleteAndWait(ADMIN.email);
        const adminStillExists = (await readUsers()).some((u) => u.id === data.adminId);
        expect(adminStillExists, 'R4: không được xóa chính tài khoản đang đăng nhập').toBe(true);
      });
    }
  });

  test.describe('Phân quyền API', () => {
    for (const c of data.apiAccess) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page, request }) => {
        await setup(c, request, page);
        let token: string | undefined;
        if (c.as === 'admin') token = adminToken;
        else if (c.as === 'invalid') token = data.invalidToken;
        else if (c.as !== 'none') token = await login(request, data.users[c.as].email, data.users[c.as].password);
        const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
        const before = (await readUsers()).map((u) => u.email).sort();

        if (c.method === 'GET') {
          const res = await request.get(`${API_URL}/api/admin/users`, { headers });
          expect.soft(res.status(), 'Phải bị từ chối (4xx)').toBeGreaterThanOrEqual(400);
          const body = await res.json().catch(() => null);
          expect(Array.isArray(body), 'Không được trả danh sách người dùng').toBe(false);
        } else {
          const targetId = c.target === 'A' ? data.adminId : await idOf(emailOf(c.target!));
          const res = await request.delete(`${API_URL}/api/admin/users/${targetId}`, { headers });
          expect.soft(res.status(), 'Phải bị từ chối (4xx)').toBeGreaterThanOrEqual(400);
          expect((await readUsers()).map((u) => u.email).sort(), 'Dữ liệu không đổi').toEqual(before);
        }
      });
    }
  });

  test.describe('Xóa ID không tồn tại', () => {
    for (const c of data.deleteMissing) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page, request }) => {
        await setup(c, request, page);
        const before = (await readUsers()).map((u) => u.email).sort();
        const res = await request.delete(`${API_URL}/api/admin/users/${data.missingUserId}`, {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        expect((await readUsers()).map((u) => u.email).sort(), 'Không xóa nhầm user nào').toEqual(before);
        const text = await res.text();
        const claimsSuccess = res.ok() && new RegExp(P.deletedClaim, 'i').test(text);
        expect(claimsSuccess, `Không được báo đã xóa (thực tế ${res.status()} ${text})`).toBe(false);
      });
    }
  });

  test.describe('Lỗi tải danh sách', () => {
    for (const c of data.loadFailure) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page, request }) => {
        await setup(c, request, page);
        const dialogs = recordDialogs(page);
        await admin.useToken(adminToken);
        // Lỗi DB thật, gây SAU khi đã lấy token (đăng nhập cũng đọc bảng users).
        const unbreak = await breakUsersTable();
        try {
          // Sửa sau review: bản AI sinh kiểm tra heading ngay (toBeVisible có retry), nên pass ở khung hình đầu
          // tiên, trước khi dữ liệu lỗi về và React sập trắng trang (pass sai). Bản sửa lần 1 dùng
          // networkidle: chờ 500 ms không có request nào, không gắn với sự kiện nào của test. Nay:
          // (1) neo vào response của đúng request danh sách user. Request này gửi từ useEffect, tức là sau
          //     khi khung Admin đã render, nên khi có response thì trạng thái ban đầu chắc chắn đã qua;
          // (2) chờ trang có phản ứng quan sát được: thông báo lỗi / alert / dialog, hoặc khung Admin biến mất.
          //     Nếu hết thời gian mà không có gì, SUT đã lờ lỗi đi: đó chính là FAIL "không có phản hồi lỗi".
          const errorFeedback = page.getByText(new RegExp(P.errorFeedback, 'i')).or(page.getByRole('alert'));
          const usersResponse = page.waitForResponse((r) => admin.isUsersListRequest(r));
          await admin.goto();
          await usersResponse;
          await expect.poll(async () => dialogs.length > 0 || (await errorFeedback.count()) > 0 || !(await admin.brandHeading.isVisible()),
            { message: 'FR-19 (exploratory): trang phải phản ứng với lỗi tải danh sách (thông báo lỗi hoặc thay đổi giao diện)', timeout: data.loadFailureSettleMs },
          ).toBe(true);
          expect.soft(await admin.brandHeading.isVisible(), 'UI không vỡ: khung Admin vẫn hiển thị sau khi tải dữ liệu').toBe(true);
          expect((await errorFeedback.count()) + dialogs.length, 'Có phản hồi lỗi quan sát được').toBeGreaterThan(0);
        } finally {
          await unbreak();
        }
      });
    }
  });

  test.describe('Lỗi khi xóa', () => {
    for (const c of data.deleteFailure) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page, request }) => {
        await setup(c, request, page);
        const dialogs = recordDialogs(page);
        await admin.useToken(adminToken);
        await admin.openUsers(ADMIN.email);
        const target = emailOf(c.target);
        const unblock = await blockUserDelete(target);
        try {
          await admin.deleteAndWait(target);
          expect((await readUsers()).some((u) => u.email === target), 'Điều kiện: DB thật sự không xóa được').toBe(true);
          await expect(admin.row(target), 'Không giả xóa: dòng vẫn còn trong danh sách').toHaveCount(1);
          const errorText = await page.getByText(new RegExp(P.errorFeedback, 'i')).count();
          const alerts = await page.getByRole('alert').count();
          expect(errorText + alerts + dialogs.length, 'Có phản hồi lỗi khi xóa thất bại').toBeGreaterThan(0);
        } finally {
          await unblock();
        }
      });
    }
  });

  test.describe('Phân hệ Admin chỉ cho role admin (UI)', () => {
    for (const c of data.roleGuardUi) {
      test(`${c.id}: ${c.title}`, details(c), async ({ page, request }) => {
        await setup(c, request, page);
        const userToken = await login(request, data.users[c.as].email, data.users[c.as].password);
        await admin.useToken(userToken);
        // Sửa sau review: bản trước chờ request danh sách SAU khi bấm tab, với .catch(() => null). App gọi API
        // này ngay khi tải trang (useEffect), nên lời chờ thường hết 3 s rồi trả null, test vẫn đếm dòng và có
        // thể kết luận "0 dòng" khi danh sách chưa kịp render (pass sai). Nay ghi lại response từ trước khi mở
        // trang; nếu khung Admin hiện ra thì bắt buộc phải có response, và bảng phải render xong theo response
        // đó trước khi đếm dòng.
        const listResponses: Response[] = [];
        page.on('response', (r) => { if (admin.isUsersListRequest(r)) listResponses.push(r); });
        await admin.goto();
        // Neo dương: trang đã render một trong hai trạng thái (form đăng nhập hoặc khung Admin).
        // .first() vì .or() có thể khớp cả hai trong lúc chuyển trạng thái; chỉ cần một trong hai.
        await expect(admin.loginEmail.or(admin.brandHeading).first()).toBeVisible();
        if (await admin.usersTab.isVisible()) {
          await expect.poll(() => listResponses.length, 'Điều kiện: khung Admin đã hiện nên app phải đã gọi API danh sách user').toBeGreaterThan(0);
          const listResponse = listResponses[0];
          if (listResponse.ok()) {
            const users: unknown = await listResponse.json();
            await admin.usersTab.click();
            await admin.heading.waitFor({ state: 'visible' });
            if (Array.isArray(users)) {
              await expect(admin.rows, 'Điều kiện: bảng đã render xong theo response danh sách').toHaveCount(users.length);
            }
          } else {
            await expect(admin.brandHeading, `FR-12: API từ chối (${listResponse.status()}) thì phải rời khỏi phân hệ Admin`).toBeHidden();
          }
        }
        const panelShown = await admin.brandHeading.isVisible();
        const listedRows = (await admin.table.count()) > 0 ? await admin.rows.count() : 0;
        expect.soft(listedRows, 'FR-12: role user không thấy danh sách người dùng').toBe(0);
        expect(panelShown, 'FR-12: role user không vào được phân hệ Admin').toBe(false);
      });
    }
  });
});
