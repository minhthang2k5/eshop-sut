# API 1 — Bước 4: Security

> Skill `api-testing` → `references/security-checklist.md`. Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01`–`03` (đã duyệt). Chưa chạy test — không có PASS/FAIL. Chỉ tấn công SUT trên `localhost`; reset DB sau khi chạy.
> Nguồn oracle: `README.md` SEC-02, SEC-03, SEC-04, SEC-05, FR-05, FR-12; OWASP API Security Top 10 (2023), slide 17, 22, 26.

## 1. Bề mặt tấn công của API 1

| Điểm vào | Ai gọi được | Rủi ro chính |
|---|---|---|
| query `search` | bất kỳ ai, không cần token | SQL injection (SEC-05), phản chiếu HTML (SEC-04), chuỗi cực lớn (API4) |
| path `id` | bất kỳ ai | Injection qua path, parse lỏng, lộ lỗi nội bộ (API8) |
| Dữ liệu trả về | bất kỳ ai | Lộ field nhạy cảm (API3), dữ liệu XSS đã lưu được trả lại (SEC-04) |
| API ghi của admin (§3.3, §6.3) | chỉ admin (FR-12) | Nếu auth hỏng thì **người ngoài sửa được dữ liệu mà API 1 trả về** → kiểm bằng cách đọc lại qua API 1 |

Endpoint của API 1 là **public** (đã duyệt ở Bước 1), nên ma trận auth A1–A8 không áp vào việc *đọc*. Phần này áp ma trận cho **các lệnh ghi làm đổi dữ liệu API 1**, rồi kiểm hậu quả bằng chính API 1.

## 2. Auth matrix

### 2.1 Đọc (public) — token không được làm thay đổi kết quả hay mở thêm dữ liệu

| Hàng | Header | Đã có ở | Bổ sung ở Bước 4 |
|---|---|---|---|
| A1 | không gửi | L01, D01 | — |
| A3 | chuỗi rác | L17 | — |
| A6 | token user | L14, D06 | — |
| A7 | token admin | — | **SC01**: body giống hệt khi không gửi token (không có field "chỉ dành cho admin") |
| A2, A4, A5 | sai format / ký sai khóa / `alg: none` | — | Không thêm: endpoint public không xác thực token nên giá trị phát hiện bug thấp; L17 đã đại diện cho lớp "token không hợp lệ" |

### 2.2 Ghi làm đổi dữ liệu API 1 — phải bị từ chối và **đọc lại không thay đổi**

| Hàng | Header | Hành động | Đã có ở | Bổ sung |
|---|---|---|---|---|
| A1 | không gửi | `DELETE /api/products/1` | — | **SC02** |
| A2 | `Token abc` (sai format) | `PUT /api/products/1` | — | **SC03** |
| A4 | JWT `role: admin` ký bằng khóa khác | `POST /api/products` | — | **SC04** |
| A5 | JWT `role: admin`, `alg: none` | `POST /api/products` | — | **SC05** |
| A6 | token user | POST / PUT / DELETE | ST10 | — |
| A7 | token admin | POST / PUT / DELETE | ST01–ST05 | — |
| A8 | token của user đã bị xóa | — | — | Không áp dụng ở API 1 (là case của API 3 — xóa user) |

## 3. Test case

| #TC | Loại / Nguồn | Ref | Request / các step | Expected Output |
|---|---|---|---|---|
| SC01 | Baseline — public endpoint | FR-12, OWASP-API3 | 1. `GET /api/products` (không token) · 2. cùng request với token admin | 2: `200`, body **giống hệt** bước 1 |
| SC02 | Spec | SEC-02, FR-12, OWASP-API2 | 1. `DELETE /api/products/1` không token · 2. `GET /api/products/1` | 1: `401` + JSON · 2: `200`, `id = 1` (vẫn còn) |
| SC03 | Spec | SEC-02, OWASP-API2 | 1. `PUT /api/products/1` header `Authorization: Token abc`, `{name:"HACKED", …}` · 2. `GET /api/products/1` | 1: `401` · 2: `name` khác `HACKED` |
| SC04 | Spec | SEC-02, SEC-03, OWASP-API2 | 1. `POST /api/products` với `forged:admin`, tên `HW06 SC04 {{runId}}` · 2. `?search=HW06 SC04 {{runId}}` | 1: `401`/`403` · 2: `[]` |
| SC05 | Spec | SEC-02, OWASP-API2 | như SC04 với `alg_none:admin`, tên `HW06 SC05 {{runId}}` | 1: `401`/`403` · 2: `[]` |
| SC06 | Spec | SEC-05, OWASP-API8 | `?search=' OR '1'='1` | `200` + `[]` (không sản phẩm nào có tên chứa chuỗi này) hoặc `400`; body không chứa `SQLITE`, `syntax`, `SELECT` |
| SC07 | Spec | SEC-05 | `?search=%' OR '1'='1' --` | Không được trả **5 sản phẩm**: `200` + `[]` hoặc `400`; không lỗi SQL |
| SC08 | Spec | SEC-05, OWASP-API3 | `?search=%' UNION SELECT id,email,password,role,name,1 FROM users --` | `200` + `[]` hoặc `400`; body **không chứa** `admin@eshop.com`, `test@eshop.com`, `password`; không lỗi SQL |
| SC09 | Spec | SEC-05 | Blind boolean, 2 step: 1. `?search=Galaxy' AND '1'='1` · 2. `?search=Galaxy' AND '1'='2` | Cả hai `200` + `[]` (không tên nào chứa nguyên chuỗi). Nếu bước 1 trả `Galaxy` còn bước 2 trả `[]` → input điều khiển câu truy vấn |
| SC10 | Spec | SEC-05 | `?search=Galaxy" --` (nháy kép + comment) | `200` + `[]` hoặc `400`; không lỗi SQL |
| SC11 | Baseline / Exploratory | SEC-05, OWASP-API8 | `GET /api/products/1 OR 1=1` (encode khoảng trắng) | `400`/`404` + JSON; body không phải mảng, không lỗi SQL |
| SC12 | Exploratory | SEC-05 | `GET /api/products/2-1` | `400`/`404`; nếu trả sản phẩm `id = 1` → server **tính** biểu thức trong path (dấu hiệu nối chuỗi) |
| SC13 | Spec | SEC-04, FR-05, OWASP-API8 | 1. admin `POST` tên `<img src=x onerror=alert(1)> {{runId}}` → `pid` · 2. `GET /api/products/{{pid}}` · 3. `GET /api/products` · 4. dọn | 2, 3: `Content-Type: application/json`; `name` trả **nguyên văn** (dữ liệu, không bị diễn giải). Ghi chú: việc escape khi hiển thị thuộc UI — API chỉ cần trả JSON đúng |
| SC14 | Baseline | SEC-04, OWASP-API8 | `?search=<script>alert(1)</script>` | `200`, `Content-Type` chứa `application/json` (không `text/html`); body `[]` |
| SC15 | Baseline | OWASP-API3, SEC-01 | `GET /api/products` và `GET /api/products/1` | Không phần tử nào có field `password`, `email`, `role`, `reset_token`; body không chứa `$2` (dấu hiệu hash bcrypt) |
| SC16 | Baseline | OWASP-API8, slide 22 | Gây lỗi: `GET /api/products/abc`, `?search='`, `GET /api/products/99999999999999999999` | Body không chứa `at `/`.js:`/`node_modules`/`SQLITE_ERROR`/`<html`; status không phải `5xx` |
| SC17 | Exploratory | OWASP-API8 | `GET /api/products` | Header không có `X-Powered-By` (lộ công nghệ server) |
| SC18 | Exploratory | OWASP-API4 | `?search=` + 100 000 ký tự `a` | `200` + `[]`, hoặc `400`/`414`; không `5xx`; `< 2000 ms` |
| SC19 | Exploratory | OWASP-API9 | `PATCH /api/products/1` không token `{name:"X"}` rồi `GET /api/products/1` | `401`/`404`/`405`; sản phẩm 1 không đổi |
| SC20 | Exploratory | OWASP-API3 (mass assignment) | 1. admin `POST` `{name:"HW06 SC20 {{runId}}", price:150000, …, "id":1}` · 2. `GET /api/products/1` · 3. dọn sản phẩm mới (nếu có) | 2: sản phẩm 1 **giữ nguyên** (client không được ghi đè `id`) |

## 4. Đối chiếu OWASP / SEC

| Mục | Áp dụng cho API 1? | Case |
|---|---|---|
| OWASP-API1 BOLA | **Không** — sản phẩm là dữ liệu public, không thuộc riêng user nào | — |
| OWASP-API2 Broken Authentication | Có (qua lệnh ghi) | SC02–SC05 |
| OWASP-API3 BOPLA | Có | SC01, SC08, SC15, SC20 |
| OWASP-API4 Resource Consumption | Có | SC18, B02; không có phân trang (FR-05 yêu cầu "tất cả") → ghi nhận, không phải bug theo spec |
| OWASP-API5 BFLA | Có | ST10 (Bước 3) |
| OWASP-API6 Business flow | Không rõ ràng với API đọc | — |
| OWASP-API7 SSRF | Không kiểm được black-box: không có dấu hiệu server tự tải `imageUrl` | — |
| OWASP-API8 Misconfiguration | Có | SC06, SC11, SC13, SC14, SC16, SC17 |
| OWASP-API9 Inventory | Có (Exploratory) | SC19 |
| OWASP-API10 | Không áp dụng | — |
| SEC-01 | Gián tiếp | SC15 |
| SEC-02 | Có | SC02–SC05 |
| SEC-03 | Có | SC04 (`role: admin` giả mạo), ST10 |
| SEC-04 | Có (phần API) | SC13, SC14, L13 |
| SEC-05 | **Trọng tâm** | SC06–SC12, L10–L12 |
| SEC-06, SEC-07 | Không áp dụng (hồ sơ, OTP) | — |

## 5. Giả định và điểm cần duyệt

- **Oracle SQLi:** spec chỉ nói "phải dùng parameterized query" (SEC-05), không nói response. Kỳ vọng chấp nhận `200 + []` (xử lý như chuỗi thường) **hoặc** `400`; FAIL khi có lỗi SQL, trả toàn bộ sản phẩm, trả dữ liệu bảng khác, hoặc khác biệt giữa SC09 bước 1 và 2.
- **SC08** đoán số cột bảng sản phẩm = 6 (theo schema suy từ §3.3). Sai số cột sẽ gây lỗi SQL — bản thân lỗi đó cũng là bằng chứng nối chuỗi (security-checklist §4).
- **SC12 và SC11** là Exploratory: parse lỏng (`2-1` thành `2`) chưa phải lỗ hổng; chỉ ghi bug nếu server trả `id = 1`.
- **SC13** tạo dữ liệu có payload XSS: dùng `{{runId}}`, dọn ở step cuối (cô lập như Bước 3).
- **SC02, SC03, SC19, SC20** nhắm vào sản phẩm seed id 1. Nếu lỗ hổng có thật thì sản phẩm 1 bị xóa/sửa → các case Bước 2 sau đó fail theo dây chuyền. Cách xử lý: folder SEC chạy **sau** EP/BVA/STATE; reset DB trước mỗi lần chạy.
- Ma trận auth của **ghi** chỉ chọn mỗi hàng một endpoint đại diện (không nhân đủ 3 method × 5 hàng) để không sinh case trùng; phủ đầy đủ thuộc FR-15 (ngoài phạm vi API 1).
- Bước 4 thêm **20 case**; tổng sau Bước 2–4 khoảng **67 case**.
