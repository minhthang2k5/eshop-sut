# Dữ liệu CSV cho WF3

Sinh bằng `python hw05/scripts/gen_data.py` (seed cố định nên chạy lại cho ra đúng các file này). Toàn bộ tài khoản là tài khoản test giả trên SUT chạy local (`@eshop.test`), được tạo lại bằng setUp Thread Group qua `POST /api/register` mỗi lần chạy, vì backend seed lại DB mỗi khi khởi động.

| File | Dòng | Cột | Dùng ở bước | Ghi chú |
|---|---:|---|---|---|
| `users.csv` | 10000 | `name, email, password` | 0 register, 1 login | Mỗi VU lấy một dòng mỗi vòng lặp; hết file thì quay lại đầu. 10.000 dòng để mỗi user dùng ≈ 1 lần/lần chạy (Stress ≈ 9.600 vòng), vì mỗi mã giảm giá chỉ dùng được 1–2 lần/user |
| `lockout_users.csv` | 300 | `name, email, password, wrong_password` | 0 register, 1b login sai | Chỉ nhận lượt sai mật khẩu. Do lỗi lockout (+2/lần sai) mỗi tài khoản chỉ cho 2 lượt 401 rồi bị khóa nên cần nhiều tài khoản (300) |
| `search_terms.csv` | 13 | `keyword, min_results` | 2 search | Có từ khóa tiếng Việt, chữ thường và một từ khóa không có kết quả; không chứa dấu nháy đơn |
| `cart_items.csv` | 50 | `product_id_1, qty_1, product_id_2, qty_2` | 3 xem chi tiết, 4 thêm giỏ | 2 sản phẩm khác nhau (id 1–5), số lượng 1–2 |
| `coupons.csv` | 20 | `code, expected` | 6 apply-coupon | Tỉ lệ SAVE10 30%, BIGBUY 25%, VIP100 25%, EXPIRED 10%, mã không tồn tại 10% |
| `addresses.csv` | 30 | `shipping_address` | 7 checkout | Địa chỉ có dấu phẩy nên được đặt trong ngoặc kép |

## Kết quả kỳ vọng theo cột `expected` của `coupons.csv`

| `expected` | Mã | Phản hồi hợp lệ |
|---|---|---|
| `valid` | SAVE10, BIGBUY, VIP100 | 200 `success: true`, **hoặc** 400 "đã đạt giới hạn" khi user đã dùng hết lượt (user được dùng lại giữa các vòng lặp) |
| `expired` | EXPIRED | 400 "Mã giảm giá đã hết hạn" |
| `not_found` | NOPE2026 | 404 "Mã giảm giá không tồn tại…" |

## Lưu ý khi cấu hình CSV Data Set Config trong JMeter

- `fileEncoding = UTF-8` (có từ khóa và địa chỉ tiếng Việt).
- `addresses.csv`: bật `allowQuotedData = true`, vì địa chỉ chứa dấu phẩy.
- `ignoreFirstLine = true` khi khai báo `variableNames`, hoặc để trống `variableNames` để JMeter tự đọc header.
- `sharingMode = All threads`, `recycle = true`, `stopThread = false`.
- Từ khóa tìm kiếm phải được URL-encode khi gửi (tùy chọn "URL Encode?" của tham số trong HTTP Request).

- CSV Data Set đọc **một dòng mỗi vòng lặp cho mọi file**, kể cả khi bước dùng file đó bị bỏ qua (ví dụ đăng nhập sai chỉ chạy 5% số vòng).
- Lần setUp mất ≈ 30 s cho 10.300 tài khoản (≈ 366 đăng ký/giây).

## Dữ liệu riêng cho Stress (2026-12-02)

Stress đỉnh 2.200 VU chạy khoảng 30.000 vòng nên dùng các file lớn hơn, sinh bằng `python hw05/scripts/gen_data.py --stress`. Các file của Load/Spike/Soak **không bị đổi**, nên bài Load đã quay vẫn tái tạo được.

| File | Dòng | Dùng cho |
|---|---:|---|
| `users_stress.csv` | 32000 | Tài khoản người mua của Stress (`stressNNNNN@eshop.test`) |
| `lockout_users_stress.csv` | 1000 | Tài khoản đăng nhập sai của Stress (`slockNNNN@eshop.test`) |

Spec tương ứng: `design/wf3.stress.spec.json` (giống `wf3.spec.json`, chỉ đổi tên hai file CSV). setUp đăng ký 33.000 tài khoản mất khoảng 50 giây.

## Dữ liệu riêng cho Soak (2026-12-02)

Soak giữ 1.000 VU trong 12 phút (khoảng 35.000 vòng) nên dùng bộ riêng, sinh bằng `python hw05/scripts/gen_data.py --soak`. Các file khác không đổi.

| File | Dòng | Dùng cho |
|---|---:|---|
| `users_soak.csv` | 40000 | Tài khoản người mua của Soak (`soakNNNNN@eshop.test`) |
| `lockout_users_soak.csv` | 1000 | Tài khoản đăng nhập sai của Soak (`klockNNNN@eshop.test`) |

Spec tương ứng: `design/wf3.soak.spec.json`. setUp đăng ký 41.000 tài khoản mất khoảng 40 giây.
