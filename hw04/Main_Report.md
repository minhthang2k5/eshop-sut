# HW04 — Automation Testing trên EShop

- **Họ tên:** Trịnh Hồ Minh Thắng
- **MSSV:** 23120354
- **Nhóm:** 4
- **Repository:** [minhthang2k5/eshop-sut](https://github.com/minhthang2k5/eshop-sut), nhánh `HW4_THMTHANG`
- **Thời gian thực hiện:** 17–18/11/2026
- **Công cụ:** Playwright 1.65.1 (TypeScript), Playwright HTML Reporter; AI: Claude Code (model `claude-opus-5-5`)
- **Môi trường:** Windows 11, Node.js 25; SUT chạy local: API `http://localhost:3000`, Web `http://localhost:5173`, Admin `http://localhost:5174`

## 1. Phạm vi

Tự động hóa đúng ba tính năng web đã chọn ở HW02, mỗi pool một tính năng:

| Pool | Tính năng | Test case HW02 | Test case HW04 (tự động hóa) | Thiết kế |
|---|---|---:|---:|---|
| A | FR-05 — Danh sách và tìm kiếm sản phẩm (Web) | 15 | **18** (15 + 3 mới) | [`design/FR-05_test_design.md`](design/FR-05_test_design.md) |
| B | FR-07 — Giỏ hàng (Web + API giỏ) | 16 | **19** (16 + 3 mới) | [`design/FR-07_test_design.md`](design/FR-07_test_design.md) |
| C | FR-19 — Quản lý người dùng (Admin) | 19 | **22** (19 + 3 mới) | [`design/FR-19_test_design.md`](design/FR-19_test_design.md) |
| | **Tổng** | **50** | **59** | |

Tất cả test case của HW02 (Domain Testing + BVA) đều được tự động hóa. Mỗi tính năng có thêm 3 case mới, mỗi case đều có căn cứ ghi trong file thiết kế: đặc tả, lớp tương đương HW02 chưa phủ, hoặc điểm yếu HW02 tự ghi nhận. Mỗi file thiết kế chép lại đầy đủ phần Domain Testing/BVA và kết quả chạy tay của HW02, nên đọc được độc lập mà không cần HW02.

**Case không tự động hóa được:** không có. Một số yêu cầu chỉ được tự động hóa **một phần**, giới hạn ghi ở mục 6.

## 2. Thiết kế bộ automation

### 2.1 Cấu trúc

```
hw04/automation/
├── playwright.config.ts   3 project (chromium, firefox, webkit); tự bật API/Web/Admin; báo cáo theo lượt chạy
├── run-context.ts         "Run by: 23120354" + timestamp ISO dùng chung cho một lượt chạy
├── global-setup.ts        Kiểm tra DB đang ở trạng thái seed trước mỗi lượt
├── data/                  DỮ LIỆU TEST (JSON): fr05.json, fr07.json, fr19.json, env.json
├── pages/                 Page Object: HomePage, ProductDetailPage, CartPage, AdminUsersPage
├── tests/                 Kịch bản: fr05-product-search, fr07-cart, fr19-admin-users (.spec.ts)
├── fixtures/base.ts       Fixture tự động: gắn Run by vào từng test; bỏ cache 304 cho /api/*
├── utils/data.ts          Đọc JSON, kiểm tra id/type, sinh tag và annotation
├── utils/db.ts            Fixture SQLite có khôi phục; gây lỗi DB thật (đổi tên bảng, trigger)
├── scripts/run-all.mjs    Chạy ma trận tính năng × trình duyệt, mỗi ô một báo cáo HTML riêng
└── reports/<fr>-<browser>/index.html   9 báo cáo HTML
```

### 2.2 Data-driven

- **Toàn bộ input, expected, regex, tài khoản và fixture nằm trong `data/*.json`.** Spec không có mảng hay object dữ liệu viết cứng.
- Mỗi file JSON chia nhóm theo **kịch bản**. Mỗi nhóm ứng với một `test.describe`, và mỗi phần tử trong nhóm sinh ra một `test` bằng vòng lặp `for (const c of data.<nhóm>)`. Ví dụ FR-19 có nhóm `listView`, `apiAccess`, `loadFailure`…
- Mỗi case có `id`, `type` (positive/negative/edge), `title`, `partitions` (EC/BVA được phủ), `hw02Result` và `knownBug` (link Issue). Các trường này hiện trong báo cáo HTML dưới dạng tag và annotation.
- `loadSuite()` kiểm tra JSON trước khi chạy: thiếu nhóm, case thiếu `id`/`title`/`type`, sai `type`, hoặc trùng `id` đều báo lỗi ngay.
- Thêm một case cùng kịch bản chỉ cần thêm một object vào JSON, không phải sửa spec.

### 2.3 Assertion patterns

Bộ test dùng hơn 3 mẫu assertion khác nhau:

| # | Mẫu | Ví dụ trong bộ test |
|---|---|---|
| 1 | **Web-first assertion có tự chờ** (cho phần tử sắp xuất hiện) | `toBeVisible()`, `toHaveCount()`, `toHaveText()`, `toHaveURL()` (trang đích sau khi bấm "Tiếp tục mua sắm") |
| 2 | **Đọc một lần rồi so sánh giá trị** (cho dữ liệu đã render xong) | `expect.soft(await locator.count()).toBe(1)`, `toEqual([...])` cho danh sách email, nhãn tiếng Anh, cột bảng |
| 3 | **Soft assertion** (nhiều checkpoint trong một test) | `expect.soft(...)` cho các checkpoint FR-21 (ngôn ngữ, `<h1>`, màu nút, tab order) |
| 4 | **Assertion API/HTTP** | `toBeGreaterThanOrEqual(400)` cho status code, `Array.isArray(body)`, nội dung response không chứa mật khẩu |
| 5 | **Oracle độc lập từ DB** | Đọc bảng `users` trực tiếp bằng SQLite sau khi xóa qua UI/API (`readUsers()`) |
| 6 | **Polling theo điều kiện** | `expect.poll(...)` chờ trang phản ứng với lỗi tải dữ liệu |
| 7 | **Điều kiện tiên quyết** | "Request gửi đúng từ khóa đã nhập", "giỏ API đang rỗng", "route đã chặn được request": sai thì test dừng với thông báo rõ thay vì pass lặng lẽ |

### 2.4 Chạy 3 trình duyệt và "Run by"

- **3 project:**
  - `chromium`: Desktop Chrome.
  - `firefox`: Firefox stable qua WebDriver BiDi, channel `moz-firefox`. Bản Firefox đóng gói của Playwright không chạy được trên máy này (lỗi mozglue).
  - `webkit`: Desktop Safari engine.
- **Một lệnh cho đủ 9 lượt:** `node scripts/run-all.mjs`. Mỗi lượt:
  - Tự bật server mới, nên DB được seed lại.
  - Ghi báo cáo vào `reports/<fr>-<browser>/`.
  - Tạo `reports/summary.md` tổng hợp cả 9 lượt.
- **"Run by: 23120354" hiện ở 3 chỗ trong mỗi báo cáo:**
  - **Tiêu đề** báo cáo: `Run by: 23120354 | <tính năng> | <trình duyệt> | <ISO timestamp>`.
  - **Metadata:** `Run by`, `Run at (ISO 8601)`.
  - **Annotation của từng test**, do fixture tự động `runInfo` gắn vào.
- **Tính độc lập giữa các test:**
  - Mỗi test tự dựng dữ liệu bằng fixture SQLite và tự khôi phục trong `afterEach`/`finally`.
  - `global-setup.ts` dừng lượt chạy nếu DB không ở trạng thái seed.

### 2.5 Quy trình làm việc với AI

Áp dụng AI-first nhưng đi **từng bước**, có 2 điểm dừng chờ sinh viên duyệt ở mỗi tính năng:

1. **Đọc HW02 và đặc tả:** AI đọc mục của tính năng trong HW02, đặc tả (`README.md`, `api_specification.md`) và mã nguồn SUT, rồi dò SUT thật để xác nhận hành vi.
2. **Thiết kế** (`design/FR-xx_test_design.md`): chép đủ HW02, đề xuất case mới có căn cứ, cách tự động hóa từng case và dự đoán kết quả. → **Sinh viên duyệt.**
3. **Sinh dữ liệu JSON, Page Object, spec:** chụp bản nháp vào `review/ai-draft-frxx/` **trước lần chạy đầu tiên** làm bằng chứng.
4. **Chạy, đối chiếu với HW02 và giữa 3 trình duyệt, sửa:** mỗi chỗ sửa có ghi chú `Sửa sau review:` ngay trong code.
5. **Review** (`review/FR-xx_ai_review.md`): ghi lỗi AI, cách sửa, nguyên nhân; sinh viên tự review thêm. → **Sinh viên duyệt** rồi mới commit, tạo Issue.

Sau FR-05 và FR-07, quy trình được đóng gói thành Agent Skill `playwright-feature-automation` (mục 5), rồi dùng skill này để làm FR-19.

## 3. Kết quả chạy

### 3.1 Ma trận 9 lượt chạy

<!-- GEN:runs -->
| Tính năng | Trình duyệt | Run by | Run at (ISO 8601) | Pass | Fail | Flaky | Thời gian (s) | Báo cáo HTML |
|---|---|---|---|---:|---:|---:|---:|---|
| FR-05 | chromium | 23120354 | 2026-11-18T04:55:29.488Z | 3 | 15 | 0 | 110 | [index.html](automation/reports/fr05-chromium/index.html) |
| FR-05 | firefox | 23120354 | 2026-11-18T04:57:21.264Z | 3 | 15 | 0 | 175 | [index.html](automation/reports/fr05-firefox/index.html) |
| FR-05 | webkit | 23120354 | 2026-11-18T05:00:17.804Z | 3 | 15 | 0 | 99 | [index.html](automation/reports/fr05-webkit/index.html) |
| FR-07 | chromium | 23120354 | 2026-11-18T05:01:58.549Z | 3 | 16 | 0 | 145 | [index.html](automation/reports/fr07-chromium/index.html) |
| FR-07 | firefox | 23120354 | 2026-11-18T05:04:25.890Z | 3 | 16 | 0 | 223 | [index.html](automation/reports/fr07-firefox/index.html) |
| FR-07 | webkit | 23120354 | 2026-11-18T05:08:10.642Z | 3 | 16 | 0 | 143 | [index.html](automation/reports/fr07-webkit/index.html) |
| FR-19 | chromium | 23120354 | 2026-11-18T05:10:35.608Z | 13 | 9 | 0 | 22 | [index.html](automation/reports/fr19-chromium/index.html) |
| FR-19 | firefox | 23120354 | 2026-11-18T05:10:59.366Z | 13 | 9 | 0 | 108 | [index.html](automation/reports/fr19-firefox/index.html) |
| FR-19 | webkit | 23120354 | 2026-11-18T05:12:48.424Z | 13 | 9 | 0 | 31 | [index.html](automation/reports/fr19-webkit/index.html) |
| **Tổng** | **9 lượt** | | | **57** | **120** | **0** | **1056** | |
<!-- /GEN:runs -->

**Kết quả giống nhau trên cả 3 trình duyệt** ở mọi tính năng: cùng tập case pass, cùng lý do fail. Mọi case fail đều do lỗi thật của SUT hoặc do kỳ vọng exploratory chưa được đáp ứng. Không còn lỗi harness, timeout hay khác biệt giữa các trình duyệt.

### 3.2 So với kết quả chạy tay HW02

| Tính năng | Case từ HW02 | Cùng kết luận với HW02 | Case mới HW04 | Pass / Fail mới |
|---|---:|---:|---:|---|
| FR-05 | 15 | 15/15 | 3 | 0 / 3 |
| FR-07 | 16 | 16/16 | 3 | 2 / 1 |
| FR-19 | 19 | 19/19 | 3 | 1 / 2 |

Ngoài kết luận pass/fail, **lý do fail** của từng case cũng được so với cột Actual Output của HW02. Cách này giúp phát hiện hai lỗi assertion con ở FR-19 (mục 4.3).

### 3.3 Kết quả từng case

Cột trình duyệt: ✔ pass, ✘ fail. Cột HW02 là kết quả chạy tay của HW02 (trống với case mới).

#### FR-05 — Danh sách và tìm kiếm sản phẩm

<!-- GEN:cases-fr05 -->
| Test ID | Loại | Nguồn | Mô tả | Chromium | Firefox | WebKit | HW02 | Issue |
|---|---|---|---|:-:|:-:|:-:|---|---|
| TC-FR05-01 | positive | HW02 | Trang chủ có loading, đủ 5 thẻ đúng định dạng và đúng một h1 | ✘ | ✘ | ✘ | FAIL | [#4](https://github.com/minhthang2k5/eshop-sut/issues/4) |
| BVA-FR05-07 | edge | HW02 | Biên số thẻ h1 = 1 khi trang có dữ liệu | ✘ | ✘ | ✘ | FAIL | [#4](https://github.com/minhthang2k5/eshop-sut/issues/4) |
| TC-FR05-02 | positive | HW02 | Tìm 'iPhone' trả kết quả theo tên | ✔ | ✔ | ✔ | PASS |  |
| TC-FR05-03 | negative | HW02 | Từ khóa có HTML không khớp: empty state và hiển thị từ khóa dạng chữ | ✘ | ✘ | ✘ | FAIL | [#1](https://github.com/minhthang2k5/eshop-sut/issues/1) |
| BVA-FR05-04 | edge | HW02 | Biên \|R\| = 0: tìm 'not-found' hiện empty state | ✘ | ✘ | ✘ | FAIL | [#1](https://github.com/minhthang2k5/eshop-sut/issues/1) |
| BVA-FR05-08 | edge | HW02 | Biên độ dài 10.000 ký tự: UI không vỡ, có empty state, từ khóa dạng chữ | ✘ | ✘ | ✘ | FAIL | [#1](https://github.com/minhthang2k5/eshop-sut/issues/1) |
| TC-FR05-08 | negative | HW04 | Từ khóa chỉ có trong mô tả ('Điện thoại') không trả kết quả | ✘ | ✘ | ✘ |  |  |
| TC-FR05-10 | edge | HW04 (exploratory) | Ký tự '%' được coi là chữ thường, không khớp sản phẩm nào | ✘ | ✘ | ✘ |  | [#47](https://github.com/minhthang2k5/eshop-sut/issues/47) |
| TC-FR05-04 | negative | HW02 (exploratory) | Gửi từ khóa rỗng: yêu cầu nhập từ khóa | ✘ | ✘ | ✘ | FAIL | [#2](https://github.com/minhthang2k5/eshop-sut/issues/2) |
| TC-FR05-05 | negative | HW02 (exploratory) | Gửi từ khóa chỉ có khoảng trắng: xử lý như rỗng | ✘ | ✘ | ✘ | FAIL | [#2](https://github.com/minhthang2k5/eshop-sut/issues/2) |
| BVA-FR05-01 | edge | HW02 (exploratory) | Biên len(trim(q)) = 0: không tìm kiếm rỗng | ✘ | ✘ | ✘ | FAIL | [#2](https://github.com/minhthang2k5/eshop-sut/issues/2) |
| TC-FR05-06 | negative | HW02 (exploratory) | API tìm kiếm lỗi mạng: có thông báo lỗi, không hiện empty state | ✘ | ✘ | ✘ | FAIL | [#3](https://github.com/minhthang2k5/eshop-sut/issues/3) |
| TC-FR05-07 | edge | HW02 (exploratory) | Bản ghi thiếu imageUrl: UI không vỡ, bỏ qua bản ghi hoặc có ảnh thay thế | ✘ | ✘ | ✘ | FAIL | [#5](https://github.com/minhthang2k5/eshop-sut/issues/5) |
| TC-FR05-09 | negative | HW04 (exploratory) | Từ khóa có dấu nháy đơn không làm lộ lỗi kỹ thuật | ✘ | ✘ | ✘ |  | [#22](https://github.com/minhthang2k5/eshop-sut/issues/22) |
| BVA-FR05-02 | edge | HW02 | Biên len(q) = 1: fixture 1 sản phẩm 'a', tìm 'a' ra đúng 1 thẻ | ✔ | ✔ | ✔ | PASS |  |
| BVA-FR05-03 | edge | HW02 | Biên len(q) = 2: fixture 1 sản phẩm 'ab', tìm 'ab' ra đúng 1 thẻ | ✔ | ✔ | ✔ | PASS |  |
| BVA-FR05-05 | edge | HW02 | Biên \|R\| = 1: thẻ duy nhất có ảnh, alt, tên, giá đúng định dạng | ✘ | ✘ | ✘ | FAIL | [#4](https://github.com/minhthang2k5/eshop-sut/issues/4) |
| BVA-FR05-06 | edge | HW02 | Biên \|R\| = 2: hai sản phẩm cùng tên 'a' ra đúng 2 thẻ đúng định dạng | ✘ | ✘ | ✘ | FAIL | [#4](https://github.com/minhthang2k5/eshop-sut/issues/4) |
<!-- /GEN:cases-fr05 -->

#### FR-07 — Giỏ hàng

<!-- GEN:cases-fr07 -->
| Test ID | Loại | Nguồn | Mô tả | Chromium | Firefox | WebKit | HW02 | Issue |
|---|---|---|---|:-:|:-:|:-:|---|---|
| TC-FR07-01 | positive | HW02 | Giỏ trống có hình minh họa và thông báo rõ ràng | ✘ | ✘ | ✘ | FAIL | [#6](https://github.com/minhthang2k5/eshop-sut/issues/6) |
| BVA-FR07-06 | edge | HW02 | Biên D = 0: empty state | ✘ | ✘ | ✘ | FAIL | [#6](https://github.com/minhthang2k5/eshop-sut/issues/6) |
| TC-FR07-02 | positive | HW02 | Thêm A (q = 1) từ trang chi tiết, rồi bấm + và - | ✘ | ✘ | ✘ | FAIL | [#8](https://github.com/minhthang2k5/eshop-sut/issues/8) |
| BVA-FR07-02 | edge | HW02 | Biên q = 1 (LB): thêm một lần được một dòng A | ✘ | ✘ | ✘ | FAIL | [#10](https://github.com/minhthang2k5/eshop-sut/issues/10) |
| BVA-FR07-03 | edge | HW02 | Biên q = 2 (LB+1) | ✘ | ✘ | ✘ | FAIL | [#10](https://github.com/minhthang2k5/eshop-sut/issues/10) |
| BVA-FR07-04 | edge | HW02 | Giá trị danh nghĩa q = 10 | ✘ | ✘ | ✘ | FAIL | [#10](https://github.com/minhthang2k5/eshop-sut/issues/10) |
| BVA-FR07-05 | edge | HW02 | Dữ liệu cực trị q = 10.000 | ✘ | ✘ | ✘ | FAIL | [#10](https://github.com/minhthang2k5/eshop-sut/issues/10) |
| TC-FR07-04 | negative | HW02 | Số lượng 0 bị từ chối | ✘ | ✘ | ✘ | FAIL | [#9](https://github.com/minhthang2k5/eshop-sut/issues/9) |
| TC-FR07-05 | negative | HW02 | Số lượng không nguyên 1.5 bị từ chối | ✘ | ✘ | ✘ | FAIL | [#9](https://github.com/minhthang2k5/eshop-sut/issues/9) |
| BVA-FR07-01 | edge | HW02 | Biên q = 0 (LB-1) bị từ chối | ✘ | ✘ | ✘ | FAIL | [#9](https://github.com/minhthang2k5/eshop-sut/issues/9) |
| TC-FR07-03 | positive | HW02 | Thêm lại cùng sản phẩm thì tăng số lượng, không tạo dòng mới | ✘ | ✘ | ✘ | FAIL | [#7](https://github.com/minhthang2k5/eshop-sut/issues/7) |
| BVA-FR07-07 | edge | HW02 | Biên D = 1: một dòng, đủ 5 cột, Tổng cộng 10.000 ₫ | ✘ | ✘ | ✘ | FAIL | [#8](https://github.com/minhthang2k5/eshop-sut/issues/8) |
| BVA-FR07-08 | edge | HW02 | D = 2: hai dòng, Tổng cộng 30.000 ₫ | ✘ | ✘ | ✘ | FAIL | [#8](https://github.com/minhthang2k5/eshop-sut/issues/8) |
| TC-FR07-06 | positive | HW02 | Xóa A rồi hủy dialog: giỏ giữ nguyên | ✘ | ✘ | ✘ | FAIL | [#10](https://github.com/minhthang2k5/eshop-sut/issues/10) |
| TC-FR07-07 | positive | HW02 | Xóa A rồi xác nhận: giỏ chuyển sang empty state | ✘ | ✘ | ✘ | FAIL | [#10](https://github.com/minhthang2k5/eshop-sut/issues/10) |
| TC-FR07-11 | positive | HW04 | Từ [A, B] xóa A: chỉ còn B, tổng 20.000 ₫ | ✔ | ✔ | ✔ |  |  |
| TC-FR07-08 | positive | HW02 | Tiếp tục mua sắm quay về trang chủ | ✔ | ✔ | ✔ | PASS |  |
| TC-FR07-09 | negative | HW04 | API giỏ hàng từ chối request không có token hoặc token sai | ✔ | ✔ | ✔ |  |  |
| TC-FR07-10 | edge | HW04 (exploratory) | POST /api/cart cùng sản phẩm hai lần được gộp thành số lượng 2 | ✘ | ✘ | ✘ |  | [#48](https://github.com/minhthang2k5/eshop-sut/issues/48) |
<!-- /GEN:cases-fr07 -->

#### FR-19 — Quản lý người dùng (Admin)

<!-- GEN:cases-fr19 -->
| Test ID | Loại | Nguồn | Mô tả | Chromium | Firefox | WebKit | HW02 | Issue |
|---|---|---|---|:-:|:-:|:-:|---|---|
| TC-FR19-01 | positive | HW02 | Danh sách đủ user, không lộ mật khẩu, đạt các checkpoint giao diện FR-21 | ✘ | ✘ | ✘ | FAIL | [#11](https://github.com/minhthang2k5/eshop-sut/issues/11) |
| TC-FR19-02 | positive | HW02 | Chỉ có Admin (K = 0): đúng một dòng Admin | ✔ | ✔ | ✔ | PASS |  |
| BVA-FR19-01 | edge | HW02 | Biên K = 0 (LB): 1 dòng | ✔ | ✔ | ✔ | PASS |  |
| BVA-FR19-02 | edge | HW02 | Biên K = 1 (LB+1): 2 dòng | ✔ | ✔ | ✔ | PASS |  |
| BVA-FR19-03 | edge | HW02 | K = 2: 3 dòng | ✔ | ✔ | ✔ | PASS |  |
| BVA-FR19-04 | edge | HW02 | Giá trị danh nghĩa K = 10: 11 dòng | ✔ | ✔ | ✔ | PASS |  |
| BVA-FR19-05 | edge | HW02 | Dữ liệu cực trị K = 1.000: 1.001 dòng | ✔ | ✔ | ✔ | PASS |  |
| BVA-FR19-06 | edge | HW02 | Biên H = 1: trang có đúng một thẻ h1 | ✔ | ✔ | ✔ | PASS |  |
| BVA-FR19-07 | edge | HW02 | Biên P = 0: không lộ trường hay giá trị mật khẩu | ✔ | ✔ | ✔ | PASS |  |
| TC-FR19-09 | negative | HW02 | Email chứa markup được hiển thị như chữ, không chạy script | ✔ | ✔ | ✔ | PASS |  |
| TC-FR19-03 | positive | HW02 | Xóa U1: chỉ U1 biến mất, còn Admin và U2 | ✔ | ✔ | ✔ | PASS |  |
| TC-FR19-13 | positive | HW04 | Xóa U1, tải lại trang: U1 vẫn không còn và không đăng nhập được | ✔ | ✔ | ✔ |  |  |
| TC-FR19-15 | negative | HW04 | Bấm Xóa trên dòng của chính Admin: Admin không bị xóa | ✘ | ✘ | ✘ |  | [#12](https://github.com/minhthang2k5/eshop-sut/issues/12) |
| TC-FR19-04 | negative | HW02 | Admin gọi DELETE chính mình bị từ chối, Admin vẫn còn | ✘ | ✘ | ✘ | FAIL | [#12](https://github.com/minhthang2k5/eshop-sut/issues/12) |
| TC-FR19-05 | negative | HW02 | Token role user gọi GET danh sách bị từ chối | ✘ | ✘ | ✘ | FAIL | [#13](https://github.com/minhthang2k5/eshop-sut/issues/13) |
| TC-FR19-06 | negative | HW02 | Token role user gọi DELETE bị từ chối, dữ liệu không đổi | ✘ | ✘ | ✘ | FAIL | [#13](https://github.com/minhthang2k5/eshop-sut/issues/13) |
| TC-FR19-07 | negative | HW02 | Thiếu token gọi GET danh sách bị từ chối | ✔ | ✔ | ✔ | PASS |  |
| TC-FR19-08 | negative | HW02 | Token sai gọi DELETE bị từ chối, U1 vẫn còn | ✔ | ✔ | ✔ | PASS |  |
| TC-FR19-10 | negative | HW02 (exploratory) | Xóa ID không tồn tại: không xóa nhầm, không báo thành công sai | ✘ | ✘ | ✘ | FAIL | [#15](https://github.com/minhthang2k5/eshop-sut/issues/15) |
| TC-FR19-11 | negative | HW02 (exploratory) | Lỗi DB khi tải danh sách: UI không vỡ và có thông báo lỗi | ✘ | ✘ | ✘ | FAIL | [#14](https://github.com/minhthang2k5/eshop-sut/issues/14) |
| TC-FR19-12 | negative | HW02 (exploratory) | Lỗi DB khi xóa: U1 còn nguyên và UI báo lỗi | ✘ | ✘ | ✘ | FAIL | [#15](https://github.com/minhthang2k5/eshop-sut/issues/15) |
| TC-FR19-14 | negative | HW04 | Token role user không vào được phân hệ Admin | ✘ | ✘ | ✘ |  | [#13](https://github.com/minhthang2k5/eshop-sut/issues/13) |
<!-- /GEN:cases-fr19 -->

Chi tiết phân loại từng case fail theo bug nằm ở [`Bug_Report.md`](Bug_Report.md) và mục 2 của mỗi file review.

## 4. Review script do AI sinh (gap analysis)

Bản AI sinh nguyên gốc được lưu ở `review/ai-draft-fr05/`, `ai-draft-fr07/`, `ai-draft-fr19/`. Bản sau sửa nằm ở `automation/`. Chi tiết đầy đủ (bản AI sinh, hậu quả, cách sửa, vì sao AI sai) ở:
[`review/FR-05_ai_review.md`](review/FR-05_ai_review.md) · [`review/FR-07_ai_review.md`](review/FR-07_ai_review.md) · [`review/FR-19_ai_review.md`](review/FR-19_ai_review.md).

### 4.1 Tổng quan

| Tính năng | Có dùng skill? | Lỗi AI phải sửa | Lỗi làm sai kết luận cấp case | Sinh viên tự review thêm |
|---|---|---:|---|---:|
| FR-05 | Không | 6 | 3 (timeout, Firefox pass sai, Firefox fail do cache 304) | 3 |
| FR-07 | Không | 4 | 3 (3 case pass sai, 2 case timeout, 4 case WebKit strict mode) | 3 |
| FR-19 | **Có** | 2 | **0** (cả 2 chỉ sai ở assertion con) | 3 (2 sửa, 1 giữ có lý do) |

### 4.2 Lỗi AI theo nhóm đề bài nêu

| Nhóm (theo đề) | Lỗi cụ thể | Tính năng | Phát hiện bằng |
|---|---|---|---|
| **Flaky / wait không ổn định** | Soft assertion có retry 7 s cho dữ liệu tĩnh → timeout 30 s, kiểm tra cuối không bao giờ chạy | FR-05 #1, #6; FR-07 #2 | Thời gian chạy; cờ CHẬM của `summarize.mjs` |
| | Poll `naturalWidth` thay vì chờ sự kiện `load`/`error` của ảnh | FR-05 #2 | Đọc code |
| | Coi "URL đã đổi" là "trang SPA đã sẵn sàng" → assertion phủ định **pass sai** (3 case) | FR-07 #1 | So với HW02 (HW02 FAIL, bản AI PASS) |
| | Assertion dương `toBeVisible()` pass ở khung hình đầu, trước khi trang sập trắng → **pass sai** một assertion con | FR-19 #2 | So lý do fail với Actual Output HW02 |
| **Selector / thao tác dễ vỡ** | `fill()` không kích hoạt `onChange` của React trên Firefox → tìm với từ khóa rỗng, TC-FR05-09 **pass sai** | FR-05 #5 | So giữa 3 trình duyệt |
| | Locator `h1` khớp cả trang cũ khi chuyển trang → strict mode violation chỉ trên WebKit | FR-07 #4 | So giữa 3 trình duyệt |
| **Assertion yếu / sai oracle** | Route chặn request không được kiểm chứng đã bắt được request | FR-05 #3 | Đọc code |
| | Chữ "Đã thêm" trên chính nút bị tính là toast phản hồi | FR-07 #3 | Đọc đặc tả (yêu cầu toast/badge) |
| | So tab order bằng tọa độ pixel → nút cao hơn checkbox bị coi là "đi lên" (fail sai) | FR-19 #1 | So lý do fail với HW02 |
| **Khác biệt trình duyệt** | Firefox giữ HTTP cache giữa các test → response 304 không có body | FR-05 #4 | Chạy Firefox |

### 4.3 Vì sao AI bỏ sót

- **Áp dụng best practice máy móc.** "Web-first assertion có retry" đúng cho phần tử đang thay đổi, nhưng sai cho dữ liệu tĩnh và cho câu hỏi "trạng thái cuối có còn đúng không". Lỗi này lặp lại ở FR-07 dù đã sửa ở FR-05: AI không tự mang bài học sang tính năng mới.
- **Không suy luận về thời gian trong SPA.** AI có đủ thông tin (HW02 ghi "trang trắng"; mã nguồn cho thấy dữ liệu tải trong `useEffect`), nhưng vẫn đặt assertion ngay sau `goto()`, như thể trang là một bức ảnh tĩnh.
- **Chỉ kiểm tra kết quả cuối, không kiểm tra điều kiện tiên quyết.** AI không kiểm chứng rằng input đã thật sự đi tới API, hay route đã thật sự chặn được request. Nhờ vậy một số test fail đúng nhưng vì lý do sai, hoặc pass lặng lẽ.
- **Đặc điểm môi trường.** Cache của Firefox qua channel `moz-firefox` và tốc độ chuyển trang của WebKit chỉ lộ ra khi chạy đủ 3 trình duyệt. Bản nháp chỉ được chạy thử trên Chromium.
- **Prompt.** Prompt không nói trước rằng nhiều assertion sẽ fail do bug thật, nên AI tối ưu cho trường hợp pass (retry dài, không giới hạn thời gian chờ).

### 4.4 Sinh viên tự review

Sau khi sửa lỗi AI, sinh viên đọc lại cả 3 spec và sửa thêm 8 điểm, giữ nguyên có lý do 1 điểm. Mỗi chỗ sửa có commit riêng. Một lần sửa (FR-07 #2) tự tạo lỗi mới, và lỗi đó được phát hiện, sửa ở FR-07 #3.

| Tính năng | Phát hiện | Commit |
|---|---|---|
| FR-05 | Giá lấy bằng `card.locator('p').first()` (phụ thuộc tag và thứ tự) → tìm theo chữ chứa đúng số tiền API trả về | `96f0c7e` |
| FR-05 | Nhóm từ khóa rỗng: assertion phủ định chạy ngay sau khi bấm Tìm (P2) → neo vào response hoặc cửa sổ quan sát lấy từ JSON | `96f0c7e` |
| FR-05 | API lỗi: chờ response luôn là null → chờ sự kiện `requestfailed` của đúng request | `96f0c7e` |
| FR-07 | `continueShopping.first()` che việc khớp nhiều nút → yêu cầu đúng 1 nút rồi mới bấm | `a9621b8` |
| FR-07 | Chờ toast sau khi bấm, timeout 3 s viết cứng → theo dõi từ trước khi bấm, timeout trong JSON | `a9621b8` |
| FR-07 | Lần sửa trên coi badge có sẵn là "đã có phản hồi" → badge chỉ tính khi chữ đổi sau khi bấm | `7f45016` |
| FR-19 | `networkidle` → neo vào response API danh sách user rồi chờ trang phản ứng | `77afc4d` |
| FR-19 | `.catch(() => null)` nuốt lỗi chờ → ghi response từ trước khi mở trang, bảng phải render đủ dòng | `77afc4d` |
| FR-19 | Tab order chỉ kiểm tra trong bảng | Giữ nguyên: phạm vi HW02 đã chấm |

## 5. Agent Skill

Hai skill nộp kèm trong [`skills/`](skills/README.md), bản đang dùng nằm ở `.claude/skills/`:

- **`playwright-feature-automation`:**
  - Quy trình 5 bước, 2 điểm dừng chờ duyệt.
  - `references/pitfalls.md`: **12 mẫu lỗi** AI đã mắc. P1–P10 rút từ FR-05/FR-07, P11–P12 từ FR-19. Mỗi mẫu có dấu hiệu nhận biết, cách sửa và bảng rà soát trước khi chạy.
  - Template cho thiết kế, dữ liệu, spec, review.
  - `scripts/summarize.mjs`: tóm tắt 3 trình duyệt và gắn cờ **LỆCH-HW02**, **KHÁC-TRÌNH-DUYỆT**, **CHẬM**, **HARNESS**.
- **`ai-audit-log`:** hook `UserPromptSubmit` và `Stop` tự ghi prompt nguyên văn, output, công cụ và thời gian vào `ai-audit/`.

**Bằng chứng skill có tác dụng:**
- Lần chạy đầu của `summarize.mjs` bắt được lỗi P1 còn sót ở FR-05 (TC-FR05-03 chạy 22 s).
- FR-19, tính năng đầu tiên làm với skill, có 7 mẫu lỗi đã biết được chặn ngay từ bản nháp. Chỉ còn 2 lỗi mới, và cả hai đã được bổ sung vào skill.

**Video demo skill trên một tính năng trọn vẹn:** https://youtu.be/aMrJyrehb7M

## 6. Giới hạn

- **"Toàn bộ giao diện tiếng Việt" (FR-21):** chỉ dò được danh sách nhãn tiếng Anh đã biết trong JSON; nhãn tiếng Anh mới sẽ không bị phát hiện.
- **Tab order:** chỉ kiểm tra trong bảng người dùng (FR-19), không kiểm tra toàn trang.
- **TC-FR07-02:** SUT bỏ qua lần bấm "Thêm vào giỏ" đầu tiên (#10), nên test dừng ở bước kiểm tra dòng A và không tới được bước bấm `+/-`. Nút `+/-` chỉ được kiểm tra gián tiếp ở BVA-FR07-07/08.
- **Regex trạng thái** (empty state, lỗi, loading) được nới rộng vì đặc tả không quy định câu chữ.
- **Ảnh seed tải từ `placehold.co`:** khi máy không có mạng, kiểm tra ảnh của TC-FR05-01 fail vì lý do môi trường.
- **Lỗi DB thật** (đổi tên bảng, trigger) tác động trực tiếp lên `backend/database.sqlite`. Nếu lượt chạy bị ngắt giữa chừng, cần khởi động lại backend để seed lại.
- **WebKit** là engine WebKit do Playwright build cho Windows, không phải Safari trên macOS.

## 7. Tài liệu liên quan

| Tài liệu | Đường dẫn |
|---|---|
| README, bảng tự đánh giá, test summary | [`README.md`](README.md) |
| Bug report | [`Bug_Report.md`](Bug_Report.md) |
| AI Critique | [`AI_Critique.md`](AI_Critique.md) |
| AI Audit Report | [`AI_Audit_Report.md`](AI_Audit_Report.md), log đầy đủ ở [`ai-audit/AI_Audit_Log.md`](ai-audit/AI_Audit_Log.md) |
| Báo cáo HTML | `automation/reports/<fr>-<browser>/index.html`, tổng hợp ở `automation/reports/summary.md` |
| Git commit log | [`GIT_COMMIT_LOG.txt`](GIT_COMMIT_LOG.txt) |
| Video demo automation (Task 2) | https://youtu.be/MM4ysT7P_n0 |
| Video demo Agent Skill | https://youtu.be/aMrJyrehb7M |
