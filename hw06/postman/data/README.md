# Data-driven run — API 1 (Collection Runner + data file)

| File | Vai trò |
|---|---|
| [`API1_products.csv`](API1_products.csv) | 28 dòng = 28 iteration. Mỗi dòng là một case API 1 đã audit (EP, BVA, SQLi) cho `GET /api/products?search=` và `GET /api/products/:id` |
| [`../DataDriven_API1.postman_collection.json`](../DataDriven_API1.postman_collection.json) | Một request duy nhất; pre-request dựng URL từ cột `path` + `search`, test đọc kỳ vọng từ các cột còn lại |

## Các cột

| Cột | Ý nghĩa |
|---|---|
| `case_id`, `title` | Case gốc trong `ai-draft/api1-products/cases.json` |
| `path`, `search` | Đường dẫn và từ khóa; `<none>` = không gửi `?search=`, ô trống = `?search=` rỗng |
| `expected_status` | Mã mong đợi, nhiều giá trị cách nhau bằng `\|` |
| `schema` | `ProductList` / `Product` / `Error` (lấy từ khối `schemas` của `cases.json`) |
| `expected_count`, `min_count` | Số phần tử đúng bằng / tối thiểu (chỉ khi `200` và body là mảng) |
| `name_contains` | Mọi `name` phải chứa chuỗi này (không phân biệt hoa/thường) |
| `expected_id` | `id` của sản phẩm trả về |
| `forbid` | Chuỗi không được xuất hiện trong body (`\|` ngăn cách) |
| `known_bug` | Bug đã báo trong `Bug_Report.md`; dòng có giá trị này được phép fail |

Oracle chép từ case đã audit, không đặt lại.

## Chạy

**Postman app:** Collection Runner của bản Postman đang dùng yêu cầu gói trả phí cho *Iteration data* (hộp thoại "Upgrade to use datasets and data files"), nên không chạy được ở gói Free. Cùng collection và cùng file CSV được chạy bằng Newman `-d`, tức Collection Runner phiên bản dòng lệnh.

**Newman** (trong `hw06/`, server đang chạy ở `localhost:3000`; trên PowerShell bị chặn script thì dùng `npx.cmd`):

```
npx newman run postman/DataDriven_API1.postman_collection.json -d postman/data/API1_products.csv -r cli,htmlextra,json --reporter-htmlextra-export reports/newman/DataDriven_API1.html --reporter-json-export reports/newman/DataDriven_API1.json
```

## Kết quả lần chạy 2026-12-08

Sinh viên tự chạy bằng Newman lúc 16:42 (báo cáo HTML bên dưới là của lần chạy này): 28 iteration, 28 request, **148 assertion, 25 fail**. Console in `[X-Student-Id: 23120354] [API1-TCxx] GET http://localhost:3000/...` cho từng iteration. Mọi assertion fail nằm ở dòng có `known_bug` (B01, B02, B03, B06, B07, B10); 13 dòng không có `known_bug` pass toàn bộ. Báo cáo: [`../../reports/newman/DataDriven_API1.html`](../../reports/newman/DataDriven_API1.html), log CLI: [`DataDriven_API1_cli.txt`](../../reports/newman/DataDriven_API1_cli.txt).
