# Bộ báo cáo seminar Performance Testing

Mở [báo cáo chính](Bao_cao_seminar_Performance_Testing.md) bằng VS Code Markdown Preview hoặc trình xem Markdown hỗ trợ bảng và Mermaid.

## Phụ trách các chương

| Chương | Nội dung | Phụ trách |
| --- | --- | --- |
| 1–3 | Mục tiêu, lý thuyết, khảo sát và so sánh công cụ | Cả nhóm |
| 4 | Thực nghiệm k6, telemetry và tuning SQLite | Lê Nguyễn Quốc Thái (23120352) |
| 5 | Thực nghiệm JMeter và kiểm chứng tái lập trên Windows ([bằng chứng](../06_MinhChung/assignee-b/README.md)) | Võ Hữu Thắng (23120355) |
| 6 | Web automation và ứng dụng AI | Trịnh Hồ Minh Thắng (23120354) |
| 7 | Bài tập áp dụng: website Performance Lab | Trịnh Hồ Minh Thắng |
| 8–9 | Phân công, kết luận, tài liệu tham khảo | Cả nhóm |

Việc các thành viên tự chạy công cụ của nhau (cross-run) được theo dõi tại [cross_run_signoff.md](../05_PhanCong/cross_run_signoff.md).

Chương 2 giải thích các khái niệm bằng ví dụ EShop: loại test, SUT/contract, script k6, VU/iteration, workload/think-time, metric/phân vị, check/threshold, HAR, data driven/correlation, phân tích source/runtime, tuning/hồi quy và evidence/AI. Chương 7 giới thiệu website bài tập [Performance Lab](https://group4-performance-lab.onrender.com/) với 4 bài Smoke, Baseline, Stress, Spike và 16 câu trắc nghiệm; ảnh chụp lưu ở `04_BaiTap/website_exercise/`.

Chương 8 trình bày vai trò từng thành viên, phân công theo 3 sprint với mã task Jira, công việc sau sprint và commit minh chứng của cả ba người. Ba ảnh phân công dùng nguyên bản trong `05_PhanCong/Split_task/`, kèm nguồn và checksum riêng. Trạng thái Jira được đối chiếu ngày 23/10/2026; các tuần là mốc kế hoạch, không phải lịch sử ngày tạo/hoàn thành task.

## Nội dung thư mục

Bộ nộp bài đã được tổ chức lại theo từng mục yêu cầu; xem [mục lục ở thư mục gốc](../README.md).

- `02_BaoCao/` (thư mục này): báo cáo chính.
- `05_PhanCong/Split_task/`: ba ảnh Jira phân công, kèm nguồn và `SHA256SUMS.txt`.
- `06_MinhChung/`: ảnh, JSON, log và script AI đã dùng khi chạy web audit; kết quả kiểm chứng của B; bộ số liệu k6 đợt đầu 22–23/10 (lưu trữ).
- `07_SourceCode/performance/k6/`: script, dữ liệu, output và report của đợt đo k6 chính thức 06/11/2026 dùng ở chương 4.

## Truy vết số liệu

- Audit minh chứng ở mục 6.5–6.8: `AUD-20261023-E85CDC`, 09:50:07 ngày 23/10/2026, UTC+7.
- Output Luna đã lưu: `AUD-20261023-CD3D6B`, 08:57:54 cùng ngày. Báo cáo trình bày output này theo đúng evidence của lần chạy đó, không ghép vào metric của audit mới.
- Bốn ảnh `09-ai-review-result.png` đến `12-ai-correlation-results.png` do Trịnh Hồ Minh Thắng cung cấp sau khi chạy AI, chèn tại mục 6.9.1. Ảnh hiển thị p95 khoảng 86,7 ms và 1,21 ms, không có audit ID/thời điểm chạy; giữ riêng với hai audit nêu trên. Nội dung chồng lặp giữa các ảnh là phần tiếp theo của bảng, không phải nhiều lần chạy.
- Hai script và rubric dùng cho audit mới được giữ trong evidence. Log k6 được thay phần đường dẫn máy bằng `<PROJECT_ROOT>`; summary vẫn giữ số liệu gốc.
- Thư mục không chứa profile OAuth, `.env`, token phiên hoặc HAR nguyên bản. Manifest HAR chỉ giữ method/path/status.
- `SHA256SUMS.txt` hỗ trợ kiểm tra tính toàn vẹn của file evidence; không bao gồm chính file hash.

Các link trong báo cáo trỏ tới tài liệu trong `05_PhanCong/` và `07_SourceCode/` của cùng bộ nộp. Đường dẫn mã nguồn và lệnh ghi trong báo cáo (ví dụ `backend/`, `performance/k6/...`) tính từ thư mục `07_SourceCode/`.
