# HW04 — Bug Report

- **Sinh viên:** Trịnh Hồ Minh Thắng — 23120354
- **Nguồn phát hiện:** các assertion fail trong bộ automation HW04, chạy trên Chromium, Firefox và WebKit (Run by 23120354).
- **GitHub Issues:** https://github.com/minhthang2k5/eshop-sut/issues
- **Ảnh bằng chứng:**
  - Ảnh chụp màn hình lúc fail (screenshot, video, trace) nằm trong báo cáo HTML của từng lượt chạy: `automation/reports/<fr>-<browser>/index.html`.
  - Ảnh chạy tay từ HW02 nằm ở `design/evidence-hw02/`.
  - Ảnh chụp trang GitHub Issues nằm ở `bug-evidence/github-issues/`.

## 1. Tổng hợp

| Tính năng | Issue liên quan | Issue mới tạo ở HW04 | Case fail do bug |
|---|---|---|---:|
| FR-05 | #1, #2, #3, #4, #5, #22, #47 | #47 (và comment bằng chứng mới vào #22) | 15 |
| FR-07 | #6, #7, #8, #9, #10, #48 | #48 | 16 |
| FR-19 | #11, #12, #13, #14, #15 | — | 9 |
| **Tổng** | **18 Issue** | **2 Issue mới + 1 comment** | **40** |

- **Issue #1–#15** được tạo ở HW02 khi chạy tay.
- **Issue #22** được tạo ở HW03. HW04 tái hiện lại bug này bằng automation.
- **Issue #47, #48** là bug mới, do các case bổ sung ở HW04 phát hiện.
- Mỗi case fail ở cả 3 trình duyệt và cùng lý do, nên kết quả không phụ thuộc trình duyệt.

**Phân loại oracle:**
- **Bug theo đặc tả:** vi phạm câu chữ trong `README.md` (FR-xx, FR-21…24) hoặc `api_specification.md`.
- **Exploratory:** kỳ vọng do người kiểm thử bổ sung khi đặc tả không quy định. Test vẫn fail, nhưng không tính là vi phạm đặc tả đã xác nhận. Trong báo cáo HTML, các case này được gắn tag `@exploratory`.

## 2. FR-05 — Danh sách và tìm kiếm sản phẩm

| Issue | Tiêu đề | Phân loại | Test case fail | Actual (từ báo cáo automation) | Expected |
|---|---|---|---|---|---|
| [#1](https://github.com/minhthang2k5/eshop-sut/issues/1) | Hiển thị từ khóa không an toàn / thiếu empty state | Đặc tả (FR-05) | TC-FR05-03, BVA-FR05-04, BVA-FR05-08, TC-FR05-08 | Tìm không có kết quả: không có empty state. Từ khóa `<b>ZZZ-no-match</b>` bị render thành thẻ HTML. | Empty state rõ ràng; từ khóa hiển thị nguyên văn dạng chữ. |
| [#2](https://github.com/minhthang2k5/eshop-sut/issues/2) | Không validate chuỗi rỗng/whitespace | Exploratory | TC-FR05-04, TC-FR05-05, BVA-FR05-01 | Không yêu cầu nhập từ khóa; vẫn gửi request `search=` rỗng. | Yêu cầu nhập từ khóa, không gửi request rỗng. |
| [#3](https://github.com/minhthang2k5/eshop-sut/issues/3) | Thiếu trạng thái lỗi tải dữ liệu | Exploratory | TC-FR05-06 | Request tìm kiếm thất bại nhưng không có thông báo lỗi. | Thông báo lỗi dễ hiểu, không thay bằng empty state. |
| [#4](https://github.com/minhthang2k5/eshop-sut/issues/4) | Sai định dạng và accessibility của thẻ sản phẩm | Đặc tả (FR-05, FR-21, FR-24) | TC-FR05-01, BVA-FR05-05, BVA-FR05-06, BVA-FR05-07 | Ảnh `alt=""`; giá dạng `30.000.000 VND`; trang chủ có 2 thẻ `<h1>`. | Alt mô tả sản phẩm; giá dạng `30.000.000 ₫`; đúng một `<h1>`. |
| [#5](https://github.com/minhthang2k5/eshop-sut/issues/5) | Dữ liệu thiếu `imageUrl` không có fallback | Exploratory | TC-FR05-07 | Thẻ sản phẩm thiếu ảnh không có `src` hay placeholder. | Ảnh thay thế hoặc placeholder. |
| [#22](https://github.com/minhthang2k5/eshop-sut/issues/22) | Tìm kiếm lộ lỗi SQL thô khi nhập dấu nháy đơn | Exploratory | TC-FR05-09 | `GET /api/products?search=o'` trả **HTTP 500**, body `Database Error … SQLITE_ERROR: unrecognized token`. | Không lỗi 5xx, không lộ chi tiết kỹ thuật. |
| [#47](https://github.com/minhthang2k5/eshop-sut/issues/47) | **Mới.** Tìm `%` trả về toàn bộ sản phẩm | Exploratory | TC-FR05-10 | `GET /api/products?search=%25` trả cả 5 sản phẩm seed. | `%` là ký tự thường: không khớp sản phẩm nào, hiện empty state. |

**Phát hiện chưa có Issue:** TC-FR05-01 báo `R5: phải có loading khi đang tải`, tức trang chủ Web không có chỉ báo đang tải khi request bị làm chậm. HW02 cũng đã ghi nhận ("Không thấy trạng thái loading khi tải") nhưng chưa tạo Issue riêng. Phát hiện này được ghi lại ở đây và trong `review/FR-05_ai_review.md`.

**Ghi chú về #22 và #47:** hai bug cùng gốc. Từ khóa tìm kiếm được ghép thẳng vào câu SQL `LIKE` mà không escape (`'` làm hỏng câu lệnh, `%` thành ký tự đại diện). Bằng chứng tái hiện bằng automation đã được thêm vào #22 dưới dạng comment.

## 3. FR-07 — Giỏ hàng

| Issue | Tiêu đề | Phân loại | Test case fail | Actual | Expected |
|---|---|---|---|---|---|
| [#6](https://github.com/minhthang2k5/eshop-sut/issues/6) | Giỏ hàng rỗng thiếu hình minh họa | Đặc tả (FR-07, FR-24) | TC-FR07-01, BVA-FR07-06 | Giỏ trống chỉ có câu thông báo và link; không có hình minh họa. Cũng thiếu `<h1>` và breadcrumb (cùng gốc với #8). | Empty state có hình minh họa, đúng một `<h1>`, có breadcrumb. |
| [#7](https://github.com/minhthang2k5/eshop-sut/issues/7) | Thêm lại sản phẩm tạo dòng giỏ hàng trùng | Đặc tả (FR-07 R2) | TC-FR07-03 | Thêm A lần hai tạo dòng A thứ hai. | Chỉ một dòng A, số lượng tăng. |
| [#8](https://github.com/minhthang2k5/eshop-sut/issues/8) | Giỏ hàng thiếu điều khiển và sai nhãn giao diện | Đặc tả (FR-07, FR-21, FR-23) | BVA-FR07-07, BVA-FR07-08 (và TC-FR07-02 khi kiểm tra bố cục) | Cột "Giá" thay vì "Đơn giá"; nhãn "Tổng tạm tính"; không có nút `+/-`, `<h1>`, breadcrumb, badge. | Đủ 5 cột đúng tên, "Tổng cộng", nút `+/-`, một `<h1>`, breadcrumb, badge số. |
| [#9](https://github.com/minhthang2k5/eshop-sut/issues/9) | Chấp nhận số lượng không hợp lệ | Đặc tả (FR-06) | TC-FR07-04, TC-FR07-05, BVA-FR07-01 | Số lượng `0` và `1.5` vẫn được thêm vào giỏ (dòng A, thành tiền `0 ₫`). | Không thêm; báo lỗi số lượng. |
| [#10](https://github.com/minhthang2k5/eshop-sut/issues/10) | Thêm giỏ không phản hồi và xóa không xác nhận | Đặc tả (FR-06, FR-07 R3, FR-24) | TC-FR07-02, BVA-FR07-02…05, TC-FR07-06, TC-FR07-07 | Lần bấm "Thêm vào giỏ hàng" đầu tiên không thêm gì; không có toast/badge trong 5 s. Bấm Xóa là mất dòng ngay, không có dialog nên không hủy được. | Thêm có phản hồi quan sát được; xóa có dialog xác nhận/hủy. |
| [#48](https://github.com/minhthang2k5/eshop-sut/issues/48) | **Mới.** API `POST /api/cart` không gộp sản phẩm trùng | Exploratory (mức API) | TC-FR07-10 | POST cùng sản phẩm id 101 hai lần → `GET /api/cart` trả 2 phần tử, mỗi phần tử `quantity: 1`. | Một phần tử id 101, `quantity: 2`. |

## 4. FR-19 — Quản lý người dùng (Admin)

| Issue | Tiêu đề | Phân loại | Test case fail | Actual | Expected |
|---|---|---|---|---|---|
| [#11](https://github.com/minhthang2k5/eshop-sut/issues/11) | Trang quản lý user còn nhãn tiếng Anh | Đặc tả (FR-21) | TC-FR19-01 | Còn "Dashboard", "Role", giá trị `admin`/`user`. | Giao diện tiếng Việt. |
| [#12](https://github.com/minhthang2k5/eshop-sut/issues/12) | Admin có thể tự xóa tài khoản đang đăng nhập | Đặc tả (FR-19 R4) | TC-FR19-04, TC-FR19-15 | API: Admin gọi `DELETE` chính mình → 200 và Admin bị xóa khỏi DB. UI: nút Xóa trên dòng Admin dùng được và xóa luôn Admin. | Bị từ chối; Admin vẫn còn. |
| [#13](https://github.com/minhthang2k5/eshop-sut/issues/13) | API Admin không kiểm tra role | Đặc tả (FR-12, FR-19) | TC-FR19-05, TC-FR19-06, TC-FR19-14 | Token role `user` gọi `GET`/`DELETE /api/admin/users` → 200, trả danh sách / xóa được. Đặt token `user` vào Admin FE → vào được phân hệ Admin và thấy bảng user. | 401/403; không vào được phân hệ Admin. |
| [#14](https://github.com/minhthang2k5/eshop-sut/issues/14) | Lỗi tải danh sách làm trang Admin trắng | Exploratory | TC-FR19-11 | Lỗi DB thật khi đọc bảng users → Admin FE trắng hoàn toàn, không có thông báo. | Giao diện không vỡ; có thông báo lỗi. |
| [#15](https://github.com/minhthang2k5/eshop-sut/issues/15) | DELETE trả thành công dù thao tác thất bại | Exploratory | TC-FR19-10, TC-FR19-12 | Xóa ID 999999 → `200 {"message":"User deleted"}`. DB từ chối xóa (trigger) → user còn nguyên nhưng UI không báo lỗi. | Không báo thành công sai; báo lỗi khi xóa thất bại. |

Hai case mới của FR-19 (TC-FR19-14, TC-FR19-15) fail là biểu hiện **ở giao diện** của bug #12 và #13 đã có, nên không tạo Issue mới.

## 5. Ảnh bằng chứng cho hai bug mới

Ảnh chụp ngày 18/11/2026 trên SUT chạy local:

**#47 — Tìm `%` trả về cả 5 sản phẩm.** Request `GET /api/products?search=%` trả HTTP 200.

![Bug #47](bug-evidence/bug-47-search-percent.png)

**#48 — `POST /api/cart` hai lần không gộp.** `GET /api/cart` trả 2 phần tử id 101, mỗi phần tử `quantity: 1`.

![Bug #48](bug-evidence/bug-48-cart-api-no-merge.png)

## 6. Ảnh chụp trang GitHub Issues

Ảnh chụp màn hình từng Issue trên GitHub (yêu cầu của đề) nằm trong `bug-evidence/github-issues/`, đặt tên theo số Issue (`issue-01.png` … `issue-48.png`).
