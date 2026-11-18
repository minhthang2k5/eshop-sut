# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr07-cart.spec.ts >> FR-07 — Giỏ hàng >> Giỏ trống >> BVA-FR07-06: Biên D = 0: empty state
- Location: tests\fr07-cart.spec.ts:128:7

# Error details

```
Error: R6, FR-24: có hình minh họa

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: FR-21: đúng một <h1>

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 0
```

```
Error: FR-23: có breadcrumb

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - link "EShop" [ref=e5] [cursor=pointer]:
      - /url: /
    - navigation [ref=e6]:
      - link "Giỏ hàng" [active] [ref=e7] [cursor=pointer]:
        - /url: /cart
      - generic [ref=e8]:
        - link "Chào, Test User" [ref=e9] [cursor=pointer]:
          - /url: /profile
        - button "Thoát" [ref=e10] [cursor=pointer]
  - main [ref=e11]:
    - generic [ref=e12]:
      - heading "Giỏ hàng của bạn đang trống" [level=2] [ref=e13]
      - link "Tiếp tục mua sắm" [ref=e14] [cursor=pointer]:
        - /url: /
  - contentinfo [ref=e15]: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  34  |   requests: { method: 'GET' | 'POST'; auth: 'none' | 'invalid'; body?: object }[];
  35  |   invalidToken: string;
  36  | }
  37  | interface ApiMergeCase extends BaseCase {
  38  |   account: 'admin' | 'user'; item: object; times: number; expected: { lines: number; quantity: number };
  39  | }
  40  | 
  41  | interface Fr07Suite extends Record<string, unknown> {
  42  |   patterns: Record<'price' | 'emptyCart' | 'addedFeedback' | 'totalLabel', string>;
  43  |   columns: string[];
  44  |   fixtureImage: string;
  45  |   feedbackTimeoutMs: number;
  46  |   products: Record<Key, ProductRow>;
  47  |   emptyCart: EmptyCase[];
  48  |   addFromDetail: DetailCase[];
  49  |   invalidQuantity: InvalidQtyCase[];
  50  |   duplicateAdd: DuplicateCase[];
  51  |   cartLayout: LayoutCase[];
  52  |   deletion: DeleteCase[];
  53  |   navigation: NavCase[];
  54  |   apiAuth: ApiAuthCase[];
  55  |   apiMerge: ApiMergeCase[];
  56  | }
  57  | 
  58  | const data = loadSuite<Fr07Suite>('fr07.json', [
  59  |   'emptyCart', 'addFromDetail', 'invalidQuantity', 'duplicateAdd', 'cartLayout', 'deletion', 'navigation', 'apiAuth', 'apiMerge',
  60  | ]);
  61  | const env = loadJson<{ accounts: Record<'admin' | 'user', { email: string; password: string }> }>('env.json');
  62  | const P = data.patterns;
  63  | const details = (c: BaseCase) => ({ tag: tagsOf('FR-07', c), annotation: annotationsOf(c) });
  64  | const fixtureProducts = (Object.values(data.products) as ProductRow[]).map((p) => ({ ...p, imageUrl: data.fixtureImage }));
  65  | 
  66  | async function loginToken(request: APIRequestContext, account: 'admin' | 'user'): Promise<string> {
  67  |   const res = await request.post(`${API_URL}/api/login`, { data: env.accounts[account] });
  68  |   expect(res.ok(), `Đăng nhập ${account} để lấy token`).toBeTruthy();
  69  |   return (await res.json()).token;
  70  | }
  71  | 
  72  | /** Phần tử có đang hiển thị không, đọc một lần (trang đã render xong), không retry. */
  73  | async function shown(l: Locator): Promise<boolean> {
  74  |   return (await l.count()) > 0 && (await l.first().isVisible());
  75  | }
  76  | 
  77  | /**
  78  |  * Kiểm tra bố cục chung của trang giỏ có hàng (FR-07, FR-21, FR-23).
  79  |  * Sửa sau review: bản AI sinh dùng expect.soft có retry 7 s cho từng yêu cầu. Khi SUT thiếu 4–5 yêu cầu,
  80  |  * test chờ hơn 30 s và chạm timeout. Trang giỏ là dữ liệu tĩnh sau khi CartPage.open() trả về, nên đọc
  81  |  * giá trị một lần rồi so sánh không retry.
  82  |  */
  83  | async function expectCartLayout(cart: CartPage) {
  84  |   expect.soft(await cart.columnHeaders.allTextContents(), 'R1: đủ 5 cột đúng tên').toEqual(data.columns);
  85  |   expect.soft((await cart.totalBlock.first().textContent()) ?? '', 'R5: nhãn "Tổng cộng"').toMatch(new RegExp(P.totalLabel));
  86  |   expect.soft(await cart.headings1.count(), 'FR-21: đúng một <h1>').toBe(1);
  87  |   expect.soft(await shown(cart.breadcrumb), 'FR-23: có breadcrumb').toBe(true);
  88  |   expect.soft((await cart.headerCartLink.textContent()) ?? '', 'FR-23: link Giỏ hàng có badge số').toMatch(/\d/);
  89  | }
  90  | 
  91  | async function expectRow(cart: CartPage, name: string, a: { quantity: string; lineTotal: string; unitPrice?: string }) {
  92  |   await expect(cart.row(name), `Có đúng một dòng ${name}`).toHaveCount(1);
  93  |   await expect(cart.cell(name, 2), `Số lượng của ${name}`).toHaveText(new RegExp(`\\b${a.quantity}\\b`));
  94  |   await expect(cart.cell(name, 3), `Thành tiền của ${name}`).toHaveText(a.lineTotal);
  95  |   if (a.unitPrice) await expect(cart.cell(name, 1), `Đơn giá của ${name}`).toHaveText(a.unitPrice);
  96  | }
  97  | 
  98  | // ---------------------------------------------------------------- test UI
  99  | test.describe('FR-07 — Giỏ hàng', () => {
  100 |   let home: HomePage;
  101 |   let cart: CartPage;
  102 |   let detail: ProductDetailPage;
  103 |   let restore: () => Promise<void>;
  104 | 
  105 |   test.beforeEach(async ({ page, request }) => {
  106 |     restore = await replaceProducts(fixtureProducts);
  107 |     const token = await loginToken(request, 'user');
  108 |     await page.addInitScript((t) => localStorage.setItem('token', t), token);
  109 |     home = new HomePage(page);
  110 |     cart = new CartPage(page, P.emptyCart);
  111 |     detail = new ProductDetailPage(page);
  112 |     await home.open();
  113 |     await expect(home.cards).toHaveCount(fixtureProducts.length);
  114 |   });
  115 | 
  116 |   test.afterEach(async () => {
  117 |     await restore?.();
  118 |   });
  119 | 
  120 |   /** Dựng giỏ bằng nút ở trang chủ (thêm ngay số lượng 1), rồi vào trang giỏ. */
  121 |   async function seedCart(keys: Key[]) {
  122 |     for (const k of keys) await home.addToCartFromHome(data.products[k].name);
  123 |     await cart.open();
  124 |   }
  125 | 
  126 |   test.describe('Giỏ trống', () => {
  127 |     for (const c of data.emptyCart) {
  128 |       test(`${c.id}: ${c.title}`, details(c), async () => {
  129 |         await cart.open();
  130 |         await expect(cart.emptyState, 'R6: thông báo giỏ trống').toBeVisible();
  131 |         await expect(cart.rows, 'Không có dòng hàng').toHaveCount(0);
  132 |         expect.soft(await shown(cart.illustration), 'R6, FR-24: có hình minh họa').toBe(true);
  133 |         expect.soft(await cart.headings1.count(), 'FR-21: đúng một <h1>').toBe(1);
> 134 |         expect.soft(await shown(cart.breadcrumb), 'FR-23: có breadcrumb').toBe(true);
      |                                                                           ^ Error: FR-23: có breadcrumb
  135 |       });
  136 |     }
  137 |   });
  138 | 
  139 |   test.describe('Thêm từ trang chi tiết', () => {
  140 |     for (const c of data.addFromDetail) {
  141 |       test(`${c.id}: ${c.title}`, details(c), async () => {
  142 |         const name = data.products[c.product].name;
  143 |         await home.openDetail(name);
  144 |         await expect(detail.heading).toHaveText(name);
  145 |         await detail.setQuantity(c.quantity);
  146 |         // Sửa sau review: bản trước chỉ bắt đầu chờ toast SAU khi bấm xong, với timeout 3 s viết cứng.
  147 |         // Toast hiện chậm hơn 3 s bị báo thiếu, còn toast ngắn có thể biến mất trước khi kịp kiểm tra.
  148 |         // Nay xác nhận chưa có phản hồi nào trước khi bấm (để phần tử có sẵn không làm pass sai), bắt đầu
  149 |         // theo dõi trước khi bấm, timeout lấy từ data. .first() giữ lại có chủ đích: toast và badge có thể
  150 |         // cùng hiện, và chỉ cần một trong hai.
  151 |         // Sửa sau review (sinh viên): điều kiện "chưa có phản hồi" chỉ áp cho toast/alert/chữ. Badge có sẵn
  152 |         // (ví dụ "Giỏ hàng (0)") không làm test dừng; badge chỉ tính là phản hồi khi chữ của nó đổi sau khi bấm.
  153 |         expect(await detail.transientFeedback(P.addedFeedback).count(), 'Điều kiện: chưa có toast/thông báo nào trước khi thêm').toBe(0);
  154 |         const feedback = await detail.feedbackSince(P.addedFeedback);
  155 |         const feedbackSeen = feedback.first()
  156 |           .waitFor({ state: 'visible', timeout: data.feedbackTimeoutMs })
  157 |           .then(() => true, () => false);
  158 |         await detail.add(c.clicks);
  159 |         expect.soft(await feedbackSeen, `FR-06, FR-24: có phản hồi (toast/badge) trong ${data.feedbackTimeoutMs} ms sau khi thêm`).toBe(true);
  160 | 
  161 |         await cart.open();
  162 |         await expectRow(cart, name, c.expected);
  163 |         expect(await cart.totalAmount(), 'Tổng tiền').toBe(c.expected.total);
  164 |         if (c.checkLayout) await expectCartLayout(cart);
  165 | 
  166 |         for (const step of c.adjust ?? []) {
  167 |           const button = step.press === '+' ? cart.plus(name) : cart.minus(name);
  168 |           await expect(button, `R1: có nút ${step.press}`).toBeVisible();
  169 |           await button.click();
  170 |           await expectRow(cart, name, step);
  171 |           expect(await cart.totalAmount()).toBe(step.total);
  172 |         }
  173 |       });
  174 |     }
  175 |   });
  176 | 
  177 |   test.describe('Số lượng không hợp lệ', () => {
  178 |     for (const c of data.invalidQuantity) {
  179 |       test(`${c.id}: ${c.title}`, details(c), async () => {
  180 |         const name = data.products[c.product].name;
  181 |         await home.openDetail(name);
  182 |         await detail.setQuantity(c.quantity);
  183 |         // Bấm nhiều lần (theo data) để vượt qua lỗi "lần bấm đầu bị bỏ qua" (#10);
  184 |         // nếu chỉ bấm một lần, không có gì được thêm và test sẽ pass sai.
  185 |         await detail.add(c.clicks);
  186 |         await cart.open();
  187 |         await expect(cart.row(name), `FR-06: không được thêm ${name} với số lượng ${c.quantity}`).toHaveCount(0);
  188 |       });
  189 |     }
  190 |   });
  191 | 
  192 |   test.describe('Thêm trùng sản phẩm', () => {
  193 |     for (const c of data.duplicateAdd) {
  194 |       test(`${c.id}: ${c.title}`, details(c), async ({ page }) => {
  195 |         await seedCart(c.seedCart);
  196 |         await page.getByRole('banner').getByRole('link', { name: 'EShop' }).click();
  197 |         await home.addToCartFromHome(data.products[c.addAgain].name);
  198 |         await cart.open();
  199 |         const name = data.products[c.addAgain].name;
  200 |         await expect(cart.rows, 'R2: không tạo dòng mới').toHaveCount(c.expected.rows);
  201 |         await expectRow(cart, name, c.expected);
  202 |         expect(await cart.totalAmount()).toBe(c.expected.total);
  203 |       });
  204 |     }
  205 |   });
  206 | 
  207 |   test.describe('Bố cục giỏ có hàng', () => {
  208 |     for (const c of data.cartLayout) {
  209 |       test(`${c.id}: ${c.title}`, details(c), async () => {
  210 |         await seedCart(c.seedCart);
  211 |         await expect(cart.rows).toHaveCount(c.expectedRows.length);
  212 |         for (const r of c.expectedRows) await expectRow(cart, r.name, r);
  213 |         expect(await cart.totalAmount(), 'Tổng = tổng thành tiền').toBe(c.total);
  214 |         await expectCartLayout(cart);
  215 |         expect.soft(await shown(cart.plus(c.expectedRows[0].name)), 'R1: có nút +').toBe(true);
  216 |         expect.soft(await shown(cart.minus(c.expectedRows[0].name)), 'R1: có nút -').toBe(true);
  217 |       });
  218 |     }
  219 |   });
  220 | 
  221 |   test.describe('Xóa sản phẩm', () => {
  222 |     for (const c of data.deletion) {
  223 |       test(`${c.id}: ${c.title}`, details(c), async () => {
  224 |         await seedCart(c.seedCart);
  225 |         const dialogShown = await cart.remove(data.products[c.remove].name, c.choice);
  226 |         if (c.requireDialog) expect.soft(dialogShown, 'R3, FR-24: phải có dialog xác nhận trước khi xóa').toBe(true);
  227 | 
  228 |         await expect(cart.rows).toHaveCount(c.expectedRemaining.length);
  229 |         for (const k of c.expectedRemaining) await expect(cart.row(data.products[k].name)).toHaveCount(1);
  230 |         if (c.expectEmpty) {
  231 |           await expect(cart.emptyState, 'Giỏ chuyển sang empty state').toBeVisible();
  232 |         } else {
  233 |           expect(await cart.totalAmount(), 'Tổng được tính lại').toBe(c.total);
  234 |         }
```