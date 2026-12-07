# HW06 — Phạm vi kiểm thử API

## 1. Thông tin chung

- **Sinh viên:** Trịnh Hồ Minh Thắng — 23120354 — Nhóm 4
- **SUT:** backend REST API của EShop, `http://localhost:3000` (Node.js + Express + SQLite, `backend/server.js`)
- **Căn cứ đặc tả:** `api_specification.md` (endpoint), `README.md` (FR-05, FR-07, FR-12, FR-19 và SEC-01…SEC-07)
- **Header bắt buộc trên mọi request:** `X-Student-Id: 23120354` (gắn bằng pre-request script ở cấp collection)
- **Công cụ:** Postman + Newman (newman-reporter-htmlextra), GitHub Actions

## 2. Ba API được chọn (giữ nguyên các tính năng đã chọn ở HW02)

| # | Pool | FR (HW02) | API trong HW06 | Endpoint chính | Endpoint phụ (dùng để kiểm chứng) |
|---|---|---|---|---|---|
| API 1 | A | FR-05 Xem danh sách & tìm kiếm sản phẩm | Products listing / search | `GET /api/products`, `GET /api/products?search=` | `GET /api/products/:id` (FR-06) để đối chiếu schema |
| API 2 | B | FR-07 Giỏ hàng | Cart | `POST /api/cart`, `GET /api/cart` | `POST /api/login` lấy token |
| API 3 | C | FR-19 Quản lý người dùng (Admin) | Admin users | `GET /api/admin/users`, `DELETE /api/admin/users/:id` | `POST /api/register`, `POST /api/login`, `GET /api/users/me` |

> Cần xác nhận với nhóm 4 rằng không thành viên nào chọn trùng bộ ba API này.

## 3. Yêu cầu áp dụng cho từng API

| API | Yêu cầu chức năng | Yêu cầu bảo mật liên quan |
|---|---|---|
| API 1 | FR-05: tìm theo tên; từ khóa được xử lý an toàn; danh sách rỗng khi không có kết quả. FR-06: trả đủ Tên, Giá, Mô tả, Danh mục | SEC-05 (parameterized query), SEC-04 (dữ liệu trả về không bị diễn giải thành HTML) |
| API 2 | FR-07: thêm cùng sản phẩm thì **tăng số lượng, không tạo dòng mới**; FR-06: số lượng là số nguyên dương ≥ 1; FR-08: tổng tiền tính từ giỏ, không do người dùng tự nhập | SEC-02 (bắt buộc JWT hợp lệ), cô lập giỏ hàng giữa các user (IDOR) |
| API 3 | FR-19: xem danh sách **không lộ mật khẩu**; xóa được user khác; **không được xóa chính tài khoản đang đăng nhập**. FR-12: chỉ `role = 'admin'` | SEC-02, SEC-03 (kiểm tra `role` trong token), SEC-05, SEC-06 (không leo quyền) |

## 4. Kỹ thuật thiết kế test cho mỗi API (mục tiêu ≥ 35 case AI sinh + ≥ 5 case tự thêm)

| Nhóm | API 1 — Products | API 2 — Cart | API 3 — Admin users |
|---|---|---|---|
| Domain partitions | `search`: vắng mặt, rỗng, khớp đúng, khớp một phần, không phân biệt hoa thường, không khớp, ký tự đặc biệt/Unicode tiếng Việt, ký tự LIKE (`%`, `_`), rất dài; `id`: hợp lệ, không tồn tại, 0, âm, không phải số | `id`, `name`, `price`, `quantity`: hợp lệ, thiếu, sai kiểu, 0, âm, số thực, rất lớn; body rỗng / không phải JSON | `:id`: user khác, chính mình, không tồn tại, không phải số; token: không có, sai, hết hạn/không hợp lệ, user thường, admin |
| State transitions | Danh sách trước/sau khi sản phẩm thay đổi (thêm, xóa) | Giỏ rỗng → có 1 dòng → thêm cùng sản phẩm (cộng dồn) → giỏ tách biệt giữa 2 user | User tồn tại → bị xóa → token cũ của user đó còn dùng được không; xóa lặp lại cùng id |
| Security (SEC-01…07) | SQL injection qua `search` (SEC-05), lộ thông tin lỗi DB, XSS payload trong từ khóa | Thiếu/sai token (SEC-02), user A đọc/ghi giỏ của user B, client tự đặt `price` | User thường gọi API admin (SEC-03), token giả `role: admin` ký sai khóa, lộ `password`/`reset_token`, tự xóa mình |
| Schema validation | Mảng object với các trường `id` (integer), `name`, `price` (number), `description`, `imageUrl`, `category_id` | `GET` trả mảng item; `POST` trả `{message}` | Mảng user không có `password`, `reset_token`; `DELETE` trả `{message}` + mã trạng thái đúng |

## 5. Ngoài phạm vi

- Giao diện Web/Admin/Mobile (đã làm ở HW02–HW04), hiệu năng (HW05).
- Các endpoint ngoài bảng mục 2, chỉ dùng để chuẩn bị dữ liệu.

## 6. Giả thuyết rủi ro ban đầu (đọc code, **chưa xác nhận** — sẽ chứng minh bằng test)

| Mã | API | Giả thuyết | Căn cứ |
|---|---|---|---|
| R1 | API 1 | `search` nối chuỗi trực tiếp vào SQL → SQL injection | `server.js:144`, SEC-05 |
| R2 | API 1 | Lỗi DB trả về HTML kèm thông báo lỗi nội bộ thay vì JSON | `server.js:146-149` |
| R3 | API 1 | Sản phẩm có `id` chẵn trả `price` kiểu chuỗi → sai schema | `server.js:162` |
| R4 | API 1 | Sản phẩm không tồn tại trả `200 {}` thay vì 404 | `server.js:161` |
| R5 | API 2 | `POST /api/cart` không kiểm tra dữ liệu: nhận `quantity` ≤ 0, `price` do client tự đặt, body rỗng | `server.js:290-295` |
| R6 | API 2 | Thêm cùng sản phẩm tạo dòng mới thay vì cộng dồn số lượng (FR-07) | `server.js:293` |
| R7 | API 3 | Không kiểm tra `role = 'admin'` → user thường xem/xóa được người dùng (SEC-03) | `server.js:494, 504` |
| R8 | API 3 | Admin xóa được chính mình (FR-19) | `server.js:504-508` |
| R9 | API 3 | Xóa `id` không tồn tại vẫn trả 200 "User deleted" | `server.js:505-507` |
| R10 | API 3 | JWT không có hạn dùng; token của user đã bị xóa vẫn hợp lệ | `server.js:51`, `server.js:105` |
