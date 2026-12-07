# HW06 — API Testing trên EShop

> Báo cáo chính: `Main_Report.md` (và bản PDF) — sẽ bổ sung khi hoàn tất.

## Thông tin sinh viên

- **Họ tên:** Trịnh Hồ Minh Thắng
- **MSSV:** 23120354
- **Nhóm:** 4
- **Repository (public):** [minhthang2k5/eshop-sut](https://github.com/minhthang2k5/eshop-sut)
- **Tên file ZIP khi nộp:** `23120354_HW06_AI_API_<điểm>.zip`

## Ba API được chọn

| # | Pool | FR | Endpoint |
|---|---|---|---|
| API 1 | A | FR-05 Xem danh sách & tìm kiếm sản phẩm | `GET /api/products[?search=]` (+ `GET /api/products/:id`) |
| API 2 | B | FR-07 Giỏ hàng | `POST /api/cart`, `GET /api/cart` |
| API 3 | C | FR-19 Quản lý người dùng (Admin) | `GET /api/admin/users`, `DELETE /api/admin/users/:id` |

Chi tiết phạm vi: [`scope.md`](scope.md). Kế hoạch thực hiện: [`PLAN.md`](PLAN.md).

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `spec/` | Đặc tả API chuyển sang OpenAPI (tùy chọn) + audit |
| `ai-draft/` | Test case AI sinh nguyên văn cho từng API (giữ nguyên để đối chiếu) |
| `review/` | Audit VALID / INVALID / INCOMPLETE và test case tự bổ sung |
| `testcases/` | Bộ test case cuối cùng (Excel) và test summary |
| `postman/` | Collection, environment, file dữ liệu cho data-driven run |
| `reports/newman/` | Báo cáo HTML của Newman |
| `bug-evidence/` | Ảnh chụp bug và trang GitHub Issues |
| `ci/` | Cấu hình pipeline và báo cáo CI/CD |
| `evidence/` | Ảnh console pre-request script (`X-Student-Id`), output Newman |
| `generator/` | Thiết kế AI test generator: sơ đồ tự vẽ + pseudocode + skill |
| `ai-audit/` | Log AI tự động (prompt + output) |

## Tự đánh giá

| STT | Tiêu chí | Điểm tối đa | Tự đánh giá |
|---:|---|---:|---:|
| 1 | API 1 — full pipeline (generate + audit + extend + execute + bugs) | 30 | — |
| 2 | API 2 — full pipeline | 30 | — |
| 3 | API 3 — full pipeline | 30 | — |
| 4 | Agent Skills (AI-driven test generator) | 10 | — |
| | **Tổng** | **100** | **—** |

## Test summary

| Chỉ số | API 1 | API 2 | API 3 | Tổng |
|---|---:|---:|---:|---:|
| Test case AI sinh | — | — | — | — |
| Test case tự bổ sung | — | — | — | — |
| Đã chạy | — | — | — | — |
| Passed | — | — | — | — |
| Failed | — | — | — | — |
| Bug đã báo cáo | — | — | — | — |
