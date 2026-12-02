# Privacy & Responsible AI Use Checklist — HW05 (mẫu [AI-05])

> Ô đã tích là mục **đã được kiểm tra bằng bằng chứng trong repo**. Ô để trống là mục **chỉ sinh viên xác nhận được**; hãy tự rà soát và tích trước khi nộp.

## 1. Trước khi dùng AI
- [x] Đã xác nhận danh mục sử dụng AI của bài: Category 4.
- [x] Đã khai báo công cụ AI trong nhật ký (`ai-audit/AI_Audit_Log.md`, hook ghi tự động).
- [ ] Đã đọc AI Use Agreement của môn học _(sinh viên xác nhận)_.
- [ ] Hiểu những artifact KHÔNG được do AI tạo (video, ảnh thiết bị, `.jtl`, hostname) _(sinh viên xác nhận)_.

## 2. Trong lúc dùng AI
- [x] Không nhập dữ liệu cá nhân của bạn học, khách hàng hay bệnh nhân: tài khoản trong test đều là tài khoản giả `@eshop.test` sinh bằng script.
- [x] Không dán nguyên văn tài liệu có bản quyền: slide môn học được dùng làm nguồn đối chiếu, không chép; kết quả AI được tóm tắt hoặc phân tích.
- [x] Không dán mã độc quyền của nơi làm việc hay mã có giấy phép hạn chế: chỉ dùng mã của SUT EShop (repo của môn học) và mã do chính bài này sinh ra.
- [x] Mỗi prompt và phản hồi được ghi cùng giờ vào nhật ký (161 lượt trong `ai-audit/AI_Audit_Log.md`; cuộc trò chuyện Claude.ai ghi ở `analysis/ai-output/claude_ai_transcript.md`).
- [x] Với Task 2 chỉ tải lên Claude.ai 4 file `.jtl` tự sinh (không chứa dữ liệu thật của người dùng); email và mật khẩu của sinh viên không đưa vào prompt hay file.

## 3. Trước khi nộp
- [x] Mọi artifact do AI tạo được gắn thẻ trong AI Audit Report (`AI_Audit_Report.md`, 12 artifact).
- [x] Mọi trích dẫn/số liệu từ AI đã được kiểm chứng: số liệu từ `.jtl` thô; các nhận định về mã nguồn có dẫn dòng code; **không có trích dẫn nguồn ngoài** do AI đưa ra.
- [x] Mọi mã do AI sinh đã được chạy và kiểm tra (4 kịch bản, smoke, `bug_repro.js`, `perf_gate.py`, `quick_run.ps1`). Riêng workflow GitHub Actions (`perf-gate.yml.example`) **chưa chạy** và được ghi rõ trong báo cáo.
- [x] Đoạn AI Critique đã có trong báo cáo (mục 10, `AI_Critique.md`; sinh viên đã đọc và xác nhận nội dung, 2026-12-02).
- [x] Đoạn Mandatory Disclosure nằm cuối báo cáo (`Main_Report.md`, cuối mục 14).
- [x] Đã đính kèm AI Use Disclosure Form (`AI_Use_Disclosure_Form.md`).
- [ ] Sẵn sàng bảo vệ vấn đáp 5–7 phút vào tuần sau hạn nộp _(sinh viên xác nhận)_.

## 4. Tuyên bố cuối
Trách nhiệm cuối cùng về tính chính xác, nguyên bản và liêm chính của bài nộp thuộc về sinh viên. Mọi việc dùng AI không khai báo bị coi là vi phạm liêm chính học thuật.

| | |
|---|---|
| Họ tên | Trịnh Hồ Minh Thắng |
| MSSV | 23120354 |
| Lớp / khóa | _(sinh viên điền)_ |
| Môn | CS423 / CSC13003 – Software Testing |
| Ngày | 2026-12-02 |
| Chữ ký | _(sinh viên ký)_ |
