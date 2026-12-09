# API Coupon — Bước 2: Domain partitions + BVA (POST /api/apply-coupon, FR-09)

> Skill `api-testing` → quy trình S04. Bản nháp AI, **người học duyệt**. Chưa chạy test — không có PASS/FAIL.
> Đầu vào: `01-input-output.md` (đã duyệt: auth = Bearer JWT theo C4; 4 câu hỏi mở được xử lý bằng giả định ở mục (6)).
> Mã test thiết kế: `P..` (EP), `B..` (BVA). Bước 7 sẽ đánh lại thành `COUPON-TCxx`.
> Nhãn: **Spec** = trích được FR-09/SEC; **Baseline** = chuẩn HTTP chung; **Exploratory** = giả thuyết, spec im lặng.

## (1) Input/Output variables

| Biến | Input/Output | Kiểu/đơn vị | Ràng buộc và nguồn spec |
|---|---|---|---|
| `Authorization` | Input (header) | `Bearer <JWT>` | JWT hợp lệ (C4, SEC-02) |
| Body | Input | JSON object | spec §5.1 |
| `code` | Input (body) | string | Tồn tại và `is_active=1` (C1). Mẫu: SAVE10, BIGBUY, VIP100, EXPIRED |
| `total_amount` | Input (body) | số nguyên VND | `>= min_order_amount` của mã (C3, biên **bao gồm**). Không có UB |
| `user_id` | Input (body) | số nguyên | Id user dùng để đếm lượt (C5) |
| `expired_at` (của mã) | Input (trạng thái) | ngày | Ngày hiện tại phải **trước** `expired_at` (C2) |
| Số lượt đã dùng (user, mã) | Input (trạng thái) | số nguyên ≥ 0 | `đã_dùng < max_uses_per_user` (C5) |
| `type`, `discount_value` | Input (trạng thái) | percent/fixed, số | Quyết định công thức |
| `discount_amount` | Output | số | percent: `total × value / 100`; fixed: `value` |
| `final_amount` | Output | số | `total − discount_amount` |
| Lỗi | Output | JSON lỗi + 4xx | 401 (C4); C1/C2/C3/C5 → 4xx (spec không nêu mã) |

Ngưỡng/lượt theo mã (README FR-09): SAVE10 = percent 10, min 300,000, 1 lượt · BIGBUY = fixed 50,000, min 500,000, 1 lượt · VIP100 = fixed 100,000, min 300,000, 2 lượt · EXPIRED = percent 20, min 100,000, hết hạn 2020-01-01.

## (2) Equivalence Classes

| STT | Input/Output | Equivalence Class | Valid/Invalid |
|---|---|---|---|
| EC1 | `Authorization` | JWT user hợp lệ | Valid |
| EC2 | `Authorization` | không gửi | Invalid |
| EC3 | `Authorization` | chuỗi token rác | Invalid |
| EC4 | Body | JSON object đúng | Valid |
| EC5 | Body | không phải JSON / sai Content-Type | Invalid |
| EC6 | Body | object rỗng `{}` | Invalid |
| EC7 | `code` | mã tồn tại, `is_active=1` (SAVE10…) | Valid |
| EC8 | `code` | mã không tồn tại (`NOSUCH`) | Invalid |
| EC9 | `code` | mã tồn tại nhưng `is_active=0` | Invalid |
| EC10 | `code` | thiếu | Invalid |
| EC11 | `code` | chuỗi rỗng `""` | Invalid |
| EC12 | `code` | chỉ khoảng trắng | Invalid |
| EC13 | `code` | `null` | Invalid |
| EC14 | `code` | sai kiểu (số `123`) | Invalid |
| EC15 | `code` | sai hoa/thường (`save10`) | Invalid *(Exploratory: spec không nói phân biệt hoa/thường)* |
| EC16 | `expired_at` | còn hạn (hôm nay < expired_at) | Valid |
| EC17 | `expired_at` | đã hết hạn (EXPIRED) | Invalid |
| EC18 | `total_amount` | số nguyên `>= min_order_amount` của mã | Valid |
| EC19 | `total_amount` | số nguyên `< min_order_amount` (và ≥ 0) | Invalid |
| EC20 | `total_amount` | thiếu | Invalid |
| EC21 | `total_amount` | `null` | Invalid |
| EC22 | `total_amount` | chuỗi số `"500000"` | Invalid *(Exploratory: ép kiểu hoặc 400, phải nhất quán)* |
| EC23 | `total_amount` | số thập phân `500000.5` | Invalid *(Exploratory)* |
| EC24 | `total_amount` | số âm | Invalid |
| EC25 | `total_amount` | `0` | Invalid *(dưới mọi ngưỡng; thuộc EC19 nhưng tách vì đặc biệt)* |
| EC26 | `user_id` | số nguyên của user đang đăng nhập | Valid |
| EC27 | `user_id` | thiếu | Invalid *(Exploratory: spec §5.1 liệt kê trong body nhưng không nói bắt buộc)* |
| EC28 | `user_id` | `null` / chuỗi / không tồn tại | Invalid *(Exploratory)* |
| EC29 | Lượt dùng | `đã_dùng < max_uses_per_user` | Valid |
| EC30 | Lượt dùng | `đã_dùng >= max_uses_per_user` | Invalid |
| EC31 | Output (percent) | `discount = total×value/100`, `final = total − discount` | Valid |
| EC32 | Output (fixed) | `discount = value`, `final = total − value` | Valid |
| EC33 | Output (lỗi) | 4xx + JSON lỗi, không trả giảm giá | Valid (phản hồi đúng cho input Invalid) |

C1–C5 độc lập; mỗi Invalid test chỉ phá **một** điều kiện, các điều kiện còn lại Valid. Riêng C3 theo ngưỡng của từng mã nên Valid/Invalid của `total_amount` phụ thuộc `code`.

## (3) Chọn test case

### Test cases providing coverage of partitions

| EC | Test đại diện |
|---|---|
| EC1, EC4, EC7, EC16, EC18, EC26, EC29, EC31 | P01 |
| EC32 | P02 |
| EC2 | P03 |
| EC3 | P04 |
| EC5 | P05 |
| EC6 | P06 |
| EC8 | P07 |
| EC9 | P08 |
| EC10 | P09 |
| EC11 | P10 |
| EC12 | P11 |
| EC13 | P12 |
| EC14 | P13 |
| EC15 | P14 |
| EC17 | P15 |
| EC19 | P16 |
| EC20 | P17 |
| EC21 | P18 |
| EC22 | P19 |
| EC23 | P20 |
| EC24 | P21 |
| EC25 | P22 |
| EC27 | P23 |
| EC28 | P24 |
| EC30 | P25 |
| EC33 | mọi test Invalid ở trên (kiểm status 4xx + JSON lỗi) |

### Minimum set of test cases

`user` = tài khoản seed, đã đăng nhập (token hợp lệ), chưa dùng mã nào. Giá trị Valid danh nghĩa: `code=SAVE10`, `total_amount=500000`, `user_id=<id của user>`. Mỗi dòng chỉ đổi **một** thứ so với danh nghĩa (trừ P02, P15, P16 vì phụ thuộc mã).

| #TC | Loại / Nguồn oracle | Partitions | Input (đổi so với danh nghĩa) | Expected Output |
|---|---|---|---|---|
| P01 | Spec — FR-09 công thức percent | EC1,4,7,16,18,26,29,31 | danh nghĩa | 200; `discount_amount=50000`; `final_amount=450000` |
| P02 | Spec — FR-09 công thức fixed | EC32 (+EC7,18) | `code=BIGBUY`, `total=500000` | 200; `discount_amount=50000`; `final_amount=450000` |
| P03 | Spec — C4, SEC-02 | EC2 | không gửi `Authorization` | 401, JSON lỗi |
| P04 | Spec — C4, SEC-02 | EC3 | `Authorization: Bearer abc.def.ghi` | 401, JSON lỗi |
| P05 | Baseline — JSON hợp lệ | EC5 | body `code=SAVE10&total_amount=500000`, `Content-Type: text/plain` | 400; không 500, không stack trace |
| P06 | Baseline | EC6 | body `{}` | 4xx (400 mong đợi); không 500 |
| P07 | Spec — C1 | EC8 | `code=NOSUCH` | 4xx (400/404), JSON lỗi, không có `final_amount` giảm |
| P08 | Spec — C1 (`is_active=1`) | EC9 | mã được admin tạo rồi vô hiệu (`is_active=0`) — *phụ thuộc cách tạo, xem (6)* | 4xx, JSON lỗi |
| P09 | Spec — C1 / Baseline | EC10 | thiếu `code` | 4xx (400 mong đợi) |
| P10 | Baseline | EC11 | `code=""` | 4xx |
| P11 | Baseline | EC12 | `code="   "` | 4xx |
| P12 | Baseline | EC13 | `code=null` | 4xx |
| P13 | Baseline | EC14 | `code=123` (số) | 4xx; không 500 |
| P14 | Exploratory | EC15 | `code="save10"` | 4xx *hoặc* 200 như SAVE10 — ghi nhận hành vi, nhất quán |
| P15 | Spec — C2 | EC17 | `code=EXPIRED`, `total=200000` (≥ min 100000) | 4xx, JSON lỗi |
| P16 | Spec — C3 | EC19 | `code=SAVE10`, `total=100000` (< 300000) | 4xx, JSON lỗi |
| P17 | Baseline | EC20 | thiếu `total_amount` | 4xx (400 mong đợi) |
| P18 | Baseline | EC21 | `total_amount=null` | 4xx |
| P19 | Exploratory | EC22 | `total_amount="500000"` | 4xx *hoặc* kết quả như P01 — nhất quán, không 500 |
| P20 | Exploratory | EC23 | `total_amount=500000.5` | không 500; nếu 200 thì `final = total − discount` |
| P21 | Baseline | EC24 | `total_amount=-500000` | 4xx; không trả `final_amount` âm hợp lệ |
| P22 | Spec — C3 (0 < mọi ngưỡng) | EC25 | `total_amount=0` | 4xx |
| P23 | Exploratory | EC27 | thiếu `user_id` | không 500; ghi nhận (4xx hoặc 200 theo token) |
| P24 | Exploratory | EC28 | `user_id="abc"` | không 500, 4xx mong đợi |
| P25 | Spec — C5 | EC30 | `user_id` = user đã dùng hết lượt SAVE10 (1/1) | 4xx, JSON lỗi — *cần setup, xem (6)* |

## (4) Boundary Value Test Cases

### 4.1 `total_amount` theo ngưỡng (C3) — miền có thứ tự, LB bao gồm, không UB
- LB = `min_order_amount`; delta = 1 (VND nguyên). UB: **không có** trong spec → không bịa; `9*` là test data extreme.
- Nominal = 500000; `8*` = LB (giá trị Valid nhỏ nhất); `9*` = 1,000,000,000 (extreme, **không** phải giới hạn spec).

**SAVE10 (percent 10%, LB = 300000):**

| #TC | Loại / Nguồn | Điểm | Partitions | Input | Expected |
|---|---|---|---|---|---|
| B01 | Spec — C3 | `4` LB−1 | EC19 | `SAVE10`, `299999` | 4xx |
| B02 | Spec — C3 (biên bao gồm) | `3`=`8*` LB | EC18 | `SAVE10`, `300000` | 200; `discount=30000`; `final=270000` |
| B03 | Spec — công thức | `2` LB+1 | EC18 | `SAVE10`, `300001` | 200; `final = total − discount`, `discount ≈ 30000.1` — **làm tròn chưa xác định** nên chỉ assert quan hệ `final+discount=total` và `discount` ∈ [30000, 30001] |
| B04 | Spec | `1` nominal | EC18 | `SAVE10`, `500000` | trùng P01 (gộp) |
| B05 | Exploratory — extreme | `9*` | EC18 | `SAVE10`, `1000000000` | 200; `discount=100000000`; `final=900000000` |
| — | — | `5,6,7` UB±1 | — | N/A: không có UB trong spec | — |

**BIGBUY (fixed 50,000, LB = 500000):**

| #TC | Loại / Nguồn | Điểm | Input | Expected |
|---|---|---|---|---|
| B06 | Spec — C3 | LB−1 | `BIGBUY`, `499999` | 4xx |
| B07 | Spec — C3 | LB = `8*` | `BIGBUY`, `500000` | 200; `discount=50000`; `final=450000` (gộp P02) |
| B08 | Spec | LB+1 | `BIGBUY`, `500001` | 200; `discount=50000`; `final=450001` |

**VIP100 (fixed 100,000, LB = 300000):**

| #TC | Loại / Nguồn | Điểm | Input | Expected |
|---|---|---|---|---|
| B09 | Spec — C3 | LB−1 | `VIP100`, `299999` | 4xx |
| B10 | Spec — C3 | LB | `VIP100`, `300000` | 200; `discount=100000`; `final=200000` |

**Giá trị 0 và âm** đã có P22 (`0`) và P21 (`-500000`); thêm biên `-1`: **B11** (Baseline) `SAVE10`, `-1` → 4xx.

### 4.2 Số lượt dùng (C5) — rời rạc, biên quanh `max_uses_per_user`

Phụ thuộc cách đếm lượt (xem (6)). Mỗi dòng dùng user riêng đã được setup đúng số lượt.

| #TC | Loại / Nguồn | Điểm | Mã / đã dùng | Expected |
|---|---|---|---|---|
| B12 | Spec — C5 | UB−1 (0/1) | SAVE10, đã dùng 0 (max 1) | 200 (gộp P01) |
| B13 | Spec — C5 | UB (1/1) | SAVE10, đã dùng 1 | 4xx (gộp P25) |
| B14 | Spec — C5 | UB−1 (1/2) | VIP100, đã dùng 1 (max 2) | 200 |
| B15 | Spec — C5 | UB (2/2) | VIP100, đã dùng 2 | 4xx |

### 4.3 Hạn dùng (C2) — biên ngày
Cần tạo mã qua admin (FR-17) với `expired_at` tương đối so với ngày chạy; spec không nói kiểu ngày hay giờ.

| #TC | Loại / Nguồn | Điểm | `expired_at` | Expected |
|---|---|---|---|---|
| B16 | Spec — C2 | còn hạn (+1 ngày) | ngày mai | 200 |
| B17 | Spec — C2 | hết hạn (−1 ngày) | hôm qua | 4xx |
| B18 | Exploratory | đúng biên | hôm nay | "hiện tại **trước** `expired_at`" → hôm nay=expired_at thì không còn hạn nếu so ngày; **ghi nhận** hành vi, chưa kết luận bug |
| — | — | đã có | `EXPIRED` (2020-01-01) | = P15 |

### 4.4 `code` (độ dài) — Extreme test data
| #TC | Loại | Input | Expected |
|---|---|---|---|
| B19 | Baseline/extreme | `code` = 1 ký tự `"A"` | 4xx (mã không tồn tại), không 500 |
| B20 | Baseline/extreme | `code` = 10,000 ký tự `A` | 4xx, không 500, không treo (≤ 2000 ms) |

BVA không áp dụng cho `user_id`, `code` theo giá trị (tập rời rạc không thứ tự).

## (5) Checklist tự kiểm tra

- [x] Mọi EC khả thi được phủ; EC33 phủ qua các test Invalid.
- [x] Mỗi Invalid test chỉ phá một điều kiện (P15 dùng total 200000 ≥ min 100000; P16 dùng mã còn hạn; P25 dùng total hợp lệ).
- [x] Biên C3 bao gồm (≥) theo spec: có LB−1 / LB / LB+1 cho 3 mã.
- [x] `8*` = LB; `9*` = 1,000,000,000 ghi rõ là extreme, không phải giới hạn spec.
- [x] Expected Output tính từ công thức spec, không từ kết quả chạy.
- [ ] B03: làm tròn percent chưa xác định → chỉ assert quan hệ.
- [ ] Chưa tuyên bố PASS/FAIL.

## (6) Giả định và điểm cần người duyệt

1. **Auth = Bearer JWT** (C4), dùng token user seed. Spec §5.1 không ghi header → P03/P04 là Spec theo C4 + SEC-02, nhưng nếu endpoint thực tế không yêu cầu token thì đây là chỗ lệch giữa API spec và FR-09.
2. **Lượt dùng (C5):** spec không nói `apply-coupon` có ghi lượt hay chỉ checkout ghi. Giả định tạm: lượt chỉ được ghi khi **checkout thành công có mã** → P25/B13–B15 cần setup bằng chuỗi (đăng ký user mới → add cart → checkout với mã), chuyển sang **Bước 3 (state)**. Nếu thực tế apply-coupon cũng tăng lượt thì P01/B02… phải dùng user riêng mỗi case. Đề xuất mặc định an toàn: **mỗi case 200 dùng user riêng** (register `..._{{runId}}`).
3. **`is_active=0` (P08):** seed không có mã bị vô hiệu → cần admin tạo qua `POST /api/coupons` (FR-17); spec không nêu field `is_active` khi tạo. Nếu không tạo được, ghi P08 `chưa thể thực thi`.
4. **`user_id` vs token:** giả định `user_id` phải là user đang đăng nhập; case user A gửi `user_id` của B để Bước 4 (BOLA) xử lý, **không** đặt ở đây.
5. **Làm tròn percent, ngày vs giờ, hoa/thường, trim, thứ tự validation** (khi vi phạm nhiều điều kiện cùng lúc) đều `chưa xác định` → chỉ Exploratory.
6. Domain Testing không bắt tổ hợp nhiều điều kiện cùng lúc (ví dụ hết hạn **và** dưới ngưỡng) → nên bổ sung decision table ở Bước 3/7; không làm ở bước này.
