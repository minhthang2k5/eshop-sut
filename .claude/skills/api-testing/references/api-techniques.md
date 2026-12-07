# Kỹ thuật thiết kế test API (chi tiết cho Bước 1–6)

## 1. Anatomy — những gì phải assert (slide 6, 9)

| Thành phần | Assert | Ghi chú |
|---|---|---|
| Status code | đúng mã theo spec, nếu spec im lặng thì theo ngữ nghĩa HTTP (§2) | Không dừng ở "200" — luôn kèm body/schema |
| Body values | giá trị đúng với input (lọc đúng, tính đúng, đúng user) | Expected tính độc lập từ spec |
| Schema | tên field, kiểu, required, không có field cấm | Kiểm mọi phần tử mảng |
| Headers | `Content-Type: application/json`; header bảo mật nếu spec yêu cầu | |
| Latency | `max_ms` (mặc định 2000 ms, slide 15) | Chỉ là ngưỡng Baseline, không phải load test |
| Side-effects | đọc lại sau mỗi lệnh ghi (GET sau POST/DELETE) | Bắt lỗi "trả 200 nhưng không làm gì" hoặc làm sai |

## 2. Oracle Baseline khi spec không nêu (slide 22, 24)

| Tình huống | Kỳ vọng Baseline |
|---|---|
| Body/tham số sai định dạng, thiếu field bắt buộc, sai kiểu | `400` + JSON có field lỗi |
| Không có token / token không hợp lệ | `401` (một số SUT dùng `403` cho token sai — ghi rõ spec nói gì) |
| Có token hợp lệ nhưng không đủ quyền (role, chủ sở hữu) | `403` |
| Tài nguyên không tồn tại | `404` |
| Vượt giới hạn tần suất | `429` (chỉ khi có yêu cầu rate limit) |
| Lỗi server | `500` với thông báo chung, **không** lộ câu SQL, stack trace, HTML |
| Mọi response | `Content-Type` JSON, body parse được |

Luôn đánh dấu các kỳ vọng này `type: Baseline` và ghi nguồn "slide 22/24" trong `oracle`.

## 3. Trục partition riêng cho API (bổ sung cho S04)

Áp dụng cho từng tham số sau khi đã chia EC theo ràng buộc của spec:

| Trục | Các lớp | Lưu ý |
|---|---|---|
| Có mặt | có / thiếu (missing) / `null` | Thiếu và `null` có thể xử lý khác nhau → tách |
| Kiểu JSON | đúng kiểu / chuỗi thay số / số thay chuỗi / boolean / mảng / object | Spec số nguyên: thêm số thập phân |
| Giá trị số | trong miền / dưới miền / trên miền / 0 / âm | BVA chín điểm khi có LB/UB |
| Chuỗi | rỗng `""` / chỉ khoảng trắng / Unicode tiếng Việt / ký tự đặc biệt / rất dài (10 000 ký tự, ghi là extreme test data) | Không bịa max length nếu spec không có |
| Query string | không gửi / gửi rỗng `?q=` / lặp tham số `?q=a&q=b` / encode đặc biệt (`%`, `_`, `'`) | |
| Path param | id tồn tại / không tồn tại / 0 / âm / không phải số / rất lớn | |
| Body tổng thể | JSON hợp lệ / body rỗng / JSON hỏng / `Content-Type` sai / field thừa | Field thừa = cửa ngõ mass assignment (§5) |
| Header `Authorization` | xem auth matrix trong `security-checklist.md` | Header cũng là tham số |
| Trạng thái hệ thống | dữ liệu rỗng / một bản ghi / nhiều bản ghi | Cần setup bằng step trước |

Quy tắc S04 vẫn giữ: mỗi Invalid test chỉ vi phạm **một** điều kiện; các tham số khác ở giá trị Valid danh nghĩa.

## 4. State transitions

1. Xác định *đối tượng có trạng thái*: tài nguyên (đơn hàng, giỏ hàng, user), phiên (token còn hiệu lực / user đã bị xóa / bị khóa), dữ liệu đếm (số lần đăng nhập sai).
2. Lập bảng trạng thái × sự kiện; mỗi ô là chuyển hợp lệ (kết quả mong đợi) hoặc không hợp lệ (phải bị từ chối, trạng thái giữ nguyên).
3. Phủ: mọi chuyển hợp lệ ≥ 1 lần (0-switch), mọi chuyển không hợp lệ quan trọng ≥ 1 lần, ít nhất một chuỗi dài (1-switch) đi qua nhiều trạng thái.
4. Mỗi test là **nhiều step**: setup → hành động → đọc lại trạng thái. Dùng `save` để truyền id/token giữa các step.
5. Ví dụ mẫu FR-10: `pending → confirmed → shipping → delivered`; `canceled` chỉ từ `pending`/`confirmed`; chuyển ngược (`delivered → pending`) và nhảy cóc (`pending → delivered`) phải bị từ chối nếu spec quy định máy trạng thái.
6. **Cô lập dữ liệu:** case STATE phải dùng tài khoản/tài nguyên riêng (auth profile riêng, email `..._{{runId}}`). Nếu dùng chung, case chạy trước làm thay đổi trạng thái (bộ đếm đăng nhập sai, giỏ hàng, user đã bị xóa) và case sau fail vì thứ tự chạy, không phải vì bug. Profile chỉ có `register` (không `login`) là cách tạo dữ liệu riêng mà không cần token. `coverage_check.py` cảnh báo khi case STATE dùng chung dữ liệu với case khác.
7. Trạng thái "ẩn" hay bị AI bỏ sót: token của user đã bị xóa, dữ liệu lưu trong bộ nhớ server (mất khi restart), thao tác lặp (xóa 2 lần), hai user thao tác cùng lúc trên dữ liệu chung.

## 5. Schema / contract

- Viết JSON Schema từ spec (`type`, `required`, `properties`). Nếu spec yêu cầu *không lộ* field (ví dụ mật khẩu) → dùng `not: {required: ["password"]}` hoặc assertion `not_exists`.
- Với mảng: `{"type":"array","items":{...}}` để Postman kiểm **mọi** phần tử (lỗi kiểu dữ liệu chỉ xuất hiện ở một số phần tử).
- Error contract: response lỗi phải là JSON có field mô tả lỗi; HTML hoặc text thô là vi phạm Baseline.
- Contract drift: nếu spec ghi `price` là số, `"30000000"` (chuỗi) là vi phạm contract dù giá trị đúng.

## 6. NFR kiểm được bằng Postman/Newman

| NFR (slide) | Cách kiểm trong collection | Loại |
|---|---|---|
| Error handling (22) | Một case cho mỗi kiểu lỗi; không lộ SQL/stack/HTML | Baseline |
| Reliability (19) | Gửi lặp cùng request, đọc lại số bản ghi; DELETE hai lần → lần 2 phải 404 | Baseline / Spec nếu FR nói |
| Performance (15) | `max_ms` trên các case chính (2000 ms) | Baseline |
| Rate limiting (20) | Vòng lặp N request → kỳ vọng 429 | Exploratory nếu spec không yêu cầu |
| Security (17) | Bước 4 | Spec (SEC-xx) |
| Maintainability (23) | Schema khớp spec | Spec |
| Scalability (16), Availability (18), Logging (21) | Không kiểm được trong phạm vi Postman/black-box | Ghi `Không áp dụng` + lý do |
