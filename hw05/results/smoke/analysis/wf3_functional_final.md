# Kết quả phân tích `wf3_functional_final.jtl`

- Số mẫu (không tính setUp): **651** · thời gian chạy ≈ **2 s** · hồ sơ tải: **smoke**
- Percentile tính theo cách của JMeter HTML dashboard (p·(n+1)); đơn vị thời gian: ms.

## Theo từng request (toàn bộ lần chạy)

| Label | Mẫu | Lỗi | Error % | p50 | p90 | p95 | p99 | Min | Avg | Max | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 01 Login | 60 | 0 | 0.00 | 5 | 8 | 9 | 14 | 3 | 5.3 | 14 | 35.95 |
| 02 Login wrong password (5%) | 3 | 0 | 0.00 | 5 | 6 | 6 | 6 | 4 | 5.0 | 6 | 1.80 |
| 03 Search | 60 | 0 | 0.00 | 4 | 6 | 8 | 12 | 1 | 4.0 | 12 | 35.95 |
| 04 Product detail A | 60 | 0 | 0.00 | 3 | 5 | 7 | 12 | 1 | 3.2 | 12 | 35.95 |
| 05 Product detail B | 60 | 0 | 0.00 | 3 | 6 | 7 | 8 | 1 | 3.1 | 8 | 35.95 |
| 06 Add to cart A | 60 | 0 | 0.00 | 2 | 4 | 6 | 7 | 1 | 2.5 | 7 | 35.95 |
| 07 Add to cart B | 60 | 0 | 0.00 | 2 | 4 | 4 | 5 | 0 | 2.2 | 5 | 35.95 |
| 08 Read cart | 60 | 0 | 0.00 | 2 | 3 | 3 | 4 | 1 | 1.9 | 4 | 35.95 |
| 09 Apply coupon | 60 | 0 | 0.00 | 5 | 11 | 22 | 25 | 1 | 6.2 | 25 | 35.95 |
| 10 Checkout | 60 | 0 | 0.00 | 7 | 13 | 14 | 17 | 3 | 7.8 | 17 | 35.95 |
| 11 Coupon usage | 48 | 0 | 0.00 | 7 | 11 | 12 | 12 | 3 | 7.4 | 12 | 28.76 |
| 12 My orders | 60 | 0 | 0.00 | 4 | 6 | 7 | 8 | 1 | 4.0 | 8 | 35.95 |
| **TOTAL** | **651** | **0** | **0.00** | **3** | **8** | **10** | **14** | 0 | 4.3 | 25 | **390.05** |

## Kiểm tra SLO (toàn bộ lần chạy)

| SLI | SLO | Đo được | Kết quả |
|---|---|---|---|
| p95 latency | < 2,000 ms | 10 ms | ✅ PASS |
| error rate | < 1.00% | 0.00% | ✅ PASS |

## Tài nguyên (monitor_process.ps1)

| Process | Mẫu | CPU trung bình (% máy) | CPU đỉnh (% máy) | CPU đỉnh (% 1 nhân) | RAM đầu (MB) | RAM đỉnh (MB) | RAM cuối (MB) | Độ dốc RAM (MB/phút) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| backend | 26 | 5.8 | 10.1 | 120.6 | 52.9 | 71.3 | 71.3 | 41.53 |
| jmeter | 26 | 8.6 | 37.1 | 445.3 | 151.1 | 862.7 | 862.7 | 1,893.88 |

## Biểu đồ

Xem thư mục `hw05/results/smoke/analysis`: `wf3_functional_final_timeline.png`, `wf3_functional_final_resources.png`.

