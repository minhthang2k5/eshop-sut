# HW05 — Performance Testing trên EShop

> README sẽ được bổ sung dần theo từng giai đoạn. Phần số liệu chỉ điền khi đã có kết quả chạy thật.

## Thông tin sinh viên

- **Họ tên:** Trịnh Hồ Minh Thắng
- **MSSV:** 23120354
- **Nhóm:** 4
- **Repository (public):** [minhthang2k5/eshop-sut](https://github.com/minhthang2k5/eshop-sut)
- **Nhánh làm bài:** `HW5_THMTHANG`
- **Tên file ZIP khi nộp:** `23120354_HW05_AI_Performance_<điểm>.zip`

## Workflow được giao (WF3 — Cart Management & Coupon Purchase)

| # | Request | Nhóm endpoint | FR |
|---|---|---|---|
| 0 | *(setUp)* `POST /api/register` | chuẩn bị dữ liệu | FR-01 |
| 1 | `POST /api/login` | Auth-heavy | FR-02 |
| 2 | `GET /api/products?search={kw}` | Read-heavy | FR-05 |
| 3 | `GET /api/products/{id}` | Read-heavy | FR-06 |
| 4 | `POST /api/cart` (nhiều sản phẩm) | Transactional | FR-07 |
| 5 | `GET /api/cart` | Transactional | FR-07 |
| 6 | `POST /api/apply-coupon` | Transactional | FR-09 |
| 7 | `POST /api/checkout` | Transactional | FR-08 |
| 8 | `POST /api/coupon-usage` | Transactional | FR-09 |
| 9 | `GET /api/orders/my-orders` | Read | FR-11 |

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `test-plans/` | 3 test plan `23120354_{Load,Stress,Spike}_YYYYMMDD.jmx` |
| `data/` | File CSV cho data-driven |
| `ai-draft/` | Bản nháp test plan do AI sinh (giữ nguyên để đối chiếu) |
| `review/` | Review và sửa test plan của AI |
| `results/jtl/`, `results/html/` | Raw `.jtl` và HTML report của từng lần chạy |
| `evidence/` | Ảnh hardware, resource monitor, ảnh từng lần chạy, các bước reset lockout |
| `analysis/` | Task 2 — AI phân tích `.jtl` và phần review |
| `ci-proposal/` | Task 3 — mô hình Continuous Performance Testing |
| `skills/` | Agent Skill cho performance testing |
| `scripts/` | Script hỗ trợ (reset DB/lockout, tính số liệu từ `.jtl`) |
| `bug-evidence/` | Ảnh GitHub Issues |
| `ai-audit/` | AI Audit Log tự ghi bởi hook |
| `tools/jmeter/` | `user.properties` cấu hình định dạng `.jtl` |

## Test summary

_Chưa chạy._

## Self-assessment

| No. | Criteria | Grade | Self-Assessed Grade |
|---|---|---:|---:|
| 1 | Task 1 — Load testing | 30 | |
| 2 | Task 1 — Stress testing | 20 | |
| 3 | Task 1 — Spike testing | 20 | |
| 4 | Task 2 — AI analysis + misinterpretation hunt | 10 | |
| 5 | Task 3 — Continuous Performance Testing proposal | 10 | |
| 6 | Agent Skills | 10 | |
| | **Total** | **100** | |
