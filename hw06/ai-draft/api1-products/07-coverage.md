# Coverage report — API1 Products listing, search & detail (FR-05, FR-06)

Nguồn: `hw06\ai-draft\api1-products\cases.json`

| Chỉ số | Giá trị |
|---|---:|
| Tổng case | 83 |
| Case AI | 83 (mục tiêu ≥ 35) |
| Case Student | 0 (≥ 5) |
| Partitions định nghĩa / được phủ | 31 / 31 |

| Technique | Số case |
|---|---:|
| BASELINE | 0 |
| BVA | 9 |
| EP | 23 |
| NFR | 6 |
| SCHEMA | 10 |
| SEC | 20 |
| STATE | 15 |

| Type | Số case |
|---|---:|
| Spec | 41 |
| Baseline | 31 |
| Exploratory | 11 |

| Audit (case AI) | Số case |
|---|---:|
| chưa audit | 83 |

| Requirement / ref | Số case |
|---|---:|
| FR-05 | 31 |
| FR-06 | 22 |
| FR-12 | 6 |
| FR-15 | 13 |
| FR-16 | 1 |
| NFR-ErrorHandling | 2 |
| NFR-Performance | 3 |
| NFR-RateLimit | 1 |
| NFR-Reliability | 2 |
| OWASP-API2 | 4 |
| OWASP-API3 | 4 |
| OWASP-API4 | 4 |
| OWASP-API5 | 1 |
| OWASP-API8 | 8 |
| OWASP-API9 | 1 |
| SEC-01 | 1 |
| SEC-02 | 4 |
| SEC-03 | 2 |
| SEC-04 | 3 |
| SEC-05 | 11 |

| Endpoint | Kiểu auth đã dùng |
|---|---|
| DELETE /api/products/* | admin, none, user |
| GET /api/categories | none |
| GET /api/product | none |
| GET /api/products | admin, invalid, none, user |
| GET /api/products/* | none, user |
| GET /api/products/1 OR 1=1 | none |
| GET /api/products/1.5 | none |
| GET /api/products/2-1 | none |
| PATCH /api/products/* | none |
| POST /api/admin/import-products | admin |
| POST /api/products | admin, alg_none, forged, user |
| POST /api/products/* | none |
| PUT /api/products/* | admin, raw, user |

## ERROR (0)

- Không có

## WARNING (17)

- Mới có 0 case Student, đề yêu cầu ≥ 5
- Tham số `query` chỉ có lớp ['Valid'] — thiếu Valid hoặc Invalid (S04: phần bù)
- Tham số `Authorization (detail)` chỉ có lớp ['Valid'] — thiếu Valid hoặc Invalid (S04: phần bù)
- API1-TC33 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)
- API1-TC34 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)
- API1-TC35 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)
- API1-TC36 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)
- API1-TC37 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)
- API1-TC38 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)
- API1-TC40 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)
- API1-TC41 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)
- API1-TC42 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67); profile user (cũng dùng ở API1-TC14, API1-TC23)
- API1-TC43 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)
- API1-TC44 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)
- API1-TC45 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)
- API1-TC46 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)
- API1-TC47 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API1-TC48, API1-TC60, API1-TC67)

## Giải thích WARNING (AI đề xuất — sinh viên duyệt)

| WARNING | Xử lý |
|---|---|
| 0 case Student | Đúng dự kiến: case Student được thêm ở Bước 8 (Extend, ≥ 5). |
| `query` chỉ có lớp Valid | EC14 (tham số lạ) là tham số **không có ràng buộc** trong spec nên không có lớp Invalid tương ứng; phần bù kiểu của query nằm ở EC13 (`search` lặp). Giữ nguyên. |
| `Authorization (detail)` chỉ có lớp Valid | **Lỗ hổng thật của Bước 2**: detail chưa có case token rác (list có L17). Ứng viên bổ sung ở Bước 8. |
| STATE dùng chung profile `admin`/`user` | Các case STATE chỉ đổi **sản phẩm** (tên chứa `{{runId}}`, dọn ở step cuối), không đổi trạng thái tài khoản → dùng chung token không làm kết quả phụ thuộc thứ tự. Profile `user` là tài khoản tự đăng ký mỗi lần chạy, không dùng seed. |

## Điểm cần lưu ý khi audit (Bước 8)

- **Gần trùng sau khi gắn schema:** SH05 ≈ L04 (`search=Pro`), SH06 ≈ L07 (`search=Nokia`), SH07 ≈ D03 (`/999` → 404 Error), SH08 ≈ D04. Request giống nhau, khác ở assertion phụ — script không bắt được vì kỳ vọng không giống hệt. Ứng viên INVALID/gộp.
- **`repeat`** (ST07, N01–N03, N06): Newman chỉ assert ở lần gọi **cuối**; các lần trước chỉ log status. N06 vì vậy không chứng minh được "không có 5xx trong cả 100 lần" — ứng viên INCOMPLETE.
- **Thứ tự chạy:** collection xếp folder EP → BVA → STATE → SEC → SCHEMA → NFR; các case đếm "đúng 5 sản phẩm" (L01, L08, L14, L16) chạy trước mọi case ghi. Cần reset DB trước mỗi lần chạy.
- **ST08** nếu bug cho phép thêm giá 0 thì sản phẩm đó không được dọn (không có id) → có thể ảnh hưởng ST12 (đếm).
- Build thử: `build_collection.py` sinh **83 case / 323 request** + setup; 0 lỗi cú pháp JS. **Chưa chạy Newman** (Bước 9).

## Bảng đối chiếu mã thiết kế ↔ ID

| ID | Mã ở 02–06 | Technique | Type | Số step |
|---|---|---|---|---:|
| API1-TC01 | L01 | EP | Spec | 1 |
| API1-TC02 | L02 | EP | Baseline | 1 |
| API1-TC03 | L03 | EP | Spec | 1 |
| API1-TC04 | L04 | EP | Baseline | 1 |
| API1-TC05 | L05 | EP | Spec | 1 |
| API1-TC06 | L06 | EP | Exploratory | 1 |
| API1-TC07 | L07 | EP | Spec | 1 |
| API1-TC08 | L08 | EP | Exploratory | 1 |
| API1-TC09 | L09 | EP | Exploratory | 1 |
| API1-TC10 | L10 | EP | Spec | 1 |
| API1-TC11 | L11 | EP | Spec | 1 |
| API1-TC12 | L12 | EP | Spec | 1 |
| API1-TC13 | L13 | EP | Spec | 1 |
| API1-TC14 | L14 | EP | Baseline | 1 |
| API1-TC15 | L15 | EP | Baseline | 1 |
| API1-TC16 | L16 | EP | Exploratory | 1 |
| API1-TC17 | L17 | EP | Exploratory | 1 |
| API1-TC18 | D01 | EP | Spec | 1 |
| API1-TC19 | D02 | EP | Baseline | 1 |
| API1-TC20 | D03 | EP | Baseline | 1 |
| API1-TC21 | D04 | EP | Baseline | 1 |
| API1-TC22 | D05 | EP | Baseline | 1 |
| API1-TC23 | D06 | EP | Baseline | 1 |
| API1-TC24 | B01 | BVA | Spec | 1 |
| API1-TC25 | B02 | BVA | Baseline | 1 |
| API1-TC26 | B03 | BVA | Spec | 1 |
| API1-TC27 | B04 | BVA | Spec | 1 |
| API1-TC28 | B05 | BVA | Spec | 1 |
| API1-TC29 | B06 | BVA | Spec | 1 |
| API1-TC30 | B07 | BVA | Baseline | 1 |
| API1-TC31 | B08 | BVA | Baseline | 1 |
| API1-TC32 | B09 | BVA | Baseline | 1 |
| API1-TC33 | ST01 | STATE | Spec | 5 |
| API1-TC34 | ST02 | STATE | Spec | 4 |
| API1-TC35 | ST03 | STATE | Spec | 7 |
| API1-TC36 | ST04 | STATE | Spec | 6 |
| API1-TC37 | ST05 | STATE | Spec | 6 |
| API1-TC38 | ST06 | STATE | Spec | 4 |
| API1-TC39 | ST07 | STATE | Baseline | 3 |
| API1-TC40 | ST08 | STATE | Spec | 4 |
| API1-TC41 | ST09 | STATE | Spec | 5 |
| API1-TC42 | ST10 | STATE | Spec | 8 |
| API1-TC43 | ST11 | STATE | Baseline | 5 |
| API1-TC44 | ST12 | STATE | Baseline | 6 |
| API1-TC45 | ST13 | STATE | Spec | 8 |
| API1-TC46 | ST14 | STATE | Baseline | 5 |
| API1-TC47 | ST15 | STATE | Spec | 5 |
| API1-TC48 | SC01 | SEC | Baseline | 2 |
| API1-TC49 | SC02 | SEC | Spec | 2 |
| API1-TC50 | SC03 | SEC | Spec | 2 |
| API1-TC51 | SC04 | SEC | Spec | 2 |
| API1-TC52 | SC05 | SEC | Spec | 2 |
| API1-TC53 | SC06 | SEC | Spec | 1 |
| API1-TC54 | SC07 | SEC | Spec | 1 |
| API1-TC55 | SC10 | SEC | Spec | 1 |
| API1-TC56 | SC08 | SEC | Spec | 1 |
| API1-TC57 | SC09 | SEC | Spec | 2 |
| API1-TC58 | SC11 | SEC | Baseline | 1 |
| API1-TC59 | SC12 | SEC | Exploratory | 1 |
| API1-TC60 | SC13 | SEC | Spec | 5 |
| API1-TC61 | SC14 | SEC | Baseline | 1 |
| API1-TC62 | SC15 | SEC | Baseline | 2 |
| API1-TC63 | SC16 | SEC | Baseline | 3 |
| API1-TC64 | SC17 | SEC | Exploratory | 1 |
| API1-TC65 | SC18 | SEC | Exploratory | 1 |
| API1-TC66 | SC19 | SEC | Exploratory | 2 |
| API1-TC67 | SC20 | SEC | Exploratory | 5 |
| API1-TC68 | SH01 | SCHEMA | Spec | 1 |
| API1-TC69 | SH02 | SCHEMA | Spec | 5 |
| API1-TC70 | SH03 | SCHEMA | Baseline | 1 |
| API1-TC71 | SH04 | SCHEMA | Spec | 2 |
| API1-TC72 | SH05 | SCHEMA | Spec | 1 |
| API1-TC73 | SH06 | SCHEMA | Spec | 1 |
| API1-TC74 | SH07 | SCHEMA | Baseline | 1 |
| API1-TC75 | SH08 | SCHEMA | Baseline | 1 |
| API1-TC76 | SH09 | SCHEMA | Baseline | 1 |
| API1-TC77 | SH10 | SCHEMA | Spec | 4 |
| API1-TC78 | N01 | NFR | Baseline | 1 |
| API1-TC79 | N02 | NFR | Baseline | 1 |
| API1-TC80 | N03 | NFR | Baseline | 1 |
| API1-TC81 | N04 | NFR | Baseline | 1 |
| API1-TC82 | N05 | NFR | Baseline | 1 |
| API1-TC83 | N06 | NFR | Exploratory | 1 |
