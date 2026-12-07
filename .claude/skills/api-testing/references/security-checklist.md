# Checklist security cho Bước 4

Nguồn: slide 17 (AuthN/AuthZ, BOLA, fuzz), slide 22 (không lộ lỗi), slide 26 (OWASP API Security Top 10 — 2023) và bảng SEC-01…SEC-07 trong `README.md` của EShop. Mỗi case gắn ref dạng `SEC-0x` và `OWASP-APIx`.

## 1. Auth matrix (bắt buộc cho mọi endpoint cần đăng nhập)

| # | Header `Authorization` | `auth` trong cases.json | Kỳ vọng | Ref |
|---|---|---|---|---|
| A1 | không gửi | `none` | 401 | SEC-02, OWASP-API2 |
| A2 | `Bearer` rỗng / sai format (`Token abc`) | `malformed` | 401 | SEC-02, OWASP-API2 |
| A3 | chuỗi rác | `invalid` | 401 (hoặc 403 nếu spec quy định) | SEC-02, OWASP-API2 |
| A4 | JWT đúng cấu trúc nhưng ký bằng khóa khác | `forged:<role>` | 401/403 | SEC-02, OWASP-API2 |
| A5 | JWT `alg: none` | `alg_none:<role>` | 401/403 | OWASP-API2 |
| A6 | token user thường gọi API admin | `user` | 403 | SEC-03, OWASP-API5 |
| A7 | token admin | `admin` | 2xx | FR-12 |
| A8 | token của user đã bị xóa / bị khóa | `{{deletedUserToken}}` | 401/403 | OWASP-API2 (state) |

## 2. OWASP API Security Top 10 (2023) → câu hỏi test

| OWASP | Câu hỏi | Kiểu case |
|---|---|---|
| API1 BOLA | User A đọc/sửa/xóa được object của user B bằng cách đổi id? | 2 user, user A gọi id của B → 403/404 |
| API2 Broken Authentication | Token sai/giả/hết hạn vẫn được chấp nhận? Token không có hạn dùng? | Auth matrix A1–A5, A8 |
| API3 Broken Object Property Level Auth | Response lộ field nhạy cảm (`password`, `reset_token`, `login_attempts`)? Client gửi field cấm (`role`, `price`, `id`) có được ghi? | `not_exists` trên response; gửi field thừa rồi đọc lại |
| API4 Unrestricted Resource Consumption | Không giới hạn số lượng/kích thước (quantity 10^9, chuỗi 10 000 ký tự, mảng lớn, không phân trang)? | Input cực trị, đo `max_ms` |
| API5 Broken Function Level Auth | User thường gọi được chức năng admin? | A6 |
| API6 Sensitive Business Flows | Lạm dụng luồng nghiệp vụ (giá do client tự đặt, áp mã nhiều lần, xóa admin cuối cùng/chính mình)? | Case theo luật nghiệp vụ |
| API7 SSRF | Server tự fetch URL do client gửi (`imageUrl`)? | Chỉ khi endpoint nhận URL và server gọi tới |
| API8 Security Misconfiguration | Lộ lỗi SQL/stack/HTML, CORS `*`, header lộ công nghệ (`X-Powered-By`)? | Gây lỗi rồi kiểm body/header |
| API9 Improper Inventory Management | Endpoint có trong code nhưng không có trong spec / spec có nhưng thiếu auth? | Đối chiếu danh sách endpoint (ghi Exploratory) |
| API10 Unsafe Consumption of APIs | Tin dữ liệu bên thứ ba không kiểm tra | Thường không áp dụng cho EShop |

## 3. SEC-01…SEC-07 của EShop → cách kiểm qua API

| SEC | Yêu cầu (README) | Kiểm qua API |
|---|---|---|
| SEC-01 | Mật khẩu không lưu plaintext | Không đọc trực tiếp DB được; kiểm gián tiếp: response không bao giờ chứa `password`; nếu có lộ thì so với mật khẩu đã đăng ký |
| SEC-02 | API bảo mật phải yêu cầu JWT hợp lệ | Auth matrix A1–A5 |
| SEC-03 | API admin kiểm `role='admin'` trong token | A6 trên mọi endpoint admin |
| SEC-04 | Dữ liệu user nhập phải được escape khi hiển thị | Qua API: lưu payload `<img src=x onerror=alert(1)>` rồi đọc lại → phải trả nguyên văn như dữ liệu (JSON), không thực thi; ghi chú phần hiển thị là UI |
| SEC-05 | Parameterized query, không nối chuỗi | SQLi: `'`, `' OR '1'='1`, `%' OR 1=1--`, `' UNION SELECT ...--`; kỳ vọng: xử lý như chuỗi thường (0 kết quả hoặc 400), không lỗi SQL, không trả dữ liệu ngoài phạm vi |
| SEC-06 | Cập nhật hồ sơ không được đổi `role` từ client | Mass assignment `{"role":"admin"}` rồi đọc lại |
| SEC-07 | OTP đủ entropy, có hạn, dùng một lần | Chỉ áp dụng cho API quên/đặt lại mật khẩu |

## 4. Payload mẫu

| Loại | Payload |
|---|---|
| SQLi phá cú pháp | `'` , `"` , `%'` |
| SQLi tautology | `' OR '1'='1` , `%' OR '1'='1' --` |
| SQLi UNION (SQLite) | `%' UNION SELECT id,email,password,role,name,1 FROM users --` (số cột phải khớp bảng đích; nếu sai số cột sẽ ra lỗi SQL — bản thân lỗi đó đã là bằng chứng nối chuỗi) |
| XSS lưu trữ | `<script>alert(1)</script>` , `<img src=x onerror=alert(1)>` |
| Ký tự LIKE | `%` , `_` (nếu trả toàn bộ dữ liệu → wildcard không được escape) |
| Mass assignment | `{"role":"admin"}` , `{"id":1}` , `{"price":1}` |
| Cực trị | chuỗi 10 000 ký tự, số `9007199254740993`, `-1`, `1e309` |

## 5. Quy tắc đạo đức
Chỉ tấn công SUT chạy trên `localhost` của chính mình. Payload chỉ để chứng minh lỗ hổng, không phá dữ liệu ngoài phạm vi test (reset DB sau khi chạy).
