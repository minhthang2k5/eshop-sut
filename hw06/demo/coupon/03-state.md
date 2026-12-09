# API Coupon — Bước 3: State transitions (POST /api/apply-coupon, FR-09)

> Skill `api-testing`. Bản nháp AI, **người học duyệt**. Chưa chạy — không có PASS/FAIL.
> Căn cứ: FR-09 (C1–C5), FR-17, `api_specification.md` §5.1 và §6.4 (admin tạo/xóa mã), README (tài khoản mặc định).
> Mã thiết kế: `S..` (chuỗi nhiều step), `D..` (decision table). Bước 7 đánh lại `COUPON-TCxx`.

## (0) Phát hiện quan trọng khi lập state model (cập nhật giả định Bước 2)

| Phát hiện | Hệ quả |
|---|---|
| `POST /api/checkout` (spec §4.3) **không có field mã giảm giá**; `apply-coupon` là endpoint **duy nhất** nhận `code` + `user_id` | Giả định Bước 2 ("chỉ checkout mới ghi lượt") **không có chỗ nào để thực hiện** theo spec. Giả định mới **H1**: lượt dùng (C5) được ghi khi `apply-coupon` thành công. |
| Spec §5.1 chỉ nói "tính toán tổng tiền sau khi giảm" | H1 chưa được spec khẳng định. Nếu H1 sai, C5 **không kiểm được** qua API → ghi nhận là *spec gap*, không phải bug. Các case S01–S05 vì vậy gắn nhãn **Spec (C5) — theo H1** và cần bạn xác nhận. |
| Admin tạo mã qua `POST /api/admin/coupons` (§6.4) với `code,type,discount_value,min_order_amount,expired_at,max_uses_per_user` — **không có `is_active`** | P08 (mã `is_active=0`) **không tạo được bằng API** → đánh dấu `manual` / chưa thể thực thi. |
| Mã mẫu EXPIRED có sẵn (hết hạn 2020-01-01) | C2 kiểm được bằng EXPIRED và mã admin tạo với `expired_at` quá khứ; **không thể** kiểm chuyển "còn hạn → hết hạn" theo thời gian thực. |
| Tài khoản mặc định: `admin@eshop.com / Admin123!`, `test@eshop.com / Test1234!` (README) | Dùng cho admin (tạo/xóa mã, xóa user) và các case không đổi trạng thái. Case có đếm lượt dùng user **đăng ký riêng** `coupon_{{runId}}_n@test.com`. |

## (1) Đối tượng có trạng thái

1. **Bộ đếm lượt dùng** `n(user, mã)`, `0 ≤ n ≤ max_uses_per_user` (C5).
2. **Vòng đời mã giảm giá**: `tồn tại` → `bị xóa` (admin DELETE) (C1). `is_active` không điều khiển được qua API.
3. **Phiên/Token của user**: `hợp lệ` → `user bị xóa` (hidden state, SEC-02).
4. **Hết hạn** (C2): hằng theo mã (không đổi trong lúc chạy).

## (2) State model — bộ đếm lượt dùng (max = M)

```
        apply OK (n<M)         apply OK (n<M)                 apply OK (n=M-1)
 [n=0] ───────────────▶ [n=1] ───────────────▶ … ──────────────────────────▶ [n=M "hết lượt"]
   ▲  apply lỗi (C1/C2/C3/C4/body) → ở nguyên     apply bất kỳ khi n=M → 4xx, ở nguyên [n=M]
```

### Bảng chuyển (theo H1)

| Trạng thái | Sự kiện | Kết quả mong đợi | Trạng thái sau | Hợp lệ? | Test |
|---|---|---|---|---|---|
| n=0 (M=1) | apply hợp lệ | 200 + giảm giá | n=1 | ✔ | S01 |
| n=1=M | apply hợp lệ | 4xx (C5) | n=1 | ✘ (phải từ chối) | S01 |
| n=0 (M=2) | apply hợp lệ | 200 | n=1 | ✔ | S02 |
| n=1 (M=2) | apply hợp lệ | 200 | n=2 | ✔ | S02 |
| n=2=M | apply | 4xx | n=2 | ✘ | S02 |
| n=0 | apply lỗi C3 (dưới ngưỡng) | 4xx | n=0 (**không tiêu lượt**) | ✘ | S03 |
| n=0 | apply lỗi, rồi apply hợp lệ | 200 | n=1 | ✔ | S03 |
| user A n=M | user B apply cùng mã | 200 | B: n=1; A: n=M | ✔ (cô lập theo user) | S04 |
| mã X n=M | cùng user apply mã Y | 200 | Y: n=1 | ✔ (cô lập theo mã) | S05 |

Vòng đời mã và phiên:

| Trạng thái | Sự kiện | Kết quả mong đợi | Test |
|---|---|---|---|
| Mã tồn tại (admin tạo) | apply hợp lệ | 200 | S06 |
| Mã tồn tại → **bị xóa** | apply | 4xx (C1) | S06 |
| User hợp lệ → **bị admin xóa** | apply bằng token cũ | 401 (Baseline/SEC-02, hidden state) | S07 |
| Mã tạo với `expired_at` quá khứ | apply | 4xx (C2) | S08 |
| Bất kỳ | apply (chỉ "tính toán") | **không** tạo đơn hàng | S09 |

## (3) Test chuỗi nhiều step

Quy ước: `admin` = đăng nhập admin seed → `{{adminToken}}`. `userN` = register mới `coupon_{{runId}}_N@test.com` → login → `{{tokenN}}`, `{{userIdN}}`. Mọi step apply dùng `total_amount=500000` nếu không ghi khác. Mã mẫu SAVE10: 500000 → `discount=50000`, `final=450000`; VIP100: `discount=100000`, `final=400000`.

| #TC | Loại / Nguồn oracle | Steps | Expected |
|---|---|---|---|
| **S01** | Spec — C5 *(theo H1)* | 1) register+login user1. 2) apply SAVE10 (M=1). 3) apply SAVE10 lần 2. | 2) 200, `final=450000`. 3) 4xx + JSON lỗi |
| **S02** | Spec — C5 *(theo H1)* | user2: apply VIP100 ×3 | 200, 200, 4xx. Cả hai lần 200 có `discount=100000` |
| **S03** | Spec — C3/C5 *(theo H1)* | user3: 1) apply SAVE10 `total=100000` (dưới ngưỡng). 2) apply SAVE10 `total=500000`. 3) apply SAVE10 lần nữa | 1) 4xx. 2) **200** (lần lỗi không tiêu lượt). 3) 4xx |
| **S04** | Spec — C5 (cô lập user) | user4a apply SAVE10 → 200; user4b apply SAVE10 → ?; user4a apply lần 2 | 4b: 200 (4a hết lượt không ảnh hưởng 4b); 4a lần 2: 4xx |
| **S05** | Spec — C5 (cô lập mã) | user5: apply SAVE10 → 200; apply SAVE10 → 4xx; apply VIP100 → ? | VIP100: 200 (`discount=100000`) |
| **S06** | Spec — C1 (vòng đời mã) | 1) admin POST `/api/admin/coupons` `{code:"TMP{{runId}}", type:"fixed", discount_value:10000, min_order_amount:0, expired_at:"2099-12-31", max_uses_per_user:1}` → lưu `couponId`. 2) user6 apply TMP → 3) admin `DELETE /api/admin/coupons/{{couponId}}`. 4) user6b apply TMP | 2) 200, `discount=10000`, `final=490000`. 4) 4xx (mã không còn). *Cần user6b khác user6 để không dính C5.* |
| **S07** | Baseline — SEC-02 (hidden state) | 1) register+login user7, lưu id. 2) admin `DELETE /api/admin/users/{{id7}}`. 3) apply SAVE10 bằng `{{token7}}` | 3) 401 hoặc 403/4xx (token của user không còn tồn tại không nên dùng được); **không** 200. *Exploratory nếu token stateless — ghi nhận* |
| **S08** | Spec — C2 | admin tạo mã `OLD{{runId}}` `expired_at:"2000-01-01"`, `min_order_amount:0` → user8 apply | 4xx (C2). *(Trùng P15/B17 ở khía cạnh C2 nhưng đi qua đường tạo mã admin; giữ 1 trong 2 khi gộp)* |
| **S09** | Spec — §5.1 "chỉ tính toán" (side-effect) | 1) user9: GET `/api/orders/my-orders` → số đơn a. 2) apply SAVE10 → 200. 3) GET my-orders → số đơn b | `b == a` (apply không tạo đơn); *(giỏ hàng cũng không đổi — kiểm thêm `GET /api/cart`)* |
| **S10** | Exploratory — concurrency | gửi **2 request apply SAVE10 đồng thời** cho user mới (M=1) | Chỉ **một** 200. Newman chạy tuần tự → case `manual: true` hoặc để JMeter; không đưa vào collection |

## (4) Decision table — phối hợp nhiều điều kiện (bổ sung cho Domain Testing)

Mỗi dòng phá ≥ 2 điều kiện. Thứ tự kiểm tra giữa các điều kiện **spec không quy định** → chỉ khẳng định "bị từ chối", không khẳng định mã lỗi nào, trừ khi có C4.

| #TC | C4 | C1 | C2 | C3 | C5 | Input | Expected | Loại |
|---|---|---|---|---|---|---|---|---|
| D01 | ✔ | ✔ | ✘ | ✘ | ✔ | `EXPIRED`, `total=50000` (< 100000) | 4xx, không giảm giá | Spec (tất cả C phải thỏa) |
| D02 | ✔ | ✘ | — | ✘ | ✔ | `NOSUCH`, `total=1` | 4xx | Spec |
| D03 | ✘ | ✘ | — | ✔ | ✔ | không token, `NOSUCH` | 401 (chưa đăng nhập là điều kiện chặn đầu tiên) | Baseline (auth trước nghiệp vụ) |
| D04 | ✘ | ✔ | ✔ | ✘ | ✔ | không token, `SAVE10`, `total=100000` | 401 | Baseline |
| D05 | ✔ | ✔ | ✔ | ✔ | ✔ | SAVE10/500000 (tất cả thỏa) | 200 | = P01 (gộp) |

## (5) Cô lập dữ liệu (quy tắc §4.6 api-techniques)

- Mọi case có đếm lượt (S01–S06, S09) dùng **user đăng ký riêng** theo `runId`; không dùng chung `test@eshop.com` để tránh phụ thuộc thứ tự chạy.
- `test@eshop.com` chỉ dùng cho case không tiêu lượt (P03…P25 trừ P01/P02, vì P01 thành công cũng có thể tiêu lượt theo H1 → **P01, P02, B02–B05, B07, B08, B10, B14, B16 cũng phải dùng user riêng**). Lưu ý này cần phản ánh ở Bước 7 (profile auth `fresh-user`).
- Reset DB về seed trước mỗi lần chạy (restart backend) để lượt dùng của mã mẫu về 0.
- Mã tạo bởi admin đặt tên theo `{{runId}}` và được xóa ở step cuối nếu có thể.

## (6) Checklist và điểm cần người duyệt

- [x] Chuyển hợp lệ ≥ 1 lần (S01, S02, S03, S06); chuyển không hợp lệ quan trọng (hết lượt, mã đã xóa, token user đã xóa).
- [x] Có chuỗi dài đi qua nhiều trạng thái (S02: 0→1→2→chặn).
- [x] Có đọc lại side-effect (S09 đọc `my-orders`; lượt dùng đọc gián tiếp bằng gọi apply lại).
- [x] Trạng thái "ẩn": user bị xóa (S07), cô lập user/mã (S04/S05), concurrency (S10).
- [ ] **H1** cần bạn xác nhận (hoặc xác nhận spec gap nếu apply không ghi lượt).
- [ ] P08 (`is_active=0`) không thực thi được qua API: bạn chọn `manual` hay bỏ?
- [ ] S07: nếu hệ thống dùng JWT stateless, token user đã xóa vẫn hợp lệ về mặt chữ ký → ghi nhận là Exploratory, không kết luận bug vi phạm spec.
- [ ] Chưa tuyên bố PASS/FAIL.
