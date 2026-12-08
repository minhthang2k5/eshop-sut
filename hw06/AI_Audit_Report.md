# AI Audit Report — HW06 API Testing

## 1. Student Information

| Field | Value |
|---|---|
| Student name (printed) | Trịnh Hồ Minh Thắng |
| Student ID | 23120354 |
| Class / Cohort | Nhóm 4 — 23CTT5 |
| Assignment ID | HW#06 — API Testing |
| Assignment date | 2026-12-07 → 2026-12-08 |
| AI tool(s) used | Claude Code (desktop app) — model **Claude Opus 5.5** (`claude-opus-5-5`, phần lớn các lượt); **Claude Sonnet 5.5** (`claude-sonnet-5-5`, 3 lượt ở phiên chụp ảnh bằng chứng và đăng GitHub Issue) |
| AI used? | [x] Yes  [ ] No |

**Khai báo (§9):** *"I use AI tools for the following tasks"*:
1. Đọc đề, lập kế hoạch và phạm vi (`PLAN.md`, `scope.md`).
2. Xây Agent Skill `api-testing` từ tài liệu lý thuyết trong `Base_knowledge/` (slide API Testing + skill Domain Testing).
3. Sinh test case cho 3 API **từng bước** (Bước 0–7), build Postman collection, chạy Newman, ghi dữ kiện của lần chạy (`09-run*.md`), xuất Excel.
4. Tạo khung audit trống; chép nhãn và cài đặt bản sửa do sinh viên quyết định (Bước 8).
5. Soạn nháp Bug Report và nội dung GitHub Issue; chụp ảnh response làm bằng chứng và đăng Issue bằng tài khoản sinh viên (sinh viên tự đăng nhập).
6. Cấu hình CI/CD (GitHub Actions + Newman), viết CI/CD report.
7. Viết pseudocode cho AI test generator; nhận xét sơ đồ do sinh viên tự vẽ.
8. Tạo bộ data-driven (CSV + collection).
9. Soạn nháp Main Report, AI Audit Report (file này), AI Critique.

**Log đầy đủ** (tên công cụ, ngày giờ, prompt nguyên văn, output nguyên văn của **mọi** lượt — 139 mục): [`ai-audit/AI_Audit_Log.md`](ai-audit/AI_Audit_Log.md) — **Appendix B**. Log được ghi tự động bởi hook `audit_hook.py` (skill `ai-audit-log`), đúng gợi ý của §9: *"create a skill or rule that extracts the information above automatically"*. Dữ liệu thô: `ai-audit/prompts.jsonl`, `ai-audit/sessions/*.json`.

## 2. Instructions (đã áp dụng)

- Mỗi dòng ở §3 là một artifact AI sinh ra. Prompt trích **nguyên văn** từ log (giờ UTC+07:00).
- Prompt điều khiển skill thường ngắn ("Duyệt, làm Bước 2") vì nội dung kỹ thuật của từng bước nằm trong prompt mẫu của skill: [`.claude/skills/api-testing/references/prompts.md`](../.claude/skills/api-testing/references/prompts.md). AI nhận cả hai.
- Output AI quá dài để chép vào bảng (hàng trăm case mỗi API), nên cột (2) dẫn tới file output và mục trong Appendix B.
- Test case được audit **từng case** (VALID / INVALID / INCOMPLETE) trong `ai-draft/<api>/08-audit.md` — nhãn do sinh viên gắn.

## 3. Audit Table — one row per artifact

### 3.1 Test case do AI sinh (215 case)

| # | (1) Prompt + Tool | (2) AI Output | (3) Verdict | (4) Reasoning | (5) Student Fix |
|---|---|---|---|---|---|
| 1 | **Claude Code (Opus 5.5)**, 2026-12-07 20:50 → 21:18. *"Giờ dùng skill để làm API 1 cho tui"*, rồi mỗi bước một lượt: *"Duyệt, làm Bước 2"* (20:51), *"Duyệt, commit + Bước 3"* (20:59), *"Duyệt, commit + Bước 4"* (21:07), *"Duyệt, làm Bước 5"* (21:15), *"Duyệt, làm Bước 6"* (21:17), *"Duyệt, làm Bước 7"* (21:18) | **83 case API 1** (FR-05 Products): `ai-draft/api1-products/01…07-*.md`, `cases.ai-original.json` | **INCOMPLETE** (theo từng case: 69 VALID · 12 INCOMPLETE · 2 INVALID) | Thao tác phá hủy lên dữ liệu seed không khôi phục (TC49) và không dọn dữ liệu tạo ra (TC40, TC51, TC52) → fail dây chuyền, vi phạm tính độc lập của test (slide API Testing — test isolation; ISTQB CTFL v4.0 §5.1 test environment & data). Lặp 20/100 lần nhưng chỉ assert lần cuối (TC78–80, TC83). TC09: oracle tự đặt (trim) không có trong spec. TC57: payload SQLi tự triệt tiêu trong `LIKE '%…%'` → false negative. | [`08-audit.md`](ai-draft/api1-products/08-audit.md): bản sửa cho 14 case (thêm bước dọn, `assert_each`, tách TC42 → TC42/42b/42c), bỏ 2 INVALID; thêm **6 case** TC84–TC89 |
| 2 | **Claude Code (Opus 5.5)**, 2026-12-07 22:01 → 22:16. *"Sang API 2"*, *"Duyệt, làm Bước 2"* (22:02), *"Duyệt, làm Bước 3"* (22:07), *"Duyệt, làm Bước 4"* (22:10), *"Duyệt, làm Bước 5"* (22:12), *"Duyệt, làm Bước 6"* (22:14), *"Duyệt, làm Bước 7"* (22:16) | **79 case API 2** (FR-07 Cart): `ai-draft/api2-cart/01…07-*.md`, `cases.ai-original.json` | **INCOMPLETE** (70 VALID · 8 INCOMPLETE · 1 INVALID) | Nhiều case dùng **chung một giỏ**; assertion đọc "dòng đầu tiên có id X" → false pass (TC21, TC22 không thấy `name: "HACKED"`) và false fail (TC34, TC35, TC37, TC67 đọc nhầm dòng của case khác). Oracle yếu (TC52 không kiểm giá, TC66 chỉ kiểm "GET vẫn chạy"). TC51: oracle tự đặt, spec không quy định. (ISTQB CTFL v4.0 §4.2.4 state transition — mỗi test cần trạng thái đầu xác định.) | [`08-audit.md`](ai-draft/api2-cart/08-audit.md): 39 case đăng ký user riêng (giỏ riêng), assertion đọc đúng dòng vừa thêm; bỏ TC51; thêm **5 case** TC80–TC84 |
| 3 | **Claude Code (Opus 5.5)**, 2026-12-08 13:58 → 14:14. *"Sang API 3"*, *"Duyệt, làm Bước 2"* (14:00), *"Duyệt, làm Bước 3"* (14:04), *"Duyệt, làm Bước 4"* (14:07), *"Duyệt, làm Bước 5"* (14:09), *"Duyệt, làm Bước 6"* (14:11), *"Duyệt, làm Bước 7"* (14:14) | **53 case API 3** (FR-19 Admin users): `ai-draft/api3-admin-users/01…07-*.md`, `cases.ai-original.json` | **INCOMPLETE** (47 VALID · 6 INCOMPLETE · 0 INVALID) | Schema `User` cấm `login_attempts`, `locked_until` dù spec không cấm → 82/138 assertion fail ở lần 1 (≈ 59 %) là fail giả (slide API Testing 10–13: schema phải viết **từ spec**). Thứ tự case phá hủy sai: TC10 xóa admin trước TC15, TC42. TC37, TC48: oracle sai mục tiêu. | [`08-audit.md`](ai-draft/api3-admin-users/08-audit.md): schema chỉ cấm `password`, `reset_token`; thứ tự chạy cuối TC15 → TC40 → TC42 → TC10; sửa oracle TC37, TC48; thêm **5 case** TC54–TC58 |

### 3.2 Artifact khác

| # | (1) Prompt + Tool | (2) AI Output | (3) Verdict | (4) Reasoning | (5) Student Fix |
|---|---|---|---|---|---|
| 4 | **Claude Code (Opus 5.5)**, 2026-12-07 20:05. *"Bạn dựa vào folder Base_knowledge để tạo skill cho api testing cho tui trong folder có 1 file về lý thuyết API và 1 skill về domaning testing bạn đọc lại và tạo skill từ đó cho tui"*; 20:15 *"Ừ, cài và chạy thử"* | Agent Skill `api-testing`: `SKILL.md`, `references/*.md`, 4 script Python | INCOMPLETE | Prompt mẫu Bước 8 của skill cho AI **đề xuất nhãn** audit — trái với yêu cầu sinh viên tự audit. Script build thiếu thứ tự chạy cho nhiều case phá hủy và thiếu cách giữ một case known bug cho CI. | 21:37 *"Bạn không cần đề xuất các nhãn và phần thêm các case đâu để tui tự làm bị chỉ để cái khung thui"* → audit chỉ còn khung trống. Bổ sung `run_last` dạng số (`2bd1fee`) và `--allow-known-bug` (`26417d1`) |
| 5 | **Claude Code (Opus 5.5)**, 2026-12-07 21:24 / 22:21, 2026-12-08 14:18. *"Chạy Newman trước"*; 21:59 / 22:37 / 14:38 *"Chạy lần 2"* | Postman collection + environment (`postman/API1–3.*.json`), báo cáo Newman, ghi dữ kiện lần chạy `09-run1.md`, `09-run2.md`, Excel | INCOMPLETE | `09-run1.md` của API 1 có dòng "Đề xuất cho lần chạy 2" — vượt quá vai trò ghi dữ kiện (kết luận là việc của sinh viên; slide API Testing 31: kết quả AI là bản nháp, không phải kết luận). | Bỏ dòng đề xuất; `09-run*.md` chỉ ghi dữ kiện quan sát được |
| 6 | **Claude Code (Opus 5.5)**, 2026-12-07 21:54 / 22:35, 2026-12-08 14:34. *"Ừ, chép vào"*; 2026-12-08 14:32 *"Bạn sửa giúp tui"* | Chép nhãn và cài đặt bản sửa vào `cases.json`; sửa lỗi dữ kiện trong `08-audit.md` của API 3 | VALID | AI sửa **lỗi dữ kiện** trong bài audit của sinh viên (số liệu 82/138, số dòng `server.js`, Type của TC57, thứ tự bước TC58). Nhãn và lý do giữ nguyên ý của sinh viên. | Sinh viên kiểm lại phần sửa trước khi chép |
| 7 | **Claude Code (Opus 5.5)**, 2026-12-08 14:44. *"Bug Report"* | `Bug_Report.md` (30 bug, mức độ, oracle, actual/expected), `bug-evidence/issues_draft.md` | INCOMPLETE | Tổng số theo mức độ đếm sai ở bản đầu; tiêu đề Issue có backtick lồng nhau. Mức độ là **đề xuất** của AI (ISTQB CTFL v4.0 §5.5 — defect report: severity do người báo quyết định). | Sửa tổng: 8 Critical / 10 High / 7 Medium / 5 Low; bỏ backtick lồng; sinh viên đọc lại mức độ của 30 bug và giữ theo đề xuất |
| 8 | **Claude Code (Sonnet 5.5)**, 2026-12-08 14:55. *"Dùng hw06/bug-evidence/issues_draft.md và hw06/Bug_Report.md. Với mỗi bug B01–B30: chụp ảnh response từ hw06/reports/newman/API\*_run2.html (hoặc gọi lại request trên SUT local), lưu thành hw06/bug-evidence/HW06-Bxx.png. Sau đó mở GitHub trong trình duyệt của app (tui tự đăng nhập), tạo 15 Issue mới …"*; 15:04 *"Đã đăng nhập, đăng"* | 30 ảnh `bug-evidence/HW06-B01…B30.png`; 15 Issue mới #65–#79 và comment bằng chứng trên 14 Issue đã có; ảnh trang Issue `bug-evidence/github-issues/` | VALID | Ảnh chụp từ response thật (báo cáo Newman / SUT local). Sinh viên tự đăng nhập GitHub; AI đăng nội dung đã soạn ở #7. | Sinh viên kiểm tra ảnh và các Issue sau khi đăng; không cần sửa |
| 9 | **Claude Code (Opus 5.5)**, 2026-12-08 14:55. *"Làm CI/CD đi"* | `.github/workflows/hw06-api-tests.yml`, `hw06/ci/*`, `ci/CI_CD_Report.md` | INCOMPLETE | Bộ "xanh" bản đầu vẫn có 4 fail không ổn định (API1 TC60, TC77 pass/fail tùy id chẵn/lẻ — bug B07). | Gắn `known_bug: B07` cho TC35, TC46, TC60, TC77 → 92 case, 0 fail; sinh viên chụp ảnh 2 lần chạy (`ci/img/`) |
| 10 | **Claude Code (Opus 5.5)**, 2026-12-08 15:23. *"Ừ, viết pseudocode đi"*; 15:31 *"Rút gọn mục 6–7 đi"* | `generator/pseudocode.md` | INCOMPLETE | Bản đầu mục 6–7 quá sát mã nguồn skill (sinh viên nhận xét *"sao cái phần pseudocode trên giống cái skill đang sử dụng quá vậy"*); dòng `cases.schemas ← schemas.json` sai (không có file đó). | Rút gọn mục 6–7 về mức thiết kế; sửa dòng 81. **Sơ đồ** do sinh viên tự vẽ trên draw.io (`generator_page1/2.png`); AI chỉ nhận xét |
| 11 | **Claude Code (Opus 5.5)**, 2026-12-08 16:26. *"Làm data-driven run bằng CSV đi"* | `postman/DataDriven_API1.postman_collection.json`, `postman/data/API1_products.csv`, `postman/data/README.md` | INCOMPLETE | CSV ghi UTF-8 không BOM → Excel hiển thị lỗi tiếng Việt. Hướng dẫn chạy bằng Collection Runner không dùng được vì Postman yêu cầu gói trả phí cho data file. | Ghi lại CSV có BOM; sinh viên tự chạy bằng Newman `-d` (`evidence/newman_datadriven_api1_*.png`) |
| 12 | **Claude Code (Opus 5.5)**, 2026-12-08 19:10. *"Viết Main_Report đi"* | `Main_Report.md` | VALID | Số liệu lấy từ `cases.json`, `09-run2.md`, báo cáo Newman, `Bug_Report.md`; đối chiếu lại với file nguồn. | Sinh viên đọc lại, giữ nguyên nội dung |
| 13 | **Claude Code (Opus 5.5)**, 2026-12-08 19:16. *"Giờ bạn viết AI_audit_report và AI_critique dựa vào cái AI_template rồi tui tự đọc và tự điều chỉnh lại"* | `AI_Audit_Report.md` (file này), bản nháp `AI_Critique.md` | INCOMPLETE | Bản nháp để trống các nhãn, ô ký tên và phần cần sinh viên quyết định. | Sinh viên điền thông tin ký tên và xác nhận nhãn §3.2. `AI_Critique.md`: sinh viên **tự viết lại** bằng lời của mình, dựa trên dàn ý và dữ kiện của bản nháp; AI rút gọn bản của sinh viên từ ≈ 384 xuống 286 chữ theo giới hạn 200–300 chữ (giữ ý và giọng văn, sinh viên duyệt) |

**Không dùng AI** cho: nhãn audit và lý do (Bước 8), ý tưởng và nội dung case bổ sung (Extend), sơ đồ generator, ảnh Console `X-Student-Id`, lần chạy Newman data-driven (`evidence/newman_datadriven_api1_*.png`), ảnh trang CI.

## 4. Summary of AI Accuracy

Tính trên **215 test case AI sinh** (đơn vị audit chính của bài, nhãn do sinh viên gắn trong `08-audit.md`; TC42 của API 1 tính là một case trước khi tách):

| Metric | Count | Percentage |
|---|---:|---:|
| Total AI-generated artifacts audited (test case) | 215 | 100 % |
| VALID (correct, accepted as-is) | 186 | 86.5 % |
| INVALID (wrong; rejected) | 3 | 1.4 % |
| INCOMPLETE (acceptable after edits) | 26 | 12.1 % |

Theo API: API 1 — 69 / 2 / 12 (83); API 2 — 70 / 1 / 8 (79); API 3 — 47 / 0 / 6 (53).

Ngoài ra: **16 case** sinh viên bổ sung tìm ra **7 bug AI bỏ sót hoàn toàn** (B09, B10, B19, B24, B25, B26, B27 — xem `Main_Report.md` §5.2). 10 artifact khác ở §3.2 (#4–#13): **3 VALID** (#6, #8, #12) · **0 INVALID** · **7 INCOMPLETE** (#4, #5, #7, #9, #10, #11, #13).

## 5. Conclusion — When should AI be used (or not)?

AI làm tốt phần **rộng và lặp lại**: liệt kê partition, điểm biên, ma trận auth, payload OWASP cho từng endpoint, và viết hàng nghìn assertion nhất quán — việc tự làm tay mất nhiều ngày. AI yếu ở phần **ngữ cảnh chạy thật**: không nghĩ tới việc các case dùng chung dữ liệu và phá dữ liệu của nhau, đặt oracle chặt hơn spec, và bỏ sót bug chỉ lộ ra khi kết hợp điều kiện (id chẵn + body thiếu trường, khóa JWT viết cứng, OTP 4 chữ số). Khuyến nghị: dùng AI để sinh nháp theo từng kỹ thuật, **luôn chạy trên SUT thật trước khi tin**, giữ quyền gắn nhãn và kết luận bug cho người, và tự thiết kế phần trạng thái / bảo mật nhiều bước.

## 6. Mandatory Disclosure

"**Test cases, Postman collections, Excel test summaries, the CI/CD workflow, the bug report draft, the generator pseudocode and the report drafts** were initially generated by **Claude Code (Claude Opus 5.5; Claude Sonnet 5.5 for bug screenshots and GitHub Issues)**; I reviewed and modified **the AI-generated test cases of API 1–3 (12 + 8 + 6 cases corrected, 3 rejected), the bug severities and the reports**, added **16 test cases of my own (API1-TC84–TC89, API2-TC80–TC84, API3-TC54–TC58)**; **the audit verdicts and reasoning (08-audit.md), the extension cases and the AI test-generator diagram** were written entirely by me. The detailed AI Audit Report is attached as Appendix A. The main Newman runs for API 1–3 (`reports/newman/API1–3_run1/run2`) were executed by Claude Code on my machine against the local SUT (real runs, not fabricated); I verified them in Postman (Console screenshot) and re-ran the data-driven suite with Newman myself. I confirm that the X-Student-Id console screenshot and the AI test-generator diagram were produced by me, not generated by AI."

**Appendix A:** file này. **Appendix B:** [`ai-audit/AI_Audit_Log.md`](ai-audit/AI_Audit_Log.md).

## Signature

| | |
|---|---|
| Student name (printed) | Trịnh Hồ Minh Thắng |
| Student ID | 23120354 |
| Class / Cohort | 23CTT5 |
| Course | CS423 / CSC13003 – Software Testing |
| Instructor | Lâm Quang Vũ |
| Date | 12/08/2026 |
| Signature | Thắng |

## References

- Kharbach, M. (2026). *AI Use Policy Templates for Higher Education.* CC BY-NC-SA 4.0.
- ISTQB Certified Tester Foundation Level Syllabus v4.0.
- *API Testing (Redesigned) — Requirements, Techniques, Examples* — slide môn học (`Base_knowledge/`).
- Anthropic (2025). *Building reliable AI test agents* — engineering blog.
