# Performance Lab — website bài tập

**Link:** <https://group4-performance-lab.onrender.com/>

Website do nhóm 4 xây dựng để người học tự thực hành đọc kết quả kiểm thử hiệu năng. Gồm 4 bài mô phỏng các bài test nhóm đã chạy bằng k6 trên EShop (bộ chạy ngày 06/11/2026), mỗi bài 4 câu trắc nghiệm. Chỉ cần nhập tên hiển thị, không cần tài khoản; tiến độ được lưu tự động.

| Bài | Profile tải | Kết quả toàn bài | Ảnh chụp |
| --- | --- | --- | --- |
| 1. Smoke | 1 VU × 1 iteration, 5 requests, 10 checks | PASS 2/2 | [hình dạng tải](images/02-smoke-hinh-dang-tai.png), [số liệu](images/03-smoke-so-lieu.png), [câu 1–2](images/04-smoke-cau-hoi-1-2.png), [câu 3–4](images/05-smoke-cau-hoi-3-4.png) |
| 2. Baseline | 50 VUs, 7 phút | PASS 25/25 | [hình dạng tải](images/06-baseline-hinh-dang-tai.png), [số liệu](images/07-baseline-so-lieu.png), [câu 1–3](images/08-baseline-cau-hoi-1-3.png), [câu 3–4](images/09-baseline-cau-hoi-3-4.png) |
| 3. Stress | 200 → 2000 VUs theo bậc 200, phục hồi 50 VUs | FAIL 199/275 | [hình dạng tải](images/10-stress-hinh-dang-tai.png), [p95 theo bậc](images/11-stress-p95-theo-bac.png), [bảng số liệu](images/12-stress-bang-so-lieu.png), [câu 1–3](images/13-stress-cau-hoi-1-3.png), [câu 2–4](images/14-stress-cau-hoi-2-4.png) |
| 4. Spike | 50 → 800 → 50 VUs, 2 phút 30 giây | PASS 75/75 | [hình dạng tải](images/15-spike-hinh-dang-tai.png), [số liệu](images/16-spike-so-lieu.png), [bảng số liệu](images/17-spike-bang-so-lieu.png), [câu 1–3](images/18-spike-cau-hoi-1-3.png), [câu 4](images/19-spike-cau-hoi-4.png) |

Trang chủ: [01-trang-chu.png](images/01-trang-chu.png).

Mô tả chi tiết và hướng dẫn làm bài: [chương 7 của báo cáo](../../02_BaoCao/Bao_cao_seminar_Performance_Testing.md#7-bài-tập-áp-dụng).
