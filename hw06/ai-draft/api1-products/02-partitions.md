# API 1 — Bước 2: Domain partitions + BVA

> Skill `api-testing` → quy trình S04 (`references/domain-testing/`). Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01-input-output.md` (đã duyệt: auth = none; Q1–Q7 xử lý theo đề xuất). Chưa chạy test — không có PASS/FAIL ở đây.
> Mã test ở bước này là mã thiết kế (`L..` listing, `D..` detail, `B..` BVA); Bước 7 sẽ đánh lại thành `API1-TCxx`.

## (1) Input/Output variables

| Biến | Input/Output | Kiểu/đơn vị | Ràng buộc và nguồn spec |
|---|---|---|---|
| `search` | Input (query, `GET /api/products`) | chuỗi, tùy chọn | Tìm sản phẩm theo tên (§3.1, FR-05); không có độ dài tối đa (Q7) |
| tham số query khác | Input | chuỗi | Không có trong spec — kỳ vọng bị bỏ qua (Exploratory) |
| `id` | Input (path, `GET /api/products/:id`) | số nguyên | Id sản phẩm (§3.2); miền tồn tại = `[1, N]`, **N = 5 ở trạng thái seed** (phụ thuộc dữ liệu) |
| `Authorization` | Input (header) | `Bearer <JWT>` | Không yêu cầu — endpoint public (§3.1–3.2, FR-12) |
| Danh sách | Output | mảng Product | Tất cả / đã lọc / rỗng |
| Chi tiết | Output | Product | Đúng `id` yêu cầu, đủ trường FR-06 |
| Lỗi | Output | JSON lỗi | 404 không tìm thấy, 400 sai định dạng (Baseline, slide 24) |

## (2) Equivalence Classes

### `GET /api/products`

| STT | Input/Output | Equivalence Class | Valid/Invalid |
|---|---|---|---|
| EC1 | `search` | không gửi `search` | Valid |
| EC2 | `search` | chuỗi con thực sự của tên (khớp một phần), đúng hoa/thường, khớp đúng 1 sản phẩm | Valid |
| EC3 | `search` | trùng **toàn bộ** tên một sản phẩm | Valid |
| EC4 | `search` | khớp tên nhưng **khác hoa/thường** (Q2 — Exploratory) | Valid |
| EC5 | `search` | không khớp tên sản phẩm nào | Valid *(kết quả nghiệp vụ "không có kết quả", không phải input sai — guidelines §2)* |
| EC6 | `search` | chuỗi rỗng `search=` (Q3 — Exploratory) | Valid |
| EC7 | `search` | có khoảng trắng đầu/cuối quanh từ khóa khớp (Exploratory) | Valid |
| EC8 | `search` | Unicode tiếng Việt có dấu, khớp tên | Valid |
| EC9 | `search` | chứa ký tự đại diện LIKE `%` hoặc `_` — phải coi là ký tự thường (Q4, SEC-05) | Valid |
| EC10 | `search` | chứa ký tự cú pháp SQL `'` — phải coi là dữ liệu (SEC-05) | Valid |
| EC11 | `search` | chứa thẻ HTML — trả về như dữ liệu JSON (SEC-04, FR-05 "hiển thị an toàn") | Valid |
| EC12 | `search` | chuỗi con khớp **nhiều** sản phẩm (≥ 2) | Valid |
| EC13 | `search` | gửi lặp `search=a&search=b` (giá trị thành mảng — sai kiểu chuỗi) | Invalid |
| EC14 | query | tham số lạ không có trong spec (`?foo=bar`) | Valid *(bỏ qua — Exploratory)* |
| EC15 | `Authorization` | không gửi | Valid |
| EC16 | `Authorization` | token user hợp lệ | Valid |
| EC17 | `Authorization` | chuỗi token rác | Invalid *(endpoint public — Exploratory)* |
| EC18 | Output | `200` + **tất cả** sản phẩm | Valid |
| EC19 | Output | `200` + danh sách lọc: ≥ 1 phần tử, **mọi** tên chứa từ khóa | Valid |
| EC20 | Output | `200` + mảng rỗng `[]` | Valid |
| EC21 | Output | phản hồi lỗi đầu vào: `400` + JSON, không `5xx` | Invalid |

### `GET /api/products/:id`

| STT | Input/Output | Equivalence Class | Valid/Invalid |
|---|---|---|---|
| EC22 | `id` | số nguyên, `1 ≤ id ≤ N` (tồn tại) | Valid |
| EC23 | `id` | số nguyên `≤ 0` | Invalid |
| EC24 | `id` | số nguyên `> N` (không tồn tại) | Invalid |
| EC25 | `id` | không phải số (`abc`) | Invalid |
| EC26 | `id` | số thập phân (`1.5`) | Invalid |
| EC27 | `Authorization` | không gửi | Valid |
| EC28 | `Authorization` | token user hợp lệ | Valid |
| EC29 | Output | `200` + object có `id` đúng bằng id yêu cầu, đủ trường | Valid |
| EC30 | Output | `404` + JSON lỗi (không tìm thấy) | Invalid |
| EC31 | Output | `400` (hoặc `404`) + JSON lỗi (sai định dạng) | Invalid |

**Ghi chú phân loại:**
- EC23 / EC24 là hai phía của khoảng `[1, N]` (guidelines §1: một Valid, hai Invalid). EC25 / EC26 là trục kiểu (slide-errata "slide 12": không áp khoảng cho `abc`).
- EC9–EC11 **Valid** vì yêu cầu là *xử lý an toàn* chuỗi đó, không phải từ chối (guidelines §2). Payload tấn công có chủ đích (`' OR '1'='1`, UNION…) để ở Bước 4.

## (3) Chọn test case

### Test cases providing coverage of partitions

| EC | Test đại diện | | EC | Test đại diện |
|---|---|---|---|---|
| EC1 | L01 | | EC17 | L17 |
| EC2 | L02 | | EC18 | L01 |
| EC3 | L03 | | EC19 | L02 |
| EC4 | L06 | | EC20 | L07 |
| EC5 | L07 | | EC21 | L15 |
| EC6 | L08 | | EC22 | D01 |
| EC7 | L09 | | EC23 | D02 |
| EC8 | L05 | | EC24 | D03 |
| EC9 | L10, L11 | | EC25 | D04 |
| EC10 | L12 | | EC26 | D05 |
| EC11 | L13 | | EC27 | D01 |
| EC12 | L04 | | EC28 | D06 |
| EC13 | L15 | | EC29 | D01 |
| EC14 | L16 | | EC30 | D02 |
| EC15 | L01 | | EC31 | D04 |
| EC16 | L14 | | | |

### Minimum set of test cases

Các giá trị `search` loại trừ nhau (mỗi request chỉ một giá trị) nên mỗi Valid EC của `search` cần một test riêng; các Valid EC còn lại (EC1, EC15, EC27) được gộp vào test khác. Mỗi test Invalid chỉ sai **một** điều kiện.

| #TC | Loại / Nguồn oracle | Partitions | Request | Expected Output |
|---|---|---|---|---|
| L01 | Spec — §3.1, FR-05 "tất cả sản phẩm" | EC1, EC15, EC18 | `GET /api/products` | 200; mảng 5 phần tử (seed); schema Product trên mọi phần tử |
| L02 | Baseline — "tìm theo tên" = chứa từ khóa (Q1) | EC2, EC15, EC19 | `?search=Galaxy` | 200; đúng 1 phần tử; tên chứa `Galaxy` |
| L03 | Spec — §3.1 tìm theo tên | EC3, EC19 | `?search=MacBook Pro M3` | 200; đúng 1 phần tử; `name` = `MacBook Pro M3` |
| L04 | Baseline — Q1 | EC12, EC19 | `?search=Pro` | 200; đúng 3 phần tử (iPhone 15 **Pro** Max, MacBook **Pro** M3, AirPods **Pro** 2); mọi tên chứa `Pro` |
| L05 | Spec — FR-05 | EC8, EC19 | `?search=phím` | 200; đúng 1 phần tử; tên chứa `phím` |
| L06 | Exploratory — Q2 | EC4, EC19 | `?search=iphone` | 200; ≥ 1 phần tử; mọi tên chứa `iphone` (không phân biệt hoa/thường) |
| L07 | Spec — FR-05 empty state | EC5, EC20 | `?search=Nokia` | 200; `[]` |
| L08 | Exploratory — Q3 | EC6, EC18 | `?search=` | 200; 5 phần tử (như không lọc) |
| L09 | Exploratory — trim | EC7, EC19 | `?search=%20%20MacBook` | 200; 1 phần tử `MacBook Pro M3` |
| L10 | Spec — SEC-05 (Q4) | EC9, EC20 | `?search=%` (encode `%25`) | 200; `[]` — không tên nào chứa ký tự `%` |
| L11 | Spec — SEC-05 (Q4) | EC9, EC20 | `?search=_` | 200; `[]` — không tên nào chứa ký tự `_` |
| L12 | Spec — SEC-05 | EC10, EC20 | `?search='` | 200; `[]`; body không chứa thông báo lỗi SQL |
| L13 | Spec — SEC-04, FR-05 | EC11, EC20 | `?search=<b>iPhone</b>` | 200; `Content-Type` JSON; `[]` |
| L14 | Baseline — endpoint public, token không làm đổi kết quả | EC16, EC18 | `GET /api/products` + token user | 200; 5 phần tử |
| L15 | Baseline — slide 22/24 | EC13, EC21 | `?search=a&search=b` | 200 hoặc 400; body là JSON; không `5xx` |
| L16 | Exploratory — tham số lạ bị bỏ qua | EC14, EC18 | `?foo=bar` | 200; 5 phần tử |
| L17 | Exploratory — public endpoint | EC17 | `GET /api/products` + `Bearer` rác | 200 (hoặc 401) + JSON; không `5xx` |
| D01 | Spec — §3.2, FR-06 | EC22, EC27, EC29 | `GET /api/products/1` | 200; object `id = 1`; schema Product |
| D02 | Baseline — slide 24 | EC23, EC30 | `GET /api/products/0` | 404 + JSON lỗi |
| D03 | Baseline — slide 24 | EC24, EC30 | `GET /api/products/999` | 404 + JSON lỗi |
| D04 | Baseline — slide 24 | EC25, EC31 | `GET /api/products/abc` | 400 hoặc 404 + JSON lỗi; không `5xx` |
| D05 | Baseline — slide 24 | EC26, EC31 | `GET /api/products/1.5` | 400 hoặc 404 + JSON lỗi |
| D06 | Baseline — public | EC22, EC28, EC29 | `GET /api/products/1` + token user | 200; `id = 1` |

Tối thiểu: listing có 13 Valid EC `search`/query loại trừ nhau + 2 Invalid cô lập (EC13, EC17) → 17 test; detail có 1 Valid + 4 Invalid input + 1 biến thể header → 6 test. **Tổng 23 test**; mọi EC (kể cả Output EC18–EC21, EC29–EC31) đều được phủ.

## (4) Boundary Value Test Cases

### `search` — độ dài
Spec không cho min/max độ dài (Q7) → không có LB/UB thật. Nội dung chuỗi là điều kiện không thứ tự → dùng EP (đã làm). Chỉ thêm **extreme test data** theo mẫu slide (8*, 9*); độ dài 0 đã có ở L08.

| #TC | Loại / Nguồn oracle | Điểm | Partitions | Input | Expected Output |
|---|---|---|---|---|---|
| B01 | Spec — FR-05 | `8*` độ dài 1 (extreme thấp) | EC12, EC19 | `?search=a` | 200; ≥ 1 phần tử; mọi tên chứa `a` |
| B02 | Baseline — slide 22 | `9*` độ dài 10 000 (extreme test data, **không phải** giới hạn spec) | EC5, EC20 | `?search=` + 10 000 ký tự `x` | 200; `[]`; < 2000 ms |

### `id` — khoảng `[LB, UB] = [1, N]`, N = 5 (seed), delta = 1
UB phụ thuộc dữ liệu: sau khi admin thêm/xóa sản phẩm N thay đổi → kiểm ở Bước 3 (state). Nominal = 3.

| #TC | Loại / Nguồn oracle | Điểm biên | Partitions | `id` | Expected Output |
|---|---|---|---|---|---|
| D02 | Baseline | `4` LB−1 | EC23, EC30 | 0 | 404 (đã có) |
| D01 | Spec | `3` LB / `8*` | EC22, EC29 | 1 | 200, `id = 1` (đã có) |
| B03 | Spec | `2` LB+1 | EC22, EC29 | 2 | 200, `id = 2`, schema Product |
| B04 | Spec | `1` nominal | EC22, EC29 | 3 | 200, `id = 3`, schema Product |
| B05 | Spec | `7` UB−1 | EC22, EC29 | 4 | 200, `id = 4`, schema Product |
| B06 | Spec | `6` UB | EC22, EC29 | 5 | 200, `id = 5`, schema Product |
| B07 | Baseline | `5` UB+1 | EC24, EC30 | 6 | 404 + JSON lỗi |
| B08 | Baseline | âm (phía dưới, ngoài biên) | EC23, EC30 | -1 | 404 + JSON lỗi |
| B09 | Baseline | `9*` cực trị trên (vượt số nguyên an toàn) | EC24, EC30 | 99999999999999999999 | 400 hoặc 404 + JSON lỗi; không `5xx` |

Mỗi test biên chỉ thay `id`; không gửi `Authorization` (Valid danh nghĩa).

## (5) Checklist tự kiểm tra

- [x] Mọi EC Input và Output (EC1–EC31) có test phủ.
- [x] Điều kiện có ràng buộc đều có phần bù: `id` có EC23/EC24 (hai phía) + EC25/EC26 (kiểu); `search` có EC13 (sai kiểu). Kết quả "không tìm thấy" (EC5) được phân loại Valid, không nhầm với input sai.
- [x] Mỗi Invalid test chỉ sai một điều kiện; các tham số khác ở giá trị Valid danh nghĩa.
- [x] Expected tính từ spec và dữ liệu seed (5 sản phẩm), không lấy từ kết quả chạy.
- [x] BVA `id` đủ LB−1, LB, LB+1, UB−1, UB, UB+1, nominal, 8*, 9*; ghi rõ UB phụ thuộc dữ liệu.
- [x] `search` không có LB/UB thật → chỉ extreme test data, ghi rõ không phải giới hạn spec.
- [x] Mỗi test ghi loại oracle (Spec / Baseline / Exploratory).
- [x] Không gán PASS/FAIL.

## (6) Giả định và điểm yếu cần nhắc

- **Giả định Q1:** "tìm theo tên" = tên **chứa** từ khóa. Nếu sinh viên/giảng viên hiểu là "bắt đầu bằng" thì L04, B01 đổi kỳ vọng.
- **Dữ liệu seed:** số lượng (5) và tên sản phẩm lấy từ seed để tính kỳ vọng — phải **reset DB trước khi chạy**. Các test làm thay đổi tập sản phẩm (Bước 3) dùng dữ liệu riêng.
- **Mã lỗi:** spec không nêu → 400/404 là Baseline; nhiều test chấp nhận "400 hoặc 404" để không bịa yêu cầu.
- **Schema:** suy từ body §3.3 + FR-06 (spec không có response mẫu) — chi tiết ở Bước 5. Mọi test `200` ở trên sẽ gắn schema check trên **mọi phần tử**.
- **Domain testing không phủ:** lỗi giữa miền phụ thuộc dữ liệu cụ thể (ví dụ chỉ một số bản ghi bị sai kiểu), injection có chủ đích, quan hệ giữa danh sách và chi tiết (cùng một sản phẩm phải giống nhau ở hai endpoint). Bổ sung ở Bước 3 (state), Bước 4 (security), Bước 5 (contract).
