# API 1 — Bước 0 & Bước 1: Model endpoint và Input/Output

> Skill `api-testing`, công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt** trước khi sang Bước 2.
> Nguồn oracle: `api_specification.md` §3.1–3.3, `README.md` FR-05, FR-06, FR-12, SEC-02/04/05. Không dùng `server.js` làm oracle.

## 0. Model endpoint (Bước 0 — `spec_to_model.py`, file `model.json`)

| Endpoint | Spec | Auth (script đoán) | Tham số | Response mẫu trong spec |
|---|---|---|---|---|
| `GET /api/products` | §3.1 "Lấy danh sách sản phẩm" | none | query `search` (tùy chọn) — "tìm kiếm sản phẩm theo tên" | **không có** |
| `GET /api/products/:id` | §3.2 "Xem chi tiết một sản phẩm" | none | path `id` | **không có** |

**Cần xác nhận:**
- **Auth = none:** §3.1–3.2 không ghi yêu cầu token (khác §2, §4, §6 có ghi rõ); FR-12 chỉ bắt token cho `POST/PUT/DELETE /api/products`. → Hai endpoint GET là **public**. *(đề xuất: xác nhận)*
- Spec không cho response mẫu → schema sản phẩm suy từ body §3.3 (`name, price, description, imageUrl, category_id`) + FR-06 (Ảnh, Tên, Giá, Mô tả, Danh mục) + `id` (định danh dùng ở `/:id`).

## 1. Input

### 1.1 `GET /api/products`

| Input | Vị trí | Kiểu | Ràng buộc theo spec | Nguồn | Chưa xác định |
|---|---|---|---|---|---|
| `search` | query | chuỗi | Tùy chọn; tìm sản phẩm **theo tên** | §3.1, FR-05 | Khớp một phần hay toàn bộ? Phân biệt hoa thường? Trim khoảng trắng? Độ dài tối đa? Xử lý `search=` rỗng? Ký tự đặc biệt (`%`, `_`, `'`)? |
| (không có `search`) | — | — | Trả **danh sách tất cả** sản phẩm | §3.1, FR-05 "hiển thị danh sách tất cả sản phẩm" | Có phân trang/giới hạn số lượng không? Thứ tự? |
| Tham số query khác (`page`, `limit`, `category`…) | query | — | Không có trong spec | — | Bị bỏ qua hay bị từ chối? |
| `Authorization` | header | `Bearer <JWT>` | Không yêu cầu (public) | §3.1, FR-12 | Gửi token sai cho endpoint public thì xử lý sao? |
| `X-Student-Id` | header | chuỗi | Bắt buộc theo đề HW06 (không phải theo SUT) | Đề §6.4 | — |

### 1.2 `GET /api/products/:id`

| Input | Vị trí | Kiểu | Ràng buộc theo spec | Nguồn | Chưa xác định |
|---|---|---|---|---|---|
| `id` | path | định danh sản phẩm | Id của một sản phẩm | §3.2 | Kiểu (số nguyên dương?), miền giá trị, xử lý id không tồn tại / không phải số / âm / 0 |
| `Authorization` | header | `Bearer <JWT>` | Không yêu cầu | §3.2, FR-12 | — |

### 1.3 Trạng thái hệ thống (input ẩn)

| Trạng thái | Giá trị khi reset DB (seed `backend/database.js` — chỉ dùng làm **dữ liệu test**, không làm oracle) |
|---|---|
| Tập sản phẩm | 5 sản phẩm id 1–5: iPhone 15 Pro Max, Samsung Galaxy S24 Ultra, MacBook Pro M3, Tai nghe AirPods Pro 2, Bàn phím cơ Keychron Q1 |
| Danh mục | 1 Điện thoại, 2 Laptop, 3 Phụ kiện |
| Tài khoản | `admin@eshop.com` (admin), `test@eshop.com` (user) — dùng khi cần thay đổi tập sản phẩm (FR-15) để kiểm side-effect lên danh sách |

## 2. Output

| Output | Endpoint | Kỳ vọng | Loại oracle | Nguồn |
|---|---|---|---|---|
| Status thành công | cả hai | `200 OK` | Baseline | slide 24 |
| Body — danh sách | `/api/products` | Mảng sản phẩm; không `search` → **tất cả** sản phẩm | Spec | §3.1, FR-05 |
| Body — tìm kiếm | `/api/products?search=` | Mảng chỉ gồm sản phẩm có **tên** khớp từ khóa | Spec | §3.1, FR-05 |
| Body — không có kết quả | `/api/products?search=` | Mảng rỗng `[]` (FR-05 yêu cầu UI hiển thị empty state → API phải trả được "không có kết quả" một cách hợp lệ) | Spec (suy luận) | FR-05 |
| Body — chi tiết | `/api/products/:id` | Một object sản phẩm đúng `id` yêu cầu, đủ Tên, Giá, Mô tả, Ảnh, Danh mục | Spec | §3.2, FR-06 |
| Không tìm thấy | `/api/products/:id` | `404` + JSON lỗi | Baseline | slide 22, 24 |
| Id sai định dạng | `/api/products/:id` | `400` (hoặc `404`) + JSON lỗi | Baseline | slide 24 |
| Schema sản phẩm | cả hai | `id` integer, `name` string, `price` **number** (đơn vị ₫), `description` string, `imageUrl` string, `category_id` integer — **trên mọi phần tử** | Spec | §3.3 body, FR-05/06 |
| Từ khóa nguy hiểm | `/api/products?search=` | Được xử lý như dữ liệu: không lỗi SQL, không trả dữ liệu ngoài bảng sản phẩm | Spec | SEC-05 |
| Dữ liệu không bị diễn giải thành HTML | cả hai | Response là JSON (`Content-Type: application/json`), payload HTML trả nguyên văn như chuỗi | Spec/Baseline | SEC-04, FR-05 "hiển thị an toàn" |
| Lỗi server | cả hai | Không lộ câu SQL, stack trace, HTML | Baseline | slide 22 |
| Header | cả hai | `Content-Type: application/json` | Baseline | slide 6 |
| Latency | cả hai | `< 2000 ms` | Baseline | slide 15 |
| Side-effect | cả hai | **Không có** (GET là thao tác đọc) — gọi lặp không làm đổi dữ liệu | Baseline | HTTP GET an toàn, slide 19 |

## 3. Điểm spec im lặng — sẽ xử lý ở Bước 2

| # | Câu hỏi | Đề xuất xử lý |
|---|---|---|
| Q1 | Khớp một phần hay toàn bộ tên? | "Tìm theo tên" thông thường = chứa từ khóa → test cả hai; case khớp một phần gắn `Baseline` |
| Q2 | Phân biệt hoa thường? | Không quy định → `Exploratory` |
| Q3 | `search=` rỗng | Không quy định → kỳ vọng giống không có `search` (`Exploratory`) |
| Q4 | Ký tự `%`, `_` | Phải được coi là ký tự thường (SEC-05: không để input điều khiển câu truy vấn) → `Spec` |
| Q5 | Kiểu `price` | §3.3 body mẫu là số `100000` → schema `number` (`Spec`) |
| Q6 | Không tìm thấy `id` | Spec không nói → `404` (`Baseline`) |
| Q7 | Độ dài tối đa của `search` | Không có → dùng extreme test data 10 000 ký tự, không gọi là giới hạn của spec |
