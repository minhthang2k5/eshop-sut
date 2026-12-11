# AI Critique — Seminar Performance Testing

Nhóm dùng Codex và Gemini để viết script k6 (smoke, baseline, stress, spike, soak), test plan JMeter, ứng dụng web audit và phần lớn tài liệu; Gemini và Claude sinh hai script k6 đầu vào cho web audit; Luna nhận xét script; Claude Code giúp đóng gói bài nộp. Code AI viết chạy được, nhưng các lỗi nghiêm trọng nhất nằm ở kết luận, không nằm ở cú pháp:

- Ở stress test, AI kết luận "điểm gãy 4.000 VUs" từ bốn bậc tải quá thưa. Khi nhóm chèn thêm bậc, kết quả không còn đơn điệu.
- Bộ chấm do AI viết bằng regex cho hai script chạy đúng chỉ 8/10 và 7/10, vì không nhận ra cách viết tương đương.
- AI review viết "Smoke test hoàn tất thành công" trong khi log k6 ghi fail.
- Một bảng báo cáo trộn số liệu của một pha với kết quả toàn bài.
- Claude Code nhận định slide 23 dùng sai tỷ lệ workload, trong khi code có hai workload khác nhau.

AI còn tự mở rộng phạm vi (thêm seed, CSV, README vào thư mục nộp bài khi chỉ được yêu cầu chép script) và dùng mã nội bộ như D2, D3 khiến người ngoài không đọc được.

Nguyên nhân chung là AI suy luận từ một nguồn rồi khái quát, thay vì đối chiếu với nguồn gốc. AI đọc source để kết luận việc chạy, đọc report để kết luận về code, và tin vào bước tự kiểm tra của chính nó: AI báo đã kiểm tra slide trong khi bản xem trước mất 4 trang.

Nhóm phát hiện các lỗi này bằng ba cách:

- Lấy số liệu trực tiếp từ `summary.json`, JTL và log thay vì từ câu trả lời của AI.
- Chạy lại script và so kết quả giữa hai máy.
- Đọc bài như người ngoài nhóm ("người ngoài đọc vô đó hiểu gì?").

Khi bộ chấm sai, nhóm sửa bộ chấm sang phân tích AST và thêm 15 test hồi quy, không sửa script đúng để ép khớp mẫu.

Nguyên tắc nhóm rút ra: AI soạn bản nháp rất nhanh nhưng không phải nguồn sự thật. Mọi con số và mọi kết luận pass/fail phải truy được về kết quả chạy thật hoặc code nguồn, và người phụ trách phải đọc lại trước khi đưa vào bài nộp.

*Nhóm 4 — 23120352 · 23120355 · 23120354 — Seminar Performance Testing — 1/1*
