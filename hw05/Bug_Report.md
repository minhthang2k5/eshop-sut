# Bug Report — HW05 Performance Testing (WF3: giỏ hàng + mã giảm giá)

> **Trạng thái:** đã được Trịnh Hồ Minh Thắng (23120354) duyệt và **đã đăng 16 Issue (#49–#64)** ngày 2026-12-02 trên https://github.com/minhthang2k5/eshop-sut/issues (nhãn `bug`). Mỗi Issue có khối kết quả chạy thật của `bug_repro.js`; ảnh chụp trang danh sách ở `bug-evidence/github-issues/`.
> Mọi bug đều **tái hiện được bằng một lệnh**: `node hw05/scripts/bug_repro.js http://localhost:3000 Bxx` (backend đang chạy). Kết quả lần chạy chuẩn bị: [`bug-evidence/bug_repro_output.txt`](bug-evidence/bug_repro_output.txt) — 14/14 bug tái hiện được.

## 1. Tóm tắt

| ID | Mức độ | Loại | FR | Tiêu đề | Dòng code (`backend/server.js`) | Issue |
|---|---|---|---|---|---|---|
| B01 | **Critical** | Chức năng | FR-09 | Mã giảm giá theo % tính sai: số tiền phải trả gấp 10 lần | 399–401, 419–421 | [#49](https://github.com/minhthang2k5/eshop-sut/issues/49) |
| B02 | Major | Chức năng | FR-09 | Đơn đúng bằng mức tối thiểu bị từ chối (`>` thay vì `>=`) | 379 | [#50](https://github.com/minhthang2k5/eshop-sut/issues/50) |
| B03 | Major | Chức năng / bảo mật | FR-09 | Vượt giới hạn lượt dùng mã theo user (`user_id` lấy từ body, không cần đăng nhập) | 363–364, 386 | [#51](https://github.com/minhthang2k5/eshop-sut/issues/51) |
| B04 | Major | Chức năng | FR-09 | `coupon-usage` ghi nhận cả `coupon_id` không tồn tại hoặc thiếu | 444–452 | [#52](https://github.com/minhthang2k5/eshop-sut/issues/52) |
| B05 | Major | Chức năng / bảo mật | FR-08 | Checkout nhận tổng tiền âm hoặc 0, thiếu địa chỉ, và tin tổng tiền do client gửi | 297–309 | [#53](https://github.com/minhthang2k5/eshop-sut/issues/53) |
| B06 | Minor | Chức năng | FR-07/08 | Giỏ hàng không được làm rỗng sau khi đặt hàng | 14, 284–295 | [#54](https://github.com/minhthang2k5/eshop-sut/issues/54) |
| B07 | Major | Chức năng | FR-02 | Tài khoản bị khóa sau **2** lần sai thay vì 3 (`login_attempts += 2`) | 54–58 | [#55](https://github.com/minhthang2k5/eshop-sut/issues/55) |
| B08 | Minor | Chức năng | FR-06 | Chi tiết sản phẩm: `price` là chuỗi với id chẵn; id không tồn tại trả `200 {}` | 160–162 | [#56](https://github.com/minhthang2k5/eshop-sut/issues/56) |
| B09 | **Critical** | Bảo mật | FR-02 | Phản hồi đăng nhập trả mật khẩu dạng văn bản thô và `reset_token` | 52 | [#57](https://github.com/minhthang2k5/eshop-sut/issues/57) |
| B10 | **Critical** | Bảo mật | FR-11 | `GET /api/orders/:id` không cần token: đọc được đơn của bất kỳ ai (IDOR) | 344–349 | [#58](https://github.com/minhthang2k5/eshop-sut/issues/58) |
| B11 | **Critical** | Bảo mật | FR-12/15 | Tạo, sửa, xóa sản phẩm không cần đăng nhập | 167, 179, 191 | [#59](https://github.com/minhthang2k5/eshop-sut/issues/59) |
| B12 | Minor | Chức năng | FR-01 | Đăng ký trùng email nhiều lần | 20–30 | [#60](https://github.com/minhthang2k5/eshop-sut/issues/60) |
| B13 | Minor | Bảo mật | FR-02 | JWT không có thời hạn (`exp`), khóa bí mật viết cứng trong mã | 9, 51 | [#61](https://github.com/minhthang2k5/eshop-sut/issues/61) |
| B14 | Minor | Bảo mật | FR-09 | `apply-coupon` không yêu cầu đăng nhập | 363 | [#62](https://github.com/minhthang2k5/eshop-sut/issues/62) |
| **P1** | Major | **Hiệu năng** | WF3 | Thời gian phản hồi **chậm dần** khi giữ tải ổn định 12 phút (p95 5 → 20 ms) | toàn backend | [#63](https://github.com/minhthang2k5/eshop-sut/issues/63) |
| **P2** | Minor | **Hiệu năng** | WF3 | Backend Node đơn luồng bão hòa ở khoảng 760–1.000 req/giây | toàn backend | [#64](https://github.com/minhthang2k5/eshop-sut/issues/64) |

**Tổng: 14 bug chức năng/bảo mật + 2 vấn đề hiệu năng** (6 Critical/High gồm B01, B09, B10, B11 và 2 hiệu năng Major/Minor).

### Đã kiểm tra trùng với các Issue cũ (#1–#48 trong tài liệu HW02–HW04)
Không đăng lại: **#13** (API `/api/admin/*` không kiểm tra role), **#22 và #47** (tìm kiếm ghép chuỗi SQL), **#7 và #48** (giỏ hàng không gộp sản phẩm trùng), **#21** (địa chỉ giao hàng render thành HTML). B11 **khác** #13: #13 nói về `/api/admin/*`, còn B11 là `/api/products` (không có middleware nào). Danh sách Issue trên GitHub không tra cứu được tự động (kết nối `gh` bị chặn), nên **trước khi đăng hãy tìm nhanh trên trang Issues các từ khóa**: `coupon`, `checkout`, `lockout`, `orders`, `password`, để chắc không trùng.

> **Ảnh chụp terminal của từng bug (B01–B14)** đã được đính vào Issue tương ứng dưới dạng comment (ảnh nằm ở [`bug-evidence/screens/`](bug-evidence/screens/), sinh bằng [`scripts/capture_bug_screens.ps1`](scripts/capture_bug_screens.ps1) chạy `bug_repro.js` trong cửa sổ terminal thật, có tên máy, giờ, lệnh và kết quả).

## 2. Cách chụp ảnh cho từng Issue
Bật backend (`cd backend && node server.js`), rồi chạy riêng từng bug và chụp terminal (có dòng `>>> BUG CONFIRMED`):

```powershell
node hw05/scripts/bug_repro.js http://localhost:3000 B01
```

Lưu ảnh vào `hw05/bug-evidence/` (ví dụ `B01.png`), đính vào Issue; sau khi đăng, chụp trang Issue trên GitHub vào `hw05/bug-evidence/github-issues/`. Khởi động lại backend để database sạch trước mỗi lần tái hiện (B05, B10, B11 tạo dữ liệu).

---

## 3. Chi tiết (mỗi mục dùng được làm nội dung Issue)

### B01 — [Critical] Mã giảm giá theo % tính sai: số tiền phải trả gấp 10 lần
**Môi trường:** backend EShop (Node 25, SQLite), `http://localhost:3000`, nhánh `HW5_THMTHANG`.
**Các bước:** đăng nhập → `POST /api/apply-coupon` với `{"code":"SAVE10","total_amount":1000000,"user_id":<id>}` (SAVE10 = giảm 10%).
**Kỳ vọng:** `discount_amount = 100000`, `final_amount = 900000`.
**Thực tế:** `discount_amount = -9000000`, `final_amount = 10000000` (gấp 10 lần). Thông báo vẫn ghi "Giảm 10%".
**Nguyên nhân:** `server.js:399-401` và `419-421` tính `Math.floor(total_amount * (1 - coupon.discount_value))` trong khi `discount_value` lưu `10` (không phải `0.1`), nên kết quả là `total × (1 − 10) = −9 × total`.
**Gợi ý sửa:** `Math.floor(total_amount * coupon.discount_value / 100)`.
**Bằng chứng:** `bug_repro.js B01`; luồng WF3 đo tải có đoạn áp `SAVE10` (30% số lần áp mã) và `final_amount` luôn lớn hơn tổng giỏ.

### B02 — [Major] Đơn đúng bằng mức tối thiểu bị từ chối
**Các bước:** `POST /api/apply-coupon` `{"code":"VIP100","total_amount":300000}` (mức tối thiểu 300.000 ₫); lặp lại với `300001`.
**Kỳ vọng:** 300.000 được chấp nhận ("tối thiểu 300.000").
**Thực tế:** 300.000 → `400 "Đơn hàng chưa đủ giá trị tối thiểu 300,000 ₫"`; 300.001 → 200.
**Nguyên nhân:** `server.js:379` dùng `total_amount > coupon.min_order_amount` thay vì `>=`.

### B03 — [Major] Vượt giới hạn lượt dùng mã theo user
**Các bước:** user dùng `SAVE10` một lần (giới hạn 1 lần/user) → `apply-coupon` với `user_id` của user → 400 đúng; gọi lại **bỏ `user_id`** (và không gửi token) → 200 "Áp dụng thành công"; hoặc gửi `user_id` bịa (99999) → 200.
**Kỳ vọng:** giới hạn áp dụng cho người dùng đã đăng nhập; không token → 401.
**Nguyên nhân:** `server.js:363-364` lấy `user_id` từ body, route không có `authenticateToken`; nhánh `else` (dòng ~416) bỏ qua việc kiểm tra lượt dùng khi không có `user_id`.
**Gợi ý sửa:** thêm `authenticateToken`, dùng `req.user.id`.

### B04 — [Major] `coupon-usage` ghi nhận `coupon_id` không tồn tại hoặc thiếu
**Các bước:** `POST /api/coupon-usage` với `{"coupon_id":99999}` và với `{}`.
**Kỳ vọng:** 400/404.
**Thực tế:** cả hai trả `200 "Usage recorded"` và chèn một dòng vào `coupon_usage`.
**Nguyên nhân:** `server.js:444-452` chèn thẳng, không kiểm tra mã có tồn tại, không gắn với đơn hàng.

### B05 — [Major] Checkout nhận tổng tiền âm hoặc 0, thiếu địa chỉ
**Các bước:** `POST /api/checkout` với `total_amount:-5000`; với thiếu `shipping_address`; với `total_amount:0`.
**Kỳ vọng:** 400; tổng tiền phải tính ở server từ giỏ hàng.
**Thực tế:** cả ba trả 200 và tạo đơn hàng.
**Nguyên nhân:** `server.js:297-309` dùng thẳng `total_amount` và `shipping_address` từ client, không kiểm tra, không đối chiếu giỏ.

### B06 — [Minor] Giỏ hàng không được làm rỗng sau checkout
**Các bước:** `POST /api/cart` 1 sản phẩm → `POST /api/checkout` → `GET /api/cart`.
**Kỳ vọng:** giỏ rỗng. **Thực tế:** vẫn còn sản phẩm. **Nguyên nhân:** `server.js:292-293` chỉ `push`, checkout không xóa `userCarts[userId]`. Còn là nguyên nhân cho **bộ nhớ phình theo thời gian** (giỏ hàng nằm trong RAM của process, không bao giờ được giải phóng).

### B07 — [Major] Tài khoản khóa sau 2 lần sai thay vì 3
**Các bước:** đăng nhập sai liên tiếp 4 lần cho một tài khoản; sau đó dùng mật khẩu đúng.
**Kỳ vọng (FR-02, "3-fail lockout"):** lần 1–3 → 401, khóa từ sau lần thứ 3, lần 4 → 403.
**Thực tế:** `401, 401, 403, 403`; mật khẩu đúng cũng bị `403` trong 180 giây.
**Nguyên nhân:** `server.js:54` `const newAttempts = user.login_attempts + 2;` (đáng lẽ `+ 1`), dòng 56 `>= 3`.
**Bằng chứng thêm:** log trạng thái SUT sau các lần chạy tải (`results/logs/*_state.log`, ảnh `evidence/lockout-reset/`).

### B08 — [Minor] Chi tiết sản phẩm: `price` là chuỗi với id chẵn; id lạ trả `200 {}`
**Các bước:** `GET /api/products/1`, `/2`, `/99999`.
**Kỳ vọng:** `price` luôn là số; id không tồn tại → 404.
**Thực tế:** id 1 → `30000000` (số), id 2 → `"28000000"` (chuỗi), id 99999 → `200 {}`.
**Nguyên nhân:** `server.js:161-162`. **Ảnh hưởng thực tế khi test tải:** client cộng giá sẽ nối chuỗi ("28000000"+"6000000"), nên assertion của test plan phải ép kiểu.

### B09 — [Critical] Phản hồi đăng nhập trả mật khẩu thô và `reset_token`
**Các bước:** `POST /api/login` đúng thông tin; xem `user` trong phản hồi.
**Kỳ vọng:** không trả mật khẩu; mật khẩu lưu dạng băm. **Thực tế:** `user.password` là chuỗi thô (`"Bug@12345"`), cùng `reset_token`, `login_attempts`, `locked_until`.
**Nguyên nhân:** `server.js:52` `res.json({ message, token, user })` trả nguyên dòng DB; mật khẩu lưu và so sánh thô (dòng 47).
**Gợi ý sửa:** bỏ các trường nhạy cảm; băm mật khẩu bằng bcrypt/argon2.

### B10 — [Critical] `GET /api/orders/:id` không cần token (IDOR)
**Các bước:** user A tạo đơn → gọi `GET /api/orders/<id>` **không gửi Authorization**.
**Kỳ vọng:** 401; user khác → 403/404. **Thực tế:** 200 kèm `user_id`, `total_amount`, `shipping_address`.
**Nguyên nhân:** `server.js:344` route không có `authenticateToken` và không kiểm tra chủ đơn. Id đơn tăng dần nên có thể dò toàn bộ.

### B11 — [Critical] Tạo, sửa, xóa sản phẩm không cần đăng nhập
**Các bước:** `POST /api/products` rồi `PUT`/`DELETE /api/products/:id` **không có token**.
**Kỳ vọng:** 401 (và 403 với user thường). **Thực tế:** cả ba trả 200.
**Nguyên nhân:** `server.js:167, 179, 191` không có middleware. (Khác #13, vốn nói về `/api/admin/*`.)

### B12 — [Minor] Đăng ký trùng email
**Các bước:** `POST /api/register` hai lần cùng email. **Kỳ vọng:** lần hai → 409. **Thực tế:** cả hai thành công (id 12 và 13); chỉ tài khoản đầu đăng nhập được. **Nguyên nhân:** bảng `users` không có ràng buộc UNIQUE ở `email`.

### B13 — [Minor] JWT không hết hạn, khóa bí mật viết cứng
**Thực tế:** payload `{"id":14,"role":"user","iat":…}` không có `exp` (`server.js:51`, không `expiresIn`); khóa `"super_secret_key_that_should_not_be_here"` ở dòng 9.

### B14 — [Minor] `apply-coupon` không yêu cầu đăng nhập
**Thực tế:** gọi không token vẫn nhận 200 và `final_amount`; các endpoint giỏ/checkout đều yêu cầu token (`server.js:363`).

---

## 4. Vấn đề hiệu năng (khuyến khích ghi, không bị trừ điểm nếu thiếu)

### P1 — [Major] Thời gian phản hồi chậm dần khi giữ tải ổn định
**Cách tái hiện:** chạy Soak: `run_scenario.ps1 -Plan hw05/test-plans/23120354_Soak_20261201.jmx -Profile hw05/design/profiles/soak.json -Spec hw05/design/wf3.soak.spec.json` (1.000 VU giữ 12 phút, think-time 1–3 s).
**Kỳ vọng:** các chỉ số đi ngang khi tải không đổi (slide 13).
**Thực tế:** throughput phẳng (**499,6 req/s**; 29.930–30.008 request mỗi phút) nhưng **p95 theo phút tăng gấp 4 lần**: `5, 5, 4, 5, 7, 7, 8, 9, 11, 13, 19, 20 ms` (độ dốc 1,37 ms/phút), không có lỗi do backend.
**Chi tiết theo request (p95 phút 1–2 → phút 11–12):** Search 5 → 19 ms, giỏ hàng (chỉ trong RAM) 2 → 7 ms, Apply coupon 7 → 29 ms, Checkout 6 → 20 ms: **mọi endpoint chậm đi cùng tỉ lệ**, kể cả endpoint không chạm database, nên nghi ngờ nguyên nhân chung cho cả tiến trình.
**Trạng thái dữ liệu cuối lần chạy:** 41.002 users, 35.591 đơn hàng, 28.405 lượt dùng mã; file DB 6,8 MB; RAM backend 96,8 → 110,8 MB trong chặng giữ.
**Giả thuyết (chưa kiểm chứng):** kết nối SQLite duy nhất bị nghẽn khi database lớn dần (không có index trên `orders.user_id`, `coupon_usage`, `users.email`), hoặc vòng lặp sự kiện/bộ thu gom rác của Node chậm khi dữ liệu trong RAM tăng. Cần profiling để xác nhận.
**Bằng chứng:** `results/analysis/23120354_Soak_20261201.md` (mục "Độ trôi theo thời gian"), ảnh `evidence/runs/Soak_jmeter_graph.png`.

### P2 — [Minor] Backend đơn luồng bão hòa ở khoảng 760–1.000 req/giây
**Thực tế (Stress, tải leo thang tới 2.200 VU):** throughput đo được cao nhất **1.037,7 req/s** (cửa sổ 10 s, ≈ 2.180 VU, ramp 1 phút/bậc; vẫn chưa chạm trần, và là số cao hơn con số 940 req/s ghi trước đó vì 940 chỉ là trung bình của cả nhóm VU); một lần thử với ramp 2 phút/bậc (commit `8beccb0`) cho trần ≈ **760 req/s**, knee ≈ **1.450 VU** và p95 hơn 1 giây ở 1.800 VU. CPU backend đạt ≈ 139–152% của một nhân (Node chạy JavaScript trên một luồng, SQLite dùng luồng nền).
**Cách hỏng:** suy giảm dần theo độ trễ, **không lỗi, không timeout, không sập**; hồi phục trong khoảng 15 giây sau khi hạ tải.
**Gợi ý:** chạy nhiều worker (cluster/PM2), bật SQLite WAL, thêm index (`users.email`, `orders.user_id`, `coupon_usage(coupon_id,user_id)`), cache danh sách sản phẩm.

---

## 5. Những điều đã quan sát nhưng **không** đăng thành Issue
| Quan sát | Lý do |
|---|---|
| Lỗi `java.net.BindException: Address already in use: connect` (1 trong 389.166 mẫu ở Soak) | Lỗi phía máy chạy JMeter (hết cổng tạm của Windows), không phải lỗi của SUT. Ghi trong báo cáo như hạn chế của môi trường |
| Dòng **Total** trong HTML report của JMeter cho percentile cao hơn giá trị tính từ `.jtl` (Stress p95 149 so với 49 ms; Spike 56 so với 42; Soak 18 so với 10) | Hành vi của công cụ, không phải SUT; dùng cho phần "AI đọc sai / đối chiếu công cụ" ở Task 2 |
| `userCarts` giữ trong RAM của process (rủi ro bộ nhớ) | Soak 12 phút chưa thấy rò rỉ rõ (RAM +14 MB); đã nằm trong B06 |
