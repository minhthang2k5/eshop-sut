# HW06 — Kế hoạch thực hiện

Mỗi bước kết thúc bằng **một commit riêng** (đề §12). Tiền tố commit: `test(hw06)`, `docs(hw06)`, `ci(hw06)`, `feat(skill)`.
Skill hỗ trợ: `.claude/skills/api-testing/` (quy trình 9 bước, xem `SKILL.md`).

Kế hoạch chia hai nhóm:
- **A — Bắt buộc:** đề hoặc quy định chung ghi rõ; thiếu tài liệu bắt buộc → **0 điểm** (đề §17).
- **B — Nên làm để điểm cao:** đề chỉ nêu làm ví dụ / khuyến khích / tùy chọn; không làm không bị 0 nhưng chấm theo *"quality over completion"* (đề §2).

Ký hiệu người làm: **[Tôi]** = sinh viên tự làm (bằng chứng chống gian lận hoặc phần phải tự quyết), **[AI]** = AI soạn nháp, sinh viên duyệt.

---

## A — BẮT BUỘC

### A0. Chuẩn bị
- [x] Chọn 3 API theo HW02 (FR-05, FR-07, FR-19), viết `scope.md`, khung thư mục
- [x] Cài thư viện backend, `newman` + `newman-reporter-htmlextra` (trong `hw06/`)
- [x] Tạo skill `api-testing` và chạy thử trên ví dụ login
- [ ] **[Tôi]** Xác nhận với nhóm 4 không trùng bộ ba API (đề §5)

### A1. Pipeline cho từng API — làm cho API 1, API 2, API 3 (mỗi API 30 điểm, đề §6 + §15)

| # | Bước | Đầu ra | Ai | Căn cứ |
|---|---|---|---|---|
| 1 | **Generate** từng bước (skill Bước 0–7), ≥ 35 case, phủ partitions, state, security SEC-01…07, schema | `ai-draft/<api>/01…07`, `cases.json` | [AI] + duyệt | §6.1 |
| 2 | **Audit** VALID / INVALID / INCOMPLETE có lý do, sửa case sai | `review/<api>_audit.md` | [Tôi] quyết nhãn | §6.2 |
| 3 | **Extend** ≥ 5 case AI bỏ sót + giải thích vì sao bỏ sót | trong `cases.json` (`source: Student`) + audit | [Tôi] | §6.3 |
| 4 | **Execute** Postman + Newman, mọi request có `X-Student-Id`, xuất HTML report | `postman/*.json`, `reports/newman/*.html` | [AI] build, [Tôi] chạy | §6.4 |
| 5 | **Report bugs** trong Markdown **và** GitHub Issues, **mỗi issue có ảnh chụp** | `Bug_Report.md`, `bug-evidence/` | [Tôi] chụp ảnh, đăng issue | §6.5 |

Mỗi dòng = một commit cho từng API (ví dụ `test(hw06): API1 generate — partitions + BVA`).

| API | Generate | Audit | Extend | Execute | Bugs |
|---|---|---|---|---|---|
| API 1 — Products (FR-05) | [ ] | [ ] | [ ] | [ ] | [ ] |
| API 2 — Cart (FR-07) | [ ] | [ ] | [ ] | [ ] | [ ] |
| API 3 — Admin users (FR-19) | [ ] | [ ] | [ ] | [ ] | [ ] |

### A2. Tính năng Postman
- [ ] Dùng các tính năng Postman và **liệt kê trong báo cáo** (đề §6: *"List the Postman features you used"*). Tối thiểu hiện có: collection, folder, biến collection, environment, pre-request script cấp collection, test script, JSON Schema assertion, chạy bằng Newman CLI.

### A3. CI/CD (đề §6 + §14)
- [ ] `.github/workflows/hw06-api-tests.yml`: cài backend → khởi động → chạy Newman → lưu artifact HTML report
- [ ] **Commit mẫu 1:** pipeline chạy **toàn bộ pass** (bộ regression, `build_collection.py --exclude-known-bugs`)
- [ ] **Commit mẫu 2:** pipeline có **đúng một case fail**
- [ ] `ci/CI_CD_Report.md`: cấu hình pipeline + 2 lần chạy, **ảnh chụp + link** run

### A4. Agent Skill — thiết kế AI test generator (10 điểm, đề §7)
- [ ] **[Tôi] Sơ đồ tự vẽ** (draw.io / Excalidraw, xuất PNG) — không được để AI vẽ (đề §11)
- [ ] Pseudocode (`generator/pseudocode.md` hoặc `.py`)

### A5. Bằng chứng chống gian lận (đề §11 — TA kiểm tra, không được AI tạo)
- [ ] **[Tôi]** Ảnh chụp console pre-request script có `X-Student-Id: 23120354`
- [ ] Output Newman có hostname `localhost` / `127.0.0.1`
- [ ] Sơ đồ test generator tự vẽ (A4)

### A6. Báo cáo
- [ ] `Main_Report.md` — báo cáo API testing + AI audit (đề §14)
- [ ] `Bug_Report.md` + ảnh trang GitHub Issues
- [ ] File Excel test case + test summary (đề §14); **copy bảng tổng hợp vào Markdown** (quy định chung)
- [ ] `AI_Audit_Report.md` — câu khai báo *"I use AI tools for the following tasks"* + tên công cụ, ngày giờ, prompt, output (đề §9; log tự động ở `ai-audit/`)
- [ ] `AI_Critique.md` — **200–300 từ**: AI sai/thiên lệch/thiếu ở đâu, vì sao, rút ra nguyên tắc gì (đề §10)
- [ ] `README.md` — bảng tự chấm + test summary: số API; số case sinh, thêm, chạy, pass, fail; số bug (đề §14)
- [ ] Danh sách tính năng Postman đã dùng (A2)
- [ ] Link repository GitHub public
- [ ] **Bản PDF** cho mọi file Markdown nộp (Main report, AI Critique, AI Audit Report…) (đề §14 + quy định chung)

### A7. Git & nộp bài
- [ ] Commit theo từng bước (không dồn cuối); xuất `GIT_COMMIT_LOG.txt` (đề §12)
- [ ] Đóng gói `23120354_HW06_AI_API_<điểm 3 chữ số>.zip`; ≤ 20 file, mỗi file ≤ 20 MB (đề §14 + quy định chung)
- [ ] Rà lại checklist §14 trước khi nộp — thiếu một tài liệu bắt buộc là 0 điểm

### Lưu ý tuân thủ
- **Không chép prompt** của bạn khác (cả hai bị 0 — đề §17): viết lại prompt mẫu trong skill bằng lời của mình.
- Có thể bị gọi **vấn đáp 5–7 phút** (đề §13): phải tự giải thích được nhãn audit, từng bug và thiết kế skill.

---

## B — NÊN LÀM ĐỂ ĐIỂM CAO

| # | Việc | Căn cứ trong đề | Ghi chú |
|---|---|---|---|
| B1 | **Data-driven run**: Collection Runner + file CSV/JSON | §6 — ví dụ tính năng Postman | Hợp với các case EP/BVA cùng một request |
| B2 | **Mock server** trên Postman | §6 — ví dụ tính năng Postman | **[Tôi]** làm trên app Postman (cần tài khoản) |
| B3 | **Monitor** trên Postman | §6 — ví dụ tính năng Postman | **[Tôi]**; monitor chạy trên cloud nên không gọi được `localhost` → chụp cấu hình + ghi rõ giới hạn |
| B4 | **Workspace** Postman, import collection + environment | §6 — ví dụ tính năng Postman | **[Tôi]** |
| B5 | Agent Skill chạy được thật (đã có `api-testing`) — chép vào `generator/` | §7 — *encouraged* | Đã làm, cần chép khi nộp |
| B6 | **Video YouTube** demo skill sinh test cho một API | §7 — *encouraged* | **[Tôi]** quay |
| B7 | Chuyển spec sang OpenAPI (`spec/openapi.yaml`) và audit nếu AI sinh | §14 — *optionally* | |
| B8 | Dùng nội dung template AI (Disclosure Form, Privacy Checklist…) | §9–10 — *if needed* | HW05 đã làm, có thể dùng lại mẫu |
| B9 | Vượt mức tối thiểu: nhiều bug thật có bằng chứng, audit có chính kiến (không gắn VALID hàng loạt) | §2 *quality over completion*; quy định chung: số case và bug dùng để phân hạng | Lời khuyên, không phải yêu cầu riêng |
