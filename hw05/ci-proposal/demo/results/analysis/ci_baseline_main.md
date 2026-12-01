# Kết quả phân tích `ci_baseline_main.jtl`

- Số mẫu (không tính setUp): **2,589** · thời gian chạy ≈ **117 s** · hồ sơ tải: **load**
- Percentile tính theo cách của JMeter HTML dashboard (p·(n+1)); đơn vị thời gian: ms.

## Theo từng request (toàn bộ lần chạy)

| Label | Mẫu | Lỗi | Error % | p50 | p90 | p95 | p99 | Min | Avg | Max | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 01 Login | 267 | 0 | 0.00 | 2 | 4 | 5 | 16 | 1 | 2.8 | 64 | 2.28 |
| 02 Login wrong password (5%) | 10 | 0 | 0.00 | 2 | 4 | 4 | 4 | 2 | 2.6 | 4 | 0.09 |
| 03 Search | 258 | 0 | 0.00 | 2 | 3 | 3 | 4 | 0 | 1.8 | 23 | 2.21 |
| 04 Product detail A | 255 | 0 | 0.00 | 1 | 2 | 3 | 5 | 0 | 1.6 | 5 | 2.18 |
| 05 Product detail B | 248 | 0 | 0.00 | 1 | 2 | 3 | 5 | 1 | 1.6 | 7 | 2.12 |
| 06 Add to cart A | 241 | 0 | 0.00 | 1 | 2 | 3 | 4 | 0 | 1.4 | 6 | 2.06 |
| 07 Add to cart B | 236 | 0 | 0.00 | 1 | 2 | 2 | 4 | 0 | 1.4 | 18 | 2.02 |
| 08 Read cart | 231 | 0 | 0.00 | 1 | 2 | 2 | 4 | 0 | 1.3 | 5 | 1.97 |
| 09 Apply coupon | 228 | 0 | 0.00 | 2 | 4 | 4 | 8 | 1 | 2.4 | 63 | 1.95 |
| 10 Checkout | 222 | 0 | 0.00 | 4 | 6 | 6 | 9 | 2 | 4.1 | 28 | 1.90 |
| 11 Coupon usage | 176 | 0 | 0.00 | 4 | 5 | 6 | 27 | 2 | 4.4 | 91 | 1.50 |
| 12 My orders | 217 | 0 | 0.00 | 2 | 3 | 4 | 6 | 1 | 2.0 | 14 | 1.85 |
| **TOTAL** | **2,589** | **0** | **0.00** | **2** | **4** | **5** | **7** | 0 | 2.2 | 91 | **22.13** |

## Theo từng chặng của hồ sơ tải

Mốc thời gian tính từ lúc thread group chính bắt đầu (ước lượng từ mẫu đầu tiên).

| Chặng | Từ (s) | Đến (s) | Mẫu | Error % | p50 | p95 | p99 | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ramp-up 0→50 VU | 0 | 20 | 257 | 0.00 | 2 | 5 | 37 | 12.85 |
| hold 50 VU | 20 | 110 | 2,235 | 0.00 | 2 | 5 | 6 | 24.83 |
| ramp-down 50→0 VU | 110 | 120 | 97 | 0.00 | 2 | 5 | 6 | 9.70 |

## Kiểm tra SLO (cửa sổ hold 50 VU 20–110 s)

| SLI | SLO | Đo được | Kết quả |
|---|---|---|---|
| p95 latency | < 2,000 ms | 5 ms | ✅ PASS |
| error rate | < 1.00% | 0.00% | ✅ PASS |

## Tài nguyên (monitor_process.ps1)

| Process | Mẫu | CPU trung bình (% máy) | CPU đỉnh (% máy) | CPU đỉnh (% 1 nhân) | RAM đầu (MB) | RAM đỉnh (MB) | RAM cuối (MB) | Độ dốc RAM (MB/phút) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| backend | 139 | 1.2 | 9.7 | 116.1 | 59.6 | 71.8 | 67.3 | 1.46 |
| jmeter | 138 | 1.7 | 24.7 | 296.7 | 585.6 | 867.3 | 867.3 | 46.42 |

## Biểu đồ

Xem thư mục `hw05/ci-proposal/demo/results/analysis`: `ci_baseline_main_timeline.png`, `ci_baseline_main_resources.png`.

