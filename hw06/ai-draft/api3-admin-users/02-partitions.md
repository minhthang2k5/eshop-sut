# API 3 — Bước 2: Domain partitions + BVA

> Skill `api-testing` → quy trình S04 (`references/domain-testing/`). Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01-input-output.md` (đã duyệt: auth = admin; Q1 — user thường bị chặn `403`, thiếu/sai token `401`; Q2 — danh sách không có `password`, `reset_token`). Chưa chạy test — không có PASS/FAIL.
> Mã test thiết kế: `G..` (GET), `D..` (DELETE), `B..` (BVA). Bước 7 đánh lại thành `API3-TCxx`.

## (0) Cách đo kết quả và cô lập dữ liệu

Bài học từ API 2 run 1 (giỏ dùng chung bị một bug làm bẩn → hàng chục case fail dây chuyền) áp dụng ngay từ đầu:

- **Mỗi case DELETE có "nạn nhân" riêng**: một user tự đăng ký `api3_<mã>_{{runId}}@test.local` (đăng ký + đăng nhập ở Setup để có `userId_<tên>` và token). **Không** case nào nhắm user seed `test@eshop.com` hay id cố định.
- **"Không ai bị xóa"** = danh sách `GET /api/admin/users` (gọi bằng admin) **giống hệt** ảnh chụp ngay trước request — trong một case không có request nào khác ghi dữ liệu.
- **"Đã bị xóa"** = id không còn trong danh sách **và** đăng nhập lại bằng tài khoản đó không thành công.
- Case có thể xóa **admin seed** nếu SUT có bug (tự xóa — D05; id thập phân có thể bị ép thành `1` — D10) → đặt `run_last` để không kéo các case khác fail theo.

## (1) Input/Output variables

| Biến | Input/Output | Kiểu/đơn vị | Ràng buộc và nguồn spec |
|---|---|---|---|
| `Authorization` | Input (header, cả hai endpoint) | `Bearer <JWT>` | JWT hợp lệ **và** `role = 'admin'` (§6, FR-12, SEC-02, SEC-03) |
| Query của GET | Input | — | Không có trong spec (Q8) |
| `:id` | Input (path, DELETE) | số nguyên | Id user đang tồn tại, **khác** id của người gọi (FR-19); miền id `[1, max]` thay đổi theo dữ liệu |
| Danh tính người gọi | Input (ẩn) | id trong token | Dùng để xác định "chính mình" (FR-19) |
| Kết quả GET | Output | status + mảng user | `200` + mọi user, không `password`/`reset_token` |
| Kết quả DELETE | Output | status + danh sách đọc lại + đăng nhập lại | Xóa / từ chối, danh sách không đổi |
| Lỗi | Output | JSON lỗi | `401` (thiếu/sai token), `403` (không phải admin), `400`/`404` (id) |

## (2) Equivalence Classes

### `GET /api/admin/users`

| STT | Input/Output | Equivalence Class | Valid/Invalid |
|---|---|---|---|
| EC1 | `Authorization` | token admin hợp lệ | Valid |
| EC2 | `Authorization` | không gửi | Invalid |
| EC3 | `Authorization` | chuỗi token rác | Invalid |
| EC4 | `Authorization` | token **hợp lệ** của user thường (`role = user`) | Invalid |
| EC5 | Query | không gửi | Valid |
| EC6 | Query | tham số lạ (`role`, `page`) | Valid (bị bỏ qua) |
| EC7 | Output | `200` + mảng mọi user, mỗi phần tử không có `password`/`reset_token` | Valid |
| EC8 | Output | `401` + JSON lỗi | Invalid |
| EC9 | Output | `403` + JSON lỗi | Invalid |

### `DELETE /api/admin/users/:id`

| STT | Input/Output | Equivalence Class | Valid/Invalid |
|---|---|---|---|
| EC10 | `Authorization` | token admin hợp lệ | Valid |
| EC11 | `Authorization` | không gửi | Invalid |
| EC12 | `Authorization` | chuỗi token rác | Invalid |
| EC13 | `Authorization` | token hợp lệ của user thường | Invalid |
| EC14 | `:id` | id của **user khác** đang tồn tại | Valid |
| EC15 | `:id` | id của **chính** tài khoản đang gọi | Invalid (FR-19) |
| EC16 | `:id` | số nguyên > max (không tồn tại) | Invalid |
| EC17 | `:id` | `0` | Invalid |
| EC18 | `:id` | âm | Invalid |
| EC19 | `:id` | không phải số (`abc`) | Invalid |
| EC20 | `:id` | thập phân (`1.5`) | Invalid |
| EC21 | Output | `200`/`204`; user biến mất khỏi danh sách; không đăng nhập lại được | Valid |
| EC22 | Output | tự xóa bị từ chối `400`/`403`; tài khoản còn, vẫn đăng nhập được | Invalid |
| EC23 | Output | `404` + JSON; danh sách không đổi | Invalid |
| EC24 | Output | `400` + JSON; danh sách không đổi | Invalid |
| EC25 | Output | `401` + JSON; nạn nhân còn | Invalid |
| EC26 | Output | `403` + JSON; nạn nhân còn | Invalid |

## (3) Chọn test case

### Test cases providing coverage of partitions

| EC | Test | | EC | Test | | EC | Test |
|---|---|---|---|---|---|---|---|
| EC1 | G01 | | EC10 | D01 | | EC19 | D09 |
| EC2 | G02 | | EC11 | D02 | | EC20 | D10 |
| EC3 | G03 | | EC12 | D03 | | EC21 | D01 |
| EC4 | G04 | | EC13 | D04 | | EC22 | D05 |
| EC5 | G01 | | EC14 | D01 | | EC23 | D06 |
| EC6 | G05 | | EC15 | D05 | | EC24 | D09 |
| EC7 | G01 | | EC16 | D06 | | EC25 | D02 |
| EC8 | G02 | | EC17 | D07 | | EC26 | D04 |
| EC9 | G04 | | EC18 | D08 | | | |

### Minimum set of test cases

| #TC | Loại / Nguồn oracle | Partitions | Request / các bước | Expected Output |
|---|---|---|---|---|
| G01 | Spec — FR-19, SEC-01 | EC1, EC5, EC7 | Admin `GET /api/admin/users` | `200`; mảng; có `admin@eshop.com`, `test@eshop.com` và user `buyer` vừa đăng ký ở Setup; **không** phần tử nào có `password`, `reset_token`; body không chứa `Admin123!`, `Test1234!` |
| G02 | Spec — SEC-02 | EC2, EC8 | `GET` không token | `401` + JSON lỗi; body **không** phải mảng user |
| G03 | Spec — SEC-02 | EC3, EC8 | `GET` `Bearer` rác | `401` + JSON lỗi |
| G04 | Spec — FR-12, SEC-03 | EC4, EC9 | `GET` bằng token user thường (`buyer`) | `403` + JSON lỗi; body không phải mảng user |
| G05 | Exploratory — Q8 | EC6, EC7 | 1. Admin `GET` (snapshot) · 2. `GET ?role=admin&page=2` | 2: `200`, body **giống hệt** snapshot (tham số lạ bị bỏ qua) — hoặc nếu SUT lọc thì mọi phần tử có `role = admin`; không `5xx` |
| D01 | Spec — FR-19 | EC10, EC14, EC21 | 1. Admin `DELETE /api/admin/users/{{userId_v01}}` · 2. Admin `GET` · 3. `POST /api/login` bằng tài khoản v01 | 1: `200`/`204` · 2: không còn phần tử `id = userId_v01` · 3: không `200`, không có `token` |
| D02 | Spec — SEC-02 | EC11, EC25 | 1. Admin `GET` (snapshot) · 2. `DELETE /…/{{userId_v02}}` **không token** · 3. Admin `GET` | 2: `401` + JSON · 3: giống snapshot (v02 còn) |
| D03 | Spec — SEC-02 | EC12, EC25 | Như D02 với `Bearer` rác, nạn nhân v03 | `401`; danh sách không đổi |
| D04 | Spec — FR-12, SEC-03 | EC13, EC26 | Như D02 với token user thường `buyer`, nạn nhân v04 | `403` + JSON; danh sách không đổi |
| D05 | Spec — FR-19 | EC15, EC22 | 1. Admin `DELETE /…/{{userId_admin}}` (chính mình) · 2. Admin `GET` · 3. `POST /api/login` admin | 1: `400`/`403` + JSON · 2: vẫn có `admin@eshop.com` · 3: `200` + `token` — **`run_last`** |
| D06 | Baseline — slide 24, Q3 | EC16, EC23 | 1. snapshot · 2. `DELETE /…/999999` · 3. `GET` | 2: `404` + JSON · 3: giống snapshot |
| D07 | Baseline | EC17, EC23 | Như D06 với `id = 0` | `400`/`404` + JSON; danh sách không đổi |
| D08 | Baseline | EC18, EC23 | Như D06 với `id = -1` | `400`/`404` + JSON; danh sách không đổi |
| D09 | Baseline | EC19, EC24 | Như D06 với `id = abc` | `400` + JSON; danh sách không đổi |
| D10 | Baseline | EC20, EC24 | Như D06 với `id = 1.5` | `400`/`404` + JSON; danh sách không đổi (đặc biệt admin id 1 **không** bị xóa) — **`run_last`** |

**Tổng: 15 test** (5 GET + 10 DELETE); mọi EC1–EC26 được phủ. Mỗi test Invalid chỉ sai một điều kiện so với "admin xóa user khác đang tồn tại".

## (4) Boundary Value Test Cases

### `:id` — miền `[1, max]`, max = id lớn nhất đang có (thay đổi theo lần chạy)

| #TC | Loại / Nguồn | Điểm | `:id` | Expected Output |
|---|---|---|---|---|
| D07 | Baseline | `4` LB−1 | 0 | `400`/`404` (đã có) |
| D05 | Spec — FR-19 | `3` LB | 1 = admin seed = **chính người gọi** | bị từ chối (đã có) |
| — | — | `2` LB+1 | 2 = user seed `test@eshop.com` | **Không áp dụng**: xóa user seed làm hỏng dữ liệu cho API/case khác; lớp "user khác đang tồn tại" đã phủ bởi D01 và B01 |
| B01 | Spec — FR-19 | `6` UB | max: **đăng ký user mới ngay trong case** (id trả về ở §1.1 là id lớn nhất) | 1. `POST /api/register` → lưu `id` · 2. Admin `DELETE /…/{{id}}` → `200`/`204` · 3. `GET`: không còn id đó |
| B02 | Baseline | `5` UB+1 | max+1 (tính từ `GET` ngay trước) | `404` + JSON; danh sách không đổi |
| B03 | Baseline — slide 22 | `9*` extreme | `99999999999999999999` | `400`/`404` + JSON; không `5xx`; danh sách không đổi |
| D08 | Baseline | âm | -1 | (đã có) |

UB−1 và nominal **không thêm case**: mọi id hợp lệ khác 1 và 2 đều thuộc lớp EC14, đã phủ bởi D01 (nạn nhân id giữa miền).

## (5) Checklist tự kiểm tra

- [x] Mọi EC1–EC26 (Input và Output) có test phủ.
- [x] Mỗi điều kiện có phần bù: `Authorization` (không gửi, rác, user thường) cho **cả hai** endpoint; `:id` (chính mình, không tồn tại, 0, âm, chữ, thập phân, cực lớn).
- [x] Mỗi Invalid test chỉ sai một điều kiện; nạn nhân riêng cho từng case DELETE.
- [x] Expected lấy từ spec (FR-12, FR-19, SEC-01/02/03) và Q1–Q3 đã duyệt, không lấy từ kết quả chạy hay source.
- [x] BVA `:id`: LB−1, LB, UB, UB+1, extreme; LB+1 ghi rõ lý do không áp dụng.
- [x] Mỗi test ghi loại oracle. Không gán PASS/FAIL.

## (6) Giả định và điểm yếu cần nhắc

- **Kiểm "đã xóa" bằng đăng nhập lại** giả định login của tài khoản đã xóa trả khác `200` — spec chỉ mô tả trường hợp thành công (§1.2), nên assert là "không `200` và không có `token`" (Baseline).
- **Danh sách giống hệt snapshot** đòi hỏi GET trả thứ tự ổn định. Nếu SUT trả thứ tự ngẫu nhiên thì cần so theo tập `id` — quyết định khi xem response thật.
- **G04, D04 dùng token `buyer`** (user thường do Setup đăng ký). Nếu SUT cho `buyer` xóa được, D04 chỉ xóa nạn nhân v04 của chính case — không ảnh hưởng case khác.
- **D05, D10 có thể xóa admin seed** nếu SUT sai → `run_last`. Token admin đã cấp trước đó có thể vẫn dùng được (API 2 đã thấy token của user bị xóa vẫn hợp lệ), nhưng để an toàn vẫn chạy cuối.
- Domain testing không phủ: token của user đã bị xóa, xóa hai lần, user vừa đăng ký xuất hiện trong danh sách, dữ liệu liên quan (đơn hàng, giỏ) → Bước 3; JWT giả mạo `role: admin`, `alg: none`, mass assignment `role` lúc đăng ký, injection qua `:id` → Bước 4.
