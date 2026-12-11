# AI Audit Report — Seminar Performance Testing (mẫu [AI-02])

Faculty of Information Technology (FIT) – Ho Chi Minh City University of Science (HCMUS)
CS423 / CSC13003 – Software Testing (AI-augmented · 2026) · AI Audit Report — 5-section Template per Artifact

## 1. Student Information

| Field | Value |
| --- | --- |
| Student name (printed) | Lê Nguyễn Quốc Thái · Võ Hữu Thắng · Trịnh Hồ Minh Thắng (Nhóm 4) |
| Student ID | 23120352 · 23120355 · 23120354 |
| Class / Cohort | Kiểm thử phần mềm - CQ2023/3 |
| Assignment ID | Seminar — Performance Testing trên hệ thống EShop |
| Assignment date | 11/12/2026 |
| AI tool(s) used | Codex (OpenAI); Antigravity (Gemini 3.8 Flash); Gemini và Claude (sinh hai script k6 đầu vào); Luna qua ChatGPT (nhận xét script trong web audit); Claude Code (Anthropic, model `claude-opus-5-5`) |
| AI tool(s) used | [x] Yes  [ ] No |

## 2. Cách lập báo cáo

- Nguồn: nhật ký gộp [AI_Audit_Log.md](AI_Audit_Log.md) (241 lượt: A — Quốc Thái 68, B — Hữu Thắng 62, C — Minh Thắng 111) và phiên Claude Code của Minh Thắng ngày 09–11/12/2026.
- Mỗi dòng ở mục 3 là một artifact AI tạo ra và được dùng trong bài nộp. Prompt và output là **trích đoạn nguyên văn**; bản đầy đủ tra theo mã lượt, ví dụ `[A] 0003` là `[A] Interaction 0003` trong nhật ký gộp. Dấu `…` đánh dấu chỗ lược.
- 16 artifact được chọn có chủ đích từ 241 lượt, ưu tiên các output được đưa vào bài nộp và các chỗ nhóm phải kiểm tra lại. Vì vậy tỷ lệ ở mục 4 mô tả các artifact này, không đại diện cho toàn bộ 241 lượt.
- Kết luận: **VALID** = đúng, dùng nguyên; **INVALID** = sai, phải bỏ hoặc làm lại; **INCOMPLETE** = dùng được sau khi sửa.
- Tài liệu dẫn: ISTQB CTFL v4.0 (Foundation Level), ISTQB CT-PT (Performance Testing), tài liệu k6 và Apache JMeter.

## 3. Audit Table — one row per artifact

| # | (1) Prompt + Tool | (2) AI Output | (3) Verdict | (4) Reasoning | (5) Student Fix |
| --- | --- | --- | --- | --- | --- |
| A1 | **Antigravity (Gemini 3.8 Flash)** · 16:41 12/10/2026 · `[A] 0000a`, `0000b`<br>"Task: viết smoke.js để smoke test 5 API cho phần load test …"<br>Hỏi lại: "về Id của Sản phẩm ta để 1 vậy có đúng ko? do trong db tôi ko thấy chèn id = 1" | "File k6 script smoke test đã được tạo …"<br>"**Để `id = 1` là hoàn toàn đúng và an toàn.** … bản ghi được `INSERT` đầu tiên **sẽ luôn tự động nhận `id = 1`**" | **VALID** | Smoke test chỉ cần xác nhận luồng chính và điều kiện chạy (CTFL §2.2, k6 *Smoke testing*). Quốc Thái kiểm tra lại giả định ID với `database.js` trước khi dùng. | Không sửa nội dung. Smoke chạy đạt 5 request, 10/10 checks (report 01). |
| A2 | **Codex** · 09:16–09:46 22/10/2026 · `[A] 0001`, `0003`<br>"Cần chỉnh sửa: - Test hiện tại đang chỉ sử dụng 1 tài khoản để loadtest, ta cần sử dụng 50 tài khoản từ \[test_accounts.csv\](…) … - Vấn đề API login, ta sẽ dùng cách Lazy Login trong flow …" | Bản đầu: "Login trong `setup()` lấy JWT → mỗi iteration chọn một API … Login lỗi sẽ dừng test." | **INCOMPLETE** | Một tài khoản dùng chung cho 50 VU không giống tải thật; CT-PT yêu cầu mô hình tải sát hồ sơ vận hành; k6 *Data parameterization* dùng dữ liệu riêng cho từng VU. | Mỗi VU dùng một tài khoản từ CSV (`SharedArray`), login lazy và giữ token riêng; thêm `seed.js` nạp 50 tài khoản. |
| A3 | **Codex** · 12:41–17:54 22/10/2026 · `[A] 0023`, `0028`, `0034`<br>"vay ra can dieu chinh lai so VUs, de xac dinh diem gay cua app. so VUS se tang lan luot la 500, 1000, 2000, 4000 …"<br>"ban khong the xac dinhj diem gay a" | "**Có — điểm gãy theo SLO đã quan sát được là 4.000 VUs.** … ngưỡng thực tế nằm trong **khoảng trên 2.000 đến 4.000 VUs**." | **INCOMPLETE** | Bậc tải quá thưa, nên kết luận điểm gãy ở 4.000 VUs chỉ là bậc đầu tiên đo được fail; stress test cần tăng tải từng bậc để thấy vùng suy giảm (CT-PT, k6 *Stress testing*). Khi nhóm thêm bậc 500/1.000, kết quả không đơn điệu. | Thiết kế lại profile: 200 → 2.000 VUs theo bậc 200 rồi phục hồi 50 VUs (bộ đo 06/11); kết luận theo từng cửa sổ đo, không theo một bậc. |
| A4 | **Codex** · 13:54 23/10/2026 · `[A] 0053`<br>"Phan T0: sao chi co HOLD 1k5 vay? Trong sumary no chay 2k8 VUsko?" | "Đúng, **T0 chạy tới 2800 VUs** … Dòng đó chỉ lấy **`hold_1500` làm cửa sổ đại diện** … **201/252 thresholds là kết quả toàn run**. Bảng hiện trộn phạm vi phase và toàn run nên dễ hiểu nhầm." | **INCOMPLETE** | Bảng trộn số liệu của một pha với kết quả toàn bài, gây hiểu nhầm; báo cáo kết quả phải ghi đúng phạm vi đo (CTFL §5.3 test monitoring and reporting). | Tách ba phần: profile toàn bài, bậc đầu tiên vi phạm, kết quả toàn bài. Bảng chi tiết ghi đủ các bậc. |
| A5 | **Codex** · 14:06 23/10/2026 · `[A] 0054`, `0055`<br>"Ban bo sung cac script cua toi vai bai submission" | "Đã bổ sung \[bộ script k6 vào submission\](…), gồm: - 4 script: smoke, baseline, stress, spike. - 4 runner shell. - Script seed và CSV 50 tài khoản. - README hướng dẫn và hash kiểm tra." | **INVALID** | AI tự mở rộng phạm vi, thêm file không được yêu cầu vào thư mục nộp bài và làm lệch quản lý cấu hình (CTFL §5.4 configuration management). | Yêu cầu hoàn tác: "Undo nhung gi vua lam, ban chi can 1. 4 script … 2. 4 runner shell". Thư mục chỉ còn 4 script và 4 runner. |
| B1 | **Codex** · 08:26–08:30 20/10/2026 · `[B] 0003`, `0004`<br>"Thực hiện week 1 của assignee B đi."<br>Hỏi lại: "không có một file seed cho producst đồ à??? Trong yêu cầu tôi thấy có mà" | Bản đầu: "Tạo 50 tài khoản tải có tên/persona có nghĩa … Cập nhật seed để nạp chính CSV này mỗi lần reset DB." (chưa có seed sản phẩm) | **INCOMPLETE** | Dữ liệu test là điều kiện để bắt đầu test (entry criteria, CTFL §5.1.3); thiếu seed sản phẩm thì Search/Detail phụ thuộc dữ liệu ngẫu nhiên. | Thêm `test_products.csv` (5 sản phẩm, ID 1–5, đúng keyword); `npm run reset-db` nạp cả tài khoản và sản phẩm. |
| B2 | **Codex** · 22:38 21/10 – 07:57 22/10/2026 · `[B] 0011`, `0017`, `0021`<br>"file README hướng dẫn GUI sao không hướng dẫn cách bấm gì hết vậy, tôi vào giao diện chả biết làm gì" | "Đã sửa README thành hướng dẫn từng cú bấm …" (README vẫn hướng dẫn chạy tải bằng GUI) | **INVALID** | JMeter *Best Practices* yêu cầu chạy load test bằng CLI, GUI chỉ để tạo và debug test plan; chính log JMeter báo "Don't use GUI mode for load testing". | README viết lại chỉ dùng CLI: smoke, baseline 50/10/300, sinh JTL và HTML report, bảng ánh xạ task → output. |
| B3 | **Codex** · 17:22 23/10/2026 · `[B] 0043`<br>"nhưng cái này ở máy A chạy pass và qua máy tôi failed thì đây khả năng cao là do máy phải không??" | "Đúng, **khả năng cao môi trường máy là yếu tố chính**, nhưng chưa thể kết luận 100% chỉ do máy. … Lỗi trên máy bạn chủ yếu là `connection refused` và `connection reset` …" | **VALID** | Nhận định nêu rõ giới hạn bằng chứng; kết quả hiệu năng phụ thuộc môi trường và cần môi trường tương đương khi so sánh (CT-PT, test environment). | Giữ nguyên dạng giả thuyết trong mục 5.4 của báo cáo, ghi rõ chưa đủ telemetry để kết luận nguyên nhân. |
| B4 | **Codex** · 18:14–18:16 23/10/2026 · `[B] 0054`, `0055`, `0056`<br>"D2, D3 là cái gì mà bạn đưa vào trong đó vậy??" · "người ngoài đọc vô đó hiểu gì??" | "**D2 và D3 là mã các phần demo trong tài liệu phân công** … dùng mã D2/D3 làm tiêu đề khiến người xem phải biết trước phân công." | **INCOMPLETE** | Báo cáo kết quả phải phù hợp người đọc (CTFL §5.3.2 communicating the status of testing); mã nội bộ khiến người ngoài nhóm không hiểu. | Thay mã D2/D3/D8b bằng tên công việc, giải thích p95, SLO, spike, tuned; rà lại các file khác dùng mã nội bộ. |
| B5 | **Codex** · 20:25–20:37 23/10/2026 · `[B] 0058`, `0059`<br>"Phần JMeter là của tôi nên bạn hãy thêm thông tin cho phần đó …" · "tôi xem preiview thì thấy nó mất trang 55-58 luôn rồi" | "Đã bổ sung **4 slide, vị trí 55–58** … Đã kiểm tra bố cục và cấu trúc PPTX." | **INVALID** | AI báo đã kiểm tra nhưng bản xem trước không hiện 4 slide mới; kết quả tự kiểm tra của công cụ không thay được kiểm tra trên chính trình xem đích (CTFL §6.2 risks of test automation). | Hữu Thắng mở preview phát hiện lỗi; AI đánh số lại file slide, kiểm tra lại đủ 90 slide trước khi nộp. |
| C1 | **Codex** · 21:17–21:38 22/10/2026 · `[C] 0006`, `0009`, `0010`<br>"Giờ bạn tạo folder test-web-performance triển khai đầy đủ phần đó cho tui …" | "Đã tạo ứng dụng hoàn chỉnh …" Sau đó web lỗi `TypeError: files?.find is not a function` và báo "Import không cho phép: k6. Chỉ chấp nhận module k6." | **INCOMPLETE** | Bộ kiểm tra input từ chối một input hợp lệ (`import … from 'k6'`): lỗi phân vùng tương đương, lớp hợp lệ bị xử lý như không hợp lệ (CTFL §4.2.1). | Sửa xử lý file upload và quy tắc import: chấp nhận `k6` và các module `k6/*` (`rules.js`). |
| C2 | **Codex** · 09:21 23/10/2026 · `[C] 0063`<br>"Bạn xem lại web coi nó đang đánh giá đúng là sai thật hay do nó không chạy được" | "**hai script thật chạy được … Điểm 8/10 và 7/10 bị trừ chủ yếu vì rule của web không nhận diện cách viết hợp lệ.**" | **INVALID** | Bộ chấm do AI viết bằng regex cho kết quả âm tính giả: script đúng bị trừ điểm. Phân tích tĩnh dựa vào mẫu chuỗi không nhận ra cách viết tương đương (CTFL §3.1). | Viết lại bộ chấm bằng phân tích AST (Acorn) và parser summary k6; thêm 15 test hồi quy; lần audit `AUD-20261023-E85CDC` chấm đúng 10/10 cho cả hai script. |
| C3 | **Codex** · 23:38 22/10/2026 · `[C] 0033`<br>"Ủa sao smoke test của tui là fail mà sao AI nó review lại ra đúng" | "Đó là AI review đang tự suy luận quá đà … Câu này trong AI review là sai/ngược evidence: > “Smoke test hoàn tất thành công trong môi trường API hoạt động.”" | **INVALID** | Nhận xét AI mâu thuẫn với log runtime. Kết luận pass/fail phải dựa trên test oracle là kết quả chạy thật, không dựa trên suy đoán từ source (CTFL §1.4, §6.2). | Ràng buộc AI review: chỉ nhận xét dựa trên evidence được cung cấp, không tự chấm điểm; điểm và pass/fail do rule engine và k6 quyết định. |
| C4 | **Codex** · 21:02 23/10/2026 · `[C] 0099`, `0100`<br>"Sao nó bị vậy khi tui phân tích thresold" · "Nó cứ bị vậy hoài lúc chạy được lúc không …" | "Đây là **lỗi đọc kết quả AI** … Backend đang đọc nguyên phản hồi bằng `JSON.parse()`. - Nếu Luna thêm lời giải thích, bọc JSON trong khung Markdown … thì web báo đúng lỗi" | **INCOMPLETE** | Output LLM không ổn định; đọc thẳng bằng `JSON.parse()` khiến kết quả lúc được lúc không. Công cụ tự động hóa cần xử lý input không đúng định dạng (CTFL §6.2). | Kiểm tra cấu trúc JSON trước khi dựng bảng; nếu Luna trả sai định dạng thì báo lỗi rõ ràng, giữ đề xuất cũ và điểm rubric, người dùng tạo lại đề xuất. Output của Luna vẫn không ổn định hoàn toàn (yêu cầu "luôn đồng nhất" ở `[C] 0100` không có phản hồi cuối). |
| C5 | **Codex** · 21:20 23/10/2026 · `[C] 0101`<br>"Bạn chỉnh lại prompt coi sao tui đưa prompt và har con LLM nó không biết làm gì" | "… Mình đã chỉnh \[ai_prompt_template.txt\](…), làm rõ: - Phải tạo **một script k6 JavaScript hoàn chỉnh**, không chỉ tóm tắt HAR. …" | **INCOMPLETE** | Prompt sinh script ban đầu không nêu rõ đầu ra mong muốn, nên LLM không biết phải sinh script k6. | Prompt nêu rõ yêu cầu: endpoint, tài khoản test, workload, checks, thresholds, cách xử lý token bị che; chỉ trả code. |
| C6 | **Claude Code (claude-opus-5-5)** · 11/12/2026 · phiên tổ chức bài nộp<br>"sửa luôn slide 23 thành 40/20/22/18" · rồi "Sửa luôn" (cho slide 9 và 27) | "slide 23 … vẫn ghi tỷ lệ k6 là **55/25/14/6**. Đó là tỷ lệ của đợt đo cũ. Đợt đo chính thức 06/11 ở chương 4 dùng **40/20/22/18**." | **INVALID** | Nhận định sai: k6 có hai workload, ngày thường 55/25/14/6 cho Baseline/Soak và Black Friday 40/20/22/18 cho Stress/Spike (`normal-day-workload.js`, `black-friday-workload.js`). AI suy từ một report thay vì kiểm tra code là nguồn gốc. | Trước khi sửa slide 9 và 27, đối chiếu code thì phát hiện sai. Slide 23 sửa lại thể hiện đủ hai workload; slide 9 và 27 vốn đúng nên giữ nguyên. |

## 4. Summary of AI Accuracy

| Metric | Count | Percentage |
| --- | ---: | ---: |
| Total AI-generated artifacts audited | 16 | 100% |
| VALID (correct, accepted as-is) | 2 | 12.5% |
| INVALID (wrong; rejected) | 6 | 37.5% |
| INCOMPLETE (acceptable after edits) | 8 | 50% |

Theo thành viên: A — 1 VALID, 1 INVALID, 3 INCOMPLETE; B — 1 VALID, 2 INVALID, 2 INCOMPLETE; C — 3 INVALID, 3 INCOMPLETE.

## 5. Conclusion — When should AI be used (or not)?

AI giúp nhóm nhanh nhất ở phần dựng khung: viết script k6, test plan JMeter, ứng dụng web audit, README và bảng biểu từ số liệu đã có. AI sai nhiều nhất ở những chỗ cần đối chiếu nhiều nguồn: kết luận điểm gãy từ bậc tải quá thưa, bảng trộn số liệu một pha với toàn bài, bộ chấm regex trừ điểm script đúng, nhận xét AI ngược với log chạy thật, và nhận định workload chỉ dựa trên một report. AI cũng hay tự mở rộng phạm vi và dùng thuật ngữ nội bộ. Nhóm đề xuất: dùng AI để soạn bản nháp và code khung; mọi số liệu lấy trực tiếp từ `summary.json`, JTL và log; kết luận pass/fail phải dựa trên kết quả chạy thật hoặc code nguồn; mỗi output dùng trong bài nộp đều được người phụ trách đọc lại và chạy lại trước khi đưa vào.

## 6. Mandatory Disclosure (paste verbatim)

"Script k6 (smoke, baseline, stress, spike, soak), test plan JMeter, web audit script AI, tài liệu README/report và một phần báo cáo, slide was initially generated by Codex (OpenAI), Antigravity (Gemini 3.8 Flash) và Claude Code (Anthropic); hai script k6 đầu vào của web audit được sinh bởi Gemini và Claude; nhận xét và đề xuất threshold/correlation trong web audit do Luna (ChatGPT) tạo. We reviewed and modified the stress profile, test data (50 tài khoản, 5 sản phẩm), bộ chấm (chuyển sang AST), README JMeter (chỉ dùng CLI), cách trình bày bảng số liệu và slide 23, added các bậc tải 200–2000 VUs, seed sản phẩm, 15 test hồi quy cho bộ chấm và ràng buộc evidence cho AI review; việc chạy các bài test, ghi nhận số liệu, kết luận thực nghiệm và video demo were done by us. The detailed AI Audit Log is attached as [AI_Audit_Log.md](AI_Audit_Log.md). We confirm we did not use AI to generate any artifact listed in the prohibited category."

### Signature

| Student name (printed) | Student ID | Class / Cohort | Course | Instructor | Date | Signature |
| --- | --- | --- | --- | --- | --- | --- |
| Lê Nguyễn Quốc Thái | 23120352 | Kiểm thử phần mềm - CQ2023/3 | CS423 / CSC13003 – Software Testing | ……………… | 11/12/2026 | ……………… |
| Võ Hữu Thắng | 23120355 | Kiểm thử phần mềm - CQ2023/3 | CS423 / CSC13003 – Software Testing | ……………… | 11/12/2026 | ……………… |
| Trịnh Hồ Minh Thắng | 23120354 | Kiểm thử phần mềm - CQ2023/3 | CS423 / CSC13003 – Software Testing | ……………… | 11/12/2026 | ……………… |

## References

- Kharbach, M. (2026). AI Use Policy Templates for Higher Education. CC BY-NC-SA 4.0.
- ISTQB Certified Tester Foundation Level Syllabus v4.0; ISTQB Certified Tester Performance Testing Syllabus.
- Grafana Labs, k6 documentation: [Smoke testing](https://grafana.com/docs/k6/latest/testing-guides/test-types/smoke-testing/), [Stress testing](https://grafana.com/docs/k6/latest/testing-guides/test-types/stress-testing/), [Data parameterization](https://grafana.com/docs/k6/latest/examples/data-parameterization/).
- Apache JMeter, [Best Practices](https://jmeter.apache.org/usermanual/best-practices.html).
- Nhật ký đầy đủ: [AI_Audit_Log.md](AI_Audit_Log.md); nhận xét chung: [AI_Critique.md](AI_Critique.md).
