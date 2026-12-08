# API 3 — Bước 0 & Bước 1: Model endpoint và Input/Output

> Skill `api-testing`, công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt** trước khi sang Bước 2.
> Nguồn oracle: `api_specification.md` §1.2 (login trả `token` + `user`), §2 (`GET /api/users/me`), §6 (đầu mục), §6.1; `README.md` FR-12, FR-19, SEC-01, SEC-02, SEC-03, SEC-05, SEC-06. Không dùng `server.js` làm oracle.

## 0. Model endpoint (Bước 0 — `spec_to_model.py`, file `model.json`)

| Endpoint | Spec | Auth | Tham số | Response mẫu trong spec |
|---|---|---|---|---|
| `GET /api/admin/users` | §6.1 "Lấy danh sách người dùng" | **admin** | — | **không có** |
| `DELETE /api/admin/users/:id` | §6.1 "Xóa người dùng" | **admin** | path `id` | **không có** |

**Cần xác nhận:**
- **Auth = admin:** script đánh dấu `auth` là *đoán*, nhưng lần này có căn cứ rõ: §6 ghi *"Tất cả API dưới đây yêu cầu `Authorization: Bearer <token>` và tài khoản phải có quyền Admin"*; FR-12 ("`/api/admin/*` phải yêu cầu JWT hợp lệ **và** `role = 'admin'` trong Token"); SEC-03 (không chỉ kiểm tra sự tồn tại của token). *(đề xuất: xác nhận)*
- Spec **không có** response mẫu cho cả hai endpoint → cấu trúc một user suy từ nơi khác của spec: §1.1 body đăng ký (`name`, `email`), §1.2 login trả `user`, §2.2 (`shipping_address`, `phone`), FR-12 (`role`). Field `id` suy từ path `:id` và §1.1 (`"id": 1`).
- Không có endpoint sửa/khóa user, đổi role → ngoài phạm vi.

## 1. Input

### 1.1 `GET /api/admin/users`

| Input | Vị trí | Kiểu | Ràng buộc theo spec | Nguồn | Chưa xác định |
|---|---|---|---|---|---|
| `Authorization` | header | `Bearer <JWT>` | **Bắt buộc**; JWT hợp lệ **và** `role = 'admin'` trong token | §6, FR-12, SEC-02, SEC-03 | Mã lỗi khi thiếu token / sai token / đúng token nhưng không phải admin — spec không nêu |
| query (`role`, `search`, `page`…) | query | — | Không có trong spec | — | Bị bỏ qua? Có lọc/phân trang không? |
| `X-Student-Id` | header | chuỗi | Bắt buộc theo đề HW06 | Đề §6.4 | — |

### 1.2 `DELETE /api/admin/users/:id`

| Input | Vị trí | Kiểu | Ràng buộc theo spec | Nguồn | Chưa xác định |
|---|---|---|---|---|---|
| `Authorization` | header | `Bearer <JWT>` | Như trên — chỉ admin | §6, FR-12, SEC-03 | — |
| `:id` | path | số nguyên | Id user cần xóa; **không được là id của chính tài khoản đang đăng nhập** | §6.1, FR-19 | Id không tồn tại / `0` / âm / không phải số / thập phân trả gì? Xóa admin **khác** (không phải mình) có được không? |
| body | — | — | Không có | — | Body thừa bị bỏ qua? |

### 1.3 Trạng thái hệ thống (input ẩn)

| Trạng thái | Ghi chú (seed `backend/database.js` chỉ dùng làm **dữ liệu test**, không làm oracle) |
|---|---|
| Tập user | Seed: `admin@eshop.com` (admin, id 1), `test@eshop.com` (user, id 2). Case xóa phải **tự đăng ký user riêng** (`..._{{runId}}`) — không xóa user seed |
| Vai trò người gọi | admin seed / user thường tự đăng ký. Spec không có API tạo admin thứ hai → kịch bản "admin xóa admin khác" chỉ làm được nếu có cách tạo admin (xem Q6) |
| Danh tính người gọi | id lấy từ `user.id` trong response login (§1.2) — dùng cho kịch bản tự xóa (FR-19) |
| Dữ liệu liên quan của user bị xóa | Đơn hàng, giỏ hàng, token đã cấp — spec không nói xử lý thế nào (xem Q4, Q5) |
| Lặp lại | Xóa cùng id hai lần |

## 2. Output

| Output | Endpoint | Kỳ vọng | Loại oracle | Nguồn |
|---|---|---|---|---|
| Danh sách user | GET | `200` + **mảng** user, chứa mọi user (ít nhất 2 user seed + user vừa đăng ký) | Spec | FR-19 "xem danh sách tất cả người dùng" |
| Không lộ mật khẩu | GET | **Không** phần tử nào có field `password` (kể cả hash); body không chứa mật khẩu seed | Spec | FR-19 "không lộ mật khẩu", SEC-01 |
| Không lộ bí mật khác | GET | Không có `reset_token` (OTP — SEC-07), không có `login_attempts`/`locked_until` | Baseline | OWASP-API3 (BOPLA) |
| Schema một user | GET | `id` integer, `name` string, `email` string, `role` ∈ {`admin`, `user`} — **trên mọi phần tử** | Spec (suy luận) | §1.1, §1.2, FR-12 |
| Xóa thành công | DELETE | `200`/`204` (+ JSON `{message}` nếu có body) | Baseline | slide 24 |
| Side-effect của xóa | DELETE → GET | User biến mất khỏi danh sách; **không** đăng nhập lại được | Spec (suy luận) | FR-19; §1.2 |
| Xóa chính mình | DELETE | Bị từ chối (`400`/`403`), tài khoản **vẫn còn** trong danh sách và vẫn đăng nhập được | Spec | FR-19 "không được xóa chính tài khoản đang đăng nhập" |
| Không token / token sai / giả mạo | cả hai | `401` + JSON lỗi; không xóa được gì | Spec | SEC-02 |
| Token hợp lệ của **user thường** | cả hai | `403` + JSON lỗi; không thấy danh sách, không xóa được | Spec | FR-12, SEC-03 |
| Id không tồn tại / sai định dạng | DELETE | `404` (không tồn tại) / `400` (sai định dạng) + JSON lỗi; không user nào bị xóa | Baseline | slide 24 |
| Lỗi server | cả hai | Không lộ SQL, stack trace, HTML | Baseline | slide 22 |
| Header | cả hai | `Content-Type: application/json` | Baseline | slide 6 |
| Latency | cả hai | `< 2000 ms` | Baseline | slide 15 |
| GET không có side-effect | GET | Gọi lặp không đổi danh sách | Baseline | slide 19 |

## 3. Điểm spec im lặng — sẽ xử lý ở Bước 2

| # | Câu hỏi | Đề xuất xử lý |
|---|---|---|
| Q1 | Mã lỗi khi user thường gọi API admin | `403` (có token hợp lệ nhưng không đủ quyền — slide 24); `401` chỉ cho thiếu/sai token. Đánh `Spec` cho việc **bị từ chối**, `Baseline` cho con số mã lỗi |
| Q2 | Danh sách có những field nào | Bắt buộc `id`, `name`, `email`, `role` (suy luận, `Spec`); **cấm** `password`, `reset_token` (`Spec`/`Baseline`). Field khác (`phone`, `shipping_address`) được phép |
| Q3 | Xóa id không tồn tại / xóa lần hai | `404` (`Baseline`) — không phải `200` |
| Q4 | Token của user đã bị xóa | Phải mất hiệu lực với API cần đăng nhập (`401`/`403`) — `Spec` (suy luận từ SEC-02 "JWT hợp lệ"); quan sát qua `GET /api/users/me` (§2.1). API 2 run 1–2 đã thấy token của user bị xóa vẫn dùng được giỏ |
| Q5 | Đơn hàng / giỏ của user bị xóa | Spec im lặng → `Exploratory`: không `5xx` ở API khác sau khi xóa |
| Q6 | Admin xóa admin khác | Spec chỉ cấm tự xóa; không có API tạo admin → **không thiết kế được** bằng black-box thuần; ghi `Không áp dụng` hoặc làm nếu sinh viên muốn dùng mass assignment `role` lúc đăng ký (kiểm SEC-06 ở Bước 4) |
| Q7 | Định dạng `:id` | Số nguyên ≥ 1; `0`, âm, `abc`, `1.5`, rất lớn → `400`/`404` (`Baseline`) |
| Q8 | Phân trang / lọc | Không có trong spec → tham số lạ bị bỏ qua (`Exploratory`) |
