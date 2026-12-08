# API 3 — Bước 5: Schema / contract

> Skill `api-testing` → `references/api-techniques.md §5`, slide 10–13, 22. Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01`–`04` (đã duyệt). Chưa chạy test — không có PASS/FAIL.
> Nguồn oracle: `api_specification.md` §1.1 (`name`, `email`, `id`), §1.2 (login trả `user`), §2.2 (`shipping_address`, `phone`), §6.1; `README.md` FR-12 (`role`), FR-19 ("không lộ mật khẩu"), SEC-01, SEC-07. Spec **không có response mẫu** cho cả hai endpoint → schema suy từ các mục trên (đã ghi ở Bước 1, Q2).

## 1. Cách suy ra từng field của một user

| Field | Kiểu | Ràng buộc | Nguồn | Mức chắc chắn |
|---|---|---|---|---|
| `id` | integer | `≥ 1` | §1.1 response `"id": 1`; path `:id` §6.1 | Spec (suy luận) |
| `name` | string | — | §1.1 body | Spec (suy luận) |
| `email` | string | chứa `@`; **duy nhất** trong danh sách | §1.1, FR-01 | Spec (suy luận) |
| `role` | string | ∈ {`admin`, `user`} | FR-12 | Spec (suy luận) |
| `phone`, `shipping_address` | string hoặc `null` | không bắt buộc (user mới chưa cập nhật hồ sơ) | §2.2 | Spec (suy luận) |
| field khác | — | được phép (spec không cấm) | — | — |
| `password` | — | **không được có** (kể cả hash) | FR-19, SEC-01 | **Spec** |
| `reset_token` | — | không được có (OTP — SEC-07) | OWASP-API3 | Baseline |
| `login_attempts`, `locked_until` | — | không được có (thông tin bảo mật nội bộ, FR-02) | OWASP-API3 | Baseline |

**Quyết định:** không đặt `additionalProperties: false` (spec không liệt kê đủ field); chặn field nhạy cảm bằng `not.anyOf required`. `id`, `name`, `email`, `role` là `required`.

## 2. JSON Schema (sẽ đưa vào khối `schemas` của `cases.json`)

### `User`
```json
{
  "type": "object",
  "required": ["id", "name", "email", "role"],
  "properties": {
    "id":               { "type": "integer", "minimum": 1 },
    "name":             { "type": "string" },
    "email":            { "type": "string", "pattern": "@" },
    "role":             { "type": "string", "enum": ["admin", "user"] },
    "phone":            { "type": ["string", "null"] },
    "shipping_address": { "type": ["string", "null"] }
  },
  "not": { "anyOf": [
    { "required": ["password"] }, { "required": ["reset_token"] },
    { "required": ["login_attempts"] }, { "required": ["locked_until"] }
  ] }
}
```

### `UserList`
`{ "type": "array", "items": <User> }` — kiểm **mọi** phần tử (schema tự đủ, không `$ref`).

### `Error` (error contract — Baseline, slide 22)
Giống API 1, API 2: JSON object có field `error` hoặc `message` dạng chuỗi; kèm assert `Content-Type` chứa `application/json`.

### Response của `DELETE`
Spec không quy định → chấp nhận `200` + JSON object có `message` chuỗi, **hoặc** `204` body rỗng (SH03). Không viết schema riêng.

## 3. Gắn schema vào các case đã có

| Case | Schema |
|---|---|
| Mọi bước admin `GET /api/admin/users` trả `200`: G01, G05, mọi bước snapshot/đọc lại của D01–D10, B01–B03, ST01–ST10, SC02, SC04, SC06, SC09–SC17 | `UserList` |
| Mọi response `401`: G02, G03, D02, D03, SC01–SC07 | `Error` |
| Mọi response `403`: G04, D04, D05 (nếu 403), ST08, SC08–SC10 (bước gọi API admin), SC17 | `Error` |
| Mọi response `400`/`404` của DELETE: D05–D10, B02, B03, ST03, SC12–SC14, SC18 | `Error` |
| `GET /api/users/me` (ST04, ST07, ST08) | chỉ `json_body` + `email` đúng — API 3 không định nghĩa contract của `/users/me` |

## 4. Test case riêng cho contract

Chỉ thêm điều **schema gắn vào case cũ chưa kiểm được** — không lặp lại request đã có.

| #TC | Loại / Nguồn | Ref | Request / các step | Expected Output |
|---|---|---|---|---|
| SH01 | Spec (suy luận) — FR-01 | FR-19 | Admin `GET /api/admin/users` | `id` **không trùng**, `email` **không trùng** giữa các phần tử (schema từng phần tử không phát hiện được trùng lặp) |
| SH02 | Spec (suy luận) | FR-19, §2.1 | 1. user `sh02` `PUT /api/users/me` `{"name":"HW06 SH02","shipping_address":"227 Nguyen Van Cu","phone":"0912345678"}` · 2. `sh02` `GET /api/users/me` · 3. admin `GET /api/admin/users`, lấy phần tử `id = userId_sh02` | 3: `name`, `email`, `role`, `phone`, `shipping_address` **bằng** dữ liệu ở bước 2 — nhất quán giữa API của user và API admin; `phone`, `shipping_address` là chuỗi (không phải số, không `null` sau khi đã cập nhật) |
| SH03 | Baseline — slide 22, 24 | FR-19 | Admin `DELETE` nạn nhân `sh03` | `204` và body rỗng, **hoặc** `200` + JSON object có `message` kiểu chuỗi; `Content-Type` JSON khi có body |

## 5. Giả định và điểm cần duyệt

- **`role` enum `admin`/`user`**: FR-12 chỉ nói `role = 'admin'`; giá trị cho user thường lấy theo seed dữ liệu test (`user`). Nếu SUT dùng tên khác thì schema fail ở mọi GET — khi chạy lần đầu cần xem response thật.
- **`email` chỉ kiểm có `@`**: không dùng `format: email` vì validator trong Postman không bật kiểm `format` mặc định.
- **SH02** phụ thuộc `PUT /api/users/me` (§2.2) hoạt động; nếu PUT lỗi thì bước 3 so với dữ liệu ở bước 2 (đọc lại) chứ không so với body đã gửi — tách được lỗi của API 3 với lỗi của `/users/me`.
- Bước 5 thêm **3 case**; tổng sau Bước 2–5 khoảng **49 case**.
