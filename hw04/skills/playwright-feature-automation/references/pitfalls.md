# Lỗi AI đã mắc khi sinh script Playwright (FR-05, FR-07)

Mỗi lỗi ghi: dấu hiệu khi chạy, cách sửa, và gốc rễ. Nguồn chi tiết: `hw04/review/FR-05_ai_review.md`, `hw04/review/FR-07_ai_review.md`.

## Kiểm tra trước khi chạy (rà bản nháp theo bảng này)

| # | Câu hỏi | Nếu "có" thì |
|---|---|---|
| P1 | Có `expect.soft(locator).toBeVisible/toHaveText/toHaveAttribute` cho dữ liệu đã render xong không? | Đọc giá trị một lần, so bằng `expect.soft(value)` (P1) |
| P2 | Có assertion phủ định ngay sau một thao tác điều hướng/bấm nút không? | Neo vào một điều kiện dương trước (P2) |
| P3 | Có chỗ nào chỉ `waitForURL` hoặc chỉ `click` rồi kiểm tra trang mới không? | Chờ phần tử đặc trưng của trang mới (P3) |
| P4 | Có dùng `fill()` cho ô React (search, form) không? | Dùng cách gõ kích hoạt `onChange` + kiểm tra input đi tới request (P4) |
| P5 | Có đọc `response.json()` của API GET mà trình duyệt có thể cache không? | Fixture `freshApi` đã bỏ header điều kiện; route riêng phải `route.fallback()` (P5) |
| P6 | Có `page.route` mà không kiểm tra route đã bắt được request không? | Đếm số request bị chặn và assert > 0 (P6) |
| P7 | Có kiểm tra ảnh bằng poll `naturalWidth` không? | Chờ sự kiện `load`/`error` (P7) |
| P8 | Oracle có khớp **dạng** mà đặc tả yêu cầu không (toast vs. chữ trên nút, dialog vs. xóa ngay)? | Thu hẹp locator theo đúng dạng (P8) |
| P9 | Locator có thể khớp nhiều phần tử trên trang **trước** khi chuyển trang không (ví dụ `h1`)? | Chờ trang mới (P3) hoặc thu hẹp locator (P9) |
| P10 | Test có thay đổi dữ liệu dùng chung (DB, giỏ API trong RAM, user seed) không? | Dùng fixture có khôi phục, hoặc tài khoản/bản ghi riêng; kiểm tra điều kiện tiên quyết |

## P1. Soft assertion có retry cho dữ liệu tĩnh (FR-05 #1, FR-07 #2)
- **Dấu hiệu:** test chạy 20–30 s, "Test timeout"; các kiểm tra cuối test không bao giờ chạy. Mỗi yêu cầu SUT thiếu tốn đủ `expect.timeout` (7 s).
- **Sửa:** sau khi trang đã render xong (đã chờ điều kiện dương), đọc `count()`, `textContent()`, `getAttribute()`, `allTextContents()` một lần và so bằng `expect.soft(value).toBe/toMatch/toEqual`. Chỉ giữ retry cho phần tử **thoáng qua** (toast, loading) và đặt timeout ngắn (2–3 s).
- **Gốc rễ:** áp dụng máy móc "web-first assertion" là best practice cho phần tử đang thay đổi. Lỗi này **lặp lại** ở FR-07 dù đã sửa ở FR-05, tức AI không tự mang bài học sang tính năng mới.
- **Khi sửa:** tìm **mọi** chỗ cùng mẫu trong spec (`grep "expect.soft(.*).to(BeVisible|HaveText|ContainText|HaveCount|HaveAttribute)"`), không chỉ chỗ gây timeout. Ở FR-05, lần sửa đầu sót nhóm "không có kết quả" (22 s/case), về sau `summarize.mjs` mới bắt được bằng cờ CHẬM.

## P2. Assertion phủ định không có điểm neo → pass sai (FR-07 #1)
- **Dấu hiệu:** case pass trong khi HW02 ghi FAIL; test pass rất nhanh (< 1 s).
- **Ví dụ:** `await cart.open(); await expect(cart.row('A')).toHaveCount(0);` pass ngay vì trang giỏ chưa render.
- **Sửa:** trước assertion phủ định, chờ một điều kiện dương chứng tỏ trang/kết quả đã sẵn sàng (bảng hoặc empty state hiển thị, response đã về). Đặt việc chờ này trong Page Object (`open()`), không để từng test tự nhớ.

## P3. Coi "URL đã đổi" là "trang đã sẵn sàng" trong SPA (FR-07 #1, #4)
- **Dấu hiệu:** lỗi chỉ ở một trình duyệt; assertion chạy trên nội dung trang cũ.
- **Sửa:** sau `click` điều hướng: `waitForURL(...)` **và** `waitFor` phần tử đặc trưng của trang mới (ô nhập, bảng, heading có tên).

## P4. `fill()` không kích hoạt React `onChange` (FR-05 #5, Firefox BiDi)
- **Dấu hiệu:** chỉ Firefox pass/fail khác; request gửi đi mang giá trị rỗng/cũ; có case **pass sai**.
- **Sửa:** `fill(phần đầu)` + `pressSequentially(ký tự cuối)`, hoặc `clear()` + `pressSequentially(giá trị)` với chuỗi ngắn. Thêm **kiểm tra điều kiện tiên quyết**: giá trị trong request phải đúng bằng giá trị đã nhập; sai thì throw lỗi rõ ràng.

## P5. HTTP cache 304 trên Firefox (FR-05 #4)
- **Dấu hiệu:** chỉ Firefox: `Response body is unavailable for redirect responses`, `status 304`.
- **Sửa:** fixture tự động `freshApi` trong `fixtures/base.ts` bỏ `If-None-Match`/`If-Modified-Since` cho `/api/*`. Route trong test gọi `route.fallback()` (không `continue()`) để vẫn đi qua fixture.

## P6. Route không được kiểm chứng (FR-05 #3)
- **Dấu hiệu:** test "fail đúng" nhưng vì lý do sai (route không khớp query string).
- **Sửa:** dùng predicate `url.pathname === '/api/...'`, đếm số request đi qua route, `expect(count).toBeGreaterThan(0)`.

## P7. Poll `naturalWidth` để kiểm tra ảnh (FR-05 #2)
- **Sửa:** trong `evaluate`, trả `naturalWidth` nếu `complete`, ngược lại chờ `load` → `naturalWidth`, `error` → 0.

## P8. Oracle sai dạng (FR-07 #3)
- **Dấu hiệu:** assertion "có phản hồi" pass nhờ chính nhãn nút đổi chữ.
- **Sửa:** đọc kỹ đặc tả yêu cầu **dạng** gì (toast, badge, dialog, `role="alert"`), loại phần tử không đúng dạng (`.and(page.locator(':not(button)'))`).

## P9. Strict mode violation do trang cũ còn trên màn hình (FR-07 #4, WebKit)
- **Dấu hiệu:** `strict mode violation ... resolved to 2 elements`, fail ngay (không retry), chỉ ở một trình duyệt; che mất bug thật.
- **Sửa:** như P3; hoặc locator theo tên (`getByRole('heading', { name })`).

## P10. Test ảnh hưởng nhau qua dữ liệu dùng chung (thiết kế FR-07)
- **Ví dụ:** giỏ API lưu trong RAM theo user; đăng ký user mới làm lệch số user mà FR-19 và `global-setup` kiểm tra.
- **Sửa:** fixture có hàm khôi phục; tài khoản/bản ghi chỉ một test dùng; assert điều kiện tiên quyết ("giỏ đang rỗng", "user tồn tại") ở đầu test. Với thao tác xóa/sửa dữ liệu seed: tạo bản ghi riêng rồi xóa bản ghi đó, không đụng seed; backend seed lại mỗi lần khởi động.

## P11. So thứ tự bằng tọa độ pixel (FR-19 #1)
- **Dấu hiệu:** kiểm tra tab order/thứ tự hiển thị fail ở các phần tử cùng hàng nhưng khác chiều cao (nút cao hơn checkbox).
- **Sửa:** so theo vị trí logic (`rowIndex`/`cellIndex` của bảng, thứ tự trong DOM), không so `top/left` thô. Nếu bắt buộc dùng hình học thì so **tâm** phần tử và chấp nhận sai số theo chiều cao.

## P12. Assertion dương pass trên trạng thái thoáng qua (FR-19 #2)
- **Dấu hiệu:** báo cáo nói "vẫn hiển thị" trong khi người kiểm thử thấy trang trắng/đổi trạng thái ngay sau đó; lý do fail khác Actual Output của HW02.
- **Ví dụ:** `expect(heading).toBeVisible()` ngay sau `goto`, pass ở khung hình đầu, trước khi dữ liệu lỗi làm React sập.
- **Sửa:** khi điều cần kiểm tra là **trạng thái sau cùng**, chờ sự kiện kết thúc tải (response cụ thể, hoặc `waitForLoadState('networkidle')` nếu không có tín hiệu nào khác) rồi đọc một lần, không dùng assertion có retry.

## Cách phát hiện lỗi mới (đã hiệu quả ở FR-05/07/19)
1. **So với kết quả chạy tay HW02.** Lệch là cờ đỏ (P2, P4 phát hiện được nhờ đây).
2. **So giữa 3 trình duyệt.** Khác nhau là cờ đỏ (P4, P5, P9).
3. **Thời gian chạy.** > 20 s là cờ đỏ (P1).
4. **Script dò tạm** in ra trạng thái thật (giá trị input, nội dung `main`, request đã gửi) thay vì đoán.
5. **Đọc lý do fail, không chỉ kết luận pass/fail.** So từng lý do với cột Actual Output của HW02: case vẫn FAIL đúng nhưng một assertion con báo sai (P11, P12 ở FR-19) không bị `summarize.mjs` gắn cờ.
