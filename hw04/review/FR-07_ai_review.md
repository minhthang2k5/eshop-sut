# FR-07: Review script do AI sinh

- **Bản AI sinh nguyên gốc:** [`ai-draft-fr07/`](ai-draft-fr07/) (spec, Page Object `CartPage`/`ProductDetailPage`, dữ liệu JSON), chép lại ngay sau khi sinh, trước khi chạy.
- **Bản sau review:** `automation/tests/fr07-cart.spec.ts`, `automation/pages/CartPage.ts`, `automation/pages/ProductDetailPage.ts`, `automation/pages/HomePage.ts` (thêm `card`, `addToCartFromHome`, `openDetail`).
- **Công cụ AI:** Claude Code (claude-opus-5-5). Toàn bộ prompt/output nằm trong `ai-audit/AI_Audit_Log.md`.

> Mục 1 là những lỗi phát hiện được khi **chạy** bản nháp và đọc kết quả (AI tự review dưới sự giám sát của sinh viên).
> Mục 4 dành cho **sinh viên** ghi thêm những gì tự phát hiện khi đọc code.

## 1. Lỗi trong bản AI sinh và cách sửa

| # | Nhóm lỗi (theo đề) | Bản AI sinh | Hậu quả khi chạy | Cách sửa | Vì sao AI sinh sai |
|---|---|---|---|---|---|
| 1 | Assertion yếu gây **pass sai** / wait không ổn định | `CartPage.open()` bấm link "Giỏ hàng" rồi chỉ `waitForURL('**/cart')`. Ngay sau đó test số lượng sai kiểm tra `expect(cart.row('A')).toHaveCount(0)`. | TC-FR07-04, TC-FR07-05, BVA-FR07-01 **pass sai** trên Chromium. React Router đổi URL trước khi render trang giỏ, nên assertion phủ định chạy trên trang chi tiết (chưa có bảng) và thỏa ngay lần kiểm tra đầu. Thử tay bằng script dò: SUT **có** thêm dòng `A`, số lượng 0, thành tiền `0 ₫`, đúng như HW02 ghi nhận. | `open()` chờ thêm đến khi bảng giỏ **hoặc** empty state hiển thị. Sau khi sửa, cả 3 case fail đúng với Issue #9. | AI coi "URL đã đổi" là "trang đã sẵn sàng", vốn đúng với ứng dụng nhiều trang nhưng sai với SPA. Assertion phủ định (`toHaveCount(0)`, `toBeHidden`) không có điểm neo dương nên không bao giờ chờ. Kết quả pass trái với HW02 là dấu hiệu để nghi ngờ. |
| 2 | Wait không ổn định / timeout | `expectCartLayout` và test giỏ trống dùng `expect.soft(locator).toBeVisible()`/`toHaveText()` có retry 7 s cho từng yêu cầu bố cục (breadcrumb, `<h1>`, nút `+/-`, hình minh họa, nhãn "Tổng cộng"). | SUT thiếu hầu hết các yêu cầu này, nên mỗi lần kiểm tra chờ đủ 7 s. BVA-FR07-07/08 chạy **31 s**, vượt timeout 30 s của test; giỏ trống mất 23 s. | Trang giỏ là dữ liệu tĩnh sau khi `open()` trả về, nên đọc giá trị **một lần** (`count()`, `textContent()`, `allTextContents()`) và so sánh không retry bằng `expect.soft(value)`. BVA-FR07-07/08 còn khoảng 1,2 s. Riêng phản hồi sau khi thêm (toast thoáng qua) vẫn chờ có retry nhưng giới hạn 3 s. | Lặp lại đúng lỗi #1 của FR-05: AI áp dụng máy móc "web-first assertion" cho mọi kiểm tra. Bài học từ FR-05 chưa được AI tự chuyển sang tính năng mới; sinh viên phải nhắc lại. |
| 3 | Assertion sai oracle | `feedback()` coi bất kỳ chữ "Đã thêm" nào là phản hồi trực quan. | Ở các case bấm hai lần, chính **nhãn nút** "Thêm vào giỏ hàng" đổi thành "Đã thêm" sẽ khớp. Test sẽ ghi nhận SUT có phản hồi, trong khi FR-06/FR-24 yêu cầu **toast hoặc badge**. | Loại phần tử `button` khỏi phần so khớp chữ; chấp nhận `role="status"`/`alert`, chữ ngoài nút, hoặc badge số trên link Giỏ hàng. | AI so khớp theo câu chữ mà không đối chiếu với **dạng** phản hồi đặc tả yêu cầu. |
| 4 | Đặc thù trình duyệt / wait không ổn định | `HomePage.openDetail()` chỉ bấm "Xem chi tiết". Test kiểm tra ngay `getByRole('main').getByRole('heading', { level: 1 })`. | Chỉ trên **WebKit**: assertion chạy khi trang chủ còn hiển thị. Trang chủ có 2 thẻ `<h1>` (bug #4) nên Playwright báo **strict mode violation** và fail ngay ở bước chuẩn bị (TC-FR07-02, BVA-FR07-03/04/05), che mất lỗi thật cần kiểm tra. Chromium và Firefox chuyển trang nhanh hơn nên không lộ. | `openDetail()` chờ URL `/product/<id>` và ô số lượng hiển thị. Sau khi sửa, cả 3 trình duyệt cho cùng kết quả. | Cùng gốc với lỗi 1 (không chờ SPA render). Lỗi chỉ lộ khi chạy đủ 3 trình duyệt, đúng lý do đề yêu cầu chạy cross-browser. |

**Quyết định thiết kế giữ nguyên (không phải lỗi):** các case số lượng sai bấm "Thêm vào giỏ hàng" **hai lần** (lấy từ `clicks` trong JSON). SUT bỏ qua lần bấm đầu (bug #10); nếu chỉ bấm một lần, không có gì được thêm và test sẽ pass sai. Đây là quyết định có chủ đích ở bước thiết kế, ghi trong `design/FR-07_test_design.md`.

**Kết quả cuối (17/11/2026, Run by 23120354):**

| Lượt | Bản AI sinh | Sau sửa lỗi 1–3 | Sau sửa lỗi 4 |
|---|---|---|---|
| Chromium | 6 pass / 13 fail (3 pass sai; BVA-FR07-07/08 timeout) | 3 pass / 16 fail | 3 pass / 16 fail (07:29:30Z) |
| Firefox | chưa chạy | 3 pass / 16 fail | 3 pass / 16 fail (07:31:53Z) |
| WebKit | chưa chạy | 3 pass / 16 fail, 4 case fail vì strict mode | 3 pass / 16 fail (07:35:27Z) |

Ba case pass: TC-FR07-08 (giống PASS duy nhất của HW02), TC-FR07-09 và TC-FR07-11 (case mới HW04), đúng như dự đoán trong thiết kế.

## 2. Phân loại các case fail sau khi sửa

| Test ID | Lỗi báo cáo | Kết luận | Bug / Issue |
|---|---|---|---|
| TC-FR07-01, BVA-FR07-06 | Giỏ trống không có hình minh họa; không có `<h1>`; không có breadcrumb | Lỗi SUT | #6 (hình minh họa); `<h1>`/breadcrumb thuộc #8 |
| TC-FR07-02, BVA-FR07-02…05 | Bấm "Thêm vào giỏ hàng" một lần không thêm gì; không có toast/badge | Lỗi SUT | #10 |
| TC-FR07-04, TC-FR07-05, BVA-FR07-01 | Số lượng `0`/`1.5` vẫn được thêm vào giỏ | Lỗi SUT | #9 |
| TC-FR07-03 | Thêm lại A tạo 2 dòng | Lỗi SUT | #7 |
| BVA-FR07-07, BVA-FR07-08 | Cột "Giá" thay vì "Đơn giá"; nhãn "Tổng tạm tính"; không có `<h1>`, breadcrumb, badge, nút `+/-` | Lỗi SUT | #8 |
| TC-FR07-06 | Không có dialog; bấm Xóa là mất dòng ngay nên không hủy được | Lỗi SUT | #10 |
| TC-FR07-07 | Xóa được nhưng không có dialog xác nhận | Lỗi SUT | #10 |
| TC-FR07-10 | API `POST /api/cart` hai lần tạo 2 phần tử, không gộp | Lỗi SUT (exploratory) | #48 (mới, HW04) |

## 3. Điểm còn yếu, chưa sửa (sinh viên cân nhắc)

- **TC-FR07-02:** vì lần bấm đầu không thêm gì (bug #10), test dừng ở bước kiểm tra dòng A và **không bao giờ tới** bước bấm `+/-`. Phần `+/-` chỉ được kiểm tra gián tiếp qua BVA-FR07-07/08 (nút có tồn tại hay không).
- **TC-FR07-04 và BVA-FR07-01** có cùng dữ liệu (`q = 0`). Giữ cả hai để truy vết đúng mã HW02, nhưng về thực thi là trùng.
- **Breadcrumb và badge:** đặc tả không nói cấu trúc, locator nhận `nav[aria-label*=breadcrumb]` hoặc chữ "Trang chủ ›"; badge chỉ cần có chữ số trong link Giỏ hàng. Nếu SUT làm breadcrumb theo cách khác, test có thể báo thiếu sai.
- **Locator cột theo thứ tự** (`cell(name, 2)` là cột Số lượng): phụ thuộc thứ tự cột của đặc tả. Nếu SUT đổi thứ tự cột, lỗi sẽ hiện ở cột sai thay vì báo thiếu cột.
- **Fixture DB thay bảng `products`:** nếu lượt chạy bị ngắt giữa chừng, dữ liệu có thể chưa khôi phục; khởi động lại backend sẽ seed lại.

## 4. Sinh viên tự review (điền thêm)

| # | Phát hiện | Đã sửa? | Ghi chú |
|---|---|---|---|
| 1 | TC-FR07-08: `continueShopping.first()` che việc locator có thể khớp nhiều nút, không biết đang bấm nút nào. | Có (a9621b8) | Chờ empty state, yêu cầu đúng một nút "Tiếp tục mua sắm" (R4) rồi bấm không qua `.first()`. Giỏ trống của SUT chỉ có một link nên test vẫn PASS như HW02. |
| 2 | Phản hồi sau khi thêm: chỉ bắt đầu chờ sau khi bấm xong, timeout 3 s viết cứng. Toast chậm bị báo thiếu, toast ngắn có thể biến mất trước khi kiểm tra. | Có (a9621b8) | Kiểm tra chưa có phản hồi trước khi bấm (tránh phần tử có sẵn làm pass sai), bắt đầu theo dõi trước khi bấm, timeout `feedbackTimeoutMs` lấy từ JSON. Giữ `.first()` có chủ đích vì toast và badge có thể cùng hiện. |
| 3 | Lần sửa ở dòng 2 tạo lỗi mới: điều kiện "chưa có phản hồi" là `expect` cứng và tính cả badge số trên link Giỏ hàng. Nếu SUT hiện sẵn "Giỏ hàng (0)", test dừng trước khi thêm hàng (fail sai). SUT hiện tại không có badge nên chưa lộ. | Có (commit này) | `ProductDetailPage`: tách `transientFeedback()` (toast/alert/chữ) và `feedbackSince()` (badge chỉ tính khi chữ đổi so với trước khi bấm). Điều kiện tiên quyết chỉ áp cho toast/alert/chữ. Chạy lại 3 trình duyệt: vẫn 3 pass / 16 fail, cùng lý do. |
