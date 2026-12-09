# Bộ báo cáo seminar Performance Testing

Mở [báo cáo chính](Bao_cao_seminar_Performance_Testing.md) bằng VS Code Markdown Preview hoặc trình xem Markdown hỗ trợ bảng và Mermaid.

## Cách bổ sung của nhóm

- Lê Nguyễn Quốc Thái (A, MSSV 23120352) điền chương 4 và bổ sung minh chứng thực nghiệm của mình vào bảng đóng góp khi cần.
- Võ Hữu Thắng (MSSV 23120355) đã bổ sung chương 5, kết quả kiểm thử JMeter và kiểm chứng kết quả k6 trước–sau tối ưu SQLite; bằng chứng tại [thư mục kết quả kiểm chứng](../06_MinhChung/assignee-b/README.md). Nội dung trình bày: [so sánh k6 và JMeter](slides_comparison.md); [báo cáo hiệu năng một trang](performance_report.md). Việc từng thành viên tự chạy công cụ của người khác và xác nhận hiểu kết quả (cross-run) còn chờ xác nhận trực tiếp, xem [bảng trạng thái](../05_PhanCong/cross_run_signoff.md).
- Lê Nguyễn Quốc Thái và Võ Hữu Thắng cùng hoàn thiện bảng so sánh thực nghiệm, kết luận chung và thông tin nhóm ở đầu báo cáo.
- Phần Trịnh Hồ Minh Thắng (C, MSSV 23120354) đã có nội dung chương 6, ảnh và dữ liệu minh chứng. Giữ nguyên liên kết evidence khi chỉnh sửa hoặc di chuyển báo cáo.

Chương 2 giải thích các khái niệm bằng ví dụ EShop: loại test, SUT/contract, script k6, VU/iteration, workload/think-time, metric/phân vị, check/threshold, HAR, data driven/correlation, phân tích source/runtime, tuning/hồi quy và evidence/AI. Chương 7 giới thiệu website bài tập [Performance Lab](https://group4-performance-lab.onrender.com/) với 4 bài Smoke, Baseline, Stress, Spike và 16 câu trắc nghiệm; ảnh chụp lưu ở `04_BaiTap/website_exercise/`.

Mục 8.2 có phân công cả ba thành viên theo tuần 1–3 và mã Jira; phần Trịnh Hồ Minh Thắng được chia theo đầu vào/rubric → web audit → evaluator/AI/test/báo cáo. Ba ảnh phân công dùng nguyên bản trong `05_PhanCong/Split_task/`, kèm nguồn và checksum riêng. Trạng thái Jira được đối chiếu ngày 23/10/2026; các tuần là mốc kế hoạch, không phải lịch sử ngày tạo/hoàn thành task.

## Nội dung thư mục

Bộ nộp bài đã được tổ chức lại theo từng mục yêu cầu; xem [mục lục ở thư mục gốc](../README.md).

- `02_BaoCao/` (thư mục này): báo cáo chính, báo cáo hiệu năng một trang, slide so sánh k6–JMeter dạng Markdown.
- `05_PhanCong/Split_task/`: ba ảnh Jira phân công, kèm nguồn và `SHA256SUMS.txt`.
- `06_MinhChung/`: ảnh, JSON, log, script AI và k6 đã dùng khi chạy (trước đây là `submission/evidence/`).

## Truy vết số liệu

- Audit minh chứng ở mục 6.5–6.8: `AUD-20261023-E85CDC`, 09:50:07 ngày 23/10/2026, UTC+7.
- Output Luna đã lưu: `AUD-20261023-CD3D6B`, 08:57:54 cùng ngày. Báo cáo trình bày output này theo đúng evidence của lần chạy đó, không ghép vào metric của audit mới.
- Bốn ảnh `09-ai-review-result.png` đến `12-ai-correlation-results.png` do Trịnh Hồ Minh Thắng cung cấp sau khi chạy AI, chèn tại mục 6.9.1. Ảnh hiển thị p95 khoảng 86,7 ms và 1,21 ms, không có audit ID/thời điểm chạy; giữ riêng với hai audit nêu trên. Nội dung chồng lặp giữa các ảnh là phần tiếp theo của bảng, không phải nhiều lần chạy.
- Hai script và rubric dùng cho audit mới được giữ trong evidence. Log k6 được thay phần đường dẫn máy bằng `<PROJECT_ROOT>`; summary vẫn giữ số liệu gốc.
- Thư mục không chứa profile OAuth, `.env`, token phiên hoặc HAR nguyên bản. Manifest HAR chỉ giữ method/path/status.
- `SHA256SUMS.txt` hỗ trợ kiểm tra tính toàn vẹn của file evidence; không bao gồm chính file hash.

Các link trong báo cáo trỏ tới tài liệu trong `05_PhanCong/` và `07_SourceCode/` của cùng bộ nộp. Đường dẫn mã nguồn và lệnh ghi trong báo cáo (ví dụ `backend/`, `performance/k6/...`) tính từ thư mục `07_SourceCode/`.
