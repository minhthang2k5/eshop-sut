# API Coupon — Bước 5: Schema / contract (POST /api/apply-coupon, FR-09)

> Skill `api-testing` → `references/api-techniques.md §5`, slide 10–13, 22. Bản nháp AI, **người học duyệt**. Chưa chạy — không có PASS/FAIL.
> Nguồn oracle: `api_specification.md` §5.1 ("Trả về cấu trúc JSON chứa `discount_amount` và `final_amount`"), `README.md` FR-09 (công thức). Spec **không có response mẫu** (không có status, không có ví dụ số) → schema suy từ tên field + công thức; chỗ suy luận được ghi rõ.

## 1. Suy ra từng field của response thành công

| Field | Kiểu | Ràng buộc | Nguồn | Mức chắc chắn |
|---|---|---|---|---|
| `discount_amount` | **number** | `>= 0`; percent: `total × value / 100`; fixed: `value` | §5.1; FR-09 | Spec (tên + công thức) |
| `final_amount` | **number** | `= total_amount − discount_amount` | §5.1; FR-09 | Spec |
| Kiểu **số** (không phải chuỗi `"50000"`) | — | Body request dùng số; response cùng đơn vị VND | §5.1 body mẫu | Spec (suy luận); chuỗi = contract drift |
| `integer` hay `number` | — | percent có thể ra số lẻ (làm tròn **chưa xác định**, Bước 2) → dùng `number`, không ép `integer` | — | Quyết định thiết kế |
| `final_amount >= 0` | — | Hợp lý nghiệp vụ nhưng xung đột công thức khi `fixed > total` (SC24) → **không** đặt `minimum` trong schema; kiểm ở SC24 (Exploratory) | FR-09 vs Baseline | Exploratory |
| Field khác (`message`, `code`, `type`…) | — | **Được phép** (spec không cấm) → không đặt `additionalProperties:false` | — | — |
| `password`, `email`, `token`, `role`, `reset_token` | — | không được có | SEC-01, API3 | Baseline |

## 2. JSON Schema (sẽ đưa vào khối `schemas` của `cases.json`; mỗi schema tự đủ, không `$ref`)

### `CouponResult` (200)
```json
{
  "type": "object",
  "required": ["discount_amount", "final_amount"],
  "properties": {
    "discount_amount": { "type": "number", "minimum": 0 },
    "final_amount":    { "type": "number" }
  },
  "not": { "anyOf": [ { "required": ["password"] }, { "required": ["token"] }, { "required": ["email"] }, { "required": ["role"] } ] }
}
```

### `Error` (4xx/401 — error contract, Baseline slide 22)
```json
{
  "type": "object",
  "anyOf": [ { "required": ["error"] }, { "required": ["message"] } ],
  "properties": {
    "error":   { "type": "string", "minLength": 1 },
    "message": { "type": "string", "minLength": 1 }
  },
  "not": { "anyOf": [ { "required": ["discount_amount"] }, { "required": ["final_amount"] } ] }
}
```
`not` bảo đảm lỗi **không** kèm số tiền giảm (từ chối C1–C5 không được trả giảm giá). Kèm assert `Content-Type` chứa `application/json`. Spec **không** nêu tên field lỗi → `error`/`message` là Baseline (cùng quy ước API 1–3).

### Mảng
Endpoint trả **một object**, không trả mảng → quy tắc "kiểm mọi phần tử" **không áp dụng**.

## 3. Assertion bổ sung (script, vì JSON Schema không biểu diễn được)

| Assertion | Công thức | Ghi chú |
|---|---|---|
| `invariant_sum` | `discount_amount + final_amount == total_amount` (sai số ≤ 0.01) | Với **mọi** 200; độc lập với việc làm tròn |
| `percent_formula` | `\|discount_amount − total × value / 100\| ≤ 1` | Dung sai 1 VND vì làm tròn chưa xác định (B03) |
| `fixed_formula` | `discount_amount == discount_value` | Chính xác |
| `no_discount_on_error` | body lỗi không có `discount_amount`/`final_amount` | Đã nằm trong schema `Error` |

## 4. Case schema / contract

| #TC | Loại / Nguồn | Request | Expected |
|---|---|---|---|
| **SCH01** | Spec — §5.1, FR-09 | = P01 (SAVE10/500000, user riêng) | 200; body khớp `CouponResult`; `invariant_sum`; `percent_formula` |
| **SCH02** | Spec — §5.1, FR-09 | = P02 (BIGBUY/500000) | 200; khớp `CouponResult`; `invariant_sum`; `fixed_formula` |
| **SCH03** | Spec (suy luận) — contract drift | = B02 (SAVE10/300000) | `typeof discount_amount == number` **và** `typeof final_amount == number` (không chuỗi) |
| **SCH04** | Baseline — error contract, C1 | = P07 (`NOSUCH`) | 4xx; JSON khớp `Error`; `Content-Type` JSON |
| **SCH05** | Baseline — error contract, C2 | = P15 (EXPIRED) | 4xx; khớp `Error` |
| **SCH06** | Baseline — error contract, C3 | = P16 (SAVE10/100000) | 4xx; khớp `Error` |
| **SCH07** | Baseline — error contract, C4 | = P03 (không token) | 401; khớp `Error` |
| **SCH08** | Baseline — error contract, body | = P06 (`{}`) | 4xx; khớp `Error`; không HTML/stack |
| **SCH09** | Spec — C5 *(theo H1)* | = S01 bước 3 (lượt thứ 2 SAVE10) | 4xx; khớp `Error` (không `final_amount`) |
| **SCH10** | Spec — công thức | = B10 (VIP100/300000) | 200; khớp `CouponResult`; `fixed_formula` (`discount=100000`) |

Các case SCH dùng lại request đã có (không sinh request mới) nên khi build `cases.json` chỉ **gắn `expect.schema`** vào step tương ứng; chỉ SCH03 thêm assertion kiểu. Nhờ đó không tăng số lần tiêu lượt của user (H1).

## 5. Checklist và điểm cần người duyệt

- [x] Schema suy từ spec (tên field + công thức), không từ code.
- [x] Không `additionalProperties:false` vì spec không cấm field thêm; cấm field nhạy cảm bằng `not`.
- [x] `number` thay vì `integer` do làm tròn chưa xác định; chặn chuỗi qua `type`.
- [x] Error contract có `not` (không kèm tiền giảm); mảng không áp dụng.
- [ ] Tên field lỗi (`error`/`message`) là Baseline — spec im lặng. Bạn đồng ý theo quy ước API 1–3?
- [ ] `final_amount` không đặt `minimum: 0` (xung đột SC24) — giữ như vậy?
- [ ] Chưa tuyên bố PASS/FAIL.
