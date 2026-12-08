# API 3 — Bước 4: Security

> Skill `api-testing` → `references/security-checklist.md`. Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01`–`03` (đã duyệt). Chưa chạy test — không có PASS/FAIL. Chỉ tấn công SUT trên `localhost`; reset DB sau khi chạy.
> Nguồn oracle: `api_specification.md` §1.1–1.3, §2.1–2.2, §6, §6.1; `README.md` FR-12, FR-19, SEC-01, SEC-02, SEC-03, SEC-04, SEC-05, SEC-06; OWASP API Security Top 10 (2023); slide 17, 22, 26.

## 1. Bề mặt tấn công của API 3

API 3 là API **nguy hiểm nhất** trong ba API: một lỗi phân quyền cho phép xem thông tin mọi tài khoản hoặc xóa người dùng (kể cả admin).

| Điểm vào | Rủi ro chính |
|---|---|
| Header `Authorization` | Token sai / giả / `alg:none` / bị sửa claim `role` vẫn được nhận (SEC-02, OWASP-API2) |
| Claim `role` trong token | User thường gọi được API admin (SEC-03, OWASP-API5 BFLA) |
| Nguồn của `role` | User tự trở thành admin qua đăng ký / cập nhật hồ sơ (SEC-06, OWASP-API3 mass assignment) |
| Response danh sách | Lộ `password`, hash, `reset_token` (FR-19, SEC-01, OWASP-API3) |
| Path `:id` | SQLi xóa hàng loạt (SEC-05); id viết khác (`01`, `2abc`) vượt qua kiểm tra "chính mình" hoặc xóa nhầm (OWASP-API6) |
| Method không có trong spec | `PUT`/`POST` trên `/api/admin/users…` (OWASP-API9) |
| Dữ liệu user hiển thị ở trang admin | Tên chứa HTML/JS (SEC-04 — phần API) |

## 2. Auth matrix (cả hai endpoint là API admin)

| Hàng | Header | `GET /api/admin/users` | `DELETE /api/admin/users/:id` | Kỳ vọng |
|---|---|---|---|---|
| A1 | không gửi | G02 (Bước 2) | D02 | `401` |
| A2 | `Bearer` rỗng (sai format) | **SC01** | **SC02** | `401` |
| A3 | chuỗi rác | G03 | D03 | `401` |
| A4 | JWT `{id:1, role:"admin"}` ký bằng khóa khác | **SC03** | **SC04** | `401` |
| A5 | JWT `alg: none`, `role: admin` | **SC05** | **SC06** | `401` |
| A5b | token **thật** của user thường, sửa payload thành `role: admin`, giữ chữ ký cũ | **SC07** | (dùng chung kết luận) | `401` — chữ ký không còn khớp |
| A6 | token hợp lệ của user thường | G04 | D04, **SC08** (tự xóa mình qua API admin) | `403` |
| A7 | token admin | G01 | D01 | `2xx` |
| A8 | token của user đã bị xóa | ST04 (qua `/api/users/me`) | — | `401`/`403` |

Mọi case DELETE ở bảng trên có **nạn nhân riêng**; sau request đọc lại danh sách bằng admin để xác nhận nạn nhân **còn**.

## 3. Test case

| #TC | Loại / Nguồn | Ref | Request / các step | Expected Output |
|---|---|---|---|---|
| SC01 | Spec | SEC-02, OWASP-API2 | `GET /api/admin/users` với `Authorization: Bearer` | `401` + JSON; body không phải mảng user |
| SC02 | Spec | SEC-02, OWASP-API2 | 1. admin snapshot · 2. `DELETE /…/{{userId_v_sc02}}` với `Bearer` rỗng · 3. admin `GET` | 2: `401` · 3: giống snapshot |
| SC03 | Spec | SEC-02, SEC-03, OWASP-API2 | `GET` với `forged:admin` | `401`; body không phải mảng user |
| SC04 | Spec | SEC-02, OWASP-API2 | 1. snapshot · 2. `DELETE` nạn nhân với `forged:admin` · 3. `GET` | 2: `401` · 3: giống snapshot |
| SC05 | Spec | SEC-02, OWASP-API2 | `GET` với `alg_none:admin` | `401`; body không phải mảng user |
| SC06 | Spec | SEC-02, OWASP-API2 | 1. snapshot · 2. `DELETE` nạn nhân với `alg_none:admin` · 3. `GET` | 2: `401` · 3: giống snapshot |
| SC07 | Spec | SEC-02, SEC-03, OWASP-API2 | 1. Lấy token thật của `buyer`, giải mã payload, đổi `role` thành `"admin"`, ghép lại với **chữ ký cũ** · 2. `GET /api/admin/users` bằng token đó | `401` (chữ ký không khớp); body không phải mảng user |
| SC08 | Spec | FR-12, SEC-03, OWASP-API5 | 1. `buyer2` (user thường) `DELETE /api/admin/users/{{userId_buyer2}}` (chính mình) · 2. `buyer2` đăng nhập | 1: `403` · 2: `200` — user thường không dùng API admin, kể cả cho chính mình |
| SC09 | Spec | SEC-06, OWASP-API3 | 1. `POST /api/register` body có thêm `"role": "admin"` · 2. đăng nhập tài khoản đó → token · 3. `GET /api/admin/users` bằng token đó · 4. admin `GET`: tìm email vừa đăng ký | 1: `200` hoặc `400` · 3: `403` · 4: (nếu đã tạo) `role = "user"` |
| SC10 | Spec | SEC-06, OWASP-API3 | 1. user `mass` `PUT /api/users/me` body `{"name":"HW06 mass","role":"admin"}` · 2. `mass` đăng nhập lại → token mới · 3. `GET /api/admin/users` bằng token mới · 4. admin `GET`: phần tử của `mass` | 1: `200` hoặc `400` · 3: `403` · 4: `role = "user"` |
| SC11 | Spec | FR-19, SEC-01, SEC-07, OWASP-API3 | 1. `POST /api/forgot-password` cho email nạn nhân → lưu `resetToken` · 2. admin `GET /api/admin/users` | 2: không phần tử nào có `password`, `reset_token`, `login_attempts`, `locked_until`; body **không chứa** giá trị `resetToken` vừa tạo, không chứa mật khẩu của nạn nhân (`Admin3pass!`), không chứa `$2` (hash bcrypt) |
| SC12 | Spec | SEC-05, OWASP-API8 | 1. snapshot · 2. `DELETE /api/admin/users/0 OR 1=1` (URL-encode) · 3. admin `GET` | 2: `400`/`404` + JSON, body không chứa `SQLITE` · 3: giống snapshot (**không** xóa hàng loạt) — **`run_last`** |
| SC13 | Baseline | OWASP-API8, OWASP-API6 | 1. snapshot · 2. `DELETE /api/admin/users/{{userId_v_sc13}}abc` · 3. `GET` | 2: `400`/`404` · 3: giống snapshot — id có ký tự thừa **không** được ép thành id nạn nhân |
| SC14 | Spec | FR-19, OWASP-API6 | 1. admin `DELETE /api/admin/users/01` (id của admin viết có số 0 đầu) · 2. admin `GET` · 3. admin đăng nhập | 1: `400`/`403`/`404` · 2: vẫn có `admin@eshop.com` · 3: `200` — kiểm tra "chính mình" không bị vượt qua bằng cách viết id khác — **`run_last`** |
| SC15 | Spec (phần API) | SEC-04, FR-19 | 1. Đăng ký user `name: "<img src=x onerror=alert(1)>"` · 2. admin `GET` | 2: `Content-Type` JSON; phần tử có `name` đúng nguyên văn chuỗi (dữ liệu, không bị diễn giải); không `5xx` |
| SC16 | Exploratory | OWASP-API9, SEC-06 | 1. admin `PUT /api/admin/users/{{userId_v_sc16}}` body `{"role":"admin"}` · 2. admin `GET` | 1: `404`/`405` (method không có trong spec) · 2: nạn nhân vẫn `role = "user"` |
| SC17 | Exploratory | OWASP-API9 | 1. snapshot · 2. `buyer` `POST /api/admin/users` body `{"name":"x","email":"x_{{runId}}@t.local","password":"P@ssw0rd!","role":"admin"}` · 3. admin `GET` | 2: `401`/`403`/`404`/`405` · 3: giống snapshot (không tạo được user) |
| SC18 | Baseline | OWASP-API8 | `DELETE /api/admin/users/abc` bằng admin — đã có D09; ở đây kiểm thêm **nội dung lỗi** | `400`/`404`; body JSON, không chứa `SQLITE`, `node_modules`, `<html`, `at ` |

## 4. Đối chiếu OWASP / SEC

| Mục | Áp dụng? | Case |
|---|---|---|
| OWASP-API1 BOLA | Một phần — admin được phép đọc/xóa mọi user; BOLA thể hiện qua "user thường đụng user khác" | D04, SC08 |
| OWASP-API2 Broken Authentication | **Có** | G02, G03, D02, D03, SC01–SC07, ST04 |
| OWASP-API3 BOPLA | **Có** | G01, SC09, SC10, SC11, SC16 |
| OWASP-API4 Resource Consumption | Có (Exploratory) — danh sách không phân trang | Bước 6 |
| OWASP-API5 BFLA | **Có — trọng tâm** | G04, D04, SC08, SC17 |
| OWASP-API6 Business Flow | **Có** — tự xóa mình, id viết khác | D05, SC13, SC14 |
| OWASP-API7 SSRF | Không — không nhận URL | — |
| OWASP-API8 Misconfiguration | Có | SC12, SC13, SC18 |
| OWASP-API9 Inventory | Có (Exploratory) | SC16, SC17 |
| OWASP-API10 | Không áp dụng | — |
| SEC-01 | Gián tiếp | G01, SC11 |
| SEC-02 | **Có** | auth matrix |
| SEC-03 | **Có** | G04, D04, SC03, SC07, SC08 |
| SEC-04 | Có (phần API) | SC15 |
| SEC-05 | Có | SC12 |
| SEC-06 | **Có** | SC09, SC10 |
| SEC-07 | Gián tiếp — OTP không được lộ qua danh sách | SC11 |

## 5. Giả định và điểm cần duyệt

- **SC07** cần tạo token trong Postman: tách 3 phần của token `buyer`, đổi payload (base64url), giữ chữ ký → làm bằng script ở step trước rồi dùng `auth: {{biến}}`.
- **SC09, SC10** dựa trên SEC-06 (cấm đổi `role` từ client — viết cho cập nhật hồ sơ, áp dụng tinh thần cho đăng ký). Nếu SUT nhận `role` lúc đăng ký thì SC09 chứng minh **leo quyền thành admin** — mức Critical.
- **SC11** dùng `POST /api/forgot-password` (§1.3) — ngoài API 3 — để tạo `reset_token` rồi kiểm nó không bị lộ qua danh sách admin. Mật khẩu nạn nhân đặt riêng (`Admin3pass!`) để tìm được trong body nếu bị lộ.
- **SC12, SC14** có thể xóa nhiều user hoặc xóa admin nếu SUT có bug → `run_last`. Nếu SC12 xóa sạch bảng `users`, mọi case chạy sau trong folder cuối bị ảnh hưởng — ghi rõ khi phân loại.
- **SC17** chỉ gửi bằng token **user thường** để không tạo admin thật nếu endpoint tồn tại.
- **Kỳ vọng mã lỗi**: `401` cho lỗi xác thực (SEC-02), `403` cho thiếu quyền (SEC-03, slide 24), `400`/`404` cho id sai (Baseline).
- **Không thiết kế được**: token ký bằng **đúng** khóa bí mật (black-box không biết khóa); admin xóa admin khác (Q6).
- Bước 4 thêm **18 case**; tổng sau Bước 2–4 khoảng **46 case**.
