# Bước 1 — Input & Output: POST /api/apply-coupon (FR-09)

> Bản nháp AI, chờ người học duyệt. Nguồn: `api_specification.md` §5.1, `README.md` FR-09 (C1–C5, công thức, bảng mã mẫu), SEC-02, SEC-05.
> Không đọc `server.js`. Chỗ spec im lặng ghi `chưa xác định`.

## 1. Input

### 1.1 Header
| Input | Ràng buộc | Nguồn |
|---|---|---|
| `Authorization: Bearer <JWT>` | Bắt buộc theo C4 (thiếu/sai/hết hạn → từ chối). Spec §5.1 **không** ghi header này → mâu thuẫn nhẹ giữa API spec và FR-09, cần người duyệt xác nhận | FR-09 C4, SEC-02 |
| `Content-Type: application/json` | Body là JSON | spec §5.1 |
| `X-Student-Id` | Gắn ở Bước 9 (collection) | skill |

### 1.2 Body
| Field | Kiểu | Ràng buộc đã biết | Chưa xác định |
|---|---|---|---|
| `code` | string | Phải tồn tại và `is_active = 1` (C1). Mã mẫu: `SAVE10`, `BIGBUY`, `VIP100`, `EXPIRED` | Phân biệt hoa/thường, trim khoảng trắng, độ dài tối đa, mã rỗng |
| `total_amount` | integer (VND) | Đủ ngưỡng `>= min_order_amount` (C3, biên **bao gồm**) | Âm, 0, số thập phân, chuỗi số, giá trị cực lớn; có bắt buộc không |
| `user_id` | integer | Ví dụ `1`; dùng để đếm lượt dùng (C5) | Có phải khớp với user trong token không (nguy cơ BOLA); có bắt buộc không |

### 1.3 Trạng thái hệ thống (ảnh hưởng kết quả)
| Trạng thái | Liên quan | Nguồn |
|---|---|---|
| Coupon: `type`, `discount_value`, `min_order_amount`, `expired_at`, `is_active`, `max_uses_per_user` | C1, C2, C3, C5, công thức | FR-09, FR-17 |
| Số lần user đã dùng mã | C5: `đã_dùng < max_uses_per_user` | FR-09 C5 |
| Ngày hiện tại so với `expired_at` | C2: phải **trước** `expired_at` | FR-09 C2 |
| Token: hợp lệ / hết hạn / sai chữ ký / không có | C4 | FR-09 C4, SEC-02 |
| Role của user (user thường / admin) | Spec không nêu hạn chế | chưa xác định |

Bảng mã mẫu (seed theo spec): 
| Mã | Loại | Giá trị | Ngưỡng | Hạn | Lượt/người |
|---|---|---|---|---|---|
| SAVE10 | percent | 10 | 300,000 | 2099-12-31 | 1 |
| BIGBUY | fixed | 50,000 | 500,000 | 2099-12-31 | 1 |
| VIP100 | fixed | 100,000 | 300,000 | 2099-12-31 | 2 |
| EXPIRED | percent | 20 | 100,000 | 2020-01-01 | 1 |

## 2. Output

| Output | Kỳ vọng | Nguồn / ghi chú |
|---|---|---|
| Status thành công | 200 (spec không ghi mã cụ thể cho 5.1) | Baseline |
| Body thành công | JSON chứa `discount_amount`, `final_amount` (số) | spec §5.1 |
| Công thức | percent: `discount_amount = total × discount_value / 100`; fixed: `= discount_value`; `final_amount = total − discount_amount` | FR-09 |
| Làm tròn percent khi không chia hết | chưa xác định | — |
| Fixed lớn hơn total (final âm?) | chưa xác định (với mã mẫu ngưỡng ≥ giá trị nên khó xảy ra) | — |
| Lỗi C1 (mã không tồn tại/không active) | Từ chối bằng mã lỗi 4xx + JSON lỗi; mã chính xác spec không nêu → Baseline 400/404 | Baseline |
| Lỗi C2 (hết hạn), C3 (dưới ngưỡng), C5 (hết lượt) | Từ chối 4xx + JSON lỗi (không trả `final_amount` giảm giá) | FR-09 / Baseline |
| Lỗi C4 (không đăng nhập) | 401 | FR-09 C4, SEC-02 |
| Body thiếu/sai kiểu/không phải JSON | 400, không 500, không lộ stack trace | Baseline |
| Header | `Content-Type: application/json` | Baseline |
| Latency | ≤ 2000 ms | slide 15 (NFR) |

### Side-effect
- Spec §5.1 mô tả endpoint chỉ "tính toán" tổng tiền → **không rõ** có ghi nhận lượt dùng (làm tăng bộ đếm C5) khi gọi apply-coupon hay chỉ khi checkout. **Chưa xác định** — ảnh hưởng thiết kế test state (Bước 3): nếu apply không tăng lượt thì không thể test C5 chỉ bằng endpoint này. Cần người duyệt chốt cách xử lý (ví dụ: dùng user seed đã có lượt dùng, hoặc đi qua checkout).
- Đọc lại: không có endpoint đọc lượt dùng; có thể kiểm gián tiếp bằng gọi apply lần 2 cùng user/mã.

## 3. Câu hỏi cần người duyệt trước Bước 2
1. Xác nhận auth = Bearer JWT (C4) dù spec §5.1 không ghi header.
2. `user_id` trong body có phải khớp user trong token? (quyết định có case BOLA hay không)
3. Gọi apply-coupon có tăng lượt dùng (C5) không? Cách chuẩn bị dữ liệu cho case C5.
4. Tài khoản test: lấy từ seed `backend/database.js` — đồng ý dùng user seed + admin seed?
