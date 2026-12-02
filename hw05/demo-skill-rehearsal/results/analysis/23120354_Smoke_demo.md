# Kết quả phân tích `23120354_Smoke_demo.jtl`

- Số mẫu (không tính setUp): **7** · thời gian chạy ≈ **1 s** · hồ sơ tải: **smoke**
- Percentile tính theo cách của JMeter HTML dashboard (p·(n+1)); đơn vị thời gian: ms.

## Theo từng request (toàn bộ lần chạy)

| Label | Mẫu | Lỗi | Error % | p50 | p90 | p95 | p99 | Min | Avg | Max | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 01 Login | 1 | 0 | 0.00 | 24 | 24 | 24 | 24 | 24 | 24.0 | 24 | 1.06 |
| 02 Read profile | 1 | 0 | 0.00 | 11 | 11 | 11 | 11 | 11 | 11.0 | 11 | 1.06 |
| 03 Update profile | 1 | 0 | 0.00 | 12 | 12 | 12 | 12 | 12 | 12.0 | 12 | 1.06 |
| 04 Verify profile | 1 | 0 | 0.00 | 5 | 5 | 5 | 5 | 5 | 5.0 | 5 | 1.06 |
| 05 Checkout | 1 | 0 | 0.00 | 10 | 10 | 10 | 10 | 10 | 10.0 | 10 | 1.06 |
| 06 Order history | 1 | 0 | 0.00 | 6 | 6 | 6 | 6 | 6 | 6.0 | 6 | 1.06 |
| 07 Order detail | 1 | 0 | 0.00 | 5 | 5 | 5 | 5 | 5 | 5.0 | 5 | 1.06 |
| **TOTAL** | **7** | **0** | **0.00** | **10** | **24** | **24** | **24** | 5 | 10.4 | 24 | **7.45** |

## Kiểm tra SLO (toàn bộ lần chạy)

| SLI | SLO | Đo được | Kết quả |
|---|---|---|---|
| p95 latency | < 2,000 ms | 24 ms | ✅ PASS |
| error rate | < 1.00% | 0.00% | ✅ PASS |

## Tài nguyên (monitor_process.ps1)

| Process | Mẫu | CPU trung bình (% máy) | CPU đỉnh (% máy) | CPU đỉnh (% 1 nhân) | RAM đầu (MB) | RAM đỉnh (MB) | RAM cuối (MB) | Độ dốc RAM (MB/phút) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| backend | 5 | 0.0 | 0.0 | 0.0 | 52.0 | 52.0 | 52.0 | 0.00 |
| jmeter | 3 | 8.1 | 17.6 | 210.8 | 323.9 | 359.9 | 356.2 | 749.61 |

## Biểu đồ

Xem thư mục `hw05/demo-skill-rehearsal/results/analysis`: `23120354_Smoke_demo_timeline.png`, `23120354_Smoke_demo_resources.png`.

