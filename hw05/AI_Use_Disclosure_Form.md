# AI Use Disclosure Form — HW05 (mẫu [AI-03])

## 1. Thông tin môn học và sinh viên
| Trường | Giá trị |
|---|---|
| Môn | CS423 / CSC13003 – Software Testing |
| Mã bài | HW#05 |
| Tên bài | Performance Testing (EShop, JMeter) |
| Danh mục sử dụng AI (1–5) | **Category 4 — AI-Assisted Production** (AI sinh một phần sản phẩm, sinh viên thiết kế, kiểm tra và tích hợp) |
| Ngày | 2026-12-02 |
| Họ tên sinh viên | Trịnh Hồ Minh Thắng |
| MSSV | 23120354 |

## 2. Câu hỏi khai báo

**1. Công cụ AI đã dùng**
- **Claude Code** (Anthropic), model `claude-opus-5-5` và `claude-sonnet-5-5`, trong ứng dụng Claude desktop.
- **Claude.ai** (Anthropic, giao diện web, có chạy code), chỉ dùng cho Task 2. Liên kết cuộc trò chuyện chia sẻ: https://claude.ai/share/2207f40b-4d7e-4963-9ca4-a686887a2f07

**2. Giai đoạn đã dùng AI**
[x] brainstorming  [x] outlining  [x] drafting  [x] feedback  [x] revision  [x] coding  [x] data analysis  [ ] visual design  [x] other: viết tài liệu, đăng Issue GitHub, xây Agent Skill

**3. Các prompt chính (nguyên văn)**
1. *(Claude Code, 2026-11-29 09:33:29)* "Bạn đọc đề ở file 2026.HW05.Performance Testing_En.docx và phân tích những gì tui cần làm và lên kế hoạch thực hiện để tui đạt 100/100 cho tui"
2. *(Claude Code, 2026-12-01 18:45:37)* "Giờ tui muốn đổi kế hoạch tui muốn bạn tạo skill trước rồi dùng skill đó để hoàn thành được không, ban nghĩ sao và tui nên tạo skill ở mục nào và làm gì á"
3. *(Claude.ai, Task 2, Bước 2)* "Phân tích kết quả kịch bản Stress: tìm điểm knee (mức tải mà thời gian phản hồi hoặc lỗi bắt đầu xấu đi), mô tả hệ thống hỏng theo kiểu nào (từ chối bằng lỗi, treo, hay chậm dần), throughput tối đa đạt được và ở khoảng bao nhiêu VU, và hệ thống có hồi phục sau khi giảm tải không. Nêu rõ con số và cách tính."

Toàn bộ nhật ký (161 lượt, prompt và output nguyên văn): [`ai-audit/AI_Audit_Log.md`](ai-audit/AI_Audit_Log.md). Bản ghi cuộc trò chuyện Claude.ai: [`analysis/ai-output/claude_ai_transcript.md`](analysis/ai-output/claude_ai_transcript.md).

**4. Phần nào của bài có AI đóng góp**
- AI soạn: kế hoạch; skill `jmeter-perf-testing` và các script; dữ liệu CSV, spec luồng, hồ sơ tải và 4 test plan `.jmx` (do script sinh); tài liệu giới thiệu từng kịch bản; Bug Report và đăng 16 Issue (sau khi tôi duyệt và đăng nhập); bộ prompt và các bảng đối chiếu Task 2; đề xuất CI và mã `perf_gate.py` (Task 3); kịch bản demo skill; Main_Report, README, AI Audit Report, form này.
- AI **không** làm: video demo (tôi quay bằng giọng của mình), ảnh chụp Task Manager/JMeter/dxdiag, việc bấm chạy các kịch bản và reset lockout, file `.jtl` thô (do JMeter sinh ra), quyết định duyệt tại các điểm dừng, phần xác nhận cuối của AI Critique.
- AI Critique: bản nháp do AI soạn từ bằng chứng trong bài; **sinh viên sửa lại bằng lời của mình** trước khi nộp.

**5. Cách tôi kiểm tra, sửa và xác minh output của AI**
- Chạy thật cả 4 kịch bản và tính lại mọi số liệu trực tiếp từ `.jtl` (`scripts/ground_truth.py`, `scripts/verify_ai_claims.py`), không tin số của AI.
- Review test plan của AI theo checklist lỗi thường gặp, ghi AI sai ở đâu ([`review/AI_TestPlan_Review.md`](review/AI_TestPlan_Review.md)); sửa dữ liệu và mức tải.
- Task 2: đối chiếu từng con số AI độc lập đưa ra với `.jtl`, tìm 6 chỗ sai ([`analysis/AI_Analysis_Review.md`](analysis/AI_Analysis_Review.md)); phân loại các đề xuất tối ưu bằng đọc code SUT và micro-benchmark ([`analysis/Optimization_Verdicts.md`](analysis/Optimization_Verdicts.md)).
- Bug: tái hiện từng bug bằng `bug_repro.js` trước khi đăng Issue.
- Task 3: hiệu chỉnh ngưỡng bằng `.jtl` thật và kiểm tra bằng 3 lượt chạy thật trên SUT.

**6. Trích dẫn (IEEE)**
Anthropic, "Claude Code" [Large language model, model claude-opus-5-5 / claude-sonnet-5-5], 2026. [Online]. Available: https://claude.com/claude-code
Anthropic, "Claude" [Large language model], 2026. [Online]. Available: https://claude.ai

## 3. Cam đoan trung thực
Tôi xác nhận bản khai trên là chính xác và đầy đủ. Tôi hiểu rằng việc không khai báo hoặc khai sai về việc dùng AI bị coi là vi phạm liêm chính học thuật.

| | |
|---|---|
| Họ tên | Trịnh Hồ Minh Thắng |
| MSSV | 23120354 |
| Lớp / khóa | _(sinh viên điền)_ |
| Giảng viên | _(theo môn học)_ |
| Ngày | 2026-12-02 |
| Chữ ký | _(sinh viên ký)_ |
