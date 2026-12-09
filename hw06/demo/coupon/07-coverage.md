# Coverage report — COUPON Apply coupon (FR-09)

Nguồn: `hw06\demo\coupon\cases.json`

| Chỉ số | Giá trị |
|---|---:|
| Tổng case | 81 |
| Case AI | 81 (mục tiêu ≥ 35) |
| Case Student | 0 (≥ 5) |
| Partitions định nghĩa / được phủ | 33 / 33 |

| Technique | Số case |
|---|---:|
| BASELINE | 1 |
| BVA | 12 |
| EP | 27 |
| NFR | 3 |
| SCHEMA | 2 |
| SEC | 26 |
| STATE | 10 |

| Type | Số case |
|---|---:|
| Spec | 37 |
| Baseline | 25 |
| Exploratory | 19 |

| Audit (case AI) | Số case |
|---|---:|
| chưa audit | 81 |

| Requirement / ref | Số case |
|---|---:|
| FR-09 | 73 |
| FR-17 | 2 |
| NFR-ErrorHandling | 1 |
| NFR-Performance | 1 |
| NFR-RateLimit | 1 |
| NFR-Reliability | 2 |
| OWASP-API1 | 2 |
| OWASP-API2 | 7 |
| OWASP-API3 | 2 |
| OWASP-API4 | 4 |
| OWASP-API6 | 6 |
| OWASP-API8 | 6 |
| OWASP-API9 | 1 |
| SEC-01 | 1 |
| SEC-02 | 10 |
| SEC-04 | 2 |
| SEC-05 | 6 |

| Endpoint | Kiểu auth đã dùng |
|---|---|
| DELETE /api/admin/coupons/* | admin |
| DELETE /api/admin/users/* | admin |
| GET /api/apply-coupon | sc26 |
| GET /api/orders/my-orders | s09 |
| POST /api/admin/coupons | admin |
| POST /api/apply-coupon | alg_none, b01, b02, b03, b05, b06, b08, b09, b10, b11, b18, b19, b20, d01, d02, forged, invalid, malformed, n02, n03, n04, none, p01, p02, p05, p06, p07, p08, p09, p10, p11, p12, p13, p14, p15, p16, p17, p18, p19, p20, p21, p22, p23, p24, s01, s02, s03, s04a, s04b, s05, s06a, s06b, s07, s08, s09, s10, sc05a, sc06a, sc06b, sc07a, sc08, sc09, sc10, sc11, sc12, sc13, sc14, sc15, sc16, sc17, sc18, sc19, sc20, sc21, sc22, sc23, sc24, sc25, sch01, sch02 |
| PUT /api/apply-coupon | sc26 |

## ERROR (0)

- Không có

## WARNING (4)

- Mới có 0 case Student, đề yêu cầu ≥ 5
- COUPON-TC42 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở COUPON-TC74, COUPON-TC79)
- COUPON-TC43 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở COUPON-TC74, COUPON-TC79)
- COUPON-TC44 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở COUPON-TC74, COUPON-TC79)
