# API 1 — Bước 3: State transitions

> Skill `api-testing` → `references/api-techniques.md §4`. Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01-input-output.md`, `02-partitions.md` (đã duyệt). Chưa chạy test — không có PASS/FAIL.
> Nguồn oracle: `api_specification.md` §3.1–3.3, §6.3; `README.md` FR-05, FR-06, FR-12, FR-15, FR-16.

## 1. Đối tượng có trạng thái

Hai endpoint của API 1 chỉ **đọc**, nhưng kết quả đọc phụ thuộc vào trạng thái của tập sản phẩm. Tập này bị thay đổi bởi các API ghi của admin (§3.3, §6.3). Vì vậy Bước 3 kiểm: *sau mỗi lệnh ghi, hai endpoint đọc có phản ánh đúng trạng thái mới không* (đọc lại side-effect).

| Đối tượng | Trạng thái | Cách quan sát qua API 1 |
|---|---|---|
| Một sản phẩm `P` (do test tự tạo) | **S0** chưa tồn tại · **S1** tồn tại với giá trị v1 · **S2** tồn tại với giá trị v2 (đã sửa) · **S3** đã xóa | `GET /api/products/:id`, có trong `GET /api/products` không, `?search=<tên P>` |
| Tập sản phẩm | số phần tử `N` | Độ dài mảng `GET /api/products`; UB của `id` ở Bước 2 phụ thuộc `N` |

Sự kiện (event):

| Mã | Sự kiện | Endpoint | Ai gọi |
|---|---|---|---|
| E1 | Thêm sản phẩm hợp lệ | `POST /api/products` | admin |
| E2 | Sửa sản phẩm hợp lệ | `PUT /api/products/:id` | admin |
| E3 | Xóa sản phẩm | `DELETE /api/products/:id` | admin |
| E4 | Import danh sách sản phẩm | `POST /api/admin/import-products` | admin |
| E5 | Ghi với dữ liệu sai (giá `≤ 0`, FR-15) | `POST` / `PUT` | admin |
| E6 | Ghi bằng token user thường (FR-12) | `POST` / `PUT` / `DELETE` | user |
| R | Đọc (`GET` list / detail / search) | API 1 | không cần token |

## 2. State model

```
            E1 / E4                E2
   ┌────┐ ─────────► ┌────┐ ─────────────► ┌────┐
   │ S0 │            │ S1 │                │ S2 │ ◄─┐ E2 (sửa tiếp)
   └────┘            └────┘ ◄──── R ────►  └────┘ ──┘
                       │  ▲ R, E5, E6         │  ▲ R, E5, E6
                       │  └─ (giữ nguyên)     │  └─ (giữ nguyên)
                    E3 │                   E3 │
                       ▼                      ▼
                     ┌────────────────────────┐
                     │           S3           │ ◄─ E2, E3 lần 2: bị từ chối, vẫn S3
                     └────────────────────────┘
```

## 3. Bảng trạng thái × sự kiện

Ô in đậm = chuyển hợp lệ; ô "từ chối" = chuyển không hợp lệ (phải bị từ chối, trạng thái giữ nguyên).

| Từ \ Sự kiện | E1/E4 thêm | E2 sửa | E3 xóa | E5 dữ liệu sai | E6 token user | R đọc |
|---|---|---|---|---|---|---|
| **S0** | **→ S1** (T1, T4) | — (không có id) | — | từ chối, vẫn S0 (X1) | từ chối, vẫn S0 (X2) | vẫn S0: không thấy trong list/search |
| **S1** | — | **→ S2** (T2) | **→ S3** (T3) | từ chối, vẫn S1 (X3) | từ chối, vẫn S1 (X4) | vẫn S1 (T5) |
| **S2** | — | **→ S2** | **→ S3** | từ chối, vẫn S2 | từ chối, vẫn S2 | vẫn S2 |
| **S3** | — | từ chối `404`, vẫn S3 (X5) | từ chối `404`, vẫn S3 (X6) | — | — | `404`; không có trong list |

Kỳ vọng khi đọc lại (oracle chung cho mọi chuyển):

| Trạng thái | `GET /api/products/:id` | `GET /api/products` | `?search=<tên P>` |
|---|---|---|---|
| S0 / S3 | `404` + JSON lỗi (Baseline) | không chứa `P`; số phần tử = `N` gốc | `[]` |
| S1 | `200`, đủ trường bằng đúng v1 (FR-06) | chứa `P`; số phần tử = `N + 1` | đúng 1 phần tử là `P` |
| S2 | `200`, bằng v2; **sản phẩm khác không đổi** (FR-15) | chứa `P` với giá trị v2 | tìm tên mới → `P`; tìm tên cũ → `[]` |

## 4. Test case

Mỗi case nhiều step: setup → hành động → **đọc lại**. Biến được `save` giữa các step (`pid`, `count0`). Tên sản phẩm có `{{runId}}` để không trùng giữa các lần chạy và không khớp từ khóa của Bước 2.

| #TC | Loại / Nguồn | Chuyển | Các step | Expected Output |
|---|---|---|---|---|
| ST01 | Spec — FR-05, FR-15 | T1 S0→S1 | 1. `GET /api/products` → save `count0` · 2. admin `POST` `{name:"HW06 ST01 {{runId}}", price:150000, description:"d", imageUrl:"http://x/a.png", category_id:1}` → save `pid` · 3. `GET /api/products` · 4. `?search=HW06 ST01 {{runId}}` · 5. dọn: `DELETE /:pid` | 2: `201` hoặc `200` · 3: độ dài = `count0 + 1`, có phần tử `id = pid` · 4: đúng 1 phần tử |
| ST02 | Spec — FR-06, §3.3 | T1 (đọc chi tiết) | 1. admin `POST` (như trên, tên ST02) → save `pid` · 2. `GET /api/products/{{pid}}` · 3. dọn | 2: `200`; `name`, `price`, `description`, `imageUrl`, `category_id` **bằng đúng** giá trị đã gửi; `price` vẫn là số |
| ST03 | Spec — FR-15 | T2 S1→S2 | 1. admin `POST` tên `A` → `pid` · 2. admin `PUT /{{pid}}` tên `B`, price 250000 · 3. `GET /{{pid}}` · 4. `?search=<A>` · 5. `?search=<B>` · 6. dọn | 3: `name = B`, `price = 250000` · 4: `[]` · 5: đúng 1 phần tử `id = pid` |
| ST04 | Spec — FR-15 "chỉ sản phẩm đó bị thay đổi" | T2 + bất biến | 1. `GET /api/products/1` → lưu toàn bộ object · 2. admin `POST` → `pid` · 3. admin `PUT /{{pid}}` · 4. `GET /api/products/1` · 5. dọn | 4: object sản phẩm 1 **giống hệt** bước 1 |
| ST05 | Spec — FR-15 | T3 S1→S3 | 1. admin `POST` → `pid` · 2. admin `DELETE /{{pid}}` · 3. `GET /{{pid}}` · 4. `GET /api/products` · 5. `?search=<tên>` | 2: `200`/`204` · 3: `404` + JSON · 4: không phần tử nào `id = pid` · 5: `[]` |
| ST06 | Spec — FR-16, §6.3 | T4 S0→S1 qua import | 1. admin `POST /api/admin/import-products` `{products:[{name:"HW06 ST06 {{runId}}", price:10000, …, category_id:1}]}` · 2. `?search=HW06 ST06 {{runId}}` → save `pid` · 3. `GET /{{pid}}` · 4. dọn | 2: đúng 1 phần tử · 3: `200`, giá trị bằng dữ liệu import |
| ST07 | Baseline — HTTP GET an toàn | T5 S1→S1 | 1. `GET /api/products` · 2. `GET /api/products/1` (lặp 3 lần, `repeat: 3`) · 3. `GET /api/products` | 3: body giống hệt bước 1 (không có side-effect) |
| ST08 | Spec — FR-15 giá `> 0` | X1 S0→S0 | 1. `count0` · 2. admin `POST` `{…, name:"HW06 ST08 {{runId}}", price:0}` · 3. `?search=HW06 ST08 {{runId}}` · 4. `GET /api/products` | 2: `400` + JSON · 3: `[]` · 4: độ dài = `count0` |
| ST09 | Spec — FR-15 | X3 S1→S1 | 1. admin `POST` → `pid` · 2. admin `PUT /{{pid}}` `price:-1` · 3. `GET /{{pid}}` · 4. dọn | 2: `400` · 3: `price` vẫn = 150000 |
| ST10 | Spec — FR-12 | X2 + X4 (đọc lại) | 1. admin `POST` → `pid` · 2. user `PUT /{{pid}}` tên khác · 3. user `DELETE /{{pid}}` · 4. user `POST` tên `HW06 ST10u {{runId}}` · 5. `GET /{{pid}}` · 6. `?search=HW06 ST10u {{runId}}` · 7. dọn | 2–4: `403` · 5: `200`, giá trị **không đổi** · 6: `[]` |
| ST11 | Baseline — slide 24 | X5 S3 | 1. admin `POST` → `pid` · 2. admin `DELETE` · 3. admin `PUT /{{pid}}` · 4. `GET /{{pid}}` | 3: `404` + JSON · 4: vẫn `404` (sản phẩm không "sống lại") |
| ST12 | Baseline — NFR reliability | X6 S3 | 1. admin `POST` → `pid` · 2. admin `DELETE` · 3. admin `DELETE` lần 2 · 4. `GET /api/products` | 3: `404` + JSON · 4: không có `pid`; độ dài = `count0` |
| ST13 | Spec — FR-05/06 (1-switch, chuỗi dài) | S0→S1→S2→S3 | tạo → đọc → sửa → đọc → xóa → đọc, mỗi bước đọc kiểm như bảng §3 | Đúng oracle §3 ở mọi bước |
| ST14 | Baseline — nhất quán giữa hai endpoint | S1 | 1. admin `POST` → `pid` · 2. `GET /api/products` → lấy phần tử `id = pid` · 3. `GET /{{pid}}` · 4. dọn | Phần tử trong list và object detail có cùng giá trị ở mọi trường chung |
| ST15 | Spec — BVA động (UB = N) | thay đổi `N` | 1. `count0` · 2. admin `POST` → `pid` · 3. `GET /{{pid}}` · 4. admin `DELETE` · 5. `GET /{{pid}}` | 3: `200` (id mới nằm trong miền) · 5: `404` (id ra khỏi miền) |

**Độ phủ:** T1–T5 mỗi chuyển ≥ 1 lần (0-switch); X1–X6 mỗi chuyển không hợp lệ ≥ 1 lần; ST13 là chuỗi dài qua đủ 4 trạng thái.

## 5. Cô lập dữ liệu (api-techniques §4.6)

- Mỗi case tự tạo sản phẩm riêng, tên chứa `HW06 STxx {{runId}}`, và **xóa ở step cuối** để không làm sai các case Bước 2 đang kỳ vọng đúng 5 sản phẩm (L01, L08, L14, L16).
- Profile `admin` (seed `admin@eshop.com`) và `user` dùng chung với các case khác, nhưng Bước 3 **không đổi trạng thái tài khoản** (chỉ đổi sản phẩm) → cảnh báo "dùng chung profile" của `coverage_check.py` sẽ được giải thích ở `07-coverage.md`.
- Không sửa/xóa sản phẩm seed id 1–5. ST04 chỉ **đọc** sản phẩm 1.
- Nếu `DELETE` bị lỗi thì bước dọn không chạy, tập sản phẩm còn dư → các case đếm ở Bước 2 có thể fail theo thứ tự chạy. Cách xử lý: folder STATE chạy **sau** EP/BVA, và reset DB trước mỗi lần chạy.

## 6. Giả định và điểm cần duyệt

- **Mã thành công của POST/DELETE:** spec không nêu → chấp nhận `200` hoặc `201` (POST), `200` hoặc `204` (DELETE) — Baseline.
- **Không dùng `server.js` làm oracle:** nếu thêm sản phẩm trả về body không có `id` thì `pid` lấy bằng `?search=<tên>` (như ST06).
- **ST08/ST09 đụng tới ràng buộc của FR-15** (API ghi, không thuộc API 1): chỉ dùng để kiểm "ghi sai không làm đổi kết quả đọc". Phân vùng đầy đủ của body POST/PUT **không** làm ở đây.
- **ST10 trùng một phần với Bước 4** (BFLA): ở đây chỉ kiểm phần **đọc lại** sau khi bị từ chối; ma trận auth đầy đủ (không token, token giả, alg none) để Bước 4.
- **Trạng thái ẩn chưa đưa vào** (ghi ở Bước 8 nếu cần): xóa danh mục khi sản phẩm còn thuộc danh mục đó (`category_id` trỏ tới danh mục không còn); sản phẩm bị xóa khi đang nằm trong giỏ hàng (thuộc API 2); hai admin sửa cùng lúc.
- Bước 3 thêm **15 case**; tổng sau Bước 2–3 khoảng **47 case**.
