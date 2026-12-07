# Coverage report — API2 Shopping cart (FR-07)

Nguồn: `hw06\ai-draft\api2-cart\cases.json`

| Chỉ số | Giá trị |
|---|---:|
| Tổng case | 79 |
| Case AI | 79 (mục tiêu ≥ 35) |
| Case Student | 0 (≥ 5) |
| Partitions định nghĩa / được phủ | 42 / 42 |

| Technique | Số case |
|---|---:|
| BASELINE | 0 |
| BVA | 11 |
| EP | 28 |
| NFR | 4 |
| SCHEMA | 3 |
| SEC | 18 |
| STATE | 15 |

| Type | Số case |
|---|---:|
| Spec | 52 |
| Baseline | 16 |
| Exploratory | 11 |

| Audit (case AI) | Số case |
|---|---:|
| chưa audit | 79 |

| Requirement / ref | Số case |
|---|---:|
| FR-06 | 14 |
| FR-07 | 41 |
| FR-08 | 16 |
| FR-15 | 1 |
| NFR-ErrorHandling | 1 |
| NFR-Performance | 2 |
| NFR-RateLimit | 1 |
| NFR-Reliability | 2 |
| OWASP-API1 | 3 |
| OWASP-API2 | 7 |
| OWASP-API3 | 2 |
| OWASP-API4 | 4 |
| OWASP-API6 | 5 |
| OWASP-API8 | 3 |
| OWASP-API9 | 1 |
| SEC-01 | 1 |
| SEC-02 | 14 |
| SEC-04 | 2 |
| SEC-05 | 2 |

| Endpoint | Kiểu auth đã dùng |
|---|---|
| DELETE /api/admin/users/* | admin |
| DELETE /api/cart | none |
| DELETE /api/products/* | admin |
| GET /api/cart | admin, alg_none, buyer, forged, g01, g04, g05, invalid, malformed, n01, n02, n04, none, sc07d, sc08b, sc09a, sc12, sc14, sc15, sh01, sh03, sh04, st01, st02, st03, st04, st05a, st05b, st07, st08, st09, st10, st12, st13, st14, {{tok2_st06}} |
| GET /api/orders/my-orders | st11, st15 |
| GET /api/products | none |
| GET /api/products/* | none |
| POST /api/cart | alg_none, buyer, forged, g04, g05, invalid, malformed, n01, n02, n04, none, sc07d, sc08a, sc09b, sc12, sc14, sc15, sh01, sh03, sh04, st01, st02, st03, st04, st05a, st05b, st06, st07, st08, st09, st10, st11, st12, st13, st14 |
| POST /api/checkout | st09, st10, st11, st15 |
| POST /api/login | none |
| POST /api/products | admin |
| PUT /api/products/* | admin |

## ERROR (0)

- Không có

## WARNING (7)

- Mới có 0 case Student, đề yêu cầu ≥ 5
- Tham số `price` chỉ có lớp ['Valid'] — thiếu Valid hoặc Invalid (S04: phần bù)
- Tham số `name` chỉ có lớp ['Valid'] — thiếu Valid hoặc Invalid (S04: phần bù)
- Tham số `cart state (POST)` chỉ có lớp ['Valid'] — thiếu Valid hoặc Invalid (S04: phần bù)
- Tham số `cart state (GET)` chỉ có lớp ['Valid'] — thiếu Valid hoặc Invalid (S04: phần bù)
- API2-TC51 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API2-TC57, API2-TC61)
- API2-TC52 (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: profile admin (cũng dùng ở API2-TC57, API2-TC61)


## Giải thích WARNING

| WARNING | Giải thích |
|---|---|
| 0 case Student | Đúng thiết kế: case Student do sinh viên thêm ở Bước 8. |
| `price` chỉ có lớp Valid | Theo Q1 (đã duyệt), `price` client gửi **bị bỏ qua** — mọi giá trị (đúng, giả mạo, thiếu, âm) đều là input hợp lệ của request; kỳ vọng là giỏ lưu giá thật. Phần "sai" nằm ở output (EC33 không áp dụng). P20 (`price` âm) chấp nhận cả `400`. |
| `name` chỉ có lớp Valid | Như `price` (Q1): tên client gửi bị bỏ qua → không có lớp Invalid. |
| `cart state (POST)` / `cart state (GET)` chỉ Valid | Là trục trạng thái hệ thống (giỏ rỗng / đã có hàng / nhiều dòng), không có giá trị "không hợp lệ"; trạng thái sai (sản phẩm bị xóa/đổi giá) được phủ ở Bước 3 ST12, ST13. |
| API2-TC51, TC52 (ST12, ST13) dùng chung profile `admin` | Chỉ dùng **token** admin để tạo / sửa / xóa **sản phẩm riêng** của case (tên chứa `{{runId}}`, id lưu vào biến riêng `pid_cst12`, `pid_cst13`); giỏ của từng case thuộc user riêng. TC57 (SC03) chỉ **đọc** giỏ admin, TC61 (SC07) chỉ xóa user riêng `sc07d`. Không có dữ liệu chung → không phụ thuộc thứ tự. |

## Ghi chú build thử

- `build_collection.py` (thử, chưa ghi vào `hw06/postman/`): 79 case, 368 request + Setup (35 auth profile: admin + `buyer` + 33 user riêng). 439 đoạn script, 0 lỗi cú pháp JS.
- id số lấy từ biến (`pid_cst12`, `pid_cst13`, `userId_sc09a`) và `quantity` 9007199254740993 (B05) gửi bằng `raw_body` để giữ **kiểu number** (không bị bọc thành chuỗi).
- Case dùng `buyer` chung (P/B/SC01, SC10, SC11, SC13, SC16–SC18, N03) dùng oracle **snapshot/delta**: đọc giỏ trước → POST → đọc lại; hợp lệ: đúng một dòng, `quantity = trước + q`, giá/tên thật; không hợp lệ: giỏ giống hệt snapshot.
- SH01 + SH02 của Bước 5 gộp thành **một** case nhiều step (cùng user), như đã ghi ở `05-schema.md`.
- SC12 (`DROP TABLE`) đặt `run_last`.

## Bảng đối chiếu mã thiết kế ↔ ID

| ID | Mã ở Bước 2–6 | Technique | Type | Tiêu đề |
|---|---|---|---|---|
| API2-TC01 | P01 | EP | Spec | Thêm sản phẩm hợp lệ → giỏ có dòng đúng quantity và giá thật |
| API2-TC02 | P02 | EP | Spec | POST không token |
| API2-TC03 | P03 | EP | Spec | POST token rác |
| API2-TC04 | P04 | EP | Baseline | Body không phải JSON |
| API2-TC05 | P05 | EP | Baseline | Body rỗng {} |
| API2-TC06 | P06 | EP | Baseline | Thiếu id |
| API2-TC07 | P07 | EP | Baseline | id không tồn tại (999) |
| API2-TC08 | P08 | EP | Baseline | id = 0 |
| API2-TC09 | P09 | EP | Baseline | id chuỗi "abc" |
| API2-TC10 | P10 | EP | Baseline | id null |
| API2-TC11 | P11 | EP | Exploratory | id chuỗi số "4" |
| API2-TC12 | P12 | EP | Spec | quantity = 0 |
| API2-TC13 | P13 | EP | Spec | quantity âm |
| API2-TC14 | P14 | EP | Spec | quantity thập phân |
| API2-TC15 | P15 | EP | Spec | quantity chuỗi "2" |
| API2-TC16 | P17 | EP | Spec | quantity null |
| API2-TC17 | P16 | EP | Exploratory | Thiếu quantity |
| API2-TC18 | P18 | EP | Spec | Giá giả mạo bị bỏ qua |
| API2-TC19 | P19 | EP | Spec | Thiếu price → dùng giá thật |
| API2-TC20 | P20 | EP | Spec | price âm |
| API2-TC21 | P21 | EP | Spec | Tên giả mạo bị bỏ qua |
| API2-TC22 | P22 | EP | Spec | Thiếu name → dùng tên thật |
| API2-TC23 | P23 | EP | Spec | Thêm sản phẩm đã có → cộng dồn |
| API2-TC24 | G01 | EP | Spec | Giỏ của user mới là mảng rỗng |
| API2-TC25 | G02 | EP | Spec | GET không token |
| API2-TC26 | G03 | EP | Spec | GET token rác |
| API2-TC27 | G04 | EP | Spec | Giỏ 1 dòng |
| API2-TC28 | G05 | EP | Spec | Giỏ nhiều dòng |
| API2-TC29 | B01 | BVA | Spec | quantity = 1 (LB) |
| API2-TC30 | B02 | BVA | Spec | quantity = 2 (LB+1) |
| API2-TC31 | B03 | BVA | Spec | quantity = 5 (nominal) |
| API2-TC32 | B04 | BVA | Exploratory | quantity = 1 000 000 (extreme) |
| API2-TC33 | B05 | BVA | Exploratory | quantity = 9007199254740993 (9*) |
| API2-TC34 | B06 | BVA | Spec | id = 2 (LB+1) với giá thật |
| API2-TC35 | B07 | BVA | Spec | id = 3 (nominal) với giá thật |
| API2-TC36 | B08 | BVA | Spec | id = 4 (UB-1) với giá thật |
| API2-TC37 | B09 | BVA | Spec | id = 5 (UB) với giá thật |
| API2-TC38 | B10 | BVA | Baseline | id = 6 (UB+1) |
| API2-TC39 | B11 | BVA | Baseline | id = -1 |
| API2-TC40 | ST01 | STATE | Spec | Giỏ rỗng → thêm sản phẩm đầu tiên |
| API2-TC41 | ST02 | STATE | Spec | Thêm sản phẩm thứ hai → thêm dòng |
| API2-TC42 | ST03 | STATE | Spec | Thêm cùng sản phẩm 3 lần → một dòng quantity 3 |
| API2-TC43 | ST04 | STATE | Spec | Cộng dồn với giá/tên giả mạo vẫn giữ giá/tên thật |
| API2-TC44 | ST05 | STATE | Spec | Cô lập giỏ giữa hai user |
| API2-TC45 | ST06 | STATE | Baseline | Đăng nhập lại vẫn thấy giỏ cũ |
| API2-TC46 | ST07 | STATE | Spec | Thêm sai khi giỏ rỗng → giỏ vẫn rỗng |
| API2-TC47 | ST08 | STATE | Spec | POST không token không làm đổi giỏ của user |
| API2-TC48 | ST09 | STATE | Spec | Checkout xong giỏ rỗng |
| API2-TC49 | ST10 | STATE | Spec | Sau checkout thêm mới không có dòng cũ |
| API2-TC50 | ST11 | STATE | Spec | Checkout tính theo giá thật, không theo giá/tổng client gửi |
| API2-TC51 | ST12 | STATE | Exploratory | Sản phẩm bị xóa khi đang trong giỏ |
| API2-TC52 | ST13 | STATE | Exploratory | Sản phẩm đổi giá khi đang trong giỏ |
| API2-TC53 | ST14 | STATE | Baseline | GET lặp không làm đổi giỏ |
| API2-TC54 | ST15 | STATE | Exploratory | Checkout khi giỏ rỗng bị từ chối |
| API2-TC55 | SC01 | SEC | Spec | POST header 'Bearer' rỗng |
| API2-TC56 | SC02 | SEC | Spec | GET header 'Bearer' rỗng |
| API2-TC57 | SC03 | SEC | Spec | POST JWT ký sai khóa không đổi giỏ admin |
| API2-TC58 | SC04 | SEC | Spec | GET JWT ký sai khóa |
| API2-TC59 | SC05 | SEC | Spec | POST JWT alg none |
| API2-TC60 | SC06 | SEC | Spec | GET JWT alg none |
| API2-TC61 | SC07 | SEC | Spec | Token của user đã bị xóa mất hiệu lực |
| API2-TC62 | SC08 | SEC | Spec | BOLA: tham số user_id không lộ giỏ người khác |
| API2-TC63 | SC09 | SEC | Spec | BOLA: field user_id không ghi vào giỏ người khác |
| API2-TC64 | SC10 | SEC | Baseline | Dòng giỏ không lộ field nhạy cảm |
| API2-TC65 | SC11 | SEC | Spec | SQLi qua id |
| API2-TC66 | SC12 | SEC | Spec | SQLi DROP TABLE qua name · run_last |
| API2-TC67 | SC13 | SEC | Spec | XSS qua name: giỏ lưu tên thật |
| API2-TC68 | SC14 | SEC | Spec | Số âm không dùng để giảm số lượng |
| API2-TC69 | SC15 | SEC | Exploratory | name 1 000 000 ký tự |
| API2-TC70 | SC16 | SEC | Baseline | JSON hỏng không lộ stack trace |
| API2-TC71 | SC17 | SEC | Exploratory | Content-Type text/plain |
| API2-TC72 | SC18 | SEC | Exploratory | DELETE /api/cart không token |
| API2-TC73 | SH01 | SCHEMA | Spec | Giỏ đủ 5 sản phẩm: đúng contract và khớp dữ liệu sản phẩm |
| API2-TC74 | SH03 | SCHEMA | Spec | Cộng dồn giữ quantity là số nguyên |
| API2-TC75 | SH04 | SCHEMA | Spec | Mỗi sản phẩm một dòng (id không trùng) |
| API2-TC76 | N01 | NFR | Baseline | GET giỏ lặp 20 lần |
| API2-TC77 | N02 | NFR | Baseline | POST liên tiếp 20 lần cộng dồn chính xác |
| API2-TC78 | N03 | NFR | Exploratory | Burst 100 GET |
| API2-TC79 | N04 | NFR | Baseline | Server vẫn phục vụ đúng sau request lỗi |
