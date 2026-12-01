# Kết quả phân tích `ci_candidate_regressed_apply_coupon_8ms.jtl`

- Số mẫu (không tính setUp): **2,603** · thời gian chạy ≈ **118 s** · hồ sơ tải: **load**
- Percentile tính theo cách của JMeter HTML dashboard (p·(n+1)); đơn vị thời gian: ms.

## Theo từng request (toàn bộ lần chạy)

| Label | Mẫu | Lỗi | Error % | p50 | p90 | p95 | p99 | Min | Avg | Max | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 01 Login | 264 | 0 | 0.00 | 2 | 4 | 5 | 11 | 1 | 2.4 | 12 | 2.24 |
| 02 Login wrong password (5%) | 10 | 0 | 0.00 | 2 | 3 | 3 | 3 | 1 | 1.8 | 3 | 0.08 |
| 03 Search | 261 | 0 | 0.00 | 1 | 2 | 4 | 10 | 0 | 1.8 | 11 | 2.22 |
| 04 Product detail A | 256 | 0 | 0.00 | 1 | 3 | 4 | 11 | 0 | 1.8 | 12 | 2.17 |
| 05 Product detail B | 251 | 0 | 0.00 | 1 | 2 | 4 | 10 | 0 | 1.6 | 10 | 2.13 |
| 06 Add to cart A | 241 | 0 | 0.00 | 1 | 2 | 2 | 6 | 0 | 1.3 | 10 | 2.05 |
| 07 Add to cart B | 239 | 0 | 0.00 | 1 | 2 | 2 | 4 | 0 | 1.3 | 10 | 2.03 |
| 08 Read cart | 230 | 0 | 0.00 | 1 | 2 | 2 | 3 | 0 | 1.1 | 3 | 1.95 |
| 09 Apply coupon | 227 | 0 | 0.00 | 10 | 11 | 12 | 26 | 8 | 10.0 | 27 | 1.93 |
| 10 Checkout | 225 | 0 | 0.00 | 4 | 6 | 11 | 13 | 2 | 4.5 | 27 | 1.91 |
| 11 Coupon usage | 180 | 0 | 0.00 | 4 | 5 | 7 | 12 | 2 | 3.9 | 13 | 1.53 |
| 12 My orders | 219 | 0 | 0.00 | 2 | 3 | 5 | 11 | 1 | 2.1 | 11 | 1.86 |
| **TOTAL** | **2,603** | **0** | **0.00** | **2** | **9** | **10** | **12** | 0 | 2.8 | 27 | **22.11** |

## Theo từng chặng của hồ sơ tải

Mốc thời gian tính từ lúc thread group chính bắt đầu (ước lượng từ mẫu đầu tiên).

| Chặng | Từ (s) | Đến (s) | Mẫu | Error % | p50 | p95 | p99 | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ramp-up 0→50 VU | 0 | 20 | 242 | 0.00 | 2 | 10 | 12 | 12.10 |
| hold 50 VU | 20 | 110 | 2,249 | 0.00 | 2 | 10 | 12 | 24.99 |
| ramp-down 50→0 VU | 110 | 120 | 112 | 0.00 | 1 | 9 | 12 | 11.20 |

## Kiểm tra SLO (cửa sổ hold 50 VU 20–110 s)

| SLI | SLO | Đo được | Kết quả |
|---|---|---|---|
| p95 latency | < 2,000 ms | 10 ms | ✅ PASS |
| error rate | < 1.00% | 0.00% | ✅ PASS |

## Tài nguyên (monitor_process.ps1)

| Process | Mẫu | CPU trung bình (% máy) | CPU đỉnh (% máy) | CPU đỉnh (% 1 nhân) | RAM đầu (MB) | RAM đỉnh (MB) | RAM cuối (MB) | Độ dốc RAM (MB/phút) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| backend | 134 | 1.1 | 10.3 | 123.7 | 60.9 | 91.0 | 91.0 | 14.78 |
| jmeter | 133 | 1.3 | 19.5 | 233.8 | 577.0 | 855.3 | 835.9 | 16.15 |

## Biểu đồ

Xem thư mục `hw05/ci-proposal/demo/results/analysis`: `ci_candidate_regressed_apply_coupon_8ms_timeline.png`, `ci_candidate_regressed_apply_coupon_8ms_resources.png`.

