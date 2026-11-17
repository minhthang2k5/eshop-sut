# FR-19: Thiết kế test case cho automation

- **Sinh viên:** Trịnh Hồ Minh Thắng, MSSV 23120354
- **Tính năng:** FR-19, Quản lý người dùng trên Admin (Pool C)
- **Nguồn test case:** HW02 có 19 test case do sinh viên thiết kế và chạy tay bằng Domain Testing và BVA (ngày 21/10/2026). Toàn bộ nội dung được chép lại đầy đủ dưới đây để tài liệu này đọc được độc lập. Phần HW04 bổ sung 3 case mới và ghi cách tự động hóa từng case.
- **Trạng thái:** bản nháp do AI (Claude Code) soạn bằng skill `playwright-feature-automation`, chờ sinh viên duyệt trước khi sinh dữ liệu JSON và script.

---

## 1. Căn cứ đặc tả

Trích từ `README.md` của SUT (repo `ttbhanh/eshop-sut`) và `api_specification.md`.

**FR-19: Quản lý Người dùng (Admin)**

| Mã | Quy tắc |
|---|---|
| R1 | Admin xem danh sách **tất cả** người dùng. |
| R2 | Danh sách **không lộ mật khẩu**. |
| R3 | Admin có thể xóa người dùng. |
| R4 | **Không được xóa chính tài khoản đang đăng nhập.** |

**Yêu cầu liên quan**

| Nguồn | Nội dung dùng cho FR-19 |
|---|---|
| FR-12 | Phân hệ Admin chỉ dành cho tài khoản `role = 'admin'`. Mọi API `/api/admin/*` phải yêu cầu JWT hợp lệ **và** `role = 'admin'` trong token. |
| FR-21 | Toàn bộ giao diện dùng tiếng Việt (trừ thuật ngữ kỹ thuật chuẩn); nút nguy hiểm màu đỏ; mỗi trang đúng 1 thẻ `<h1>`; thứ tự Tab từ trên xuống dưới, trái sang phải. |
| SEC-02, SEC-03 | API bảo mật phải yêu cầu JWT hợp lệ; API Admin phải kiểm tra `role = 'admin'`, không chỉ kiểm tra token tồn tại. |
| SEC-04 | Dữ liệu người dùng nhập khi hiển thị phải được escape, không dùng `innerHTML`. |
| API 6 | `GET /api/admin/users`, `DELETE /api/admin/users/:id`; header `Authorization: Bearer <token>`, tài khoản phải có quyền Admin. |

**Dữ liệu seed của SUT** (backend seed lại mỗi lần khởi động):

| id | Email | Mật khẩu | Role |
|---|---|---|---|
| 1 | admin@eshop.com | Admin123! | admin |
| 2 | test@eshop.com | Test1234! | user |

**Fixture danh nghĩa:** `A = (id = 1, role = 'admin')` là tài khoản đang đăng nhập; `U1`, `U2` là tài khoản `role = 'user'` khác. Mỗi test độc lập, khôi phục fixture trước khi chạy. Không dùng dữ liệu thật của người dùng làm tài khoản bị xóa.

---

## 2. Domain Testing (HW02)

### 2.1 Biến Input / Output

| Biến | Input/Output | Kiểu / đơn vị | Quy tắc / căn cứ |
|---|---|---|---|
| `auth` | Input/API precondition | Bearer token và role | Mọi `/api/admin/*` phải có JWT hợp lệ và `role = 'admin'` (FR-12; SEC-02; SEC-03). |
| `A.id` | Input/state | ID của Admin đang đăng nhập | Phân biệt xóa tài khoản khác với tự xóa (R4). |
| `U` | Input/state | Tập tất cả người dùng; `K = |U \ {A}|` | Admin xem được **tất cả** người dùng (R1). Khi đang đăng nhập thì `A ∈ U`, nên `K = 0` và `K ≥ 1` là hai trạng thái hợp lệ. |
| `targetId` | Input | ID trong thao tác xóa | ID người dùng khác đang tồn tại thì được xóa; `targetId = A.id` phải bị từ chối (R3, R4). |
| Danh sách người dùng | Output | Bảng | Đủ mọi người dùng trong `U`; không lộ mật khẩu (R1, R2). |
| Kết quả xóa người khác | Output/state | Danh sách và dữ liệu sau thao tác | Xóa đúng người được chọn; các tài khoản khác, đặc biệt `A`, vẫn còn (R3). |
| Kết quả tự xóa | Output/state | Phản hồi từ chối | Không xóa tài khoản đang đăng nhập (R4). Đặc tả không quy định câu thông báo hay mã HTTP. |
| Kết quả phân quyền | Output | Phản hồi từ chối | Token thiếu/sai hoặc role khác admin không được xem/xóa (FR-12; SEC-02; SEC-03). |
| Hiển thị dữ liệu | Output/UI | Text/DOM | Dữ liệu người dùng phải được escape (SEC-04). |
| Giao diện Admin | Output/UI | Màu, ngôn ngữ, DOM, tab order | Nút nguy hiểm màu đỏ; tiếng Việt; đúng một `<h1>`; Tab từ trên xuống, trái sang phải (FR-21). |

### 2.2 Lớp tương đương (EC)

| Mã EC | Điều kiện / biến | Equivalence Class | Valid / Invalid | Expected Output |
|---|---|---|---|---|
| EC01 | `auth` | JWT hợp lệ và `role = 'admin'` | Valid | Được gọi API quản lý người dùng. |
| EC02 | `auth` | JWT hợp lệ nhưng role khác `admin` | Invalid | Từ chối; không lộ danh sách, không đổi dữ liệu. |
| EC03 | `auth` | Thiếu JWT, JWT sai hoặc hết hạn | Invalid | Từ chối; không lộ danh sách, không đổi dữ liệu. |
| EC04 | `U` | `K = 0`: chỉ còn Admin đang đăng nhập | Valid | Danh sách có đúng tài khoản `A`. |
| EC05 | `U` | `K ≥ 1` | Valid | Danh sách chứa `A` và toàn bộ `K` người dùng còn lại. |
| EC06 | `targetId` | ID của người dùng khác đang tồn tại | Valid | Cho phép xóa (EC12). |
| EC07 | `targetId` | `targetId = A.id` | Invalid | Từ chối tự xóa (EC13). |
| EC08 | Output đầy đủ | Danh sách chứa đủ mọi phần tử của `U` | Valid | Không thiếu, không thừa. |
| EC09 | Output đầy đủ | Thiếu user hoặc có user không thuộc `U` | Invalid | Vi phạm R1. |
| EC10 | Lộ mật khẩu | Không có trường/giá trị mật khẩu trong API và UI | Valid | Không lộ mật khẩu. |
| EC11 | Lộ mật khẩu | Có trường hoặc giá trị mật khẩu | Invalid | Vi phạm R2. |
| EC12 | Output xóa người khác | Chỉ người được chọn bị xóa | Valid | `targetId` biến mất; `A` và user khác giữ nguyên. |
| EC13 | Output tự xóa | Từ chối, `A` vẫn tồn tại | Phản hồi hợp lệ cho input Invalid | Tài khoản hiện tại không bị xóa. |
| EC14 | Output phân quyền | Request trái phép bị từ chối, dữ liệu không đổi | Phản hồi hợp lệ cho input Invalid | Không lộ dữ liệu, không xóa user. |
| EC15 | Hiển thị an toàn | Dữ liệu không tin cậy hiển thị như text | Valid | Markup/script không được render hay thực thi. |
| EC16 | Hiển thị an toàn | Markup/script được render hoặc thực thi | Invalid | Vi phạm SEC-04. |
| EC17 | Giao diện | Nút xóa đỏ, tiếng Việt, đúng một `<h1>`, tab order đúng | Valid | Đạt FR-21. |
| EC18 | Giao diện | Sai ít nhất một checkpoint FR-21 | Invalid | Ghi nhận sai lệch. |

`K = 0` là trạng thái hợp lệ và vẫn phải có một dòng `A`; `|U| = 0` không khả thi khi Admin đang đăng nhập. EC02 và EC03 tách riêng vì "có token nhưng sai role" và "không có danh tính hợp lệ" là hai rủi ro khác nhau. EC11, EC16, EC18 là Invalid Output để phát hiện SUT vi phạm, không phải input.

### 2.3 Minimum set (12 case)

Chín case đầu phủ EC và hai endpoint (`GET` và `DELETE` đều được kiểm tra phân quyền độc lập; xóa người khác và tự xóa không gộp vì chuyển trạng thái khác nhau). Ba case cuối là baseline do người kiểm thử bổ sung (ID không tồn tại, lỗi tải danh sách, lỗi xóa); không dùng để tự đặt mã HTTP hay câu thông báo.

| Test ID | Partitions Tested | Dữ liệu / thao tác | Expected Output |
|---|---|---|---|
| TC-FR19-01 | EC01, EC05, EC08, EC09, EC10, EC11, EC17, EC18 | Oracle: FR-19, FR-21. Đăng nhập `A`; `U = {A, U1, U2}`; mở Quản lý người dùng, kiểm tra cả response và UI. | Đủ 3 user; response/UI không có mật khẩu; nút xóa màu đỏ, UI tiếng Việt, đúng một `<h1>`, tab order đúng. Sai một checkpoint là FAIL. |
| TC-FR19-02 | EC01, EC04, EC08, EC10 | Oracle: FR-19. Đăng nhập `A`; `U = {A}`. | Đúng một dòng `A`, không lộ mật khẩu. |
| TC-FR19-03 | EC01, EC05, EC06, EC12 | Oracle: FR-19. `U = {A, U1, U2}`; xóa `U1`. | Chỉ `U1` bị xóa; còn `{A, U2}`. |
| TC-FR19-04 | EC01, EC07, EC13 | Oracle: FR-19. `U = {A, U1}`; thử xóa `A`. | Từ chối; dữ liệu vẫn là `{A, U1}`. |
| TC-FR19-05 | EC02, EC14 | Oracle: FR-12, SEC-03. JWT hợp lệ của role `user`; `GET /api/admin/users`. | Từ chối, không trả danh sách. |
| TC-FR19-06 | EC02, EC14 | Oracle: FR-12, SEC-03. JWT hợp lệ của role `user`; `DELETE /api/admin/users/<U2>`. | Từ chối; dữ liệu không đổi. |
| TC-FR19-07 | EC03, EC14 | Oracle: FR-12, SEC-02. Thiếu token; `GET /api/admin/users`. | Từ chối, không trả danh sách. |
| TC-FR19-08 | EC03, EC14 | Oracle: FR-12, SEC-02. Token sai; `DELETE /api/admin/users/<U1>`. | Từ chối; `U1` vẫn tồn tại. |
| TC-FR19-09 | EC01, EC05, EC15, EC16 | Oracle: SEC-04. Một giá trị được hiển thị chứa `<img src=x onerror=alert(1)>`; mở danh sách. | Hiển thị như text; tạo thẻ ảnh hoặc chạy handler là FAIL. |
| TC-FR19-10 | Baseline: `targetId` không tồn tại | Oracle: baseline, xóa không được báo sai. `U = {A, U1}`; `DELETE /api/admin/users/999999`. | Không user nào bị xóa; không báo sai là đã xóa. Mã HTTP/câu chữ không phải oracle. |
| TC-FR19-11 | Baseline: lỗi tải danh sách | Oracle: baseline, UI không vỡ khi API lỗi. Gây lỗi khi đọc bảng users. | UI không vỡ; có phản hồi quan sát được về việc không tải được. |
| TC-FR19-12 | Baseline: lỗi xóa | Oracle: baseline, không giả xóa khi backend không xóa được. `U = {A, U1}`; DB từ chối xóa `U1`. | `U1` vẫn còn sau khi tải lại; UI không vỡ, có phản hồi lỗi. |

---

## 3. Boundary Value Analysis (HW02)

### 3.1 Biến có biên

`K` (số user khác `A`) có `LB = 0`, không có UB, `delta = 1`. `9* = 1.000` chỉ là dữ liệu cực trị để kiểm tra danh sách lớn. `targetId`, token, role là miền rời rạc nên dùng EP. Hai output có giá trị cố định: số thẻ `<h1>` (`H = 1`) và số trường mật khẩu bị lộ (`P = 0`).

| Biến | LB/UB từ đặc tả | Điểm biên chọn | Lý do |
|---|---|---|---|
| `K` | LB = 0; không có UB | 0, 1, 2, 10, `9*` = 1.000 | `K = -1` không biểu diễn được. Số dòng mong đợi luôn là `K + 1`. |
| `H`: số `<h1>` | LB = UB = 1 | 0, 1, 2 | Biên chính xác: 1 hợp lệ; 0 và 2 là Invalid sát biên. |
| `P`: số trường/giá trị mật khẩu lộ | LB = UB = 0 | 0, 1 | 0 hợp lệ; 1 là Invalid đầu tiên. |

| Biến | `1` | `2` LB+1 | `3` LB | `4` LB-1 | `5`–`7` | `8*` | `9*` |
|---|---|---|---|---|---|---|---|
| `K` | 10 | 1 | 0 | N/A | N/A (không có UB) | 0 | 1.000 |
| `H` | 1 | 2 | 1 | 0 | trùng các điểm quanh 1 | 0 | 2 |
| `P` | 0 | 1 | 0 | N/A | 1 là Invalid đầu tiên | 0 | 1 |

### 3.2 Test case BVA

| Test ID | Biến / điểm biên | Partitions Tested | Dữ liệu / thao tác | Expected Output |
|---|---|---|---|---|
| BVA-FR19-01 | `K = 0` (LB) | EC01, EC04, EC08, EC10 | Fixture chỉ có `A`. | 1 dòng là `A`, không lộ mật khẩu. |
| BVA-FR19-02 | `K = 1` (LB+1) | EC01, EC05, EC08, EC10 | Fixture `{A, U1}`. | Đúng 2 dòng, đủ `A, U1`. |
| BVA-FR19-03 | `K = 2` | EC01, EC05, EC08, EC10 | Fixture `{A, U1, U2}`. | Đúng 3 dòng. |
| BVA-FR19-04 | `K = 10` (danh nghĩa) | EC01, EC05, EC08, EC10 | 10 user khác `A`. | Đúng 11 dòng, đủ mọi user. |
| BVA-FR19-05 | `K = 1.000` (`9*`) | EC01, EC05, EC08, EC10 | 1.000 user khác `A`. | Đúng 1.001 dòng, đủ mọi user; không khẳng định 1.000 là giới hạn. |
| BVA-FR19-06 | `H = 1` | EC17, EC18 | Mở trang Quản lý người dùng, đếm `<h1>`. | `H = 1`. |
| BVA-FR19-07 | `P = 0` | EC10, EC11 | DB có mật khẩu cho user; kiểm tra toàn bộ JSON response và UI. | `P = 0`. |

### 3.3 Giả định và điểm yếu (HW02)

- FR-19 không quy định cột bắt buộc ngoài việc cấm lộ mật khẩu; không FAIL chỉ vì UI không hiện tên, số điện thoại hay địa chỉ.
- Đặc tả không quy định mã HTTP, câu thông báo, dialog xác nhận xóa, hay hành vi với `targetId` không tồn tại.
- Domain Testing có thể bỏ sót lỗi theo chuỗi trạng thái; nên bổ sung state transition: đăng nhập Admin → xóa user khác → tải lại → thử tự xóa → đăng xuất.

---

## 4. Kết quả chạy tay ở HW02 và bug đã ghi nhận

Chạy ngày 21/10/2026: Backend `http://localhost:3000`, Admin `http://localhost:5174`, đăng nhập `admin@eshop.com`. Kiểm tra UI bằng trình duyệt, quyền và response trên API. Fixture tạo tạm trong SQLite, khôi phục seed sau khi chạy. Kết quả 19 case: **12 PASS, 7 FAIL**.

| Test ID | Kết quả | Actual Output |
|---|---|---|
| TC-FR19-01 | FAIL | Đủ user, không lộ mật khẩu, nút Xóa đỏ, đúng một `<h1>`, Tab order theo bảng. Nhưng UI còn **Dashboard**, **Role**, `admin`, `user` (không phải tiếng Việt). |
| TC-FR19-02 | PASS | `K = 0`: đúng một dòng `admin@eshop.com`; không có trường mật khẩu. |
| TC-FR19-03 | PASS | Xóa user fixture khác: API 200, chỉ target biến mất, Admin còn. |
| TC-FR19-04 | FAIL | `DELETE /api/admin/users/1` bằng token Admin trả 200 `User deleted`; Admin thực sự biến mất, JWT cũ vẫn dùng được. |
| TC-FR19-05 | FAIL | JWT của `test@eshop.com` (role `user`) gọi `GET /api/admin/users` nhận 200 và toàn bộ user. |
| TC-FR19-06 | FAIL | JWT role `user` gọi `DELETE` nhận 200 và xóa được user fixture. |
| TC-FR19-07 | PASS | Thiếu token: 401, không trả danh sách. |
| TC-FR19-08 | PASS | Token sai gọi DELETE: 403, target còn. |
| TC-FR19-09 | PASS | Email chứa `<img src=x onerror=alert(1)>` hiện dạng chuỗi; không tạo `<img>`, không chạy handler. |
| TC-FR19-10 | FAIL | Xóa ID 999999 vẫn 200 `User deleted`; không user thật nào bị xóa nhưng response báo thành công sai. |
| TC-FR19-11 | FAIL | Truy vấn users bị ép lỗi: API 200 body rỗng; Admin FE **trắng hoàn toàn**, không có thông báo. |
| TC-FR19-12 | FAIL | DB từ chối DELETE nhưng API vẫn 200 `User deleted`, target còn nguyên; UI không báo lỗi. |
| BVA-FR19-01…05 | PASS | `K = 0, 1, 2, 10, 1.000`: API/UI lần lượt `1, 2, 3, 11, 1.001` dòng; không lộ mật khẩu. |
| BVA-FR19-06 | PASS | Đúng một `<h1>`. |
| BVA-FR19-07 | PASS | `P = 0`. |

| Bug ID | Test liên quan | Mô tả | GitHub Issue | Ảnh |
|---|---|---|---|---|
| BUG-FR19-01 | TC-FR19-01 | Giao diện còn nhãn tiếng Anh (Dashboard, Role, admin/user). | [#11](https://github.com/minhthang2k5/eshop-sut/issues/11) | [ảnh](evidence-hw02/bug-fr19-01-language-and-self-delete.jpg) |
| BUG-FR19-02 | TC-FR19-04 | Cho phép xóa chính Admin đang đăng nhập. | [#12](https://github.com/minhthang2k5/eshop-sut/issues/12) | [trước](evidence-hw02/bug-fr19-01-language-and-self-delete.jpg), [sau](evidence-hw02/bug-fr19-02-self-delete-succeeds.jpg) |
| BUG-FR19-03 | TC-FR19-05, TC-FR19-06 | API Admin không kiểm tra role. | [#13](https://github.com/minhthang2k5/eshop-sut/issues/13) | [ảnh](evidence-hw02/bug-fr19-03-nonadmin-admin-api.jpg) |
| BUG-FR19-04 | TC-FR19-11 | Lỗi tải danh sách làm Admin FE trắng hoàn toàn. | [#14](https://github.com/minhthang2k5/eshop-sut/issues/14) | [ảnh](evidence-hw02/bug-fr19-04-load-error-no-feedback.jpg) |
| BUG-FR19-05 | TC-FR19-10, TC-FR19-12 | DELETE báo thành công dù không xóa được. | [#15](https://github.com/minhthang2k5/eshop-sut/issues/15) | [ảnh](evidence-hw02/bug-fr19-05-delete-error-false-success.jpg) |

Ảnh bằng chứng HW02 được chép vào [`evidence-hw02/`](evidence-hw02/).

---

## 5. Bổ sung ở HW04

### 5.1 Khảo sát SUT (17/11/2026)

**Đã dò thật** bằng một spec Playwright tạm (fixture DB + gọi API + mở Admin FE):

| Điểm khảo sát | Kết quả |
|---|---|
| JWT role `user` gọi `GET /api/admin/users` | **200**, trả toàn bộ user (cột `id, name, email, role, login_attempts, locked_until, shipping_address`, không có `password`). |
| Thiếu token / token sai | 401 / 403. |
| `DELETE /api/admin/users/999999` bằng token Admin | 200 `{"message":"User deleted"}`. |
| Trigger SQLite chặn DELETE một user, rồi gọi DELETE | 200 `User deleted`, user **vẫn còn** trong DB. |
| Tạm đổi tên bảng users rồi gọi GET | 200 với body rỗng; mở Admin FE: trang **trắng hoàn toàn**. |
| Trang Quản lý người dùng | Nút Xóa `rgb(239, 68, 68)` (đỏ); đúng 1 `<h1>` ("EShop Admin"); nhãn Dashboard, Role và giá trị `admin`/`user` tiếng Anh; nút Xóa có cả trên dòng Admin. |

**Chỉ đọc code** (`frontend-admin/src/App.jsx`, `backend/server.js`): token Admin lưu ở `localStorage["adminToken"]`; các tab (Dashboard, Người dùng...) là state React, không đổi URL; trang **không có thẻ `<main>`**; xóa không có dialog xác nhận; lỗi xóa chỉ báo bằng `alert` khi request ném lỗi; Admin FE chỉ kiểm tra role **lúc đăng nhập bằng form**, không kiểm tra token có sẵn trong `localStorage`; đăng nhập sai mật khẩu làm tăng `login_attempts` và có thể khóa tài khoản 3 phút.

### 5.2 Case mới

| Test ID | Loại | Căn cứ | Dữ liệu / thao tác | Expected Output |
|---|---|---|---|---|
| TC-FR19-13 | positive | R3; state transition HW02 đề xuất (xóa → tải lại) | `U = {A, U1}`; xóa `U1` trên UI, tải lại trang Admin, rồi `U1` thử đăng nhập | `U1` không còn trong danh sách sau khi tải lại; đăng nhập của `U1` bị từ chối. |
| TC-FR19-14 | negative | FR-12 "Phân hệ Admin chỉ dành cho `role = 'admin'`" (mức UI của BUG-FR19-03) | Đặt JWT hợp lệ của `U1` (role `user`) vào Admin FE rồi mở trang | Không vào được phân hệ Admin (hiện form đăng nhập hoặc từ chối); không hiện danh sách người dùng. |
| TC-FR19-15 | negative | R4 ở mức giao diện (TC-FR19-04 của HW02 kiểm tra qua API) | `U = {A, U1}`; bấm Xóa trên **dòng của chính Admin** | Không xóa được `A` (nút bị vô hiệu/ẩn, hoặc bị từ chối); `A` vẫn còn trong DB và danh sách. |

### 5.3 Tổng hợp

**22 test case** (19 từ HW02 + 3 mới): 4 positive, 11 negative, 7 edge; 3 case mang tag `@exploratory` (baseline TC-FR19-10, 11, 12).

**Dự đoán:** 13 pass (12 case PASS của HW02 + TC-FR19-13), 9 fail (7 case FAIL của HW02 + TC-FR19-14, 15).

---

## 6. Cách tự động hóa từng case

**Dựng dữ liệu.** Fixture DB `replaceUsers(rows, keepIds = [1])` giữ Admin seed (id 1), xóa các user khác, chèn user fixture từ JSON (email `fr19-*@example.test`, mật khẩu fixture riêng); khôi phục toàn bộ bảng users trong `afterEach`. Danh sách `K = 10` và `K = 1.000` sinh từ mẫu trong JSON (`count` + `emailPattern`), không viết tay 1.000 dòng.

**Đăng nhập.** Lấy token qua `POST /api/login` bằng tài khoản trong `data/env.json` hoặc user fixture, đặt vào `localStorage["adminToken"]` bằng `addInitScript`. Không đi qua form đăng nhập (không thuộc FR-19) và **không bao giờ dùng sai mật khẩu** (sẽ tăng `login_attempts`, khóa tài khoản và làm hỏng các test sau).

**Oracle độc lập.** Kết quả xóa được kiểm tra bằng **đọc thẳng DB** (`readUsers()`), không chỉ tin API hoặc UI, vì chính API đang là đối tượng nghi ngờ (BUG-FR19-05).

**Lỗi thật thay vì giả lập** (giữ đúng điều kiện HW02):
- TC-FR19-11: tạm đổi tên bảng users **sau khi** đã lấy token, khôi phục trong `finally`.
- TC-FR19-12: trigger SQLite chặn DELETE đúng user `U1`, gỡ trong `finally`.

Mock bằng `page.route` sẽ cho kết quả khác HW02: trả 500 thì Admin FE hiện `alert` lỗi, che mất bug "báo thành công sai" của backend.

**Áp dụng `references/pitfalls.md` ngay từ thiết kế:**

| Mẫu lỗi | Áp dụng ở FR-19 |
|---|---|
| P3 (SPA) | Tab "Người dùng" là state React, URL không đổi. `openUsers()` chờ heading "Quản lý Người dùng" **và** dòng của Admin hiển thị. |
| P2 (phủ định không neo) | "User đã bị xóa khỏi danh sách": chờ response `DELETE` **và** response `GET /api/admin/users` tải lại sau đó, rồi mới kiểm tra; kèm kiểm tra DB. TC-FR19-14 "không hiện danh sách": neo vào việc trang đã render (form đăng nhập **hoặc** khu vực Admin hiển thị). |
| P1 (soft có retry) | Các checkpoint giao diện (màu, ngôn ngữ, `<h1>`, tab order, mật khẩu trong UI) đọc một lần rồi `expect.soft(value)`. |
| P8 (oracle sai dạng) | "Phản hồi lỗi" chấp nhận `alert`/`confirm` của trình duyệt, `role="alert"`, hoặc chữ báo lỗi; **không** tính việc danh sách tải lại. |
| P10 (dữ liệu dùng chung) | Fixture có khôi phục; không đăng ký user mới qua API; test tự xóa Admin khôi phục Admin cùng id. |
| Không có `<main>` | Locator neo vào heading "Quản lý Người dùng" và bảng ngay sau nó. |

| Test ID | Loại | Tag | Cách thực hiện | Ghi chú automation |
|---|---|---|---|---|
| TC-FR19-01 | positive | | UI + API, `U = {A, U1, U2}` | Số dòng, email; JSON không có khóa chứa `pass` và không chứa giá trị mật khẩu fixture; màu nút (`getComputedStyle`); không có nhãn tiếng Anh trong danh sách JSON; `<h1>` = 1; Tab qua các phần tử của bảng theo thứ tự trên → dưới, trái → phải |
| TC-FR19-02 | positive | | UI + API, `U = {A}` | Như BVA-FR19-01 |
| TC-FR19-03 | positive | | UI: bấm Xóa dòng `U1` | Chờ DELETE + GET; kiểm tra UI và DB còn `{A, U2}` |
| TC-FR19-04 | negative | | API: token Admin `DELETE /api/admin/users/1` | Kiểm tra DB vẫn có `A`; khôi phục nếu bị xóa |
| TC-FR19-05 | negative | | API, token `U1` | Kiểm tra 4xx và không trả mảng |
| TC-FR19-06 | negative | | API, token `U1`, xóa `U2` | 4xx; DB vẫn có `U2` |
| TC-FR19-07 | negative | | API không token | 4xx, không trả mảng |
| TC-FR19-08 | negative | | API token sai, xóa `U1` | 4xx; DB vẫn có `U1` |
| TC-FR19-09 | negative | | UI, email fixture chứa markup | Không có `<img>` trong bảng; không có `dialog`; chuỗi hiện nguyên văn |
| TC-FR19-10 | negative | exploratory | API xóa ID 999999 | DB không đổi; response không được vừa 2xx vừa báo "deleted" |
| TC-FR19-11 | negative | exploratory | Lỗi DB thật khi đọc users, mở Admin FE | Thanh điều hướng/heading còn hiển thị; có phản hồi lỗi |
| TC-FR19-12 | negative | exploratory | Lỗi DB thật khi xóa `U1`, bấm Xóa trên UI | Có phản hồi lỗi; `U1` còn trong DB và danh sách |
| BVA-FR19-01…05 | edge | | UI + API, `K = 0, 1, 2, 10, 1000` | Số dòng = `K + 1`; tập email trên UI = tập email fixture + Admin |
| BVA-FR19-06 | edge | | UI | Đếm `<h1>` |
| BVA-FR19-07 | edge | | UI + API | `P = 0` trong JSON và trong chữ của trang |
| TC-FR19-13 | positive | | UI xóa → `page.reload()` → API login `U1` | `reload` ở đây là chủ ý (dữ liệu nằm ở DB, không phải state React) |
| TC-FR19-14 | negative | | Token `U1` đặt vào `adminToken` | Không thấy heading "Quản lý Người dùng"/bảng user sau khi bấm tab (nếu tab có) |
| TC-FR19-15 | negative | | UI: Xóa trên dòng `A` | Nút bị vô hiệu/ẩn **hoặc** sau thao tác DB vẫn có `A`; khôi phục nếu bị xóa |

Toàn bộ input, expected output, fixture, regex và danh sách nhãn tiếng Anh nằm trong `automation/data/fr19.json`; script không chứa dữ liệu viết cứng.

### 6.1 Kiểu assertion dự kiến (≥ 3)

1. Kiểm tra API: `status()`, JSON (`toHaveLength`, không có khóa `password`).
2. `toHaveCount`: số dòng trong bảng (`K + 1`), số `<h1>`.
3. `toEqual` trên tập email (UI so với fixture), kết quả đọc DB.
4. `toBeVisible`: heading, form đăng nhập, khu vực Admin.
5. `expect.soft` đọc một lần: màu nút, nhãn tiếng Anh, tab order.
6. Bắt sự kiện `dialog` (phản hồi lỗi; XSS không được chạy `alert`).

### 6.2 Điểm không tự động hóa được hoàn toàn

- **"Toàn bộ giao diện tiếng Việt":** chỉ kiểm tra được danh sách nhãn tiếng Anh đã biết (lấy từ HW02 và khảo sát), không phát hiện được nhãn tiếng Anh mới.
- **"Màu đỏ":** so `getComputedStyle().backgroundColor` theo ngưỡng (kênh đỏ cao, xanh lá/xanh dương thấp), không đánh giá cảm nhận màu.
- **Tab order:** kiểm tra trong phạm vi bảng người dùng (checkbox và nút Xóa), không toàn trang.
- **"Phản hồi lỗi quan sát được":** câu chữ không được quy định; chấp nhận nhiều dạng (dialog trình duyệt, `role="alert"`, chữ chứa "lỗi/không thể").
- **Lỗi DB thật:** đổi tên bảng/trigger tác động trực tiếp lên `backend/database.sqlite`; nếu lượt chạy bị ngắt giữa chừng, khởi động lại backend sẽ seed lại DB.
