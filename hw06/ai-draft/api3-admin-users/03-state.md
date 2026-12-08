# API 3 — Bước 3: State transitions

> Skill `api-testing` → `references/api-techniques.md §4`. Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01-input-output.md`, `02-partitions.md` (đã duyệt). Chưa chạy test — không có PASS/FAIL.
> Nguồn oracle: `api_specification.md` §1.1, §1.2, §2.1, §4.1, §4.3, §6, §6.1, §6.2; `README.md` FR-01, FR-12, FR-19, SEC-02, SEC-03.

## 1. Đối tượng có trạng thái

| Đối tượng | Trạng thái | Quan sát qua |
|---|---|---|
| **Tài khoản user** | **U0** chưa tồn tại · **U1** đang hoạt động · **U2** đã bị xóa | `GET /api/admin/users` (admin), `POST /api/login`, `GET /api/users/me` (§2.1) |
| Token đã cấp cho user | còn hiệu lực · phải mất hiệu lực khi user ở U2 (Q4) | `GET /api/users/me`, `GET /api/cart` |
| Danh sách user (admin) | tập user ở U1 | `GET /api/admin/users` |
| Dữ liệu liên quan (đơn hàng) | có / không | `GET /api/admin/orders` (§6.2) |

Sự kiện:

| Mã | Sự kiện | Endpoint | Ai gọi |
|---|---|---|---|
| E1 | Đăng ký | `POST /api/register` | ẩn danh |
| E2 | Đăng nhập | `POST /api/login` | user |
| E3 | Admin xóa user | `DELETE /api/admin/users/:id` | admin |
| E4 | Xóa bị từ chối (không phải admin / không token) | `DELETE /api/admin/users/:id` | user / ẩn danh |
| E5 | Dùng token cũ | `GET /api/users/me`, `GET /api/cart` | user |
| R | Admin đọc danh sách | `GET /api/admin/users` | admin |

## 2. State model

```
            E1 đăng ký                    E3 admin xóa
   ┌────┐ ─────────────► ┌────┐ ─────────────────────► ┌────┐
   │ U0 │                │ U1 │                        │ U2 │
   └────┘ ◄───────────── └────┘ ◄── E2, E4, E5, R      └────┘ ◄── E3 lần 2 (404), E2 (thất bại), E5 (bị chặn)
      ▲      (không có)     (giữ nguyên U1)               │
      └───────────────────────────────────────────────────┘
          U2 tương đương U0 với email: E1 đăng ký lại cùng email? (Exploratory)
```

## 3. Bảng trạng thái × sự kiện

| Từ \ Sự kiện | E1 đăng ký | E2 đăng nhập | E3 admin xóa | E4 xóa bị từ chối | E5 dùng token cũ | R đọc danh sách |
|---|---|---|---|---|---|---|
| **U0** | **→ U1**, xuất hiện trong danh sách (T1) | thất bại | `404` (X1, đã có D06) | — | — | không có trong danh sách |
| **U1** | email trùng → từ chối (FR-01, ngoài phạm vi API 3) | `200` + token (T2) | **→ U2** (T3) | giữ U1, vẫn đăng nhập được (X2) | `200` | có trong danh sách (T4) |
| **U2** | đăng ký lại cùng email? (H1 — Exploratory) | **thất bại** (X3) | `404`, danh sách không đổi (X4) | — | **bị chặn** `401`/`403` (X5, Q4) | không có trong danh sách |

Bất biến:
- **I1 — Cô lập:** xóa user A không làm thay đổi user B (B vẫn trong danh sách, vẫn đăng nhập và dùng API bình thường).
- **I2 — Không lộ mật khẩu** ở mọi trạng thái của danh sách (FR-19).
- **I3 — Danh sách phản ánh đúng U1:** sau một vòng U0 → U1 → U2 danh sách quay về đúng như ban đầu.

## 4. Test case

Mỗi case dùng **user riêng** (đăng ký ở Setup, hoặc đăng ký ngay trong case khi cần U0 → U1). Không case nào xóa user seed.

| #TC | Loại / Nguồn | Chuyển | Các step | Expected Output |
|---|---|---|---|---|
| ST01 | Spec — FR-19, §1.1 | T1 U0→U1, I2 | 1. `POST /api/register` (email `api3_st01_{{runId}}`) → lưu `id` · 2. Admin `GET` | 1: `200`, có `id` · 2: có đúng **một** phần tử `id` = id vừa tạo, `email` đúng, `name` đúng; không có `password` |
| ST02 | Spec — FR-19 | U0→U1→U2, I3 | 1. Admin `GET` (snapshot S0) · 2. đăng ký user mới → lưu `id` · 3. Admin `GET`: có id · 4. Admin `DELETE` id · 5. Admin `GET` | 3: có id mới · 4: `200`/`204` · 5: **giống hệt S0** |
| ST03 | Baseline — Q3 | X4 (U2 + E3) | 1. Admin `DELETE` nạn nhân → `200`/`204` · 2. Admin `GET` (snapshot) · 3. `DELETE` lại cùng id · 4. Admin `GET` | 3: `404` + JSON · 4: giống snapshot |
| ST04 | Spec (suy luận) — SEC-02, Q4 | X5 (U2 + E5) | 1. Nạn nhân `GET /api/users/me` bằng token của mình → `200` · 2. Admin xóa nạn nhân · 3. `GET /api/users/me` bằng **token cũ** · 4. `GET /api/cart` bằng token cũ | 1: `200` · 3, 4: `401`/`403` + JSON — token của tài khoản đã xóa phải mất hiệu lực |
| ST05 | Spec — FR-19 | X3 (U2 + E2) | 1. Nạn nhân đăng nhập → `200` · 2. Admin xóa · 3. Đăng nhập lại cùng email/mật khẩu | 3: không `200`, không có `token` |
| ST06 | Exploratory — spec im lặng | H1 (U2 + E1) | 1. Admin xóa nạn nhân (lưu id cũ) · 2. Đăng ký lại **cùng email** · 3. Đăng nhập · 4. Admin `GET` | 2: `200` với id **mới** ≠ id cũ, **hoặc** `400` (email đã dùng); không `5xx` · nếu 2 thành công: 3 `200`, 4 email xuất hiện **đúng một lần** |
| ST07 | Spec — I1 | I1 | 1. Admin xóa A · 2. Admin `GET` · 3. B đăng nhập · 4. B `GET /api/users/me` | 2: không có A, **có** B · 3: `200` · 4: `200`, đúng email của B |
| ST08 | Spec — FR-12, X2 | X2 (U1 + E4) | 1. `buyer` (user thường) `DELETE` nạn nhân · 2. Nạn nhân đăng nhập · 3. Nạn nhân `GET /api/users/me` | 1: `403` · 2: `200` + token · 3: `200` — tài khoản không bị ảnh hưởng |
| ST09 | Exploratory — Q5 | T3 có dữ liệu liên quan | 1. Nạn nhân thêm id 4 vào giỏ + `POST /api/checkout` · 2. Admin xóa nạn nhân · 3. Admin `GET /api/admin/orders` · 4. Admin `GET /api/admin/users` | 2: `200`/`204` (hoặc `409` nếu SUT chặn xóa user có đơn) · 3, 4: `200` + JSON, không `5xx` — ghi nhận đơn của user đã xóa còn hay mất |
| ST10 | Baseline — slide 19 | R lặp | 1. Admin `GET` (snapshot) · 2. `GET` ×3 · 3. `GET` | 3: giống hệt snapshot |

**Độ phủ:** T1–T4 và X1–X5 đều có case (X1 = D06 ở Bước 2); H1 là nhánh Exploratory; I1 (ST07), I2 (ST01 + G01), I3 (ST02).

## 5. Cô lập dữ liệu

- ST01, ST02, ST06 tự đăng ký user trong case (email chứa `{{runId}}` + mã case); ST03–ST05, ST07–ST09 có profile nạn nhân riêng ở Setup (ST07 thêm user B riêng).
- ST02 so sánh **nguyên danh sách** trước/sau — chỉ đúng khi không case nào khác ghi dữ liệu xen giữa (Newman chạy tuần tự → thỏa).
- ST09 tạo đơn hàng → đơn thuộc nạn nhân riêng.
- Không case nào dùng token admin để tự xóa (đó là D05, `run_last`).

## 6. Giả định và điểm cần duyệt

- **ST04 (token cũ)** dùng `GET /api/users/me` (§2.1) làm API "cần đăng nhập" trung lập; thêm `GET /api/cart` để so với API 2 (SC07 đã thấy token của user bị xóa vẫn dùng được giỏ). Nếu thấy trùng với API 2, có thể bỏ bước 4.
- **ST06** là Exploratory: spec chỉ nói email duy nhất (FR-01), không nói email của tài khoản đã xóa có được dùng lại không → chấp nhận cả hai, chỉ FAIL khi `5xx` hoặc email xuất hiện hai lần.
- **ST09** cần `POST /api/cart` + `POST /api/checkout` (§4.2, §4.3) và `GET /api/admin/orders` (§6.2) — ngoài API 3, chỉ dùng để tạo/quan sát trạng thái.
- **Không kiểm được:** token hết hạn (spec không nói thời hạn JWT); hai admin xóa cùng lúc (Newman tuần tự); admin xóa admin khác (Q6).
- Bước 3 thêm **10 case**; tổng sau Bước 2–3 khoảng **28 case**.
