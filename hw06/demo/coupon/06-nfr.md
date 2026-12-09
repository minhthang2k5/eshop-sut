# API Coupon — Bước 6: NFR áp dụng được (POST /api/apply-coupon, FR-09)

> Skill `api-testing` → `references/api-techniques.md §6`, slide 14–23. Bản nháp AI, **người học duyệt**. Chưa chạy — không có PASS/FAIL.
> `README.md` **không có** yêu cầu phi chức năng cho API → mọi case dưới đây là **Baseline** hoặc **Exploratory**. Ngưỡng 2000 ms là Baseline của slide 15.

## 1. Chọn NFR

| NFR (slide) | Áp dụng? | Cách kiểm | Ở đâu |
|---|---|---|---|
| Performance (15) | **Có** | `max_ms: 2000` trên mọi step; lặp có `assert_each` | Mọi case + N01, N02 |
| Reliability (19) | **Có** | Kết quả ổn định khi gọi lặp; server vẫn đúng **sau** request lỗi | N02, N04 |
| Error handling (22) | **Có** | Mỗi kiểu lỗi một case, JSON, không lộ nội bộ | Đã có: P03–P25, B01…, SC09–SC21, SCH04–SCH09 — **không thêm trùng** |
| Rate limiting (20) | Có, **Exploratory** | Burst request | N03 |
| Idempotency | **Chỉ áp dụng có điều kiện**: spec §5.1 mô tả "chỉ tính toán" → gọi lặp phải cho cùng kết quả; nhưng nếu H1 (apply ghi lượt) thì lặp lần M+1 bị từ chối **đúng spec** (C5, S01) | N02 dùng mã `max_uses_per_user` lớn để tách khỏi C5 | N02 |
| Security (17) | Có | Bước 4 | SC01–SC26 |
| Maintainability / contract (23) | Có | Bước 5 | SCH01–SCH10 |
| Scalability (16) | **Không áp dụng** | Cần tải đồng thời; Newman tuần tự → thuộc kiểm thử hiệu năng (JMeter, HW05) | — |
| Availability (18) | **Không áp dụng** | SUT local, khởi động lại mỗi lần chạy | — |
| Logging (21) | **Không áp dụng** | Log phía server, black-box không đọc được | — |
| Chịu race condition khi 2 request đồng thời (C5) | **Không áp dụng trong Newman** | Đã ghi `S10` là `manual` | — |
| Hiển thị ô nhập mã ở Checkout (FR-09 mô tả UI) | **Không áp dụng** | Yêu cầu UI, không thuộc API | — |

## 2. Test case

Dữ liệu: admin tạo mã `PERF{{runId}}` (`fixed`, `discount_value=10000`, `min_order_amount=0`, `expired_at=2099-12-31`, **`max_uses_per_user=1000`**) để lặp nhiều lần mà không chạm C5; user riêng `coupon_{{runId}}_N`.

| #TC | Loại / Nguồn | Ref | Request / các step | Expected Output |
|---|---|---|---|---|
| **N01** | Baseline | slide 15 | Mọi step của các case chính (P01, P02, B02, B07, B10, S06) | `< 2000 ms` mỗi step; không thêm request riêng, chỉ gắn `max_ms: 2000` |
| **N02** | Baseline | slide 15, 19; §5.1 "chỉ tính toán" | 1) admin tạo `PERF{{runId}}`. 2) user riêng apply `PERF{{runId}}` với `total_amount=500000`, **lặp 20 lần** (`assert_each`) | Mọi lần 200, cùng `discount_amount=10000` và `final_amount=490000` (kết quả ổn định, không trôi), khớp `CouponResult`, mỗi lần `< 2000 ms` |
| **N03** | Exploratory | slide 20, OWASP-API4 | user riêng gửi apply `code=NOSUCH` (lỗi C1, không tiêu lượt) **burst 100 lần** (`assert_each`) | Mọi lần 4xx (C1) hoặc `429`; không `5xx`. Nếu `429` thì có `Retry-After`. Không có `429` chỉ là **quan sát** (spec không yêu cầu rate limit) |
| **N04** | Baseline | slide 19, 22 | user riêng: 1) apply JSON hỏng `{"code":`. 2) apply `{}`. 3) apply SAVE10/500000 hợp lệ | 1), 2): 400 + JSON. 3): **200** `final_amount=450000` — server còn phục vụ đúng và lượt dùng không bị tiêu bởi request lỗi |

## 3. Giả định và điểm cần duyệt

- **N01** không thêm request, chỉ là ràng buộc latency gắn vào case hiện có; FAIL là *candidate bug* hiệu năng, không phải vi phạm requirement.
- **N02** vừa kiểm hiệu năng vừa kiểm idempotency của phép tính; mã `PERF` có 1000 lượt để không dính C5. Nếu H1 sai (apply không ghi lượt) thì case vẫn đúng.
- **N03** chạy 100 request tuần tự trên SUT local; có thể loại bằng `--exclude` để CI nhanh. Dùng mã không tồn tại để không tiêu lượt của mã thật.
- **N04** được thêm vì API 1 run 2 cho thấy SUT có thể dừng hẳn sau một request; case này kiểm phía API coupon.
- Bước 6 thêm **4 case** (N01–N04). Tổng sau Bước 2–6 khoảng **110 case thiết kế** (P25 + B20 + S10 + D5 + SC26 + SCH10 + N4); nhiều case chỉ **tái sử dụng** request nên số step thực tế ít hơn. Sẽ rà trùng ở Bước 7.
