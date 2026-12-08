# Định dạng `cases.json`

Một file cho mỗi API. Ba script (`coverage_check.py`, `build_collection.py`, `cases_to_xlsx.py`) đều đọc file này. Ví dụ đầy đủ: [`../examples/login.cases.json`](../examples/login.cases.json).

## 1. Cấp file

```json
{
  "api": "API1",
  "title": "Products listing & search",
  "endpoints": ["GET /api/products", "GET /api/products/:id"],
  "requirements": ["FR-05", "FR-06", "SEC-04", "SEC-05"],
  "target_min_cases": 35,
  "variables": { "baseUrl": "http://localhost:3000" },
  "auth_profiles": {
    "admin": { "login": { "email": "admin@eshop.com", "password": "Admin123!" } },
    "buyer": {
      "register": { "name": "Buyer", "email": "buyer_{{runId}}@test.local", "password": "Buyer123!" },
      "login":    { "email": "buyer_{{runId}}@test.local", "password": "Buyer123!" }
    }
  },
  "login_endpoint": "POST /api/login",
  "register_endpoint": "POST /api/register",
  "token_path": "token",
  "schemas": { "Product": { "type": "object", "required": ["id", "name", "price"], "properties": { "id": {"type": "integer"} } } },
  "partitions": [
    { "id": "EC1", "param": "search", "io": "Input", "desc": "có chuỗi khớp tên", "class": "Valid" }
  ],
  "cases": [ ]
}
```

| Trường | Ý nghĩa |
|---|---|
| `requirements` | FR/SEC/OWASP mà bộ case phải phủ — `coverage_check` báo cái nào chưa có case |
| `target_min_cases` | Số case tối thiểu có `source: "AI"` (mặc định 35) |
| `variables` | Biến collection; `{{runId}}` luôn có sẵn (timestamp mỗi lần chạy) để tạo dữ liệu không trùng |
| `auth_profiles` | Mỗi profile → folder Setup đăng ký (tùy chọn) + đăng nhập, lưu token vào biến `token_<tên>` |
| `schemas` | JSON Schema đặt tên, dùng trong `expect.schema`; mỗi schema phải tự đủ (không `$ref`) |
| `partitions` | Bảng EC của Bước 2; `class` là `Valid`/`Invalid`, `io` là `Input`/`Output` |

## 2. Một test case

```json
{
  "id": "API1-TC05",
  "title": "Tìm kiếm không phân biệt hoa thường",
  "technique": "EP",
  "type": "Spec",
  "source": "AI",
  "refs": ["FR-05"],
  "partitions": ["EC1", "EC9"],
  "oracle": "README FR-05: thanh tìm kiếm tìm theo tên sản phẩm",
  "preconditions": "DB ở trạng thái seed",
  "steps": [
    {
      "name": "Search 'IPHONE'",
      "request": { "method": "GET", "path": "/api/products", "query": { "search": "IPHONE" }, "auth": "none" },
      "expect": {
        "status": 200,
        "schema": "ProductList",
        "max_ms": 2000,
        "assert": [
          { "op": "length_gte", "path": "", "value": 1 },
          { "op": "every_contains_ci", "path": "*.name", "value": "iphone" }
        ]
      },
      "save": { "firstId": "[0].id" }
    }
  ],
  "audit": { "verdict": "VALID", "reason": "", "fix": "" }
}
```

| Trường | Giá trị |
|---|---|
| `technique` | `EP`, `BVA`, `STATE`, `SEC`, `SCHEMA`, `NFR`, `BASELINE` |
| `type` | `Spec`, `Baseline`, `Exploratory` (xem SKILL.md — nguyên tắc oracle) |
| `source` | `AI` (AI sinh) hoặc `Student` (tự bổ sung ở bước Extend) |
| `refs` | `FR-xx`, `SEC-0x`, `OWASP-APIx`, `NFR-<tên>` |
| `partitions` | id EC trong bảng `partitions` mà case phủ |
| `audit.verdict` | `VALID`, `INVALID`, `INCOMPLETE` (để trống khi chưa audit) |
| `missed_reason` | (chỉ case `Student`) vì sao AI bỏ sót |
| `run_last` | `true` → đưa case vào folder cuối cùng `99 Run last` (case có thể làm sập server, ví dụ ghi `NULL` vào field bắt buộc). Số nguyên `n` → cũng vào folder cuối, xếp theo `n` tăng dần (`true` = 1): dùng khi một case phá dữ liệu mà case `run_last` khác cần, ví dụ xóa admin seed |
| `manual` | `true` → case cần thao tác tay mà Newman không làm được (ví dụ khởi động lại server giữa các bước): `build_collection.py` luôn bỏ qua, case vẫn có trong Excel (cột Result để trống = Not run); ghi cách chạy tay trong `preconditions` |
| `known_bug` | link/ID GitHub Issue khi case đã xác nhận phát hiện bug; `build_collection.py --exclude-known-bugs` bỏ các case này để tạo bộ regression xanh cho CI; thêm `--allow-known-bug <glob>` để giữ lại đúng case muốn demo một lần chạy fail |

## 3. `request`

| Trường | Ý nghĩa |
|---|---|
| `method`, `path` | `path` dùng được biến: `/api/admin/users/{{newUserId}}` |
| `query` | object; giá trị được percent-encode, giữ nguyên `{{biến}}`. Cần lặp key (`search=a&search=b`) thì dùng mảng cặp `[["search","a"],["search","b"]]` |
| `headers` | object header thêm/ghi đè |
| `auth` | `none` · `<profile>` (Bearer `{{token_<profile>}}`) · `invalid` (chuỗi rác) · `malformed` (chỉ chữ `Bearer`) · `forged:<role>` (JWT `{id:1, role}` ký bằng khóa sai) · `alg_none:<role>` · `{{bien}}` (Bearer giá trị biến) |
| `body` | object/array → raw JSON + `Content-Type: application/json` |
| `raw_body` | chuỗi gửi nguyên văn (JSON hỏng, text) — dùng thay `body` |
| `repeat` | số lần lặp request giống hệt (rate-limit/idempotency); assert chạy trên lần cuối |
| `assert_each` | `true` → assert chạy trên **mọi** lần lặp của `repeat` (ví dụ: không lần nào 5xx, mọi lần < `max_ms`) |

## 4. `expect`

| Trường | Ý nghĩa |
|---|---|
| `status` | số hoặc mảng số chấp nhận |
| `schema` | tên schema trong `schemas` |
| `max_ms` | ngưỡng thời gian phản hồi |
| `assert` | danh sách assertion bên dưới |
| `script` | (tùy chọn) đoạn JS Postman thô, chèn nguyên văn vào test script |

`path` dùng cú pháp chấm: `token`, `user.role`, `[0].id`, `*.price` (`*` = mọi phần tử mảng). `path: ""` là toàn bộ body. Giá trị chuỗi có `{{biến}}` được thay bằng biến lúc chạy.

| `op` | Kiểm tra |
|---|---|
| `equals` / `not_equals` | so sánh bằng (deep) |
| `type` | `string`/`number`/`integer`/`boolean`/`array`/`object`/`null` |
| `exists` / `not_exists` | path có / không có (với `*.field`: mọi phần tử) |
| `contains` / `not_contains` | chuỗi chứa chuỗi con, hoặc mảng chứa phần tử |
| `every_type` | mọi giá trị của path wildcard có kiểu `value` |
| `every_contains_ci` | mọi giá trị chứa `value` (không phân biệt hoa thường) |
| `every_equals` | mọi giá trị bằng `value` |
| `length_eq` / `length_gte` / `length_lte` | độ dài chuỗi/mảng |
| `gte` / `lte` | so sánh số |
| `matches` | regex |
| `body_not_contains` | text thô của body không chứa `value` (bắt lộ lỗi SQL, stack trace) |
| `json_body` | body parse được thành JSON (`value` bỏ qua) |
| `header_contains` | header `path` chứa `value` |

## 5. `save`
`{ "tenBien": "<path>" }` — lấy giá trị từ body JSON và lưu vào biến collection cho step/case sau. Case có nhiều step chạy theo thứ tự trong cùng folder.
