# HW04 — Automation Testing trên EShop

README này tổng hợp phạm vi, kết quả chạy, bug, tài liệu nộp và điểm tự đánh giá của HW04.

## Thông tin sinh viên

- **Họ tên:** Trịnh Hồ Minh Thắng
- **MSSV:** 23120354
- **Nhóm:** 4
- **Repository (public):** [minhthang2k5/eshop-sut](https://github.com/minhthang2k5/eshop-sut)
- **Nhánh làm bài:** [`HW4_THMTHANG`](https://github.com/minhthang2k5/eshop-sut/tree/HW4_THMTHANG)
- **Tên file ZIP khi nộp:** `23120354_HW04_AI_Automation_<điểm>.zip`

## Test summary

<!-- GEN:summary -->
| Tính năng | Test case tự động hóa | Executed (× 3 trình duyệt) | Passed | Failed | Lượt chạy trình duyệt | Issue liên quan |
|---|---:|---:|---:|---:|---:|---|
| FR-05 — Danh sách và tìm kiếm sản phẩm | 18 | 54 | 9 | 45 | 3 | #1–#5, #22, #47 |
| FR-07 — Giỏ hàng | 19 | 57 | 9 | 48 | 3 | #6–#10, #48 |
| FR-19 — Quản lý người dùng (Admin) | 22 | 66 | 39 | 27 | 3 | #11–#15 |
| **Tổng (3 tính năng)** | **59** | **177** | **57** | **120** | **9** | **18 Issue (2 mới ở HW04)** |

- **Mỗi trình duyệt:** FR-05 3 pass / 15 fail; FR-07 3 pass / 16 fail; FR-19 13 pass / 9 fail. Kết quả **giống nhau trên cả 3 trình duyệt**.
- **Lượt chạy cuối (Run by 23120354):** từ 2026-11-18T04:55:29.488Z đến 2026-11-18T05:12:48.424Z. Chi tiết ở [`automation/reports/summary.md`](automation/reports/summary.md).
- **Case fail:** mọi case fail đều do bug thật của SUT, hoặc do kỳ vọng exploratory chưa được đáp ứng, xem [`Bug_Report.md`](Bug_Report.md).
- **Bug:** liên quan 18 GitHub Issue (#1–#15 từ HW02, #22 từ HW03, #47 và #48 mới ở HW04), cộng 1 phát hiện chưa có Issue (thiếu loading ở trang chủ).
- **So với HW02:** cả 50 case lấy từ HW02 đều cho cùng kết luận với kết quả chạy tay.
<!-- /GEN:summary -->

## Chạy lại bộ test

```bash
cd hw04/automation
npm ci
npx playwright install chromium webkit
node scripts/run-all.mjs                 # 3 tính năng × 3 trình duyệt = 9 lượt
node scripts/run-all.mjs fr19 webkit     # chỉ một tính năng / trình duyệt
npx playwright show-report reports/fr19-chromium
```

- Script tự bật API (3000), Web (5173) và Admin (5174). Mỗi lượt chạy, backend seed lại DB.
- Firefox dùng bản stable đã cài trên máy (channel `moz-firefox`).
- Sau khi chạy xong: `git restore backend/database.sqlite`.

## Tài liệu trong gói nộp

| Tài liệu | Đường dẫn |
|---|---|
| Báo cáo chính (automation + review/gap analysis) | [`Main_Report.md`](Main_Report.md), [`Main_Report.pdf`](Main_Report.pdf) |
| Bug report | [`Bug_Report.md`](Bug_Report.md), [`Bug_Report.pdf`](Bug_Report.pdf); ảnh chụp GitHub Issues ở [`bug-evidence/github-issues/`](bug-evidence/github-issues/) |
| AI Critique (200–300 từ) | [`AI_Critique.md`](AI_Critique.md), [`AI_Critique.pdf`](AI_Critique.pdf) |
| AI Audit Report | [`AI_Audit_Report.md`](AI_Audit_Report.md), [`AI_Audit_Report.pdf`](AI_Audit_Report.pdf) |
| Báo cáo HTML 9 lượt chạy | [`automation/reports/`](automation/reports/), tổng hợp ở [`automation/reports/summary.md`](automation/reports/summary.md) |
| Script, dữ liệu, Page Object | [`automation/tests/`](automation/tests/), [`automation/data/`](automation/data/), [`automation/pages/`](automation/pages/) |
| Thiết kế test (chép đủ HW02 + case mới) | [`design/`](design/) |
| Review script AI sinh, bản nháp AI gốc | [`review/`](review/) |
| Agent Skills | [`skills/`](skills/README.md) |
| Git commit log | [`GIT_COMMIT_LOG.txt`](GIT_COMMIT_LOG.txt) |
| Video demo | [`Link_video_demo.txt`](Link_video_demo.txt) |

## Video demo

| Video | Link |
|---|---|
| Demo chạy automation trên 3 trình duyệt và báo cáo HTML (≥ 5 phút, tiếng Việt) | _điền link YouTube (unlisted)_ |
| Demo Agent Skill `playwright-feature-automation` trên một tính năng trọn vẹn | _điền link YouTube (unlisted)_ |

## GitHub Issues

- **FR-05:**
  - [#1](https://github.com/minhthang2k5/eshop-sut/issues/1), [#2](https://github.com/minhthang2k5/eshop-sut/issues/2), [#3](https://github.com/minhthang2k5/eshop-sut/issues/3), [#4](https://github.com/minhthang2k5/eshop-sut/issues/4), [#5](https://github.com/minhthang2k5/eshop-sut/issues/5), [#22](https://github.com/minhthang2k5/eshop-sut/issues/22)
  - **[#47](https://github.com/minhthang2k5/eshop-sut/issues/47) (mới, HW04)**
- **FR-07:**
  - [#6](https://github.com/minhthang2k5/eshop-sut/issues/6), [#7](https://github.com/minhthang2k5/eshop-sut/issues/7), [#8](https://github.com/minhthang2k5/eshop-sut/issues/8), [#9](https://github.com/minhthang2k5/eshop-sut/issues/9), [#10](https://github.com/minhthang2k5/eshop-sut/issues/10)
  - **[#48](https://github.com/minhthang2k5/eshop-sut/issues/48) (mới, HW04)**
- **FR-19:** [#11](https://github.com/minhthang2k5/eshop-sut/issues/11), [#12](https://github.com/minhthang2k5/eshop-sut/issues/12), [#13](https://github.com/minhthang2k5/eshop-sut/issues/13), [#14](https://github.com/minhthang2k5/eshop-sut/issues/14), [#15](https://github.com/minhthang2k5/eshop-sut/issues/15)

## Tự đánh giá

| STT | Tiêu chí | Điểm tối đa | Điểm tự đánh giá | Căn cứ |
|---:|---|---:|---:|---|
| 1 | Task 1 — Feature A: FR-05 | 25 | 25 | 18 case (≥ 12), dữ liệu JSON, 7 mẫu assertion, 3 trình duyệt có "Run by", review 6 lỗi AI và 3 điểm tự review, Issue #47 mới |
| 1 | Task 1 — Feature B: FR-07 | 25 | 25 | 19 case, 3 trình duyệt, review 4 lỗi AI (gồm 3 case pass sai) và 3 điểm tự review, Issue #48 mới |
| 1 | Task 1 — Feature C: FR-19 | 25 | 25 | 22 case, 3 trình duyệt, lỗi DB thật, review 2 lỗi AI và 3 điểm tự review |
| 2 | Task 2 — Demo video | 15 | 15 | Video tiếng Việt ≥ 5 phút, có `whoami`/`hostname`, chạy 3 trình duyệt, mở báo cáo HTML, kể lỗi AI đã sửa |
| 3 | Agent Skills | 10 | 10 | `playwright-feature-automation` (12 mẫu lỗi, `summarize.mjs`) + `ai-audit-log`; video demo trên một tính năng |
| | **Tổng** | **100** | **100** | |
