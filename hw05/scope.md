# HW05 — Phạm vi kiểm thử hiệu năng

## 1. Workflow được giao

- **Workflow:** WF3 — Cart Management & Coupon Purchase (nhóm 4 chia 3 luồng, mỗi thành viên một luồng, không trùng).
- **Sinh viên:** Trịnh Hồ Minh Thắng — 23120354.
- **Mục tiêu:** đo hiệu năng hành trình một khách hàng đã có tài khoản đăng nhập, xem sản phẩm, cho nhiều sản phẩm vào giỏ, áp mã giảm giá rồi đặt hàng.
- **SUT:** backend REST API của EShop, `http://localhost:3000`, Node.js + Express + SQLite (`backend/server.js`).

| Luồng trong nhóm | Điểm khác biệt | Endpoint riêng |
|---|---|---|
| WF1 | Luồng mua hàng chuẩn | — |
| WF2 | Đăng ký tài khoản mới rồi mua | `POST /api/register`, `GET /api/categories` |
| **WF3 (của tôi)** | **Nhiều sản phẩm trong giỏ + mã giảm giá** | `GET /api/cart`, `POST /api/apply-coupon`, `POST /api/coupon-usage` |

## 2. Các bước của một vòng lặp (một virtual user)

| # | Request | Nhóm endpoint | FR | Dữ liệu vào | Lấy ra cho bước sau |
|---|---|---|---|---|---|
| 0 | *(setUp, chạy một lần trước test)* `POST /api/register` | chuẩn bị dữ liệu | FR-01 | `users.csv`, `lockout_users.csv` | — |
| 1 | `POST /api/login` | **Auth-heavy** | FR-02 | `users.csv` | `token`, `user.id` |
| 1b | `POST /api/login` sai mật khẩu (≈ 5% vòng lặp) | **Auth-heavy** | FR-02 | `lockout_users.csv` | — |
| 2 | `GET /api/products?search={keyword}` | **Read-heavy** | FR-05 | `search_terms.csv` | — |
| 3 | `GET /api/products/{id}` (2 sản phẩm) | **Read-heavy** | FR-06 | `cart_items.csv` | `name`, `price` |
| 4 | `POST /api/cart` (2 sản phẩm) | **Transactional** | FR-07 | sản phẩm vừa xem + `quantity` | — |
| 5 | `GET /api/cart` | **Transactional** | FR-07 | token | tổng tiền giỏ |
| 6 | `POST /api/apply-coupon` | **Transactional** | FR-09 | `coupons.csv` + tổng tiền + `user.id` | `coupon_id`, `final_amount` |
| 7 | `POST /api/checkout` | **Transactional** | FR-08 | `addresses.csv` + `final_amount` | `orderId` |
| 8 | `POST /api/coupon-usage` (chỉ khi bước 6 thành công) | **Transactional** | FR-09 | `coupon_id` | — |
| 9 | `GET /api/orders/my-orders` | Read (xác nhận) | FR-11 | token | kiểm tra có `orderId` |

### Vì sao luồng phủ đủ 3 nhóm endpoint

- **Auth-heavy:** login truy vấn bảng `users`, ghi lại `login_attempts`/`locked_until` mỗi lần (cả khi đúng lẫn sai), rồi ký JWT. Một phần nhỏ lượt đăng nhập sai mật khẩu để thật sự chạm vào cơ chế khóa tài khoản.
- **Read-heavy:** mỗi vòng có 1 lượt search và 2 lượt xem chi tiết, chiếm phần lớn số lượt đọc. Search dùng `LIKE '%…%'`, không có index nên SQLite quét toàn bảng.
- **Transactional:** giỏ hàng (ghi vào bộ nhớ của process), áp mã (đọc `coupons` + đếm `coupon_usage`), checkout (INSERT vào `orders`) và ghi lượt dùng mã (INSERT vào `coupon_usage`). SQLite chỉ cho một tiến trình ghi tại một thời điểm, nên đây là nơi dễ nghẽn nhất khi tải cao.

## 3. Thay đổi so với bản đề xuất của nhóm

| Bản đề xuất | Thực tế ở tầng API | Cách xử lý |
|---|---|---|
| Bước "Update product quantities / remove items" | Backend chỉ có `GET` và `POST /api/cart`, không có API sửa hay xóa món (việc này chỉ xảy ra ở frontend) | Thay bằng `GET /api/cart` để đọc lại giỏ trước khi áp mã |
| "Apply discount coupon" | Frontend gọi `apply-coupon` trước checkout, gọi `coupon-usage` sau checkout thành công | Giữ đúng thứ tự này (bước 6 → 7 → 8) |

Ghi chú: web frontend giữ giỏ hàng ở phía client và không gọi `POST /api/cart`; endpoint này vẫn có trong API spec (mục 4.2) nên vẫn được đưa vào luồng để đo phần giỏ hàng của backend.

## 4. Đặc tính của SUT ảnh hưởng tới thiết kế test

Đã kiểm tra bằng đọc code và gọi API trực tiếp ngày 2026-11-30.

| # | Đặc tính | Vị trí | Ảnh hưởng tới test |
|---|---|---|---|
| 1 | Mỗi lần sai mật khẩu, `login_attempts` tăng **2**, nên tài khoản bị khóa ngay ở lần sai thứ 2 (lần đó vẫn trả 401, lần thử thứ 3 trả 403); đặc tả là khóa sau 3 lần sai. Khóa 180 giây | `server.js:54-58`; xác nhận bằng `evidence/flow_check_2026-12-01.txt` | Tách nhóm tài khoản riêng cho lượt sai mật khẩu; assertion chấp nhận 401 (lần đầu) và 403 (đã khóa); phải reset giữa các lần chạy |
| 2 | Mỗi mã giảm giá giới hạn lượt dùng cho mỗi user (`SAVE10`, `BIGBUY`: 1 lần; `VIP100`: 2 lần) | `database.js:106-110`, `server.js:386-395` | Cần pool user lớn; với mã hợp lệ, phản hồi "đã đạt giới hạn" (400) là kết quả nghiệp vụ hợp lệ khi user quay lại mua |
| 3 | Mã giảm % tính sai: `SAVE10` với đơn 1.000.000đ trả `final_amount` = 10.000.000đ | `server.js:399-401` | Bug chức năng; assertion kiểm tra `final_amount <= total_amount` sẽ fail ở mã này (cần quyết định cách tính vào error rate ở GĐ 2–3) |
| 4 | `GET /api/products/{id}` trả `price` dạng chuỗi với id chẵn | `server.js:162` | Phải ép kiểu số trước khi cộng tổng giỏ |
| 5 | Giỏ hàng lưu trong object `userCarts` trong RAM, không bao giờ xóa (kể cả sau checkout) | `server.js:14, 290-295` | Bộ nhớ process `node` dự kiến tăng dần khi soak; tổng giỏ phải tính từ các món của vòng lặp hiện tại, không phải toàn bộ giỏ |
| 6 | Checkout nhận `total_amount` từ client, không đối chiếu giỏ hàng | `server.js:297-309` | Luồng gửi `final_amount` từ bước 6 như frontend |
| 7 | Mỗi lần backend khởi động đều xóa và seed lại DB | `database.js:117` | User đăng ký trong setUp phải tạo lại mỗi lần chạy; khởi động lại backend là cách reset sạch nhất |
| 8 | Search ghép chuỗi trực tiếp vào SQL, lỗi trả về HTML với mã 500 | `server.js:144-151` | Từ khóa trong CSV không chứa dấu nháy đơn; assertion kiểm tra JSON để bắt được lỗi trả HTML |
| 9 | Tất cả sản phẩm đều ≥ 4.000.000đ, cao hơn mọi mức tối thiểu của coupon | `database.js:97-103` | Không tạo được trường hợp "chưa đủ giá trị tối thiểu" trong luồng thật, nên không đưa vào CSV |

## 5. Mô hình workload và SLO (bước MODEL của skill)

Các con số dưới đây là **giả định của người làm bài**, không đo từ production (EShop là ứng dụng demo). Mỗi giả định được ghi lý do để kiểm tra lại sau khi có baseline.

| Mục | Giá trị | Lý do |
|---|---|---|
| Mức tải kỳ vọng (Load) | **100 VU** đồng thời | Giả định giờ cao điểm của một shop nhỏ; vừa với laptop chạy chung SUT và JMeter. Điều chỉnh sau lần chạy baseline nếu SUT quá dư hoặc quá thiếu |
| Think-time | Uniform random **1–3 s** giữa các request | Người dùng thật dừng đọc/chọn giữa các thao tác (slide 18: "real users pause") |
| Mức đọc / ghi trong một vòng | 5 request đọc (search, 2 chi tiết, xem giỏ, đơn hàng), 5 ghi (2 thêm giỏ, apply-coupon, checkout, coupon-usage), 1 login | Người xem nhiều hơn mua; mỗi vòng là một lần mua trọn vẹn |
| Đăng nhập sai | **5%** số vòng (tài khoản riêng) | Chạm cơ chế khóa tài khoản mà không khóa người mua |
| Phân bố mã giảm giá | SAVE10 30%, BIGBUY 25%, VIP100 25%, hết hạn 10%, không tồn tại 10% | Phần lớn người mua dùng mã hợp lệ; một phần nhập sai |
| Mô hình tải | **Closed model** (VU cố định, mỗi VU lặp luồng) | JMeter Thread Group; không dùng arrival-rate (slide 18 nêu cả hai) |

**SLI/SLO** (slide 21 — SLI là tín hiệu đo, SLO là mục tiêu):

| SLI | SLO | Dùng ở đâu | Lý do |
|---|---|---|---|
| p95 thời gian phản hồi của mỗi request | **< 2000 ms** | Load: đánh giá trên chặng hold | Ví dụ trong slide 11. Dễ đạt trên API local nên chủ yếu dùng làm cổng để phát hiện suy giảm |
| Tỉ lệ lỗi (assertion fail, timeout, 5xx) | **< 1%** | Load, Soak | Ví dụ trong slide 11 |
| Phản hồi nghiệp vụ hợp lệ (400 "đã đạt giới hạn", 400 hết hạn, 404 mã không tồn tại, 401/403 đăng nhập sai) | **không tính là lỗi** | mọi kịch bản | Đây là kết quả đúng của SUT; đã khai báo trong `expect_status` + `assert` |
| Khi Stress | không có SLO cứng | Stress | Mục tiêu là tìm knee và cách hệ thống hỏng (slide 12), không phải đạt SLO |
| Hồi phục sau Spike | p95 trở về ≤ 1,2× mức nền, không lỗi trong 10 s liên tiếp | Spike | Ngưỡng của `jtl_stats.py` (slide 13: "quick recovery") |

**Lỗi chức năng không làm hỏng số liệu hiệu năng:** `SAVE10` tính sai giảm giá (hóa đơn tăng gấp 10) và `price` kiểu chuỗi ở sản phẩm id chẵn là bug chức năng. Chúng được ghi vào báo cáo bug (GĐ 6), **không** được tính là lỗi hiệu năng, nếu không 30% số lần áp mã sẽ làm error rate sai lệch. Assertion chỉ kiểm tra `price` là chuỗi/ số có thể chuyển thành số.

## 6. Ngoài phạm vi

- Frontend web/admin/mobile (chỉ đo backend API).
- Các luồng WF1, WF2 của thành viên khác.
- Kiểm thử bảo mật (SQL injection chỉ được ghi nhận như một bug thấy được khi đọc code, không khai thác).
