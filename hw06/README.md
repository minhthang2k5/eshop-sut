# HW06 — API Testing trên EShop

> **Báo cáo chính:** [`Main_Report.md`](Main_Report.md) (và bản PDF).

## Thông tin sinh viên

- **Họ tên:** Trịnh Hồ Minh Thắng
- **MSSV:** 23120354
- **Lớp / Nhóm:** 23CTT5 — Nhóm 4
- **Repository (public):** [minhthang2k5/eshop-sut](https://github.com/minhthang2k5/eshop-sut) — nhánh `HW6_THMTHAN`
- **Tên file ZIP khi nộp:** `23120354_HW06_AI_API_100.zip`
- **Công cụ:** Claude Code (Claude Opus 5.5, Claude Sonnet 5.5) · Postman + Newman · GitHub Actions

## Ba API được chọn

| # | Pool | FR | Endpoint |
|---|---|---|---|
| API 1 | A | FR-05 Xem danh sách & tìm kiếm sản phẩm | `GET /api/products[?search=]` (+ `GET /api/products/:id`) |
| API 2 | B | FR-07 Giỏ hàng | `POST /api/cart`, `GET /api/cart` |
| API 3 | C | FR-19 Quản lý người dùng (Admin) | `GET /api/admin/users`, `DELETE /api/admin/users/:id` |

Chi tiết phạm vi: [`scope.md`](scope.md). Kế hoạch thực hiện: [`PLAN.md`](PLAN.md).

## Tự đánh giá

| STT | Tiêu chí | Điểm tối đa | Tự đánh giá |
|---:|---|---:|---:|
| 1 | API 1 — full pipeline (generate + audit + extend + execute + bugs) | 30 | 30 |
| 2 | API 2 — full pipeline | 30 | 30 |
| 3 | API 3 — full pipeline | 30 | 30 |
| 4 | Agent Skills (AI-driven test generator) | 10 | 10 |
| | **Tổng** | **100** | **100** |

Căn cứ tự đánh giá:

| Tiêu chí | Đã làm |
|---|---|
| API 1–3 | Sinh case **từng bước** (Bước 0–7, mỗi bước một commit) · ≥ 35 case AI mỗi API (83 / 79 / 53) · audit **từng case** VALID / INVALID / INCOMPLETE có lý do và bản sửa · ≥ 5 case tự thêm mỗi API (6 / 5 / 5) kèm lý do AI bỏ sót · chạy Newman 2 lần (trước / sau audit), mọi request có `X-Student-Id`, báo cáo HTML · 30 bug trên GitHub Issues kèm ảnh · tính năng Postman (gồm data-driven run) · CI/CD 2 lần chạy mẫu |
| Agent Skill | Sơ đồ tự vẽ (draw.io, 2 trang) · pseudocode · Agent Skill `api-testing` chạy được, dùng để sinh cả 3 bộ test · **video demo** skill sinh test cho API mới `POST /api/apply-coupon`: https://youtu.be/WskogWtBXOs |

## Test summary

| Chỉ số | API 1 | API 2 | API 3 | Tổng |
|---|---:|---:|---:|---:|
| Test case AI sinh | 83 | 79 | 53 | **215** |
| Audit: VALID / INCOMPLETE / INVALID | 69 / 12 / 2 | 70 / 8 / 1 | 47 / 6 / 0 | 186 / 26 / 3 |
| Test case tự bổ sung | 6 | 5 | 5 | **16** |
| Đã chạy (lần 2, sau audit) | 89 | 82 | 58 | **229** |
| Passed | 41 | 29 | 25 | **95** |
| Failed | 48 | 53 | 33 | **134** |
| Assertion (fail) | 1199 (115) | 1329 (120) | 966 (64) | 3494 (299) |
| Bug đã báo cáo | 12 | 7 | 8 | **30** ¹ |

¹ Gồm 3 bug dùng chung nhiều API (B28–B30). Mức độ: 8 Critical · 10 High · 7 Medium · 5 Low. **7 bug** chỉ được tìm ra bởi case tự bổ sung.

- **Đã chạy** không gồm case INVALID (API1-TC09, API1-TC57, API2-TC51) và API2-TC81 (`manual`). API 1 có 85 case AI sau audit vì TC42 được tách thành 3 case.
- **Failed** phần lớn là bug thật của SUT (mỗi case fail gắn `known_bug` trỏ tới `Bug_Report.md`); fail dây chuyền và fail phụ thuộc id chẵn/lẻ giải thích ở `Main_Report.md` §5.3.
- **Data-driven run** (API 1, CSV 28 dòng): 28 iteration, 148 assertion, 25 fail — tất cả ở dòng gắn known bug.
- **CI regression** (GitHub Actions): 92 case, 0 fail (mẫu 1); 93 case, đúng 1 fail (mẫu 2).

## Danh mục file

| Nội dung | File / thư mục |
|---|---|
| Báo cáo chính | [`Main_Report.md`](Main_Report.md) (+ PDF) |
| AI Audit Report | [`AI_Audit_Report.md`](AI_Audit_Report.md) (+ PDF) · log đầy đủ [`ai-audit/AI_Audit_Log.md`](ai-audit/AI_Audit_Log.md) |
| AI Critique | [`AI_Critique.md`](AI_Critique.md) (+ PDF) |
| Bug report | [`Bug_Report.md`](Bug_Report.md) · ảnh bug `bug-evidence/HW06-B01…B30.png` · ảnh GitHub Issue `bug-evidence/github-issues/` |
| CI/CD report | [`ci/CI_CD_Report.md`](ci/CI_CD_Report.md) · ảnh `ci/img/` · workflow [`.github/workflows/hw06-api-tests.yml`](../.github/workflows/hw06-api-tests.yml) |
| Postman collection + environment | `postman/API1–3.postman_collection.json`, `postman/API1–3.postman_environment.json`, `ci/CI_regression.postman_collection.json` |
| Data-driven run | `postman/DataDriven_API1.postman_collection.json`, `postman/data/API1_products.csv`, [`postman/data/README.md`](postman/data/README.md) |
| Báo cáo Newman (HTML) | `reports/newman/API1–3_run1.html`, `API1–3_run2.html`, `DataDriven_API1.html` (+ log CLI `*_cli.txt`) |
| Test case Excel + test summary | `testcases/TestCases_API1.xlsx`, `TestCases_API2.xlsx`, `TestCases_API3.xlsx` |
| Quá trình sinh và audit từng API | `ai-draft/api1-products/`, `ai-draft/api2-cart/`, `ai-draft/api3-admin-users/` — `01…07-*.md` (sinh từng bước), `cases.ai-original.json` (bản AI gốc), `08-audit.md` (audit + extend), `cases.json` (bộ cuối), `09-run1.md`, `09-run2.md` (dữ kiện các lần chạy) |
| AI test generator | Video demo: https://youtu.be/WskogWtBXOs · `generator/generator_page1.png`, `generator_page2.png` (sơ đồ tự vẽ), [`generator/pseudocode.md`](generator/pseudocode.md), skill [`.claude/skills/api-testing/`](../.claude/skills/api-testing/SKILL.md) |
| Bằng chứng chạy thật (§11) | `evidence/postman_xstudentid_api1.png`, `evidence/newman_datadriven_api1_start.png`, `evidence/newman_datadriven_api1_summary.png` |
| Git commit log | [`GIT_COMMIT_LOG.txt`](GIT_COMMIT_LOG.txt) |

## Cách chạy lại

```powershell
cd backend; node server.js          # khởi động SUT (DB tự reset về seed)
```

```powershell
cd hw06; npm ci; npx.cmd newman run postman/API1.postman_collection.json -e postman/API1.postman_environment.json -r cli,htmlextra
```

Sau khi chạy: dừng server, `git checkout -- backend/database.sqlite` để trả DB về seed.
