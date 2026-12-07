# API 2 — Bước 3: State transitions

> Skill `api-testing` → `references/api-techniques.md §4`. Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01-input-output.md`, `02-partitions.md` (đã duyệt). Chưa chạy test — không có PASS/FAIL.
> Nguồn oracle: `api_specification.md` §3.3, §4, §4.1–4.4; `README.md` FR-06, FR-07, FR-08, FR-15, SEC-02.

## 1. Đối tượng có trạng thái

| Đối tượng | Trạng thái | Quan sát qua |
|---|---|---|
| **Giỏ hàng của một user** | **C0** rỗng · **C1** có ≥ 1 dòng (mỗi sản phẩm đúng một dòng — FR-07) | `GET /api/cart` bằng token của user đó |
| Phiên | token hợp lệ · đăng nhập lại (token mới, **cùng** user) | Giỏ phải gắn với **user**, không gắn với token |
| Sản phẩm nằm trong giỏ | tồn tại · đã bị admin xóa · đã đổi giá | `GET /api/products/:id` |
| Đơn hàng (để quan sát FR-08) | chưa có · vừa tạo khi checkout | `GET /api/orders/my-orders` |

Sự kiện:

| Mã | Sự kiện | Endpoint | Ai gọi |
|---|---|---|---|
| E1 | Thêm sản phẩm **chưa có** trong giỏ | `POST /api/cart` | user |
| E2 | Thêm sản phẩm **đã có** trong giỏ | `POST /api/cart` | user |
| E3 | Thêm không hợp lệ (`quantity` 0, không token…) | `POST /api/cart` | user / ẩn danh |
| E4 | Thanh toán | `POST /api/checkout` | user |
| E5 | Đăng nhập lại | `POST /api/login` | user |
| E6 | Admin xóa sản phẩm đang nằm trong giỏ | `DELETE /api/products/:id` | admin |
| E7 | Admin đổi giá sản phẩm đang nằm trong giỏ | `PUT /api/products/:id` | admin |
| R | Đọc giỏ | `GET /api/cart` | user |

## 2. State model

```
                 E1                         E1 (sản phẩm mới: +1 dòng)
   ┌────┐ ─────────────► ┌────┐ ◄──────────┐
   │ C0 │                │ C1 │ ───────────┘  E2 (cộng dồn quantity, số dòng giữ nguyên)
   └────┘ ◄───────────── └────┘ ◄──── R, E3, E5 (giữ nguyên)
     ▲  │     E4 checkout   │
     └──┘ R, E3 (giữ rỗng)  └── E6, E7: dữ liệu sản phẩm thay đổi bên dưới giỏ (spec im lặng)
```

## 3. Bảng trạng thái × sự kiện

| Từ \ Sự kiện | E1 thêm mới | E2 thêm đã có | E3 thêm sai | E4 checkout | E5 đăng nhập lại | E6 / E7 admin đổi sản phẩm | R đọc |
|---|---|---|---|---|---|---|---|
| **C0** | **→ C1**, 1 dòng (T1) | — | từ chối, vẫn **C0** (X1) | từ chối? (X4 — Exploratory) | vẫn C0 | — | `[]` |
| **C1** | **→ C1**, +1 dòng (T2) | **→ C1**, `quantity` += q, số dòng giữ nguyên (T3) | từ chối, giỏ **giống hệt** (X2) | **→ C0**, giỏ bị xóa (T4, FR-08) | giỏ **giữ nguyên** (T5) | Exploratory (H1, H2) | giữ nguyên (T6) |

Bất biến phải đúng ở mọi trạng thái:
- **I1 — Cô lập:** giỏ của user A không bao giờ chứa dòng do user B thêm (SEC-02, OWASP-API1).
- **I2 — Giá thật:** đơn giá trong giỏ là giá của sản phẩm, không phải giá client gửi (Q1); thanh toán tính theo giá thật (FR-08).
- **I3 — Một sản phẩm một dòng** (FR-07).

## 4. Test case

Mỗi case dùng **user riêng** tự đăng ký (`cart_stXX_{{runId}}@test.local`) → giỏ bắt đầu ở C0, không dùng chung với case khác. Case cần admin dùng `admin@eshop.com` (seed) và sản phẩm test tự tạo (tên chứa `{{runId}}`, dọn ở cuối).

| #TC | Loại / Nguồn | Chuyển | Các step | Expected Output |
|---|---|---|---|---|
| ST01 | Spec — §4.1–4.2 | T1 C0→C1 | 1. `GET` · 2. `POST {id:1, quantity:1}` · 3. `GET` | 1: `[]` · 3: đúng 1 dòng `id = 1`, `quantity = 1`, `price = 30000000` |
| ST02 | Spec — FR-07 | T2 | 1. `POST id 1` · 2. `POST id 4` · 3. `GET` | 3: đúng 2 dòng (id 1, id 4) |
| ST03 | Spec — FR-07 (1-switch) | T3 ×3 | `POST {id:2, quantity:1}` ba lần · `GET` | **một** dòng `id = 2`, `quantity = 3` |
| ST04 | Spec — FR-07 + Q1 | T3 + I2 | 1. `POST {id:3, quantity:1, price:45000000}` · 2. `POST {id:3, quantity:2, price:1, name:"HACKED"}` · 3. `GET` | một dòng `id = 3`, `quantity = 3`, `price = 45000000`, `name` = tên thật |
| ST05 | Spec — SEC-02, OWASP-API1 | I1 (2 user) | 1. A `POST id 2` · 2. B `GET` · 3. B `POST id 3` · 4. A `GET` | 2: `[]` · 4: A chỉ có dòng `id = 2`, **không** có `id = 3` |
| ST06 | Baseline — giỏ gắn với user | T5 | 1. `POST id 5` · 2. đăng nhập lại → token mới · 3. `GET` bằng token mới | 3: vẫn có dòng `id = 5` |
| ST07 | Spec — FR-06 | X1 C0→C0 | 1. `POST {id:1, quantity:0}` · 2. `GET` | 1: `400` · 2: `[]` |
| ST08 | Spec — SEC-02 | X2 (đọc lại) | 1. `POST id 1` (hợp lệ) · 2. `POST id 2` **không token** · 3. `GET` | 2: `401` · 3: chỉ 1 dòng `id = 1` |
| ST09 | Spec — FR-08 "sau thanh toán giỏ được xóa" | T4 C1→C0 | 1. `POST id 4, quantity 1` · 2. `POST /api/checkout {total_amount:6000000, shipping_address:"..."}` · 3. `GET` | 2: `200`/`201` · 3: `[]` |
| ST10 | Spec — FR-08 | T4 → T1 | 1. thêm id 4 · 2. checkout · 3. thêm id 5 · 4. `GET` | 4: đúng 1 dòng `id = 5` (dòng cũ không "sống lại") |
| ST11 | Spec — FR-08, Q1 | I2 qua checkout | 1. `POST {id:4, quantity:2, price:1}` · 2. checkout `{total_amount: 2, …}` · 3. `GET /api/orders/my-orders` | 3: đơn mới nhất có `total_amount = 12000000` (2 × 6 000 000 giá thật), **không** phải `2` |
| ST12 | Exploratory — spec im lặng | H1 (E6) | 1. admin tạo sản phẩm P · 2. user thêm P · 3. admin xóa P · 4. user `GET` | 4: `200` + JSON (không `5xx`); không có dòng nào trỏ tới sản phẩm **không tồn tại** mà vẫn tính tiền — ghi nhận cách SUT xử lý |
| ST13 | Exploratory — spec im lặng | H2 (E7) | 1. admin tạo P giá 100 000 · 2. user thêm P · 3. admin `PUT` P giá 200 000 · 4. user `GET` · 5. dọn | 4: `price` của dòng P là 100 000 **hoặc** 200 000 (giá cũ hoặc mới), không phải giá khác; ghi nhận SUT chọn giá nào |
| ST14 | Baseline — GET an toàn | T6 | 1. thêm id 1 · 2. `GET` (snapshot) · 3. `GET` lặp 3 lần · 4. `GET` | 4: giống hệt snapshot |
| ST15 | Exploratory | X4 C0 | 1. user mới `POST /api/checkout` khi giỏ rỗng · 2. `GET /api/orders/my-orders` | 1: `400` (không có gì để thanh toán) · 2: không có đơn nào |

**Độ phủ:** T1–T6 mỗi chuyển ≥ 1 lần; X1, X2, X4 có case; ST03 là chuỗi 1-switch (cộng dồn liên tiếp); ST10 đi C0 → C1 → C0 → C1. Ba bất biến I1 (ST05), I2 (ST04, ST11), I3 (ST03, ST04).

## 5. Cô lập dữ liệu

- 15 case dùng **15 user riêng** (auth profile riêng, có `register` + `login`) — không case nào chia giỏ với case khác hay với user `buyer` của Bước 2.
- ST05 cần **2 user** (A, B); ST06 cần đăng nhập lại cùng user → step login trong case.
- ST12, ST13 có dữ liệu admin → sản phẩm tự tạo, dọn ở step cuối (lenient 404). Không đụng 5 sản phẩm seed.
- ST09–ST11 tạo **đơn hàng** (checkout) → đơn thuộc user riêng của case, không ảnh hưởng API 1 và API 3.

## 6. Giả định và điểm cần duyệt

- **Checkout (§4.3) nằm ngoài API 2**, nhưng FR-08 "sau thanh toán giỏ được xóa" là side-effect lên giỏ → dùng làm sự kiện E4. ST11 kiểm FR-08 "không nhận `total_amount` từ client" qua đơn hàng — xác nhận có muốn giữ case này trong API 2 không.
- **Body checkout**: theo §4.3 (`total_amount`, `shipping_address`); mã thành công `200`/`201` (Baseline).
- **`GET /api/orders/my-orders`** (§4.4) không có response mẫu → ST11 giả định mỗi đơn có field `total_amount` (cùng tên với body checkout) và lấy đơn có `id` lớn nhất làm đơn mới nhất.
- **ST12, ST13** là Exploratory: spec không nói giỏ xử lý thế nào khi sản phẩm bị xóa/đổi giá; chỉ FAIL khi `5xx` hoặc giá không thuộc {cũ, mới}.
- **Không kiểm được**: giỏ có mất khi server khởi động lại (Q8) — mỗi lần chạy đã reset DB; hai request thêm cùng lúc (Newman chạy tuần tự).
- Bước 3 thêm **15 case**; tổng sau Bước 2–3 khoảng **54 case**.
