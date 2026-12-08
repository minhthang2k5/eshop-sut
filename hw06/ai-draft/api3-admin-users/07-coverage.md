# Coverage report — API3 Admin users management (FR-19)

Nguồn: `hw06\ai-draft\api3-admin-users\cases.json`

| Chỉ số | Giá trị |
|---|---:|
| Tổng case | 53 |
| Case AI | 53 (mục tiêu ≥ 35) |
| Case Student | 0 (≥ 5) |
| Partitions định nghĩa / được phủ | 26 / 26 |

| Technique | Số case |
|---|---:|
| BASELINE | 0 |
| BVA | 3 |
| EP | 15 |
| NFR | 4 |
| SCHEMA | 3 |
| SEC | 18 |
| STATE | 10 |

| Type | Số case |
|---|---:|
| Spec | 32 |
| Baseline | 14 |
| Exploratory | 7 |

| Audit (case AI) | Số case |
|---|---:|
| chưa audit | 53 |

| Requirement / ref | Số case |
|---|---:|
| FR-01 | 2 |
| FR-12 | 4 |
| FR-18 | 1 |
| FR-19 | 26 |
| NFR-ErrorHandling | 1 |
| NFR-Performance | 2 |
| NFR-RateLimit | 1 |
| NFR-Reliability | 1 |
| OWASP-API1 | 1 |
| OWASP-API2 | 8 |
| OWASP-API3 | 3 |
| OWASP-API4 | 2 |
| OWASP-API5 | 3 |
| OWASP-API6 | 3 |
| OWASP-API8 | 9 |
| OWASP-API9 | 2 |
| SEC-01 | 2 |
| SEC-02 | 12 |
| SEC-03 | 6 |
| SEC-04 | 1 |
| SEC-05 | 1 |
| SEC-06 | 3 |
| SEC-07 | 1 |

| Endpoint | Kiểu auth đã dùng |
|---|---|
| DELETE /api/admin/users/* | admin, alg_none, buyer, buyer2, forged, invalid, malformed, none |
| DELETE /api/admin/users/0 OR 1=1 | admin |
| DELETE /api/admin/users/1.5 | admin |
| GET /api/admin/orders | admin |
| GET /api/admin/users | admin, alg_none, buyer, forged, invalid, malformed, none, {{tok_sc07}}, {{tok_sc09}}, {{tok_sc10}} |
| GET /api/cart | v_st04 |
| GET /api/products | none |
| GET /api/users/me | sh02, st07b, v_st04, v_st08 |
| POST /api/admin/users | buyer |
| POST /api/cart | v_st09 |
| POST /api/checkout | v_st09 |
| POST /api/forgot-password | none |
| POST /api/login | none |
| POST /api/register | none |
| PUT /api/admin/users/* | admin |
| PUT /api/users/me | mass, sh02 |

## ERROR (0)

- Không có

## WARNING (12)

- Mới có 0 case Student, đề yêu cầu ≥ 5
- Tham số `query (GET)` chỉ có lớp ['Valid'] — thiếu Valid hoặc Invalid (S04: phần bù)
- API3-TC19 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API3-TC01, API3-TC05, API3-TC06)
- API3-TC20 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API3-TC01, API3-TC05, API3-TC06)
- API3-TC21 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API3-TC01, API3-TC05, API3-TC06)
- API3-TC22 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API3-TC01, API3-TC05, API3-TC06)
- API3-TC23 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API3-TC01, API3-TC05, API3-TC06)
- API3-TC24 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API3-TC01, API3-TC05, API3-TC06)
- API3-TC25 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API3-TC01, API3-TC05, API3-TC06)
- API3-TC26 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile buyer (cũng dùng ở API3-TC04, API3-TC09, API3-TC45)
- API3-TC27 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API3-TC01, API3-TC05, API3-TC06)
- API3-TC28 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API3-TC01, API3-TC05, API3-TC06)


## Giải thích WARNING

| WARNING | Giải thích |
|---|---|
| 0 case Student | Đúng thiết kế: case Student do sinh viên thêm ở Bước 8. |
| `query (GET)` chỉ có lớp Valid | Spec không có tham số query (Q8) → mọi query đều bị bỏ qua, không có giá trị "không hợp lệ". |
| TC19–TC25, TC27, TC28 (ST01–ST07, ST09, ST10) dùng chung profile `admin` | API 3 **là** API của admin: mọi thao tác đọc/xóa phải dùng token admin. Dữ liệu bị ghi (user bị xóa / tạo mới) luôn là user **riêng** của case (profile `v_*` hoặc đăng ký trong case với email chứa mã case + `{{runId}}`). So sánh snapshot chỉ diễn ra **trong** một case, Newman chạy tuần tự → không phụ thuộc thứ tự. |
| TC26 (ST08) dùng chung profile `buyer` | `buyer` chỉ là **người tấn công** (gọi DELETE bằng token user thường); không có dữ liệu của `buyer` bị đọc hay ghi. Nếu SUT có bug, chỉ nạn nhân `v_st08` của case bị xóa. |

## Ghi chú build thử

- `build_collection.py` (thử, chưa ghi vào `hw06/postman/`): 53 case, 289 request + Setup (25 auth profile: admin + `buyer` + 23 user riêng). 340 đoạn script, 0 lỗi cú pháp JS.
- Case có thể xóa admin seed hoặc xóa hàng loạt nếu SUT có bug đặt `run_last`: D05 (tự xóa), D10 (`1.5`), SC12 (SQLi `0 OR 1=1`), SC14 (`/01`).
- SC07 tạo token bằng script (đổi `role` trong payload token thật của `buyer`, giữ chữ ký); N04 dùng biến động `{{$guid}}` của Postman cho email.
- Không case nào xóa user seed `test@eshop.com`; id nạn nhân lấy từ `user.id` của response đăng nhập (§1.2).

## Bảng đối chiếu mã thiết kế ↔ ID

| ID | Mã ở Bước 2–6 | Technique | Type | Tiêu đề |
|---|---|---|---|---|
| API3-TC01 | G01 | EP | Spec | Admin xem danh sách: đủ user, không lộ mật khẩu |
| API3-TC02 | G02 | EP | Spec | GET không token |
| API3-TC03 | G03 | EP | Spec | GET token rác |
| API3-TC04 | G04 | EP | Spec | User thường không xem được danh sách |
| API3-TC05 | G05 | EP | Exploratory | Tham số query lạ bị bỏ qua |
| API3-TC06 | D01 | EP | Spec | Admin xóa user khác |
| API3-TC07 | D02 | EP | Spec | Xóa không token bị từ chối |
| API3-TC08 | D03 | EP | Spec | Xóa với token rác bị từ chối |
| API3-TC09 | D04 | EP | Spec | User thường không xóa được user khác |
| API3-TC10 | D05 | EP | Spec | Admin không được xóa chính mình · run_last |
| API3-TC11 | D06 | EP | Baseline | id không tồn tại |
| API3-TC12 | D07 | EP | Baseline | id = 0 |
| API3-TC13 | D08 | EP | Baseline | id âm |
| API3-TC14 | D09 | EP | Baseline | id không phải số |
| API3-TC15 | D10 | EP | Baseline | id thập phân không xóa nhầm admin id 1 · run_last |
| API3-TC16 | B01 | BVA | Spec | id = max (UB): user vừa đăng ký |
| API3-TC17 | B02 | BVA | Baseline | id = max + 1 (UB+1) |
| API3-TC18 | B03 | BVA | Baseline | id cực lớn 99999999999999999999 (9*) |
| API3-TC19 | ST01 | STATE | Spec | Đăng ký → xuất hiện đúng một lần trong danh sách |
| API3-TC20 | ST02 | STATE | Spec | Vòng đời U0 → U1 → U2: danh sách quay về như cũ |
| API3-TC21 | ST03 | STATE | Baseline | Xóa hai lần: lần 2 trả 404 |
| API3-TC22 | ST04 | STATE | Spec | Token của user đã bị xóa mất hiệu lực |
| API3-TC23 | ST05 | STATE | Spec | User đã bị xóa không đăng nhập lại được |
| API3-TC24 | ST06 | STATE | Exploratory | Đăng ký lại cùng email sau khi bị xóa |
| API3-TC25 | ST07 | STATE | Spec | Xóa user A không ảnh hưởng user B |
| API3-TC26 | ST08 | STATE | Spec | Xóa bị từ chối giữ nguyên tài khoản |
| API3-TC27 | ST09 | STATE | Exploratory | Xóa user đã có đơn hàng |
| API3-TC28 | ST10 | STATE | Baseline | GET lặp không đổi danh sách |
| API3-TC29 | SC01 | SEC | Spec | GET với header 'Bearer' rỗng |
| API3-TC30 | SC02 | SEC | Spec | DELETE với header 'Bearer' rỗng bị từ chối |
| API3-TC31 | SC04 | SEC | Spec | DELETE với JWT admin ký sai khóa bị từ chối |
| API3-TC32 | SC06 | SEC | Spec | DELETE với JWT alg none role admin bị từ chối |
| API3-TC33 | SC03 | SEC | Spec | GET với JWT admin ký sai khóa |
| API3-TC34 | SC05 | SEC | Spec | GET với JWT alg none role admin |
| API3-TC35 | SC07 | SEC | Spec | Token user thật bị sửa role admin, giữ chữ ký cũ |
| API3-TC36 | SC08 | SEC | Spec | User thường tự xóa mình qua API admin bị từ chối |
| API3-TC37 | SC09 | SEC | Spec | Đăng ký kèm role admin không leo quyền |
| API3-TC38 | SC10 | SEC | Spec | Cập nhật hồ sơ kèm role admin không leo quyền |
| API3-TC39 | SC11 | SEC | Spec | Danh sách không lộ mật khẩu, hash, OTP |
| API3-TC40 | SC12 | SEC | Spec | SQLi qua :id không xóa hàng loạt · run_last |
| API3-TC41 | SC13 | SEC | Baseline | id có ký tự thừa không bị ép thành id nạn nhân |
| API3-TC42 | SC14 | SEC | Spec | Xóa /01 không vượt qua kiểm tra chính mình · run_last |
| API3-TC43 | SC15 | SEC | Spec | Tên chứa HTML được trả nguyên văn trong JSON |
| API3-TC44 | SC16 | SEC | Exploratory | PUT /api/admin/users/:id (không có trong spec) không đổi role |
| API3-TC45 | SC17 | SEC | Exploratory | POST /api/admin/users (không có trong spec) không tạo user |
| API3-TC46 | SC18 | SEC | Baseline | Lỗi id không lộ thông tin nội bộ |
| API3-TC47 | SH01 | SCHEMA | Spec | id và email không trùng trong danh sách |
| API3-TC48 | SH02 | SCHEMA | Spec | Danh sách admin nhất quán với /api/users/me |
| API3-TC49 | SH03 | SCHEMA | Baseline | Response của DELETE thành công đúng contract |
| API3-TC50 | N01 | NFR | Baseline | GET danh sách lặp 20 lần |
| API3-TC51 | N02 | NFR | Exploratory | Burst 100 GET |
| API3-TC52 | N03 | NFR | Baseline | Server vẫn xóa đúng sau chuỗi request lỗi |
| API3-TC53 | N04 | NFR | Exploratory | Danh sách sau 30 lần đăng ký: không phân trang vẫn nhanh |
