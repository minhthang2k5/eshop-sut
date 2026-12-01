# Đối chiếu lý thuyết (slide môn học) ↔ skill

Nguồn: *Performance & Stress Testing — AI-First (Redesigned, 2026)*, FIT@HCMUS. Số trong ngoặc là số slide.

| Lý thuyết | Skill hiện thực ở đâu |
|---|---|
| Vòng lặp **Model → Script → Baseline → Run → Analyze → Tune** (17) | Các bước 1–7 trong `SKILL.md` |
| **Metrics:** throughput, response time p50/p95/p99, concurrency, error rate, saturation, availability (4) | `jtl_stats.py`: bảng theo label và theo chặng, cột VU (`allThreads`), `monitor_process.ps1` cho CPU/RAM |
| **Percentiles, không phải trung bình**; theo dõi xu hướng, response time theo concurrency, error rate khi tải tăng, so với baseline (15) | `jtl_stats.py` báo p50/p90/p95/p99; biểu đồ timeline; bảng *response time vs concurrency*; SLO đo trên cửa sổ hold |
| **Một engine, nhiều loại test**: chỉ đổi số VU, hình dạng ramp và thời gian giữ (7, 8) | Cùng một `*.spec.json`, khác `profiles/*.json` (stages kiểu k6) |
| **Load**: ramp lên mức kỳ vọng → hold → ramp-down; mục tiêu p95 < 2 s, error < 1% (11) | `profiles/load.json`; SLO kiểm trên chặng hold |
| **Stress**: vượt qua đỉnh, không có chặng giữ an toàn, tìm knee và cách hệ thống hỏng, kiểm tra hồi phục khi tải giảm (12) | `profiles/stress.json` tăng bậc thang rồi hạ về mức thường; bảng knee + thời gian hồi phục |
| **Spike**: nhảy từ thấp lên rất cao gần như tức thì (10 s), burst ngắn; khẳng định không rớt request và hồi phục nhanh (7, 13) | `profiles/spike.json` (baseline → jump 10 s → burst 1 m → drop → recovery); `jtl_stats.py` tính recovery time |
| **Soak/Endurance**: tải vừa phải, giữ lâu; bắt rò rỉ bộ nhớ, drift (7, 13, 39) | `profiles/soak.json`; độ dốc p95 theo phút và độ dốc RAM (MB/phút) |
| **Breakpoint / capacity**: tăng tới khi bão hòa, ghi max stable load (14) | Stress + bảng concurrency (knee); có thể thêm profile tăng liên tục |
| **Isolation**: chỉ phát lại một call chậm (ví dụ *apply coupon*) để xác nhận lỗi (6, 10) | Viết spec chỉ có một bước, dùng lại cùng profile |
| **Workload modeling**: tỉ lệ hành trình thật, think-time & pacing, dữ liệu thực tế có lệch, mô hình đóng/mở (18) | Bước 1; `think_time_ms`, `percent` (Throughput Controller), CSV nhiều user; mô hình đóng (VU) |
| **Bottleneck**: CPU/threads, memory/GC, database, I/O… — tương quan với tài nguyên (16) | `monitor_process.ps1` + bảng tài nguyên; Bước 6 đối chiếu code SUT |
| **SLI → SLO → error budget; gate** (21, 47) | `slo` trong spec; `jtl_stats.py --gate` trả exit 1 khi vi phạm |
| **Shift-left / continuous perf**: smoke trên PR, full load/soak nightly, stress pre-release, gate p95 (23, 24) | Profile `smoke` + `--gate`; dùng cho đề xuất Task 3 |
| **AI-first**: AI soạn kịch bản, người duyệt mô hình và dữ liệu, chạy với SLO, AI chỉ bất thường, người quyết định (29, 44) | Điểm dừng 🛑 ở Bước 1, 3, 6; `ai-draft/` + `review/` |
| **Pitfalls**: trung bình, không warm-up, mô hình tải phi thực tế, bỏ qua frontend, chạy một lần không baseline (43) | `ai-pitfalls.md` mục B; lint trong `build_jmx.py` |
