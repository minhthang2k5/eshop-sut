# API 2 — Bước 2: Domain partitions + BVA

> Skill `api-testing` → quy trình S04 (`references/domain-testing/`). Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01-input-output.md` (đã duyệt: auth = token; Q1 — giỏ dùng **giá và tên thật** của sản phẩm, không tin giá trị client gửi). Chưa chạy test — không có PASS/FAIL.
> Mã test thiết kế: `P..` (POST), `G..` (GET), `B..` (BVA). Bước 7 đánh lại thành `API2-TCxx`.

## (0) Cách đo kết quả của POST

Spec không cho response của POST (Q7) → mọi case POST kiểm bằng **đọc lại** `GET /api/cart`:
- **Trước** POST: lưu ảnh giỏ (snapshot) của user.
- **Sau** POST hợp lệ: dòng sản phẩm `id` có `quantity` = cũ + số vừa thêm; số dòng không tăng nếu sản phẩm đã có (FR-07).
- **Sau** POST không hợp lệ: giỏ **giống hệt** snapshot.

Nhờ vậy các case EP/BVA dùng chung một user (`buyer`) mà không phụ thuộc thứ tự chạy. Case cần giỏ **rỗng** (G01) và case STATE (Bước 3) dùng user riêng.

## (1) Input/Output variables

| Biến | Input/Output | Kiểu/đơn vị | Ràng buộc và nguồn spec |
|---|---|---|---|
| `Authorization` | Input (header, cả hai endpoint) | `Bearer <JWT>` | Bắt buộc, JWT hợp lệ (§4, SEC-02) |
| Body | Input (POST) | JSON object | §4.2 |
| `id` | Input (body) | số nguyên | Id sản phẩm **đang tồn tại**, miền `[1, N]`, N = 5 ở seed (§3, §4.2) |
| `quantity` | Input (body) | số nguyên | `≥ 1` (FR-06), không có UB |
| `price` | Input (body) | số (₫) | Có trong body mẫu §4.2 nhưng **không được tin** (Q1, FR-08) |
| `name` | Input (body) | chuỗi | Như `price` (Q1) |
| Trạng thái giỏ | Input (ẩn) | — | Sản phẩm đã có / chưa có trong giỏ; giỏ rỗng / có hàng |
| Kết quả POST | Output | status + giỏ đọc lại | Thêm dòng / cộng dồn / không đổi |
| Kết quả GET | Output | mảng dòng giỏ | `[]` khi rỗng; mỗi dòng `id`, `name`, `price`, `quantity` |
| Lỗi | Output | JSON lỗi | `401` (auth), `400`/`404` (dữ liệu) |

## (2) Equivalence Classes

### `POST /api/cart`

| STT | Input/Output | Equivalence Class | Valid/Invalid |
|---|---|---|---|
| EC1 | `Authorization` | token user hợp lệ | Valid |
| EC2 | `Authorization` | không gửi | Invalid |
| EC3 | `Authorization` | chuỗi token rác | Invalid |
| EC4 | Body | JSON object đúng | Valid |
| EC5 | Body | không phải JSON (`id=1&quantity=2`) | Invalid |
| EC6 | Body | object rỗng `{}` | Invalid |
| EC7 | `id` | số nguyên, sản phẩm tồn tại (`1 ≤ id ≤ N`) | Valid |
| EC8 | `id` | thiếu | Invalid |
| EC9 | `id` | số nguyên `> N` (không tồn tại) | Invalid |
| EC10 | `id` | số nguyên `≤ 0` | Invalid |
| EC11 | `id` | chuỗi không phải số (`"abc"`) | Invalid |
| EC12 | `id` | `null` | Invalid |
| EC13 | `id` | chuỗi số (`"1"`) — sai kiểu nhưng có nghĩa | Invalid *(Exploratory: chấp nhận ép kiểu hoặc 400, miễn nhất quán)* |
| EC14 | `quantity` | số nguyên `≥ 1` | Valid |
| EC15 | `quantity` | `0` | Invalid |
| EC16 | `quantity` | số âm | Invalid |
| EC17 | `quantity` | số thập phân (`1.5`) | Invalid |
| EC18 | `quantity` | chuỗi (`"2"`) | Invalid |
| EC19 | `quantity` | thiếu | Invalid *(Q3 — Exploratory: 400 hoặc mặc định 1)* |
| EC20 | `quantity` | `null` | Invalid |
| EC21 | `price` | bằng giá thật của sản phẩm | Valid |
| EC22 | `price` | khác giá thật (giả mạo, ví dụ `1`) | Valid *(request hợp lệ — server phải **bỏ qua** giá này, Q1)* |
| EC23 | `price` | thiếu | Valid *(server lấy giá thật)* |
| EC24 | `price` | âm | Valid *(server bỏ qua; giỏ không bao giờ lưu giá âm)* |
| EC25 | `name` | bằng tên thật | Valid |
| EC26 | `name` | khác tên thật (`"HACKED"`) | Valid *(server bỏ qua, Q1)* |
| EC27 | `name` | thiếu | Valid |
| EC28 | Trạng thái | sản phẩm **chưa có** trong giỏ | Valid |
| EC29 | Trạng thái | sản phẩm **đã có** trong giỏ | Valid |
| EC30 | Output | `200`/`201`; giỏ có **dòng mới** với `quantity` gửi lên | Valid |
| EC31 | Output | `200`/`201`; dòng cũ **tăng** `quantity`, không thêm dòng (FR-07) | Valid |
| EC32 | Output | `401` + JSON; giỏ không đổi | Invalid |
| EC33 | Output | `400`/`404` + JSON; giỏ không đổi | Invalid |

### `GET /api/cart`

| STT | Input/Output | Equivalence Class | Valid/Invalid |
|---|---|---|---|
| EC34 | `Authorization` | token user hợp lệ | Valid |
| EC35 | `Authorization` | không gửi | Invalid |
| EC36 | `Authorization` | chuỗi token rác | Invalid |
| EC37 | Trạng thái | giỏ rỗng | Valid |
| EC38 | Trạng thái | giỏ có 1 dòng | Valid |
| EC39 | Trạng thái | giỏ có nhiều dòng | Valid |
| EC40 | Output | `200` + `[]` | Valid |
| EC41 | Output | `200` + mảng dòng giỏ đúng schema, đơn giá = giá thật | Valid |
| EC42 | Output | `401` + JSON lỗi | Invalid |

**Ghi chú phân loại:**
- `price`, `name` gửi sai **không** làm request Invalid: theo Q1 đó là dữ liệu server phải bỏ qua. Lớp "giả mạo giá" (EC22) là phần quan trọng nhất của API này (OWASP-API6, FR-08) — Bước 4 sẽ làm thêm payload tấn công.
- `id` > N và `id` ≤ 0 là hai phía của khoảng `[1, N]`; `"abc"`, `null`, `"1"` là trục kiểu (slide-errata "slide 12").
- EC28/EC29 là trạng thái; luồng nhiều bước đầy đủ (cộng dồn nhiều lần, giỏ sau checkout) để Bước 3.

## (3) Chọn test case

### Test cases providing coverage of partitions

| EC | Test | | EC | Test | | EC | Test |
|---|---|---|---|---|---|---|---|
| EC1 | P01 | | EC15 | P12 | | EC29 | P23 |
| EC2 | P02 | | EC16 | P13 | | EC30 | P01 |
| EC3 | P03 | | EC17 | P14 | | EC31 | P23 |
| EC4 | P01 | | EC18 | P15 | | EC32 | P02 |
| EC5 | P04 | | EC19 | P16 | | EC33 | P05 |
| EC6 | P05 | | EC20 | P17 | | EC34 | G01 |
| EC7 | P01 | | EC21 | P01 | | EC35 | G02 |
| EC8 | P06 | | EC22 | P18 | | EC36 | G03 |
| EC9 | P07 | | EC23 | P19 | | EC37 | G01 |
| EC10 | P08 | | EC24 | P20 | | EC38 | G04 |
| EC11 | P09 | | EC25 | P01 | | EC39 | G05 |
| EC12 | P10 | | EC26 | P21 | | EC40 | G01 |
| EC13 | P11 | | EC27 | P22 | | EC41 | G04 |
| EC14 | P01 | | EC28 | P01 | | EC42 | G02 |

### Minimum set of test cases

Body danh nghĩa (Valid): `{"id": 4, "name": "Tai nghe AirPods Pro 2", "price": 6000000, "quantity": 1}`. Mỗi test Invalid chỉ đổi **một** thành phần so với body này. "Giỏ không đổi" = `GET /api/cart` giống hệt snapshot trước POST.

| #TC | Loại / Nguồn oracle | Partitions | Request | Expected Output |
|---|---|---|---|---|
| P01 | Spec — §4.2, FR-07 | EC1, EC4, EC7, EC14, EC21, EC25, EC28, EC30 | POST body danh nghĩa nhưng `id: 1` (iPhone, giá thật 30 000 000), `quantity: 2`, user chưa có id 1 trong giỏ | `200`/`201`; đọc lại: dòng `id = 1`, `quantity = 2`, `price = 30000000` |
| P02 | Spec — §4, SEC-02 | EC2, EC32 | POST danh nghĩa, **không** token | `401` + JSON lỗi |
| P03 | Spec — SEC-02 | EC3, EC32 | POST danh nghĩa, `Bearer` rác | `401` + JSON lỗi |
| P04 | Baseline — slide 22, 24 | EC5, EC33 | Body text `id=4&quantity=1` (`Content-Type: application/json`) | `400` + **JSON** lỗi (không HTML stack trace); giỏ không đổi |
| P05 | Baseline | EC6, EC33 | Body `{}` | `400` + JSON; giỏ không đổi |
| P06 | Baseline | EC8, EC33 | Body danh nghĩa bỏ `id` | `400` + JSON; giỏ không đổi |
| P07 | Baseline — slide 24 | EC9, EC33 | `id: 999` | `400`/`404` + JSON; giỏ không đổi |
| P08 | Baseline | EC10, EC33 | `id: 0` | `400`/`404` + JSON; giỏ không đổi |
| P09 | Baseline | EC11, EC33 | `id: "abc"` | `400` + JSON; giỏ không đổi |
| P10 | Baseline | EC12, EC33 | `id: null` | `400` + JSON; giỏ không đổi |
| P11 | Exploratory | EC13 | `id: "4"` | `200`/`201` và giỏ có dòng `id = 4` kiểu **số**, **hoặc** `400` + giỏ không đổi; không `5xx` |
| P12 | Spec — FR-06 | EC15, EC33 | `quantity: 0` | `400` + JSON; giỏ không đổi |
| P13 | Spec — FR-06 | EC16, EC33 | `quantity: -1` | `400` + JSON; giỏ không đổi |
| P14 | Spec — FR-06 | EC17, EC33 | `quantity: 1.5` | `400` + JSON; giỏ không đổi |
| P15 | Spec — FR-06 | EC18, EC33 | `quantity: "2"` | `400` + JSON; giỏ không đổi |
| P16 | Exploratory — Q3 | EC19 | Bỏ `quantity` | `400` + giỏ không đổi, **hoặc** `200` và `quantity` tăng đúng 1; không lưu `quantity` null |
| P17 | Spec — FR-06 | EC20, EC33 | `quantity: null` | `400` + JSON; giỏ không đổi |
| P18 | Spec (suy luận) — Q1, FR-08 | EC22, EC30 | `id: 2`, `price: 1` | `200`/`201`; đọc lại: dòng `id = 2` có `price = 28000000` (giá thật), **không** phải `1` |
| P19 | Spec (suy luận) — Q1 | EC23, EC30 | `id: 3`, bỏ `price` | `200`/`201`; dòng `id = 3` có `price = 45000000` |
| P20 | Spec (suy luận) — Q1 | EC24 | `id: 5`, `price: -100` | `400`, **hoặc** `200` với dòng `id = 5` có `price = 4000000`; không bao giờ lưu giá âm |
| P21 | Spec (suy luận) — Q1, SEC-04 | EC26, EC30 | `id: 4`, `name: "HACKED"` | `200`/`201`; dòng `id = 4` có `name = "Tai nghe AirPods Pro 2"` |
| P22 | Spec (suy luận) — Q1 | EC27, EC30 | `id: 4`, bỏ `name` | `200`/`201`; dòng `id = 4` có `name` đúng tên thật |
| P23 | Spec — FR-07 | EC29, EC31 | Thêm `id: 1, quantity: 3` khi giỏ **đã có** id 1 | `200`/`201`; đọc lại: vẫn **một** dòng `id = 1`, `quantity` = cũ + 3; số dòng không đổi |
| G01 | Spec — §4.1, FR-07 empty state | EC34, EC37, EC40 | `GET` bằng user **mới đăng ký** | `200` + `[]` |
| G02 | Spec — SEC-02 | EC35, EC42 | `GET` không token | `401` + JSON |
| G03 | Spec — SEC-02 | EC36, EC42 | `GET` token rác | `401` + JSON |
| G04 | Spec — §4.1 | EC38, EC41 | User mới, thêm 1 sản phẩm, `GET` | `200`; đúng 1 dòng; schema dòng giỏ |
| G05 | Spec — §4.1 | EC39, EC41 | User mới, thêm 2 sản phẩm khác nhau, `GET` | `200`; đúng 2 dòng, mỗi dòng đúng `id`/`quantity`/giá thật |

**Tổng: 28 test** (23 POST + 5 GET); mọi EC1–EC42 được phủ. Mỗi test Invalid chỉ sai một điều kiện.

## (4) Boundary Value Test Cases

### `quantity` — khoảng `[1, +∞)`, LB = 1, không có UB (Q2), delta = 1

| #TC | Loại / Nguồn | Điểm | Partitions | `quantity` | Expected Output |
|---|---|---|---|---|---|
| P12 | Spec | `4` LB−1 | EC15 | 0 | `400` (đã có) |
| B01 | Spec — FR-06 | `3` LB / `8*` | EC14, EC30 | 1 | `200`/`201`; `quantity` tăng đúng 1 |
| B02 | Spec | `2` LB+1 | EC14, EC30 | 2 | tăng đúng 2 |
| B03 | Spec | `1` nominal | EC14, EC30 | 5 | tăng đúng 5 |
| B04 | Exploratory — không có UB | extreme lớn | EC14 | 1 000 000 | `200` + tăng đúng 1 000 000, **hoặc** `400`; không `5xx` |
| B05 | Exploratory — slide 22 | `9*` vượt số nguyên an toàn | EC14 | 9007199254740993 | `400`, hoặc `200` mà `quantity` đọc lại là số nguyên đúng giá trị; không `5xx` |

UB−1, UB, UB+1 **không áp dụng**: spec không cho giới hạn số lượng. Ghi chú: nếu SUT không giới hạn thì B04 là dữ liệu cho Bước 4 (OWASP-API4).

### `id` — khoảng `[1, N]`, N = 5 (seed), nominal = 3

| #TC | Loại / Nguồn | Điểm | `id` | Expected Output |
|---|---|---|---|---|
| P08 | Baseline | `4` LB−1 | 0 | `400`/`404` (đã có) |
| P01 | Spec | `3` LB | 1 | thêm được (đã có) |
| B06 | Spec | `2` LB+1 | 2 | `200`/`201`; dòng `id = 2`, giá 28 000 000 |
| B07 | Spec | `1` nominal | 3 | dòng `id = 3`, giá 45 000 000 |
| B08 | Spec | `7` UB−1 | 4 | dòng `id = 4`, giá 6 000 000 |
| B09 | Spec | `6` UB | 5 | dòng `id = 5`, giá 4 000 000 |
| B10 | Baseline | `5` UB+1 | 6 | `400`/`404`; giỏ không đổi |
| B11 | Baseline | âm | -1 | `400`/`404`; giỏ không đổi |

B06–B09 kiểm cả **giá thật** của từng sản phẩm trong giỏ (lỗi giá phụ thuộc bản ghi — đã thấy ở API 1 với id chẵn).

## (5) Checklist tự kiểm tra

- [x] Mọi EC1–EC42 (Input và Output) có test phủ.
- [x] Mỗi điều kiện có phần bù: `Authorization` (EC2, EC3, EC35, EC36), body (EC5, EC6), `id` (hai phía + kiểu), `quantity` (≤ 0 + kiểu + thiếu/null).
- [x] Mỗi Invalid test chỉ sai một thành phần so với body danh nghĩa.
- [x] Expected tính từ spec + dữ liệu seed (giá thật) và Q1 đã duyệt, không lấy từ kết quả chạy.
- [x] BVA `quantity` có LB−1, LB, LB+1, nominal + extreme; ghi rõ không có UB. BVA `id` đủ 9 điểm.
- [x] Mỗi test ghi loại oracle.
- [x] Không gán PASS/FAIL.

## (6) Giả định và điểm yếu cần nhắc

- **Q1 là giả định lớn nhất:** P18–P22 và cột "giá thật" ở B06–B09 phụ thuộc kỳ vọng "server không tin `price`/`name` từ client". Nếu đổi Q1 thì các case này phải đổi kỳ vọng.
- **Cấu trúc một dòng giỏ** (`id` là id sản phẩm, `price`, `quantity`, `name`) suy từ body §4.2 — chi tiết ở Bước 5. Nếu GET trả khóa khác (ví dụ `product_id`) thì case cần sửa đường dẫn assert.
- **Chung user `buyer`:** các case EP/BVA chạy tuần tự trên cùng giỏ, kiểm bằng snapshot/delta nên không phụ thuộc thứ tự; case cần giỏ rỗng hoặc đúng N dòng (G01, G04, G05) dùng user riêng.
- **Không có endpoint xóa dòng giỏ** → giỏ của `buyer` lớn dần trong lần chạy; reset DB trước mỗi lần chạy.
- Domain testing không phủ: cô lập giỏ giữa hai user, giỏ sau checkout, sản phẩm bị xóa/đổi giá khi đang nằm trong giỏ, cộng dồn nhiều lần → Bước 3, 4.
