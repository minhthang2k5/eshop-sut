# API 2 — Bước 0 & Bước 1: Model endpoint và Input/Output

> Skill `api-testing`, công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt** trước khi sang Bước 2.
> Nguồn oracle: `api_specification.md` §4 (đầu mục), §4.1, §4.2, §4.3; `README.md` FR-06, FR-07, FR-08, FR-12, SEC-02, SEC-04, SEC-05. Không dùng `server.js` làm oracle.

## 0. Model endpoint (Bước 0 — `spec_to_model.py`, file `model.json`)

| Endpoint | Spec | Auth | Tham số | Response mẫu trong spec |
|---|---|---|---|---|
| `GET /api/cart` | §4.1 "Lấy giỏ hàng" | **token** | — | **không có** |
| `POST /api/cart` | §4.2 "Thêm vào giỏ hàng" | **token** | body `id`, `name`, `price`, `quantity` | **không có** |

**Cần xác nhận:**
- **Auth = token (user đã đăng nhập):** lần này không phải đoán — §4 ghi rõ *"Yêu cầu Header: `Authorization: Bearer <token>`"* cho cả mục Giỏ hàng & Đơn hàng; SEC-02 "API có tính bảo mật phải yêu cầu JWT hợp lệ". Không yêu cầu role admin. *(đề xuất: xác nhận)*
- Spec **không có** endpoint sửa số lượng / xóa dòng trong giỏ (FR-07 nói có nút +/-, nút Xóa ở UI) → ngoài phạm vi; chỉ ghi nhận ở Bước 4 (OWASP-API9) nếu cần.
- Spec không cho response mẫu → cấu trúc một dòng giỏ suy từ body §4.2 (`id`, `name`, `price`, `quantity`) + cột FR-07 (Sản phẩm, Đơn giá, Số lượng, Thành tiền).

## 1. Input

### 1.1 `POST /api/cart`

| Input | Vị trí | Kiểu | Ràng buộc theo spec | Nguồn | Chưa xác định |
|---|---|---|---|---|---|
| `Authorization` | header | `Bearer <JWT>` | **Bắt buộc**, JWT hợp lệ | §4, SEC-02 | Token hết hạn / của user đã bị xóa xử lý sao? |
| `Content-Type` | header | `application/json` | Body là JSON | §4.2 | Body không phải JSON / thiếu header? |
| `id` | body | số nguyên | Id sản phẩm cần thêm | §4.2 | Bắt buộc? Phải là sản phẩm **đang tồn tại** (§3)? Kiểu chuỗi `"1"` có được nhận? |
| `name` | body | chuỗi | Tên sản phẩm | §4.2 | Server dùng tên client gửi hay lấy từ DB? Nếu khác tên thật thì sao? |
| `price` | body | số | Đơn giá | §4.2 | **Server có tin giá do client gửi không?** FR-08 yêu cầu backend tự tính tổng, không nhận `total_amount` từ client → tinh thần là không tin số tiền từ client |
| `quantity` | body | số nguyên | Số lượng; **nguyên dương, tối thiểu 1** | §4.2; FR-06 "chỉ nhận số nguyên dương, tối thiểu là 1" | Tối đa? `0`, âm, thập phân, chuỗi? Thiếu thì mặc định 1? |
| field thừa (`user_id`, `total`…) | body | — | Không có trong spec | — | Bị bỏ qua hay ghi được (mass assignment)? |
| `X-Student-Id` | header | chuỗi | Bắt buộc theo đề HW06 | Đề §6.4 | — |

### 1.2 `GET /api/cart`

| Input | Vị trí | Kiểu | Ràng buộc | Nguồn | Chưa xác định |
|---|---|---|---|---|---|
| `Authorization` | header | `Bearer <JWT>` | **Bắt buộc** — giỏ trả về là của user trong token | §4, SEC-02 | — |
| query (`user_id`…) | query | — | Không có trong spec | — | Có cho xem giỏ người khác qua tham số không (BOLA)? |

### 1.3 Trạng thái hệ thống (input ẩn)

| Trạng thái | Ghi chú (seed `backend/database.js` chỉ dùng làm **dữ liệu test**, không làm oracle) |
|---|---|
| Giỏ hàng của user hiện tại | Rỗng hoặc đã có dòng; giỏ **gắn với từng user** |
| Sản phẩm đã có trong giỏ chưa | Quyết định "tăng số lượng" hay "tạo dòng mới" (FR-07) |
| Tập sản phẩm | 5 sản phẩm seed id 1–5 (giá: 30 000 000, 28 000 000, 45 000 000, 6 000 000, 4 000 000) |
| Tài khoản | Mỗi case STATE tự đăng ký user riêng (`..._{{runId}}`) để giỏ không dùng chung; seed `test@eshop.com` chỉ dùng khi cần |
| Checkout (FR-08) | Sau thanh toán thành công, giỏ phải được **xóa** → ảnh hưởng `GET /api/cart` (Bước 3) |

## 2. Output

| Output | Endpoint | Kỳ vọng | Loại oracle | Nguồn |
|---|---|---|---|---|
| Thêm thành công | POST | `200`/`201` + JSON | Baseline | slide 24 |
| Side-effect của POST | POST → GET | Dòng mới xuất hiện trong `GET /api/cart` của **chính user đó** với đúng `id`, `quantity` | Spec | §4.1–4.2, FR-07 |
| Thêm sản phẩm đã có | POST → GET | **Tăng** `quantity` của dòng cũ, **không** thêm dòng mới | Spec | FR-07 |
| Giỏ của user | GET | `200` + mảng các dòng giỏ; giỏ rỗng → `[]` (FR-07 empty state) | Spec (suy luận) | §4.1, FR-07 |
| Schema một dòng giỏ | GET | `id` integer, `name` string, `price` number > 0, `quantity` integer ≥ 1 — **trên mọi phần tử** | Spec (suy luận) | §4.2 body, FR-06, FR-07 |
| Đơn giá trong giỏ | GET | Bằng **giá của sản phẩm** trong `GET /api/products/:id`, không phải giá client tự đặt | Spec (suy luận) | FR-08 (backend tự tính tiền) — **cần sinh viên xác nhận** |
| Không token / token sai | cả hai | `401` + JSON lỗi | Spec | §4, SEC-02 |
| Dữ liệu sai (`quantity` ≤ 0, thiếu `id`, sản phẩm không tồn tại) | POST | `400` (hoặc `404` cho sản phẩm không tồn tại) + JSON lỗi; giỏ **không đổi** | Spec / Baseline | FR-06; slide 24 |
| Cô lập giữa user | GET | User A **không** thấy dòng giỏ của user B | Spec | SEC-02 (giỏ theo token), OWASP-API1 |
| Lỗi server | cả hai | Không lộ SQL, stack trace, HTML (đã thấy body JSON hỏng trả HTML stack trace ở API login) | Baseline | slide 22 |
| Header | cả hai | `Content-Type: application/json` | Baseline | slide 6 |
| Latency | cả hai | `< 2000 ms` | Baseline | slide 15 |
| GET không có side-effect | GET | Gọi lặp không đổi giỏ | Baseline | slide 19 |

## 3. Điểm spec im lặng — sẽ xử lý ở Bước 2

| # | Câu hỏi | Đề xuất xử lý |
|---|---|---|
| Q1 | `price` / `name` do client gửi có được tin? | Kỳ vọng giỏ hiển thị **giá thật** của sản phẩm (FR-08: không tin số tiền từ client); đánh `Spec` (suy luận) — **cần xác nhận** vì đây là kỳ vọng quyết định nhiều case |
| Q2 | `quantity` hợp lệ | Số nguyên ≥ 1 theo FR-06 → `Spec`; không có UB → dùng extreme test data (ví dụ `1 000 000`, `2^53`) và đánh `Exploratory` cho UB |
| Q3 | Thiếu `quantity` | Spec không nói mặc định → kỳ vọng `400` hoặc thêm với `quantity = 1` (`Exploratory`) |
| Q4 | `id` sản phẩm không tồn tại | Kỳ vọng `400`/`404`, giỏ không đổi (`Baseline`) |
| Q5 | Thêm lại sản phẩm đã có | Cộng dồn `quantity` (FR-07 — `Spec`) |
| Q6 | Mã thành công của POST | `200` hoặc `201` (`Baseline`) |
| Q7 | Response của POST | Không quy định → chỉ kiểm là JSON; kiểm kết quả bằng `GET /api/cart` (đọc lại side-effect) |
| Q8 | Giỏ lưu ở đâu / có mất khi server khởi động lại | Không kiểm được qua black-box ổn định → ghi `Không áp dụng` ở Bước 3, nêu là rủi ro |
