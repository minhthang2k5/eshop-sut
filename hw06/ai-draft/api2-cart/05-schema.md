# API 2 — Bước 5: Schema / contract

> Skill `api-testing` → `references/api-techniques.md §5`, slide 10–13, 22. Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01`–`04` (đã duyệt). Chưa chạy test — không có PASS/FAIL.
> Nguồn oracle: `api_specification.md` §4.1–4.2; `README.md` FR-06, FR-07, FR-08. Spec **không có response mẫu** cho cả hai endpoint → schema suy từ body §4.2 + cột FR-07 (đã ghi ở Bước 1).

## 1. Cách suy ra từng field của một dòng giỏ

| Field | Kiểu | Ràng buộc | Nguồn | Mức chắc chắn |
|---|---|---|---|---|
| `id` | integer | `≥ 1`, là **id sản phẩm** (cùng nghĩa với `id` trong body §4.2) | §4.2 | Spec (suy luận) |
| `name` | string | không rỗng; bằng tên sản phẩm (Q1) | §4.2; FR-07 cột "Sản phẩm" | Spec (suy luận) |
| `price` | **number** | `> 0`; bằng giá sản phẩm (Q1) | §4.2 body mẫu `100000`; FR-07 cột "Đơn giá" | Spec |
| `quantity` | **integer** | `≥ 1` | §4.2 body mẫu `2`; FR-06 | Spec |
| "Thành tiền" | — | **không bắt buộc** trong response: FR-07 là cột hiển thị, UI tính được từ `price × quantity` | FR-07 | — |
| field khác | — | được phép (spec không cấm) | — | — |
| `password`, `email`, `role`, `reset_token` | — | không được có (đã kiểm ở SC10) | SEC-01, OWASP-API3 | Baseline |

**Quyết định:** không đặt `additionalProperties: false` (spec không cấm field thêm); cả 4 field là `required`.

## 2. JSON Schema (sẽ đưa vào khối `schemas` của `cases.json`)

### `CartItem`
```json
{
  "type": "object",
  "required": ["id", "name", "price", "quantity"],
  "properties": {
    "id":       { "type": "integer", "minimum": 1 },
    "name":     { "type": "string", "minLength": 1 },
    "price":    { "type": "number", "exclusiveMinimum": 0 },
    "quantity": { "type": "integer", "minimum": 1 }
  },
  "not": { "anyOf": [ { "required": ["password"] }, { "required": ["email"] }, { "required": ["role"] } ] }
}
```

### `Cart`
`{ "type": "array", "items": <CartItem> }` — kiểm **mọi** dòng giỏ (schema tự đủ, không `$ref`).

### `Error` (error contract — Baseline, slide 22)
Giống API 1: JSON object có field `error` hoặc `message` dạng chuỗi; kèm assert `Content-Type` chứa `application/json`.

### Response của `POST /api/cart`
Spec không quy định (Q7) → **không** viết schema; chỉ assert body là JSON. Kết quả kiểm bằng đọc lại `GET`.

## 3. Gắn schema vào các case đã có

| Case | Schema |
|---|---|
| Mọi bước `GET /api/cart` trả `200`: P01–P23 (bước đọc lại), G01, G04, G05, B01–B11, ST01–ST15, SC01, SC03, SC08–SC14, SC18 | `Cart` |
| Mọi response `401`: P02, P03, G02, G03, SC01–SC07 | `Error` |
| Mọi response `400`/`404` của POST: P04–P10, P12–P15, P17, B10, B11, SC11, SC14, SC16 | `Error` |
| Mọi response `200`/`201` của POST | chỉ `json_body` (Q7) |

## 4. Test case riêng cho contract

Chỉ thêm case kiểm điều **schema gắn vào case cũ chưa kiểm được** — không lặp lại request đã có (bài học từ audit API 1: case Bước 5 trùng Bước 2 bị gắn INVALID).

| #TC | Loại / Nguồn | Ref | Request / các step | Expected Output |
|---|---|---|---|---|
| SH01 | Spec | FR-07, §4.1 | User riêng thêm **đủ 5** sản phẩm seed (id 1–5, `quantity: 1`, gửi đúng giá) rồi `GET` | `200`; schema `Cart`; **mọi** `price` kiểu `number` — bắt lỗi kiểu phụ thuộc bản ghi (API 1 đã thấy `price` chuỗi ở id chẵn) |
| SH02 | Spec (suy luận) — Q1, FR-08 | FR-07 | Tiếp SH01: với mỗi dòng giỏ so `GET /api/products/:id` | `name` và `price` của từng dòng **bằng** `name`/`price` của sản phẩm tương ứng (nhất quán giữa API 1 và API 2) |
| SH03 | Spec | FR-07, FR-06 | User riêng: `POST {id:2, quantity:1}` · `POST {id:2, quantity:2}` · `GET` | dòng `id = 2` có `quantity` **kiểu integer** và bằng `3` — không phải chuỗi `"12"` hay `"3"` (lỗi cộng chuỗi khi cộng dồn) |
| SH04 | Spec | FR-07 | User riêng: thêm id 1, id 3, id 1 rồi `GET` | `id` trong giỏ **không trùng** (mỗi sản phẩm một dòng); đúng 2 dòng |

## 5. Giả định và điểm cần duyệt

- **`id` trong dòng giỏ là id sản phẩm**: suy từ body §4.2. Nếu SUT trả `id` là id dòng giỏ và có field khác (ví dụ `product_id`) thì schema vẫn có thể pass nhưng các assert "`id = 1`" ở Bước 2–4 sẽ sai — khi chạy lần đầu cần xem response thật để quyết định **sửa đường dẫn assert** (không sửa kỳ vọng nghiệp vụ).
- **"Thành tiền" không bắt buộc** trong API: nếu sinh viên cho rằng API phải trả `subtotal`, thêm vào `required` và ghi lý do ở audit.
- **SH02** phụ thuộc Q1 (đã duyệt). SH01 + SH02 dùng chung một user và chạy liền nhau (một case 2 phần hoặc hai case cùng profile) — Bước 7 sẽ gộp thành một case nhiều step để không chia giỏ với case khác.
- Bước 5 thêm **4 case**; tổng sau Bước 2–5 khoảng **76 case**.
