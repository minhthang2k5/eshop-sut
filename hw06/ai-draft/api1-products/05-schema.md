# API 1 — Bước 5: Schema / contract

> Skill `api-testing` → `references/api-techniques.md §5`, slide 10–13, 22. Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01`–`04` (đã duyệt). Chưa chạy test — không có PASS/FAIL.
> Nguồn oracle: `api_specification.md` §3.1–3.3, §6.3; `README.md` FR-05, FR-06, FR-15. Spec **không có response mẫu** cho §3.1–3.2 → schema suy từ body §3.3 + FR-06 (đã duyệt ở Bước 1, Q5).

## 1. Cách suy ra từng field

| Field | Kiểu | Ràng buộc | Nguồn | Mức chắc chắn |
|---|---|---|---|---|
| `id` | integer | `≥ 1` | Dùng làm định danh ở `/:id` (§3.2) | Spec (suy luận) |
| `name` | string | `1–255` ký tự | §3.3 body; FR-15 "bắt buộc, tối đa 255" | Spec |
| `price` | **number** | `> 0` | §3.3 body mẫu `100000` (số, không ngoặc kép); FR-15 "số dương"; FR-05 đơn vị ₫ | Spec |
| `description` | string | có thể rỗng | §3.3 body; FR-06 hiển thị Mô tả | Spec |
| `imageUrl` | string | có thể rỗng (§6.3 mẫu import có `"imageUrl": ""`) | §3.3, §6.3; FR-06 hiển thị Ảnh | Spec |
| `category_id` | integer | phải là id danh mục có sẵn | §3.3; FR-15 "chọn từ danh sách có sẵn" | Spec |
| field khác (ví dụ `category_name`) | — | được phép (spec không cấm) | — | — |
| `password`, `email`, `role`, `reset_token` | — | **không được có** | SEC-01, OWASP-API3 (đã kiểm ở SC15) | Baseline |

**Quyết định:**
- Cả 6 field là `required`: FR-06 yêu cầu chi tiết hiển thị đủ Ảnh, Tên, Giá, Mô tả, Danh mục → API phải trả đủ.
- **Không** đặt `additionalProperties: false`: spec không cấm field thêm, đặt sẽ là bịa yêu cầu.
- `description`, `imageUrl` không cho `null`: spec chỉ cho thấy chuỗi (kể cả rỗng). Nếu sinh viên muốn nới, đổi thành `["string","null"]` và ghi lý do ở audit.

## 2. JSON Schema (sẽ đưa vào khối `schemas` của `cases.json`)

### `Product`
```json
{
  "type": "object",
  "required": ["id", "name", "price", "description", "imageUrl", "category_id"],
  "properties": {
    "id":          { "type": "integer", "minimum": 1 },
    "name":        { "type": "string", "minLength": 1, "maxLength": 255 },
    "price":       { "type": "number", "exclusiveMinimum": 0 },
    "description": { "type": "string" },
    "imageUrl":    { "type": "string" },
    "category_id": { "type": "integer", "minimum": 1 }
  },
  "not": { "anyOf": [ { "required": ["password"] }, { "required": ["email"] }, { "required": ["role"] } ] }
}
```

### `ProductList`
Mảng, mỗi phần tử theo `Product` (schema tự đủ, không `$ref` — giới hạn của `case-format.md`):
```json
{ "type": "array", "items": { "...": "nội dung giống hệt Product" } }
```
`items` bắt Postman kiểm **mọi** phần tử — lỗi kiểu chỉ ở một vài bản ghi (ví dụ một sản phẩm có `price` là chuỗi) không bị bỏ sót.

### `Error` (error contract — Baseline, slide 22)
Spec không cho mẫu response lỗi → chỉ yêu cầu: là JSON object, có ít nhất một field mô tả lỗi dạng chuỗi.
```json
{
  "type": "object",
  "anyOf": [
    { "required": ["error"],   "properties": { "error":   { "type": "string" } } },
    { "required": ["message"], "properties": { "message": { "type": "string" } } }
  ]
}
```
Kèm assertion `Content-Type` chứa `application/json` (HTML/text thô = vi phạm Baseline).

## 3. Gắn schema vào các case đã có

| Case | Schema |
|---|---|
| Mọi case `200` trả danh sách: L01–L17, B01, B02, SC01, SC06–SC10, SC14 | `ProductList` |
| Mọi case `200` trả chi tiết: D01, D06, B03–B06, ST02, ST03, SC02 bước đọc | `Product` |
| Mọi case lỗi `400`/`404`: D02–D05, B07–B09, ST05 bước 3, ST11, ST12, SC11, SC12 | `Error` |

Như vậy schema được kiểm trên mọi response, không chỉ ở các case Bước 5.

## 4. Test case riêng cho contract

| #TC | Loại / Nguồn | Ref | Request / các step | Expected Output |
|---|---|---|---|---|
| SH01 | Spec | FR-05, §3.1 | `GET /api/products` | `200`; schema `ProductList`; `*.price` kiểu `number` (assert riêng để báo lỗi rõ khi chỉ sai `price`); `Content-Type` chứa `application/json` |
| SH02 | Spec | FR-06, §3.2 | 5 step: `GET /api/products/1` … `/5` | Mỗi step `200` + schema `Product`. Mục đích: lỗi kiểu chỉ ở **một số** bản ghi (phụ thuộc dữ liệu) |
| SH03 | Baseline | §3.1 | `GET /api/products` | Mọi `id` là số nguyên dương và **không trùng nhau** (script) |
| SH04 | Spec | FR-15 "danh mục có sẵn", FR-06 | 1. `GET /api/categories` → lưu danh sách id · 2. `GET /api/products` | Mọi `category_id` ở bước 2 nằm trong danh sách id bước 1 (toàn vẹn tham chiếu) |
| SH05 | Spec | FR-05 | `?search=Pro` | `200`; schema `ProductList` — kết quả **đã lọc** cùng contract với danh sách đầy đủ |
| SH06 | Spec | FR-05 empty state | `?search=Nokia` | `200`; body là **mảng** độ dài 0 — không phải `null`, `{}` hay `{message:"Không tìm thấy"}` |
| SH07 | Baseline | slide 22, 24 | `GET /api/products/999` | `404`; schema `Error`; `Content-Type` JSON — **không** phải `200 {}` hay `200 null` |
| SH08 | Baseline | slide 22, 24 | `GET /api/products/abc` | `400`/`404`; schema `Error`; `Content-Type` JSON |
| SH09 | Baseline | slide 22, SEC-05 | `?search='` | Nếu `200` → schema `ProductList`; nếu khác → schema `Error` + `Content-Type` JSON (không HTML) |
| SH10 | Spec | FR-15, §3.3 | 1. admin `POST` `{price: 150000, …}` tên `HW06 SH10 {{runId}}` → `pid` · 2. `GET /{{pid}}` · 3. `?search=HW06 SH10 {{runId}}` · 4. dọn | 2: schema `Product`, `price` = `150000` kiểu `number` · 3: `[0]` cũng schema `Product` — dữ liệu mới tạo cũng giữ contract ở cả hai endpoint |

## 5. Giả định và điểm cần duyệt

- **`price` là number** (Q5 đã duyệt). Nếu API trả `"30000000"` (chuỗi) thì là vi phạm contract dù giá trị đúng (api-techniques §5 "contract drift").
- **Error contract** chỉ đòi field `error` hoặc `message` — không bịa nội dung thông báo.
- **SH02** dùng 5 step cố định theo seed (id 1–5); cần reset DB trước khi chạy.
- **SH04** dùng `GET /api/categories` (§3.4) — public theo FR-12 (chỉ POST/PUT/DELETE cần token). Nếu endpoint này đòi token, đổi sang token user.
- Phần trùng với bước trước: ST14 (list = detail về **giá trị**) và SC15 (không lộ field nhạy cảm) không lặp lại ở đây; Bước 5 chỉ thêm phần **kiểu và cấu trúc**.
- Bước 5 thêm **10 case**; tổng sau Bước 2–5 khoảng **77 case**.
