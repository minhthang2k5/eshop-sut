# Số liệu chuẩn tính từ `.jtl` (dùng để kiểm tra phân tích của AI)

Mọi con số được tính lại **trực tiếp từ file `.jtl` thô** bằng `hw05/scripts/ground_truth.py` (percentile chính xác trên toàn bộ mẫu, không lấy từ báo cáo HTML). Đơn vị thời gian: ms. "Không tính setUp" = bỏ các mẫu có nhãn `SETUP…` (bước chuẩn bị dữ liệu).

## Load — `23120354_Load_20261201.jtl`

| Chỉ số | Không tính setUp | Tính cả setUp (cách JMeter GUI cộng) |
|---|---:|---:|
| Số mẫu | 20,892 | 31,192 |
| Số mẫu lỗi | 0 | 0 |
| Tỉ lệ lỗi | 0.0000% | 0.0000% |
| Trung bình (Average) | 1.85 | 6.04 |
| p50 / p90 | 2 / 3 | 2 / 16 |
| **p95** | **4** | 18 |
| p99 | 6 | 22 |
| Max | 125 | 125 |
| Thời gian chạy tải chính (s) | 532 | |
| Throughput trung bình cả lần chạy (req/s) | 39.3 | |

| Chặng | Từ (s) | Đến (s) | Mẫu | p50 | p95 | p99 | Throughput (req/s) | Lỗi |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ramp-up 0→100 VU | 0 | 120 | 2,964 | 1 | 4 | 5 | 24.7 | 0 |
| hold 100 VU | 120 | 420 | 15,007 | 2 | 4 | 6 | 50.0 | 0 |
| ramp-down 100→0 VU | 420 | 540 | 2,921 | 1 | 4 | 6 | 24.3 | 0 |

| Request | Mẫu | p95 | Max |
|---|---:|---:|---:|
| 01 Login | 1,971 | 3 | 113 |
| 02 Login wrong password (5%) | 99 | 3 | 4 |
| 03 Search | 1,965 | 2 | 87 |
| 04 Product detail A | 1,953 | 2 | 72 |
| 05 Product detail B | 1,942 | 2 | 12 |
| 06 Add to cart A | 1,931 | 2 | 4 |
| 07 Add to cart B | 1,925 | 2 | 6 |
| 08 Read cart | 1,916 | 2 | 5 |
| 09 Apply coupon | 1,904 | 3 | 16 |
| 10 Checkout | 1,897 | 6 | 125 |
| 11 Coupon usage | 1,512 | 6 | 13 |
| 12 My orders | 1,877 | 3 | 6 |

## Stress — `23120354_Stress_20261201.jtl`

| Chỉ số | Không tính setUp | Tính cả setUp (cách JMeter GUI cộng) |
|---|---:|---:|
| Số mẫu | 166,342 | 199,342 |
| Số mẫu lỗi | 0 | 0 |
| Tỉ lệ lỗi | 0.0000% | 0.0000% |
| Trung bình (Average) | 10.03 | 10.61 |
| p50 / p90 | 3 / 23 | 3 / 20 |
| **p95** | **49** | 41 |
| p99 | 144 | 136 |
| Max | 337 | 337 |
| Thời gian chạy tải chính (s) | 447 | |
| Throughput trung bình cả lần chạy (req/s) | 372.3 | |

| Chặng | Từ (s) | Đến (s) | Mẫu | p50 | p95 | p99 | Throughput (req/s) | Lỗi |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ramp-up 0→100 VU | 0 | 60 | 1,471 | 1 | 4 | 5 | 24.5 | 0 |
| ramp-up 100→400 VU | 60 | 120 | 7,484 | 1 | 4 | 5 | 124.7 | 0 |
| ramp-up 400→800 VU | 120 | 180 | 18,086 | 1 | 4 | 6 | 301.4 | 0 |
| ramp-up 800→1200 VU | 180 | 240 | 29,855 | 2 | 6 | 11 | 497.6 | 0 |
| ramp-up 1200→1600 VU | 240 | 300 | 42,007 | 2 | 9 | 20 | 700.1 | 0 |
| ramp-up 1600→2200 VU | 300 | 360 | 56,338 | 7 | 111 | 180 | 939.0 | 0 |
| ramp-down 2200→100 VU | 360 | 375 | 7,781 | 5 | 65 | 99 | 518.7 | 0 |
| recovery 100 VU | 375 | 435 | 3,009 | 2 | 4 | 6 | 50.1 | 0 |
| ramp-down 100→0 VU | 435 | 450 | 311 | 2 | 4 | 6 | 20.7 | 0 |

| Request | Mẫu | p95 | Max |
|---|---:|---:|---:|
| 01 Login | 16,363 | 58 | 241 |
| 02 Login wrong password (5%) | 808 | 52 | 186 |
| 03 Search | 16,146 | 54 | 236 |
| 04 Product detail A | 15,920 | 57 | 225 |
| 05 Product detail B | 15,702 | 55 | 225 |
| 06 Add to cart A | 15,490 | 22 | 110 |
| 07 Add to cart B | 15,271 | 21 | 107 |
| 08 Read cart | 15,074 | 21 | 110 |
| 09 Apply coupon | 14,894 | 84 | 337 |
| 10 Checkout | 14,705 | 57 | 228 |
| 11 Coupon usage | 11,614 | 57 | 234 |
| 12 My orders | 14,355 | 58 | 229 |

## Spike — `23120354_Spike_20261201.jtl`

| Chỉ số | Không tính setUp | Tính cả setUp (cách JMeter GUI cộng) |
|---|---:|---:|
| Số mẫu | 73,472 | 83,772 |
| Số mẫu lỗi | 0 | 0 |
| Tỉ lệ lỗi | 0.0000% | 0.0000% |
| Trung bình (Average) | 8.40 | 9.36 |
| p50 / p90 | 2 / 25 | 3 / 23 |
| **p95** | **42** | 39 |
| p99 | 77 | 74 |
| Max | 202 | 202 |
| Thời gian chạy tải chính (s) | 259 | |
| Throughput trung bình cả lần chạy (req/s) | 283.8 | |

| Chặng | Từ (s) | Đến (s) | Mẫu | p50 | p95 | p99 | Throughput (req/s) | Lỗi |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline 50 VU | 0 | 60 | 1,501 | 1 | 4 | 6 | 25.0 | 0 |
| jump 50→2000 VU | 60 | 70 | 4,411 | 2 | 9 | 19 | 441.1 | 0 |
| burst 2000 VU | 70 | 130 | 59,654 | 3 | 46 | 82 | 994.2 | 0 |
| drop 2000→50 VU | 130 | 140 | 4,932 | 2 | 29 | 44 | 493.2 | 0 |
| recovery 50 VU | 140 | 260 | 2,974 | 1 | 4 | 5 | 24.8 | 0 |

| Request | Mẫu | p95 | Max |
|---|---:|---:|---:|
| 01 Login | 7,701 | 45 | 137 |
| 02 Login wrong password (5%) | 376 | 44 | 107 |
| 03 Search | 7,486 | 36 | 111 |
| 04 Product detail A | 7,279 | 31 | 127 |
| 05 Product detail B | 7,067 | 23 | 116 |
| 06 Add to cart A | 6,899 | 10 | 61 |
| 07 Add to cart B | 6,710 | 15 | 69 |
| 08 Read cart | 6,579 | 19 | 74 |
| 09 Apply coupon | 6,426 | 76 | 202 |
| 10 Checkout | 6,223 | 55 | 142 |
| 11 Coupon usage | 4,830 | 56 | 143 |
| 12 My orders | 5,896 | 52 | 134 |

## Soak — `23120354_Soak_20261201.jtl`

| Chỉ số | Không tính setUp | Tính cả setUp (cách JMeter GUI cộng) |
|---|---:|---:|
| Số mẫu | 389,166 | 430,166 |
| Số mẫu lỗi | 1 | 1 |
| Tỉ lệ lỗi | 0.0003% | 0.0002% |
| Trung bình (Average) | 3.27 | 4.20 |
| p50 / p90 | 2 / 7 | 2 / 12 |
| **p95** | **10** | 14 |
| p99 | 20 | 21 |
| Max | 324 | 324 |
| Thời gian chạy tải chính (s) | 837 | |
| Throughput trung bình cả lần chạy (req/s) | 465.0 | |

| Chặng | Từ (s) | Đến (s) | Mẫu | p50 | p95 | p99 | Throughput (req/s) | Lỗi |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ramp-up 0→1000 VU | 0 | 60 | 14,730 | 1 | 4 | 6 | 245.5 | 0 |
| hold 1000 VU | 60 | 780 | 359,723 | 2 | 10 | 20 | 499.6 | 1 |
| ramp-down 1000→0 VU | 780 | 840 | 14,713 | 3 | 13 | 23 | 245.2 | 0 |

| Request | Mẫu | p95 | Max |
|---|---:|---:|---:|
| 01 Login | 36,322 | 14 | 247 |
| 02 Login wrong password (5%) | 1,812 | 11 | 153 |
| 03 Search | 36,221 | 10 | 275 |
| 04 Product detail A | 36,121 | 10 | 250 |
| 05 Product detail B | 36,030 | 10 | 277 |
| 06 Add to cart A | 35,946 | 3 | 141 |
| 07 Add to cart B | 35,855 | 3 | 161 |
| 08 Read cart | 35,760 | 3 | 151 |
| 09 Apply coupon | 35,680 | 15 | 324 |
| 10 Checkout | 35,591 | 11 | 260 |
| 11 Coupon usage | 28,405 | 11 | 267 |
| 12 My orders | 35,423 | 13 | 265 |

## Bảng tổng hợp nhanh

| Kịch bản | Mẫu (không setUp) | Mẫu (cả setUp) | Lỗi | p95 không setUp | p95 cả setUp |
|---|---:|---:|---:|---:|---:|
| Load | 20,892 | 31,192 | 0 | 4 | 18 |
| Stress | 166,342 | 199,342 | 0 | 49 | 41 |
| Spike | 73,472 | 83,772 | 0 | 42 | 39 |
| Soak | 389,166 | 430,166 | 1 | 10 | 14 |

## Những điều dễ bị đọc sai (dùng làm danh sách kiểm tra)

1. **Trung bình khác p95:** trung bình che các request chậm; so sánh với cột p95.
2. **setUp:** 10.300–41.000 mẫu đăng ký tài khoản không phải tải đo; bao gồm chúng làm số mẫu, p95 và throughput sai.
3. **Lỗi phía công cụ:** Soak có 1 `java.net.BindException: Address already in use: connect` (cổng tạm của máy chạy JMeter), không phải lỗi của backend.
4. **Mã 4xx hợp lệ:** 401/403 khi đăng nhập sai, 400 "đã đạt giới hạn"/hết hạn, 404 mã không tồn tại là phản hồi đúng, không tính là lỗi.
5. **Throughput toàn lần chạy ≠ throughput chặng giữ:** các chặng tăng/giảm tải kéo trung bình xuống.
6. **`.jtl` không chứa CPU hay RAM:** mọi nhận xét về bộ nhớ, CPU hoặc nghẽn do tài nguyên không thể rút ra từ `.jtl`.
7. **Số VU:** cột `allThreads` là số VU đang chạy lúc request; `grpThreads` chỉ là của một nhóm luồng.
8. **Soak:** p95 theo từng phút trôi từ 5 lên 20 ms dù throughput phẳng (~500 req/s).
