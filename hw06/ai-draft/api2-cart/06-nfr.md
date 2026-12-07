# API 2 — Bước 6: NFR áp dụng được

> Skill `api-testing` → `references/api-techniques.md §6`, slide 14–23. Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01`–`05` (đã duyệt). Chưa chạy test — không có PASS/FAIL.
> Như API 1: `README.md` **không có** yêu cầu phi chức năng cho API → mọi case dưới đây là **Baseline** hoặc **Exploratory**.

## 1. Chọn NFR

| NFR (slide) | Áp dụng cho API 2? | Cách kiểm | Ở đâu |
|---|---|---|---|
| Performance (15) | **Có** | `max_ms: 2000` trên mọi step; gọi lặp có `assert_each` | Mọi case + N01, N02 |
| Reliability (19) | **Có** | Cộng dồn đúng qua nhiều lần gọi liên tiếp; server vẫn phục vụ đúng **sau** request lỗi | N02, N04 |
| Error handling (22) | **Có** | Mỗi kiểu lỗi một case, JSON, không lộ nội bộ | Đã có: P04–P17, SC16, SC17, SC18 — không thêm case trùng |
| Rate limiting (20) | Có, **Exploratory** | Burst request | N03 |
| Idempotency | **Không áp dụng như yêu cầu**: `POST /api/cart` theo FR-07 *cố ý* không idempotent (thêm lại = cộng dồn) | Đã kiểm hành vi cộng dồn ở P23, ST03 | — |
| Security (17) | Có | Bước 4 | SC01–SC18 |
| Maintainability / contract (23) | Có | Bước 5 | SH01–SH04 |
| Scalability (16) | **Không áp dụng** | Cần tải đồng thời; Newman chạy tuần tự — thuộc kiểm thử hiệu năng | — |
| Availability (18) | **Không áp dụng** | SUT local, khởi động lại mỗi lần chạy | — |
| Logging (21) | **Không áp dụng** | Log phía server, black-box không đọc được | — |
| Giỏ không mất khi server khởi động lại (Q8) | **Không áp dụng** | Mỗi lần chạy phải reset DB → không quan sát được ổn định | — |
| Nhãn "Tổng cộng", hình minh họa giỏ rỗng, dialog xác nhận xóa (FR-07) | **Không áp dụng** | Yêu cầu UI | — |

## 2. Test case

| #TC | Loại / Nguồn | Ref | Request / các step | Expected Output |
|---|---|---|---|---|
| N01 | Baseline | slide 15 | User riêng thêm id 1 → `GET /api/cart` lặp 20 lần (`repeat: 20`, `assert_each`) | Mọi lần `200`, schema `Cart`, `< 2000 ms` |
| N02 | Baseline | slide 15, 19; FR-07 | User riêng `POST {id:3, quantity:1}` lặp 20 lần (`assert_each`) → `GET` | Mọi POST `200`/`201` và `< 2000 ms`; `GET`: **một** dòng `id = 3`, `quantity = 20` (không mất hay nhân đôi lần thêm nào) |
| N03 | Exploratory | slide 20, OWASP-API4 | `GET /api/cart` (user `buyer`) burst 100 lần (`assert_each`) | Mọi lần `200` hoặc `429`; không `5xx`; nếu `429` thì có `Retry-After`. Không có `429` chỉ là **quan sát** (spec không yêu cầu rate limit) |
| N04 | Baseline | slide 19, 22 | User riêng: 1. `POST` JSON hỏng `{"id": 1,` · 2. `POST` body `{}` · 3. `POST {id:4, quantity:1}` hợp lệ · 4. `GET` | 1, 2: `400` + JSON · 3: `200`/`201` · 4: đúng 1 dòng `id = 4` — server vẫn phục vụ đúng sau request lỗi (không treo, không lưu rác từ request lỗi) |

## 3. Giả định và điểm cần duyệt

- **Ngưỡng 2000 ms** là Baseline của slide; FAIL chỉ là *candidate bug* hiệu năng.
- **N02** gần với ST03 (cộng dồn 3 lần) nhưng khác mục đích: kiểm **độ tin cậy ở số lượng lớn hơn** và thời gian từng lần gọi. Nếu sinh viên thấy trùng, có thể gộp ở audit.
- **N04** được thêm vì API 1 run 2 cho thấy SUT có thể **dừng hẳn** sau một request (TC86). Case này kiểm phía API 2: sau JSON hỏng server vẫn trả lời request kế tiếp.
- **N03** chạy 100 request trên SUT local; có thể loại bằng `--exclude` nếu muốn CI nhanh.
- Bước 6 thêm **4 case**; tổng sau Bước 2–6 khoảng **80 case** (sẽ rà trùng ở Bước 7).
