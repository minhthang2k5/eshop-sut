# API 3 — Bước 6: NFR áp dụng được

> Skill `api-testing` → `references/api-techniques.md §6`, slide 14–23. Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01`–`05` (đã duyệt). Chưa chạy test — không có PASS/FAIL.
> Như API 1, API 2: `README.md` **không có** yêu cầu phi chức năng cho API → mọi case dưới đây là **Baseline** hoặc **Exploratory**.

## 1. Chọn NFR

| NFR (slide) | Áp dụng cho API 3? | Cách kiểm | Ở đâu |
|---|---|---|---|
| Performance (15) | **Có** | `max_ms: 2000` trên mọi step; gọi lặp có `assert_each` | Mọi case + N01, N04 |
| Reliability (19) | **Có** | Server vẫn xóa/đọc đúng **sau** chuỗi request lỗi | N03 |
| Error handling (22) | **Có** | Mỗi kiểu lỗi một case, JSON, không lộ nội bộ | Đã có: G02–G04, D02–D10, B02, B03, SC12, SC18 — không thêm case trùng |
| Rate limiting (20) | Có, **Exploratory** | Burst request | N02 |
| Resource consumption / phân trang | Có, **Exploratory** | Danh sách trả **toàn bộ** user, không phân trang (OWASP-API4) | N04 |
| Idempotency | Đã kiểm ở Bước 3 | `DELETE` lần 2 → `404`, danh sách không đổi | ST03 |
| Security (17) | Có | Bước 4 | SC01–SC18 |
| Maintainability / contract (23) | Có | Bước 5 | SH01–SH03 |
| Scalability (16) | **Không áp dụng** | Cần tải đồng thời; Newman chạy tuần tự — thuộc kiểm thử hiệu năng | — |
| Availability (18) | **Không áp dụng** | SUT local, khởi động lại mỗi lần chạy | — |
| Logging / audit trail khi admin xóa user (21) | **Không áp dụng** | Log phía server, black-box không đọc được — nêu là rủi ro: thao tác xóa tài khoản nên được ghi vết | — |
| Dialog xác nhận xóa, ẩn nút xóa chính mình (FR-19 UI) | **Không áp dụng** | Yêu cầu UI | — |

## 2. Test case

| #TC | Loại / Nguồn | Ref | Request / các step | Expected Output |
|---|---|---|---|---|
| N01 | Baseline | slide 15 | Admin `GET /api/admin/users` lặp 20 lần (`repeat: 20`, `assert_each`) | Mọi lần `200`, schema `UserList`, `< 2000 ms` |
| N02 | Exploratory | slide 20, OWASP-API4 | Admin `GET /api/admin/users` burst 100 lần (`assert_each`) | Mọi lần `200` hoặc `429`; không `5xx`; nếu `429` thì có `Retry-After`. Không có `429` chỉ là **quan sát** (spec không yêu cầu rate limit) |
| N03 | Baseline | slide 19, 22 | 1. Admin `DELETE /api/admin/users/abc` · 2. Admin `DELETE /api/admin/users/999999` · 3. `DELETE` nạn nhân `n03` **không token** · 4. Admin `DELETE` nạn nhân `n03` · 5. Admin `GET` | 1–3: `400`/`401`/`404` + JSON · 4: `200`/`204` · 5: không còn `n03` — server vẫn xử lý đúng sau chuỗi request lỗi (không treo, không xóa nhầm) |
| N04 | Exploratory | slide 15, OWASP-API4 | 1. `POST /api/register` lặp 30 lần với email `api3_n04_{{$guid}}@test.local` (`assert_each`) · 2. Admin `GET /api/admin/users` · 3. Admin `GET /api/admin/users?limit=5&page=1` | 1: mọi lần `200` · 2: `200`, `UserList`, `< 2000 ms`, số phần tử ≥ 32 · 3: ghi nhận SUT có phân trang hay không (spec không có → chấp nhận trả đủ; chỉ FAIL khi `5xx` hoặc quá `2000 ms`) |

## 3. Giả định và điểm cần duyệt

- **Ngưỡng 2000 ms** là Baseline của slide; FAIL chỉ là *candidate bug* hiệu năng.
- **N02** chạy 100 request bằng token admin trên SUT local; có thể loại bằng `--exclude` nếu muốn CI nhanh.
- **N03** có nạn nhân riêng; bước 3 (không token) nếu SUT có bug xóa được thì bước 4 trả `404` — case vẫn chỉ ra bug ở đúng bước 3.
- **N04** tạo 30 user mới (email ngẫu nhiên `{{$guid}}` của Postman) → danh sách lớn hơn cho các case chạy sau. Các case khác so snapshot **trong** case nên không bị ảnh hưởng. Dữ liệu bị xóa khi reset DB.
- Bước 6 thêm **4 case**; tổng sau Bước 2–6 khoảng **53 case** (sẽ rà trùng ở Bước 7).
