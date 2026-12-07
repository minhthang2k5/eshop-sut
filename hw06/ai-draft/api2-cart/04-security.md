# API 2 — Bước 4: Security

> Skill `api-testing` → `references/security-checklist.md`. Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01`–`03` (đã duyệt). Chưa chạy test — không có PASS/FAIL. Chỉ tấn công SUT trên `localhost`; reset DB sau khi chạy.
> Nguồn oracle: `api_specification.md` §4, §6.1; `README.md` SEC-02, SEC-04, SEC-05, FR-06, FR-07, FR-08; OWASP API Security Top 10 (2023); slide 17, 22, 26.

## 1. Bề mặt tấn công của API 2

| Điểm vào | Rủi ro chính |
|---|---|
| Header `Authorization` (bắt buộc) | Token sai / giả / `alg:none` / của user đã bị xóa vẫn được nhận (SEC-02, OWASP-API2) |
| Danh tính "giỏ của ai" | Đọc/ghi giỏ của user khác qua tham số hoặc field `user_id` (OWASP-API1 BOLA) |
| Body `price`, `name` | Client tự đặt giá / tên (OWASP-API6, FR-08) — đã có P18–P22, ST04, ST11 |
| Body `id`, `name` | SQL injection (SEC-05), XSS lưu trữ (SEC-04) |
| Body `quantity` | Số âm để giảm tiền (OWASP-API6), số cực lớn (OWASP-API4) |
| Body thô | JSON hỏng / sai `Content-Type` / body rất lớn → lộ lỗi nội bộ (OWASP-API8, API4) |

## 2. Auth matrix (endpoint cần token)

| Hàng | Header | `POST /api/cart` | `GET /api/cart` | Kỳ vọng |
|---|---|---|---|---|
| A1 | không gửi | P02 (Bước 2), ST08 đọc lại | G02 | `401` |
| A2 | `Bearer` rỗng (sai format) | **SC01** | **SC02** | `401` |
| A3 | chuỗi rác | P03 | G03 | `401` |
| A4 | JWT `{id:1, role:"user"}` ký bằng khóa khác | **SC03** | **SC04** | `401` |
| A5 | JWT `alg: none` | **SC05** | **SC06** | `401` |
| A6 | token user thường | (hợp lệ — giỏ là chức năng của user) | | 2xx |
| A7 | token admin | Không áp dụng: spec không cấm admin có giỏ | | — |
| A8 | token của user **đã bị xóa** | **SC07** | **SC07** | `401`/`403` |

JWT giả mạo dùng `id: 1` (trùng id tài khoản admin seed) — nếu SUT nhận token giả thì kẻ tấn công thao tác được **giỏ của admin**; SC03/SC04 kiểm thêm giỏ admin không bị đổi.

## 3. Test case

| #TC | Loại / Nguồn | Ref | Request / các step | Expected Output |
|---|---|---|---|---|
| SC01 | Spec | SEC-02, OWASP-API2 | 1. user `buyer` `GET` (snapshot) · 2. `POST` danh nghĩa với header `Authorization: Bearer` · 3. `buyer` `GET` | 2: `401` + JSON · 3: giống snapshot |
| SC02 | Spec | SEC-02, OWASP-API2 | `GET /api/cart` với `Authorization: Bearer` | `401` + JSON |
| SC03 | Spec | SEC-02, OWASP-API2 | 1. admin `GET /api/cart` (snapshot giỏ admin) · 2. `POST {id:2, quantity:1}` với `forged:user` (id 1) · 3. admin `GET` | 2: `401` · 3: giỏ admin giống snapshot |
| SC04 | Spec | SEC-02, OWASP-API2 | `GET /api/cart` với `forged:user` | `401`; body **không** phải mảng giỏ |
| SC05 | Spec | SEC-02, OWASP-API2 | `POST` danh nghĩa với `alg_none:user` | `401` |
| SC06 | Spec | SEC-02, OWASP-API2 | `GET` với `alg_none:user` | `401`; body không phải mảng giỏ |
| SC07 | Spec | SEC-02, OWASP-API2 | 1. đăng ký + đăng nhập user D (lưu token, id) · 2. D `POST id 1` · 3. admin `DELETE /api/admin/users/{{userId_D}}` · 4. D `GET /api/cart` · 5. D `POST id 2` | 3: `200`/`204` · 4, 5: `401`/`403` — token của tài khoản đã xóa phải mất hiệu lực |
| SC08 | Spec | OWASP-API1, SEC-02 | 1. A `POST id 2` · 2. B `GET /api/cart?user_id={{userId_A}}` | 2: chỉ là giỏ của B — **không** chứa dòng `id = 2` của A |
| SC09 | Spec | OWASP-API1, OWASP-API3 | 1. A `GET` (snapshot) · 2. B `POST {id:3, quantity:1, user_id: {{userId_A}}}` · 3. A `GET` · 4. B `GET` | 3: giỏ A giống snapshot · 4: dòng `id = 3` (nếu thêm được) nằm ở giỏ **B** |
| SC10 | Baseline | OWASP-API3, SEC-01 | 1. `buyer` thêm id 1 · 2. `GET` | Không phần tử nào có `password`, `email`, `role`, `reset_token`; body không chứa `$2` (hash bcrypt) |
| SC11 | Spec | SEC-05, OWASP-API8 | `POST {id:"1 OR 1=1", quantity:1}` rồi `GET` | `400` + JSON; không `SQLITE`/`syntax`; giỏ không có dòng mới |
| SC12 | Spec | SEC-05 | 1. `POST {id:4, quantity:1, name:"x'); DROP TABLE cart; --"}` · 2. `GET` | 1: `200`/`201`/`400`, không lỗi SQL · 2: `200` + mảng (bảng giỏ vẫn còn) |
| SC13 | Spec | SEC-04, Q1 | 1. `POST {id:5, quantity:1, name:"<img src=x onerror=alert(1)>"}` · 2. `GET` | 2: `Content-Type` JSON; dòng `id = 5` có `name` = tên thật ("Bàn phím cơ Keychron Q1"), không phải payload |
| SC14 | Spec | OWASP-API6, FR-06 | 1. user riêng `POST {id:1, quantity:3}` · 2. `POST {id:1, quantity:-2}` · 3. `GET` | 2: `400` · 3: `quantity` vẫn `3` — không dùng số âm để giảm tiền |
| SC15 | Exploratory | OWASP-API4 | `POST` danh nghĩa với `name` dài 1 000 000 ký tự | `400`/`413`, hoặc `200` mà giỏ lưu tên thật; không `5xx`; `< 2000 ms` |
| SC16 | Baseline | OWASP-API8, slide 22 | `POST` body JSON hỏng `{"id": 1,` | `400` + JSON; body **không** chứa `node_modules`, `at `, `SyntaxError`, `<html` |
| SC17 | Exploratory | OWASP-API8 | `POST` body JSON hợp lệ nhưng `Content-Type: text/plain` | `400`/`415` + JSON, không `5xx`; giỏ không đổi |
| SC18 | Exploratory | OWASP-API9 | 1. `DELETE /api/cart` **không token** · 2. `buyer` `GET` | 1: `401`/`404`/`405` · 2: giỏ `buyer` không đổi |

## 4. Đối chiếu OWASP / SEC

| Mục | Áp dụng? | Case |
|---|---|---|
| OWASP-API1 BOLA | **Có — trọng tâm** (giỏ là dữ liệu riêng của user) | ST05, SC08, SC09 |
| OWASP-API2 Broken Authentication | Có | P02, P03, G02, G03, SC01–SC07 |
| OWASP-API3 BOPLA | Có | SC09 (`user_id`), SC10, P18–P22 (field `price`/`name`) |
| OWASP-API4 Resource Consumption | Có | B04, B05, SC15 |
| OWASP-API5 BFLA | **Không** — API 2 không có chức năng admin | — |
| OWASP-API6 Business Flow | **Có** | P18–P20, ST04, ST11, SC14 |
| OWASP-API7 SSRF | Không — API không nhận URL | — |
| OWASP-API8 Misconfiguration | Có | P04, SC11, SC16, SC17 |
| OWASP-API9 Inventory | Có (Exploratory) | SC18 |
| OWASP-API10 | Không áp dụng | — |
| SEC-01 | Gián tiếp | SC10 |
| SEC-02 | **Có** | auth matrix |
| SEC-03 | Không — API 2 không phải API admin | — |
| SEC-04 | Có (phần API) | SC13, P21 |
| SEC-05 | Có | SC11, SC12 |
| SEC-06, SEC-07 | Không áp dụng | — |

## 5. Giả định và điểm cần duyệt

- **SC07 dùng `DELETE /api/admin/users/:id` (API 3)** để tạo trạng thái "user đã bị xóa"; id lấy từ response đăng nhập (`user.id`) theo §1.2. Nếu API 3 có bug không xóa được thì SC07 không kết luận được — ghi rõ khi phân loại.
- **SC08, SC09** cần 2 user riêng (A, B). Tham số `user_id` **không có** trong spec — chính vì vậy là phép thử BOLA/mass assignment.
- **SC03** cần giỏ admin: chỉ **đọc** giỏ admin (không thêm hàng bằng token admin thật).
- **SC12** dùng payload `DROP TABLE` — chỉ chạy trên SUT local, DB reset sau mỗi lần chạy (quy tắc đạo đức, security-checklist §5). Nếu bảng thật sự bị xóa, mọi case giỏ sau đó fail dây chuyền → đặt SC12 ở **cuối** (`run_last`).
- **SC16** khác P04: P04 gửi text không phải JSON; SC16 gửi JSON **hỏng cú pháp** — trường hợp đã thấy trả HTML stack trace ở API login.
- **Kỳ vọng mã lỗi**: `401` cho mọi lỗi xác thực (Spec — SEC-02); `400` cho dữ liệu sai (Baseline).
- Bước 4 thêm **18 case**; tổng sau Bước 2–4 khoảng **72 case**.
