# Tự kiểm tra skill (2026-12-01, máy LAPTOP-M79V9ABJ, JMeter 5.6.3 trên JRE 1.8.0_441)

| # | Kiểm tra | Cách chạy | Kết quả |
|---|---|---|---|
| 1 | Sinh `.jmx` cho 5 profile mẫu từ `catalog_cart.spec.json` | `build_jmx.py` × smoke/load/stress/spike/soak | XML hợp lệ; bảng batch đúng hình dạng (load: đỉnh 50 VU, 534 s; stress: đỉnh 400 VU; spike: 10 → 200 VU trong 10 s, giữ đến ~140 s, về 10 VU) |
| 2 | Smoke 1 VU × 1 vòng | JMeter non-GUI | 5/5 request pass (login, search, detail, add to cart, read cart) |
| 3 | Trọn quy trình với spike thu nhỏ (5 → 40 → 5 VU, 80 s) | `run_scenario.ps1` | 1.232 mẫu, 0 lỗi; `.jtl` + HTML dashboard + file CPU/RAM + báo cáo `jtl_stats.py` + biểu đồ; chặng burst 39,2 req/s ≈ 40 VU × ~1 req/s; đường VU thực tế lệch đường kỳ vọng ≈ 1 s |
| 4 | setUp đăng ký user từ CSV | spec `feature` | 2/2 `SETUP register` 200, bị loại khỏi số liệu |
| 5 | `expect_status` chấp nhận 4xx nghiệp vụ | đăng nhập sai → 401; coupon hết hạn → 400 + kiểm tra thông điệp | Được tính là thành công |
| 6 | Assertion nghiệp vụ bắt lỗi kiểu dữ liệu | `GET /api/products/2`, yêu cầu `price` là số | Fail đúng với thông điệp `price is String` (bug thật của SUT) |
| 7 | If Controller / Throughput Controller | điều kiện đúng và sai; 100% | Bước điều kiện đúng chạy, bước điều kiện sai không chạy |
| 8 | `on_sample_error` | `startnextloop` và `continue` | Lỗi ở bước 03 bỏ phần còn lại của vòng (mặc định); `continue` chạy tiếp |

## Lỗi phát hiện khi tự kiểm tra và đã sửa

| Lỗi | Sửa |
|---|---|
| Groovy 3 của JMeter 5.6.3 không biên dịch được trên Java 25 ("Unsupported class file major version 69") | `run_scenario.ps1` tự chọn Java 8–21 |
| `java -version` ghi stderr làm PowerShell 5.1 dừng script, monitor chạy mãi | Bỏ lệnh đó; tắt monitor trong `finally` |
| Backend khởi động bằng `Start-Process` giữ pipe của shell gọi | Khởi động tách hẳn qua WMI |
| Stress hạ về 0 VU nên không đo được hồi phục | Hạ về mức thường và giữ 2 phút |
| File JSON có BOM (PowerShell 5.1) không đọc được | Đọc bằng `utf-8-sig` |
| `.jtl` có thêm cột URL/dataType khi không truyền properties | `templates/jmeter-user.properties` là mặc định |
