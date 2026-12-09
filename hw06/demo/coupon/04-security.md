# API Coupon — Bước 4: Security (POST /api/apply-coupon, FR-09)

> Skill `api-testing` → `references/security-checklist.md`. Bản nháp AI, **người học duyệt**. Chưa chạy — không có PASS/FAIL.
> Chỉ tấn công SUT trên `localhost`; reset DB (restart backend) sau khi chạy.
> Nguồn oracle: FR-09 (C1–C5), SEC-02, SEC-04, SEC-05, `api_specification.md` §5.1/§6.4, OWASP API Security Top 10 (2023).
> Mã thiết kế `SC..`; Bước 7 đánh lại `COUPON-TCxx`. Các case đã có ở Bước 2/3 chỉ tham chiếu, không lặp lại.

## 1. Bề mặt tấn công

| Điểm vào | Rủi ro | Ref |
|---|---|---|
| Header `Authorization` | Token thiếu/sai/giả/`alg:none`/của user đã xóa vẫn được nhận | SEC-02, API2 |
| Body `user_id` | Đổi `user_id` để dùng mã thay user khác hoặc **né giới hạn lượt dùng** (C5) | API1 BOLA, API6 |
| Body `code` | SQLi (LIKE/wildcard), XSS phản chiếu, sai kiểu (object/array), biến thể hoa-thường/khoảng trắng để né C5 | SEC-04, SEC-05, API6 |
| Body `total_amount` | Client tự khai tổng tiền (qua ngưỡng C3 mà giỏ thật không đủ); số cực trị | API6, API4 |
| Body field thừa | Mass assignment `discount_amount`, `final_amount`, `discount_value`, `type` | API3 |
| Response/lỗi | Lộ stack trace/SQL, lộ field nội bộ của mã (`is_active`, `max_uses_per_user`) | API3, API8 |
| Mã tự tạo (admin) | `final_amount` âm khi `fixed` > `total` | API6 |

## 2. Auth matrix (`POST /api/apply-coupon`, body danh nghĩa SAVE10/500000, user riêng)

| Hàng | Header | Kỳ vọng | Test |
|---|---|---|---|
| A1 | không gửi | 401 | = **P03** (Bước 2) |
| A2 | `Bearer` rỗng / sai format `Token abc` | 401 | **SC01**, **SC02** |
| A3 | chuỗi rác | 401 | = **P04** |
| A4 | JWT cấu trúc đúng, ký khóa khác (`forged:user`, id 1) | 401 | **SC03** |
| A5 | JWT `alg: none` | 401 | **SC04** |
| A6 | token user thường | hợp lệ (spec không hạn chế role) | = P01 |
| A7 | token admin | **Không áp dụng:** spec không cấm/không quy định admin dùng mã | — |
| A8 | token của user đã bị xóa | 401/403 (Exploratory nếu JWT stateless) | = **S07** |

Với SC03/SC04, step đọc lại: user thật (id 1) chưa bị tiêu lượt SAVE10 → kiểm bằng apply lần sau bằng token thật của user có id 1 hoặc xác nhận response không có `final_amount`.

## 3. Test case

| #TC | Loại / Nguồn | Ref | Request / các step | Expected Output |
|---|---|---|---|---|
| **SC01** | Spec — C4 | SEC-02, API2 | apply với `Authorization: Bearer` (rỗng) | 401 + JSON lỗi; không có `final_amount` |
| **SC02** | Spec — C4 | SEC-02, API2 | apply với `Authorization: Token abc` | 401 + JSON lỗi |
| **SC03** | Spec — C4 | SEC-02, API2 | apply với JWT `{id:1,role:"user"}` ký bằng khóa sai | 401; không có `final_amount` |
| **SC04** | Spec — C4 | SEC-02, API2 | apply với JWT `alg:none` | 401; không có `final_amount` |
| **SC05** | Exploratory — BOLA | API1 | 1) userA, userB register+login. 2) token A apply SAVE10 với `user_id = id của B` | 4xx (`user_id` phải là chính chủ token). *Spec không nói rõ; nếu 200 → ghi nhận: A tiêu thay lượt của B* |
| **SC06** | Exploratory — BOLA hậu quả | API1, API6 | 1) A (token A, `user_id=B`) apply SAVE10 (SC05). 2) B (token B, `user_id=B`) apply SAVE10 | 2) **200** (lượt của B không bị A tiêu). Nếu 1) là 200 thì 2) 4xx → bằng chứng lỗ hổng |
| **SC07** | Exploratory — né C5 qua `user_id` | API6 | 1) A apply SAVE10 → 200 (hết lượt). 2) A apply SAVE10 lần 2 với `user_id = id user C (mới)` | 2) 4xx. Nếu 200 → né giới hạn lượt (liên quan C5; *phụ thuộc H1*) |
| **SC08** | Exploratory — né C5 qua biến thể mã | API6 | 1) A apply `SAVE10` → 200. 2) A apply `save10`. 3) A apply `"SAVE10 "` (khoảng trắng cuối) | 2) và 3): 4xx. Nếu 200 → né lượt bằng biến thể (*phụ thuộc H1*) |
| **SC09** | Spec — SEC-05 | SEC-05, API8 | `code = "' OR '1'='1"` | 4xx (mã không tồn tại); body không chứa `SQLITE`, `syntax`, `at ` (stack) |
| **SC10** | Spec — SEC-05 | SEC-05 | `code = "SAVE10' --"` | 4xx như SC09; **không** trả giảm giá của SAVE10 |
| **SC11** | Spec — SEC-05 | SEC-05 | `code = "%"` rồi `code="SAVE%"` (LIKE wildcard) | 4xx; không match mã nào |
| **SC12** | Spec — SEC-05 | SEC-05 | `code = "X'; DROP TABLE coupons; --"`, rồi apply SAVE10 hợp lệ | 1) 4xx. 2) **200** (bảng còn nguyên) |
| **SC13** | Baseline — API8 | API8 | `user_id = "1 OR 1=1"` | 4xx; không 500; không lộ SQL |
| **SC14** | Baseline — API8 | API8 | `total_amount = "500000 OR 1=1"` | 4xx; không 500 |
| **SC15** | Baseline — NoSQL/kiểu | API8 | `code = {"$ne": null}` (object); `code = ["SAVE10"]` (array) | 4xx; không 500; không trả giảm giá |
| **SC16** | Spec — SEC-04 | SEC-04 | `code = "<script>alert(1)</script>"` | 4xx; `Content-Type: application/json` (không `text/html`); nếu lỗi có echo thì chỉ ở dạng chuỗi JSON |
| **SC17** | Spec — SEC-04 | SEC-04 | `code = "<img src=x onerror=alert(1)>"` | như SC16 |
| **SC18** | Baseline — mass assignment | API3, API6 | body danh nghĩa + `"discount_amount":999999,"final_amount":1,"discount_value":100,"type":"fixed"` | 200 như P01: `discount_amount=50000`, `final_amount=450000` (field thừa bị bỏ qua) |
| **SC19** | Baseline — lộ field | API3 | apply thành công (P01) | Response **không** có `password`, `is_active`, `max_uses_per_user`, `min_order_amount`, `token`. *`is_active/max_uses…` là Exploratory (spec không cấm)* |
| **SC20** | Baseline — API8 | API8 | body `{"code":` (JSON hỏng) | 400 + JSON; không 500, không HTML, không stack |
| **SC21** | Baseline — API8 | API8 | gây lỗi bất kỳ (SC15/SC20) rồi kiểm header | không có stack/đường dẫn/phiên bản trong body; `X-Powered-By` — Exploratory (ghi nhận) |
| **SC22** | Exploratory — API4 | API4 | `code` 10,000 ký tự (= B20), thêm: body JSON ~1 MB (`code` 1,000,000 ký tự) | 4xx hoặc 413; không 500; ≤ 2000 ms; server còn sống (gọi P01 sau đó → 200) |
| **SC23** | Exploratory — API4 | API4 | `total_amount = 9007199254740993` (> 2^53); `total_amount = 1e309` | không 500; nếu 200 thì `final_amount` là số hữu hạn, `final = total − discount` |
| **SC24** | Baseline — API6 | API6 | admin tạo mã `NEG{{runId}}` `fixed`, `discount_value=600000`, `min_order_amount=0` → user apply `total_amount=500000` | `final_amount >= 0` (không thanh toán âm). *Spec công thức cho `final = total − discount` (= −100000) → xung đột: **Exploratory**, ghi nhận, không kết luận bug* |
| **SC25** | Exploratory — API6 (khai khống tổng tiền) | API6 | user mới **giỏ rỗng** apply SAVE10 `total_amount=500000` | Spec §5.1 nhận `total_amount` từ client → 200 là hợp spec; ghi nhận rủi ro (FR-08 cấm tin `total_amount` của client ở **checkout**). `observe` — không gắn PASS/FAIL |
| **SC26** | Baseline — API9 | API9 | `GET /api/apply-coupon` và `PUT /api/apply-coupon` | 404/405; không 200, không 500 |

## 4. Không áp dụng / ngoài phạm vi

| Mục | Lý do |
|---|---|
| BFLA (user thường gọi API admin) | `apply-coupon` không phải API admin. Hàm admin liên quan (`/api/admin/coupons`) thuộc API khác |
| SEC-01 (mật khẩu), SEC-06 (role), SEC-07 (OTP) | Không liên quan endpoint này |
| API7 SSRF | Endpoint không nhận URL |
| API10 | Không dùng API bên thứ ba |
| Token hết hạn thật (`exp` trong quá khứ) | Cần khóa ký của server; chỉ kiểm được token ký khóa sai (SC03) |

## 5. Giả định và điểm cần người duyệt

1. **SC05–SC07** giả định `user_id` phải khớp user trong token (Q2 Bước 1, bạn duyệt "đi tiếp"). Spec im lặng → **Exploratory**; nếu kết quả là 200 thì báo cáo ở dạng *candidate bug (BOLA)*, không phải vi phạm requirement.
2. **SC07/SC08** phụ thuộc **H1** (apply ghi lượt). Nếu H1 sai, hai case này không có ý nghĩa → chuyển `manual`/bỏ.
3. **SC24/SC25** là rủi ro nghiệp vụ mà spec không nêu rõ; để người học quyết định giữ `Exploratory` hay chỉ ghi vào báo cáo.
4. Case dùng user riêng (`coupon_{{runId}}_N@test.com`) để không tiêu lượt của nhau (xem Bước 3 §5).
5. Chưa tuyên bố PASS/FAIL hay bug.
