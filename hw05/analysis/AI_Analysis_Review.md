# Task 2 — Đối chiếu phân tích của AI với `.jtl` thô

- **AI được dùng:** Claude.ai (web, có chạy code), một công cụ độc lập với Claude Code dùng để làm bài này. Nguyên văn 7 lượt trò chuyện: [`ai-output/claude_ai_transcript.md`](ai-output/claude_ai_transcript.md).
- **Cách làm:** tải 4 file `.jtl` thô lên, gửi đúng 7 prompt trong [`AI_Analysis_Package.md`](AI_Analysis_Package.md) (Bước 0–6), không cho AI xem `ground_truth.md`.
- **Nguồn đối chiếu:** [`ground_truth.md`](ground_truth.md) (sinh bằng `scripts/ground_truth.py`) và [`verify_ai_claims_output.txt`](verify_ai_claims_output.txt) (sinh bằng `scripts/verify_ai_claims.py`). Cả hai tính lại **trực tiếp từ `.jtl`**, không lấy từ báo cáo HTML của JMeter.
- **Nguyên tắc:** chỉ ghi lỗi thật. Phần lớn số liệu AI đưa ra là **đúng**; bảng 1 liệt kê những gì đã kiểm tra và khớp, bảng 2 liệt kê những chỗ AI sai hoặc nói quá.

## 1. Những gì AI nói đúng (đã kiểm tra từng số)

| Bước | AI nói | `.jtl` nói | Kết quả |
|---|---|---|---|
| 0 | Số dòng 31.192 / 199.342 / 83.772 / 430.166, 15 cột | Khớp `ground_truth.md` (số mẫu cả setUp) | Đúng |
| 0 | Soak có 1 trường CSV chứa xuống dòng (`wc -l` hơn 1) | Có: lỗi `BindException` có xuống dòng trong `failureMessage` | Đúng |
| 1–4 | Loại 10.300 / 33.000 / 10.300 / 41.000 mẫu SETUP, còn 20.892 / 166.342 / 73.472 / 389.166 | Khớp từng số | Đúng |
| 1 | Load: mean 1,85, p50 2, p90 3, p95 4, p99 6, max 125 (Checkout) | Khớp; max 125 ms ở Checkout tại giây 61 (đang ramp-up), giai đoạn giữ chỉ max 13 | Đúng |
| 1 | Load: 99 lần 401, 187 lần 400 và 189 lần 404 ở Apply coupon, Coupon usage 1.512, Login 1.971 | Khớp | Đúng |
| 1 | Throughput giữ tải 50 req/s và giải thích bằng định luật Little | Khớp (100 VU ÷ ~2 s think-time) | Đúng |
| 2 | Stress: 749 × 401, 59 × 403, 1.487 × 400, 1.489 × 404 | Khớp | Đúng |
| 2 | VU đỉnh 2.181 | `max(allThreads)` = 2.181 | Đúng |
| 2 | Throughput lớn nhất 1.037,7 req/s (cửa sổ 10 s), 1.092 req/s (1 s) | Khớp (giây 349–359) | Đúng |
| 2 | Hệ thống chậm dần, không lỗi, hồi phục ngay khi giảm tải | 0 lỗi; 100 VU sau stress p95 4 ms bằng Load | Đúng |
| 2 | Profile thực tế là ramp liên tục chứ không phải bậc giữ phẳng | Đúng với `build_jmx.py` (các batch Thread Group khởi động so le) | Đúng |
| 3 | Spike: 334 × 401, 42 × 403, 649 × 400, 642 × 404 (tổng 1.667 không phải 2xx), 0 lỗi | Khớp | Đúng |
| 3 | Throughput pha giữ 995 req/s, hồi phục về mức nền khoảng 5 s sau khi tải bắt đầu rơi | Khớp số liệu theo pha và theo cửa sổ 5 s | Đúng |
| 4 | Throughput Soak 498,6–500,3 req/s mỗi phút | Khớp | Đúng |
| 4 | p99 theo phút 9, 10, 7, 8, 11, 12, 14, 16, 19, 21, 48, 31 | Khớp từng phút | Đúng |
| 4 | Số lượt Login ≈ 36.000, Checkout ≈ 35.600 | 36.322 và 35.591 | Đúng |
| 4 | Trễ pha (hysteresis): lúc giảm tải chậm hơn lúc tăng tải ở cùng số VU | Gộp lại: p95 lúc tăng 4 ms (n = 13.756), lúc giảm 13 ms (n = 14.237) | Đúng xu hướng; từng ô trong bảng chia theo dải VU **chưa kiểm riêng** |
| 4 | Mean theo bước phút 1 → phút 12: Login 2,28 → 10,34, My orders 1,99 → 9,34, Apply coupon 2,38 → 9,62 | 2,28 → 10,32; 1,99 → 9,33; 2,38 → 9,61 | Đúng (sai số làm tròn) |
| 4 | Lỗi duy nhất là `java.net.BindException` ở phía JMeter, 1 / 389.166 | Khớp; đúng là lỗi cổng tạm của máy chạy JMeter | Đúng |

Điểm đáng khen: AI tự nêu giới hạn của dữ liệu ("`.jtl` không có CPU/RAM", "giả thuyết chưa kiểm chứng", "JMeter chạy chung máy với server"), nhận ra cột `allThreads` dùng để đọc số VU, và đọc đúng rằng các mã 401/403/400/404 là kịch bản có chủ đích chứ không phải lỗi.

## 2. Những chỗ AI sai hoặc nói quá

| # | Bước | AI nói | `.jtl` / mã nguồn nói | Vì sao AI sai |
|---|---|---|---|---|
| E1 | 3 (Spike) | "Chu kỳ khoảng 23 giây, **tự tương quan đạt đỉnh 0,82 ở độ trễ 23 giây**" | Tính lại độ trễ trung bình theo từng giây ở pha giữ 2.000 VU (giây 70–128): lag 23 = **0,31**; lag 20–22 = 0,35 / 0,36 / 0,33; mạnh nhất là lag 1 = 0,48. Không có đỉnh 0,82 ở bất kỳ lag nào. Có tính tuần hoàn **yếu** quanh 20–23 s, không phải đỉnh rõ | Con số 0,82 không tái hiện được bằng cách tính nào đã thử (pha giữ hoặc cả đoạn 60–139 s). Nhiều khả năng AI tính trên chuỗi khác (có xu hướng chưa khử) rồi báo như thể bằng chứng mạnh, hoặc nêu số mà không khớp với kết quả lệnh. Phần giải thích "một vòng lặp ~11–12 request × ~2 s ≈ 23 s" là hợp lý nhưng chỉ là suy luận, không phải kết quả đo |
| E2 | 4 (Soak) | Đứng hình có thể do "SQLite **checkpoint file WAL**"; "file **WAL lớn dần**"; gợi ý theo dõi `.db-wal` | SUT **không bật WAL**: không có `PRAGMA` nào trong `backend/database.js` hay `backend/server.js`, thư mục `backend/` chỉ có `database.sqlite`, không có `-wal`/`-shm` (xem `verify_ai_claims_output.txt`). Chế độ mặc định là rollback journal (`DELETE`) | AI chưa thấy mã nguồn nhưng nêu cơ chế như một nguyên nhân khả dĩ mà không hỏi lại chế độ journal. Với SUT này cơ chế đó **không thể xảy ra** |
| E3 | 4 (Soak) | Heap phình có thể do "**session hoặc token lưu trong bộ nhớ**"; sau 12 phút 36.000 lượt đăng nhập "để lại session" | Không có session store: `/api/login` chỉ gọi `jwt.sign(...)` (`server.js:51`), JWT không trạng thái. Trạng thái RAM thật là `userCarts` (`server.js:14`), một object theo user. Theo dõi tiến trình backend trong pha giữ: RAM 96,8 → 110,8 MB (+14 MB, độ dốc 2,77 MB/phút), đỉnh 193 MB (`results/analysis/23120354_Soak_20261201.md`, mục "Tài nguyên trong chặng giữ") | Giả định về kiến trúc chung của ứng dụng Node mà không kiểm. Số đo RAM không cho thấy heap phình lớn nên chưa đủ để coi GC là nguyên nhân chính của việc chậm ×3–4; nhưng RAM vẫn tăng nhẹ nên một rò rỉ nhỏ (ví dụ `userCarts`) **chưa loại trừ** |
| E4 | 4 (Soak) | Để phân biệt hai giả thuyết: "khởi động lại server nhưng **giữ nguyên database**, rồi chạy tiếp" | Không làm được: `initDatabase()` chạy `DROP TABLE IF EXISTS` cho cả 6 bảng mỗi lần server khởi động (`database.js:15-20`) | Gợi ý kiểm tra không áp dụng được cho SUT này (xóa sạch dữ liệu nên luôn "hồi phục") |
| E5 | 5 (SLO) | "1 lỗi trên **khoảng 660.000** request" | Tổng mẫu không tính setUp là **649.872** (cả setUp là 744.472) | Làm tròn tùy ý, không khớp cả hai cách đếm. Sai nhỏ, không đổi kết luận (0,00015% so với 0,00015%) |
| E6 | 2 (Stress) | "Knee ≈ 1.900–2.000 VU ≈ 950–970 req/s" kèm đề nghị khuyến cáo "tối đa ~1.800 VU" | Phù hợp với lần chạy này (p95 vượt 2× nền ở khoảng 1.990 VU). Nhưng khi mình thử bậc 2 phút thay vì 1 phút, knee dịch xuống khoảng 1.450 VU | Không phải sai số, mà là điều AI **không nói**: knee phụ thuộc độ dốc ramp. AI mô tả đúng "ramp liên tục" nhưng vẫn trình bày knee như một hằng số của hệ thống |

Các nhận định ở Bước 4–5 về nguyên nhân (GC, WAL, rò rỉ) đều được AI gắn nhãn "chưa kiểm chứng"; lỗi E2–E3 nằm ở chỗ chọn **cơ chế sai** để giải thích, không phải ở số đo.

## 3. Đối chiếu ngược: công cụ của chính mình cũng sai ở một chỗ

Khi so với AI, bản phân tích Stress do skill `jmeter-perf-testing` sinh ra **báo thấp** throughput đỉnh (940 req/s, trung bình của cả nhóm VU) trong khi cửa sổ 10 s thật là **1.037,7 req/s**, và dò knee theo "throughput không tăng giữa hai nhóm VU kề nhau" gây knee giả khi ramp liên tục. Đã sửa `jtl_stats.py`: plateau chỉ tính khi throughput **mỗi VU** giảm dưới 85% so với nền, và báo cáo thêm đỉnh theo cửa sổ 10 s và 1 s. Số liệu Stress trong báo cáo được cập nhật theo bản đã sửa.

## 4. Kết luận cho AI Critique và AI Audit

- Với dữ liệu dạng bảng sạch, AI (có chạy code) tính **đúng** hầu hết số liệu; rủi ro không nằm ở phép tính mà ở **giải thích nguyên nhân khi không có mã nguồn hoặc số đo tài nguyên**.
- Hai kiểu lỗi đã gặp: (1) báo số liệu thống kê không tái hiện được (E1), (2) bịa cơ chế phù hợp với triệu chứng nhưng không tồn tại trong hệ thống thật (E2, E3, E4). Cả hai đều chỉ phát hiện được nhờ đối chiếu với `.jtl` thô và mã nguồn.
- Đánh giá từng đề xuất tối ưu hóa ở Bước 6: xem [`Optimization_Verdicts.md`](Optimization_Verdicts.md).
