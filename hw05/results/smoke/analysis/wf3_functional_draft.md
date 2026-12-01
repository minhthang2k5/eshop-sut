# Kết quả phân tích `wf3_functional_draft.jtl`

- Số mẫu (không tính setUp): **651** · thời gian chạy ≈ **1 s** · hồ sơ tải: **smoke**
- Percentile tính theo cách của JMeter HTML dashboard (p·(n+1)); đơn vị thời gian: ms.

## Theo từng request (toàn bộ lần chạy)

| Label | Mẫu | Lỗi | Error % | p50 | p90 | p95 | p99 | Min | Avg | Max | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 01 Login | 60 | 0 | 0.00 | 3 | 7 | 8 | 9 | 1 | 3.8 | 9 | 41.52 |
| 02 Login wrong password (5%) | 3 | 0 | 0.00 | 2 | 6 | 6 | 6 | 2 | 3.3 | 6 | 2.08 |
| 03 Search | 60 | 0 | 0.00 | 2 | 5 | 6 | 7 | 1 | 2.4 | 7 | 41.52 |
| 04 Product detail A | 60 | 0 | 0.00 | 2 | 3 | 3 | 4 | 1 | 1.8 | 4 | 41.52 |
| 05 Product detail B | 60 | 0 | 0.00 | 2 | 3 | 4 | 5 | 1 | 2.1 | 5 | 41.52 |
| 06 Add to cart A | 60 | 0 | 0.00 | 2 | 3 | 4 | 6 | 0 | 2.0 | 6 | 41.52 |
| 07 Add to cart B | 60 | 0 | 0.00 | 1 | 2 | 3 | 4 | 0 | 1.4 | 4 | 41.52 |
| 08 Read cart | 60 | 0 | 0.00 | 1 | 2 | 2 | 4 | 0 | 1.3 | 4 | 41.52 |
| 09 Apply coupon | 60 | 0 | 0.00 | 4 | 8 | 20 | 22 | 1 | 5.0 | 22 | 41.52 |
| 10 Checkout | 60 | 0 | 0.00 | 6 | 8 | 9 | 12 | 3 | 5.8 | 12 | 41.52 |
| 11 Coupon usage | 48 | 0 | 0.00 | 6 | 7 | 9 | 9 | 3 | 5.7 | 9 | 33.22 |
| 12 My orders | 60 | 0 | 0.00 | 3 | 5 | 6 | 7 | 1 | 3.2 | 7 | 41.52 |
| **TOTAL** | **651** | **0** | **0.00** | **2** | **6** | **7** | **9** | 0 | 3.1 | 22 | **450.52** |

## Kiểm tra SLO (toàn bộ lần chạy)

| SLI | SLO | Đo được | Kết quả |
|---|---|---|---|
| p95 latency | < 2,000 ms | 7 ms | ✅ PASS |
| error rate | < 1.00% | 0.00% | ✅ PASS |

## Tài nguyên (monitor_process.ps1)

| Process | Mẫu | CPU trung bình (% máy) | CPU đỉnh (% máy) | CPU đỉnh (% 1 nhân) | RAM đầu (MB) | RAM đỉnh (MB) | RAM cuối (MB) | Độ dốc RAM (MB/phút) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| backend | 13 | 2.0 | 10.1 | 121.7 | 52.9 | 64.9 | 64.9 | 73.40 |
| jmeter | 12 | 12.2 | 29.3 | 352.1 | 151.3 | 576.7 | 576.7 | 2,472.61 |

## Biểu đồ

Xem thư mục `hw05/results/smoke/analysis`: `wf3_functional_draft_timeline.png`, `wf3_functional_draft_resources.png`.

