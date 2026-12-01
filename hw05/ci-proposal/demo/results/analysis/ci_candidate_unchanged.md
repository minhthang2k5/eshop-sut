# Kết quả phân tích `ci_candidate_unchanged.jtl`

- Số mẫu (không tính setUp): **2,588** · thời gian chạy ≈ **117 s** · hồ sơ tải: **load**
- Percentile tính theo cách của JMeter HTML dashboard (p·(n+1)); đơn vị thời gian: ms.

## Theo từng request (toàn bộ lần chạy)

| Label | Mẫu | Lỗi | Error % | p50 | p90 | p95 | p99 | Min | Avg | Max | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 01 Login | 261 | 0 | 0.00 | 2 | 4 | 4 | 7 | 1 | 2.3 | 13 | 2.23 |
| 02 Login wrong password (5%) | 10 | 0 | 0.00 | 2 | 7 | 7 | 7 | 1 | 2.8 | 7 | 0.09 |
| 03 Search | 257 | 0 | 0.00 | 2 | 3 | 3 | 4 | 1 | 1.7 | 8 | 2.20 |
| 04 Product detail A | 253 | 0 | 0.00 | 2 | 3 | 4 | 5 | 1 | 1.8 | 18 | 2.16 |
| 05 Product detail B | 247 | 0 | 0.00 | 1 | 3 | 4 | 7 | 1 | 1.7 | 7 | 2.11 |
| 06 Add to cart A | 246 | 0 | 0.00 | 1 | 2 | 3 | 4 | 0 | 1.4 | 7 | 2.10 |
| 07 Add to cart B | 239 | 0 | 0.00 | 1 | 2 | 3 | 4 | 0 | 1.5 | 10 | 2.04 |
| 08 Read cart | 235 | 0 | 0.00 | 1 | 2 | 3 | 4 | 0 | 1.3 | 4 | 2.01 |
| 09 Apply coupon | 228 | 0 | 0.00 | 2 | 4 | 5 | 9 | 1 | 2.3 | 23 | 1.95 |
| 10 Checkout | 223 | 0 | 0.00 | 4 | 6 | 6 | 10 | 2 | 4.1 | 11 | 1.91 |
| 11 Coupon usage | 175 | 0 | 0.00 | 4 | 5 | 7 | 12 | 2 | 4.2 | 20 | 1.50 |
| 12 My orders | 214 | 0 | 0.00 | 2 | 3 | 4 | 5 | 1 | 2.0 | 8 | 1.83 |
| **TOTAL** | **2,588** | **0** | **0.00** | **2** | **4** | **5** | **7** | 0 | 2.1 | 23 | **22.12** |

## Theo từng chặng của hồ sơ tải

Mốc thời gian tính từ lúc thread group chính bắt đầu (ước lượng từ mẫu đầu tiên).

| Chặng | Từ (s) | Đến (s) | Mẫu | Error % | p50 | p95 | p99 | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ramp-up 0→50 VU | 0 | 20 | 256 | 0.00 | 2 | 4 | 7 | 12.80 |
| hold 50 VU | 20 | 110 | 2,238 | 0.00 | 2 | 5 | 7 | 24.87 |
| ramp-down 50→0 VU | 110 | 120 | 94 | 0.00 | 2 | 5 | 5 | 9.40 |

## Kiểm tra SLO (cửa sổ hold 50 VU 20–110 s)

| SLI | SLO | Đo được | Kết quả |
|---|---|---|---|
| p95 latency | < 2,000 ms | 5 ms | ✅ PASS |
| error rate | < 1.00% | 0.00% | ✅ PASS |

## Tài nguyên (monitor_process.ps1)

| Process | Mẫu | CPU trung bình (% máy) | CPU đỉnh (% máy) | CPU đỉnh (% 1 nhân) | RAM đầu (MB) | RAM đỉnh (MB) | RAM cuối (MB) | Độ dốc RAM (MB/phút) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| backend | 137 | 1.2 | 9.8 | 117.0 | 60.5 | 68.6 | 68.3 | 2.41 |
| jmeter | 136 | 1.5 | 19.9 | 238.9 | 686.5 | 862.8 | 862.8 | 18.52 |

## Biểu đồ

Xem thư mục `hw05/ci-proposal/demo/results/analysis`: `ci_candidate_unchanged_timeline.png`, `ci_candidate_unchanged_resources.png`.

