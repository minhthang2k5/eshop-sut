# FR-07: Thiết kế test case cho automation

- **Sinh viên:** Trịnh Hồ Minh Thắng, MSSV 23120354
- **Tính năng:** FR-07, Giỏ hàng (Web, Pool B)
- **Nguồn test case:** HW02 có 16 test case do sinh viên thiết kế và chạy tay bằng Domain Testing và BVA (ngày 20/10/2026). Toàn bộ nội dung được chép lại đầy đủ dưới đây để tài liệu này đọc được độc lập. Phần HW04 bổ sung 3 case mới và ghi cách tự động hóa từng case.
- **Trạng thái:** bản nháp do AI (Claude Code) soạn từ báo cáo HW02 và khảo sát SUT. Sinh viên cần duyệt trước khi sinh dữ liệu JSON và script.

---

## 1. Căn cứ đặc tả

Trích từ `README.md` của SUT (repo `ttbhanh/eshop-sut`) và `api_specification.md`.

**FR-07: Giỏ hàng (Shopping Cart)**

| Mã | Quy tắc |
|---|---|
| R1 | Bảng giỏ có 5 cột: **Sản phẩm**, **Đơn giá**, **Số lượng** (có nút **+/-** để chỉnh), **Thành tiền**, **Thao tác**. |
| R2 | Thêm cùng một sản phẩm vào giỏ sẽ **tăng số lượng**, không tạo dòng mới. |
| R3 | Nút **Xóa sản phẩm** phải có **dialog xác nhận** trước khi thực hiện. |
| R4 | Có nút **Tiếp tục mua sắm** để quay về trang chủ. |
| R5 | Tổng tiền có nhãn chính xác **"Tổng cộng"** (không phải "Tổng tạm tính"). |
| R6 | Giỏ trống phải có **hình minh họa** và **thông báo rõ ràng**. |

**Yêu cầu liên quan**

| Nguồn | Nội dung dùng cho FR-07 |
|---|---|
| FR-06 | Trang chi tiết có ô **Số lượng** (chỉ nhận số nguyên dương, tối thiểu 1). Nút **Thêm vào giỏ hàng**, sau khi bấm phải có phản hồi trực quan (toast hoặc badge cập nhật). |
| FR-21 | Tiền luôn dùng ký hiệu `₫` với phân cách hàng nghìn. Mỗi trang có đúng 1 thẻ `<h1>`. |
| FR-23 | Link "Giỏ hàng" phải có **badge số lượng**. Trang con (Giỏ hàng, Thanh toán, Chi tiết sản phẩm) bắt buộc có **breadcrumb**. |
| FR-24 | Sau khi bấm "Thêm vào giỏ" phải có phản hồi trực quan. Xóa item phải có dialog xác nhận. Empty state phải có icon/hình minh họa và message thân thiện. |
| API 4, SEC-02 | `GET /api/cart` và `POST /api/cart` yêu cầu header `Authorization: Bearer <token>`. Body của `POST` gồm `{ id, name, price, quantity }`. Các API bảo mật phải yêu cầu JWT hợp lệ. |

**Fixture danh nghĩa** (dùng cả ở HW02 và HW04):

| Ký hiệu | id | Tên | Giá |
|---|---|---|---|
| A | 101 | A | 10.000 ₫ |
| B | 102 | B | 20.000 ₫ |

`A×2` nghĩa là một dòng A có số lượng 2. Mỗi test độc lập, bắt đầu từ đúng trạng thái giỏ ghi trong bảng.

---

## 2. Domain Testing (HW02)

### 2.1 Biến Input / Output

| Biến | Input/Output | Kiểu / đơn vị | Quy tắc / căn cứ |
|---|---|---|---|
| `auth` | Input/API precondition | Bearer token hợp lệ hoặc thiếu/không hợp lệ | `GET /api/cart` và `POST /api/cart` yêu cầu `Authorization: Bearer <token>` (API 4). |
| `C` | Input trạng thái | Danh sách dòng hàng; `D` = số id phân biệt trong `C` | `D = 0` và `D ≥ 1` là hai trạng thái nghiệp vụ hợp lệ có output khác nhau (FR-07). |
| `p.id` so với `C` | Input | ID sản phẩm | ID mới tạo dòng mới; thêm cùng ID phải tăng số lượng, không tạo dòng mới (R2; API 4.2). |
| `q` | Input | Số nguyên | Chỉ nhận số nguyên dương, tối thiểu 1 khi thêm từ trang chi tiết (FR-06). Đặc tả không nêu cận trên. |
| `adjust` | Input | Bấm `+` hoặc `-` | Mỗi dòng giỏ có nút `+/-` để chỉnh số lượng (R1). Đặc tả không nói `-` tại `q = 1` sẽ làm gì. |
| `deleteChoice` | Input | Hủy/đóng hoặc xác nhận dialog | Xóa phải qua dialog xác nhận (R3; FR-24). |
| `continueShopping` | Input | Bấm | Nút **Tiếp tục mua sắm** quay về trang chủ (R4). |
| Bảng giỏ, thành tiền, tổng tiền | Output | Bảng; tiền `₫` | Đủ 5 cột; thành tiền = đơn giá × số lượng; tổng = tổng các dòng, nhãn chính xác **"Tổng cộng"** (R1, R5; FR-21). |
| Empty state | Output | Hình minh họa và thông báo | Có khi `D = 0` (R6; FR-24). |
| Breadcrumb, badge, `<h1>` | Output | Điều hướng/DOM | Giỏ hàng là trang con nên có breadcrumb; link Giỏ hàng có badge; trang có đúng một `<h1>` (FR-21; FR-23). |
| Phản hồi từ chối | Output | Không thêm/cập nhật, hoặc API từ chối | FR-06 chỉ nhận `q` hợp lệ; API 4 yêu cầu token. Đặc tả không quy định câu thông báo hay mã HTTP cụ thể. |

### 2.2 Lớp tương đương (EC)

| Mã EC | Điều kiện / biến | Equivalence Class | Valid / Invalid | Expected Output |
|---|---|---|---|---|
| EC01 | `auth` | Có Bearer token hợp lệ | Valid | Cho phép thao tác giỏ. |
| EC02 | `auth` | Thiếu token hoặc token không hợp lệ | Invalid | API từ chối; không trả/thay đổi giỏ qua request đó (EC15). |
| EC03 | `C` | `D = 0` | Valid | Đi vào empty state (EC12). |
| EC04 | `C` | `D ≥ 1`, các dòng hợp lệ | Valid | Đi vào giỏ có hàng (EC13). |
| EC05 | `p.id` | ID của `p` chưa có trong `C` | Valid | Tạo một dòng mới cho `p`; tính lại thành tiền và tổng. |
| EC06 | `p.id` | ID của `p` đã có trong `C` | Valid | Tăng số lượng ở dòng hiện có, không tạo dòng mới. |
| EC07 | `q` | Số nguyên và `q ≥ 1` | Valid | Chấp nhận số lượng. |
| EC08 | `q` | Số nguyên và `q ≤ 0` | Invalid | Từ chối số lượng (EC14). |
| EC09 | `q` | Không phải số nguyên, ví dụ `1.5` | Invalid | Từ chối số lượng (EC14). |
| EC10 | `deleteChoice` | Hủy/đóng dialog xóa | Valid | Giữ nguyên dòng và tổng tiền (EC16). |
| EC11 | `deleteChoice` | Xác nhận xóa | Valid | Xóa dòng được chọn, tính lại tổng (EC17). |
| EC12 | Output empty state | Hình minh họa và thông báo rõ ràng khi `D = 0` | Valid | Có hình minh họa và thông báo. |
| EC13 | Output giỏ có hàng | 5 cột, breadcrumb, badge, đúng một `<h1>`; tiền `₫`; thành tiền và **"Tổng cộng"** đúng công thức | Valid | Render đúng cấu trúc, định dạng và phép tính. |
| EC14 | Output từ chối số lượng | Không thêm/cập nhật dòng có `q` Invalid | Invalid | Không có dòng với số lượng Invalid. |
| EC15 | Output từ chối truy cập | API từ chối request không có token hợp lệ | Invalid | Request bị từ chối; không suy đoán mã HTTP/câu thông báo. |
| EC16 | Output hủy xóa | Dòng và tổng tiền không đổi | Valid | Giỏ giữ nguyên. |
| EC17 | Output xác nhận xóa | Xóa đúng dòng, tính lại tổng; nếu là dòng cuối thì đạt EC12 | Valid | Giỏ và tổng được cập nhật đúng. |
| EC18 | Output điều hướng | Về trang chủ | Valid | Quay về trang chủ. |
| EC19 | `adjust` | Từ `A×1` bấm `+`; rồi từ `A×2` bấm `-` | Valid | Đi vào EC20. |
| EC20 | Output chỉnh số lượng | Số lượng và thành tiền/tổng đổi `1 → 2 → 1` theo `+/-` | Valid | Tính lại đúng sau mỗi lần chỉnh. |

`D = 0` không phải input lỗi: đó là trạng thái hợp lệ mà FR-07 yêu cầu empty state. EC08 và EC09 là hai lớp Invalid loại trừ nhau. Mỗi test Invalid chỉ vi phạm đúng một điều kiện, giữ token, sản phẩm và giỏ hợp lệ. Badge không được kiểm tra theo một con số cụ thể, vì FR-23 không nói badge đếm tổng đơn vị hay số dòng.

### 2.3 Test case phủ từng EC (cũng là minimum set)

HW02 giữ 8 test này làm minimum set. Ca thiếu token (EC02, EC15) và 3 ca robustness đã bị loại khỏi phạm vi HW02. HW04 đưa ca thiếu token trở lại (TC-FR07-09, mục 5).

| Test ID | Partitions Tested | Dữ liệu / thao tác | Expected Output |
|---|---|---|---|
| TC-FR07-01 | EC01, EC03, EC12 | Oracle: FR-07, FR-24. `auth` hợp lệ; mở giỏ với `C = []`. | Có hình minh họa và thông báo giỏ trống rõ ràng. |
| TC-FR07-02 | EC01, EC03, EC05, EC07, EC13, EC19, EC20 | Oracle: FR-06, FR-07, FR-21, FR-23. `auth` hợp lệ; từ `C = []`, thêm A với `q = 1`, bấm `+`, rồi bấm `-`. | Có nút `+/-`; số lượng/tổng lần lượt `1 / 10.000 ₫ → 2 / 20.000 ₫ → 1 / 10.000 ₫`; một dòng A, đủ 5 cột, breadcrumb, badge và đúng một `<h1>`. |
| TC-FR07-03 | EC01, EC04, EC06, EC07, EC13 | Oracle: FR-07. `auth` hợp lệ; từ `A×1`, thêm lại A với `q = 1`. | Vẫn đúng một dòng A, số lượng 2; thành tiền và tổng `20.000 ₫`. |
| TC-FR07-04 | EC01, EC03, EC05, EC08, EC14 | Oracle: FR-06. `auth` hợp lệ; từ `C = []`, thử thêm A với `q = 0`. | Từ chối; không tạo dòng A số lượng 0. |
| TC-FR07-05 | EC01, EC03, EC05, EC09, EC14 | Oracle: FR-06. `auth` hợp lệ; từ `C = []`, thử thêm A với `q = 1.5`. | Từ chối; không tạo dòng A số lượng không nguyên. |
| TC-FR07-06 | EC01, EC04, EC10, EC16 | Oracle: FR-07, FR-24. `auth` hợp lệ; từ `A×1`, bấm Xóa A rồi hủy dialog. | Dialog xuất hiện trước khi xóa; A và tổng `10.000 ₫` giữ nguyên. |
| TC-FR07-07 | EC01, EC04, EC11, EC12, EC17 | Oracle: FR-07, FR-24. `auth` hợp lệ; từ `A×1`, bấm Xóa A rồi xác nhận. | Xóa A, tổng được tính lại; giỏ chuyển sang empty state. |
| TC-FR07-08 | EC01, EC18 | Oracle: FR-07. `auth` hợp lệ; ở trang giỏ, bấm **Tiếp tục mua sắm**. | Điều hướng về trang chủ. |

---

## 3. Boundary Value Analysis (HW02)

### 3.1 Biến có biên

`q` là số nguyên nên `delta = 1`. FR-06 cho cận dưới đóng `LB = 1` nhưng không cho cận trên, nên không tự đặt UB. `D` là số dòng phân biệt, cận dưới 0, không có UB. Các giá trị `9*` chỉ là **dữ liệu cực trị** do người kiểm thử chọn, không phải giới hạn của UI hay đặc tả. `id`, token và lựa chọn dialog là miền không có thứ tự nên không áp dụng BVA (đã phủ bằng EC). Giá và tổng tiền chỉ kiểm theo công thức/định dạng, không có biên.

| Biến | LB/UB từ đặc tả | Điểm biên chọn | Lý do |
|---|---|---|---|
| `q`: số lượng | LB = 1; không có UB; `delta = 1` | 0, 1, 2, 10, `9*` = 10.000 | `0/1/2` là LB-1/LB/LB+1; 10 là điểm danh nghĩa; 10.000 là dữ liệu cực trị. |
| `D`: số dòng phân biệt | LB = 0; không có UB | 0, 1, 2 | `D = -1` không biểu diễn được; 2 là điểm danh nghĩa. |

**Sơ đồ 1–9\***: `1` danh nghĩa; `2/3/4` = LB+1/LB/LB-1; `5/6/7` = UB+1/UB/UB-1; `8*/9*` = cực trị thấp/cao.

| Biến | `1` | `2` LB+1 | `3` LB | `4` LB-1 | `5`–`7` | `8*` | `9*` |
|---|---|---|---|---|---|---|---|
| `q` | 10 | 2 | 1 | 0 | N/A (không có UB) | 1 (trùng LB) | 10.000 |
| `D` | 2 | 1 | 0 | N/A (`-1` không biểu diễn được) | N/A | 0 (trùng LB) | Không chọn |

### 3.2 Test case BVA

| Test ID | Biến / điểm biên | Partitions Tested | Dữ liệu / thao tác | Expected Output |
|---|---|---|---|---|
| BVA-FR07-01 | `q = 0` (`4`, LB-1) | EC01, EC03, EC05, EC08, EC14 | Oracle: FR-06. Từ `C = []`, thử thêm A với `q = 0`. | Từ chối; không có dòng A số lượng 0. |
| BVA-FR07-02 | `q = 1` (`3`, LB; `8*`) | EC01, EC03, EC05, EC07, EC13 | Oracle: FR-06, FR-07. Từ `C = []`, thêm A với `q = 1`. | Một dòng A; thành tiền và **"Tổng cộng"** `10.000 ₫`. |
| BVA-FR07-03 | `q = 2` (`2`, LB+1) | EC01, EC03, EC05, EC07, EC13 | Oracle: FR-06, FR-07. Từ `C = []`, thêm A với `q = 2`. | Một dòng A số lượng 2; thành tiền/tổng `20.000 ₫`. |
| BVA-FR07-04 | `q = 10` (`1`, danh nghĩa) | EC01, EC03, EC05, EC07, EC13 | Oracle: FR-06, FR-07. Từ `C = []`, thêm A với `q = 10`. | Một dòng A số lượng 10; thành tiền/tổng `100.000 ₫`. |
| BVA-FR07-05 | `q = 10.000` (`9*`) | EC01, EC03, EC05, EC07, EC13 | Oracle: FR-06, FR-07. Từ `C = []`, thêm A với `q = 10.000`. | Một dòng A số lượng 10.000; thành tiền/tổng `100.000.000 ₫`. Không khẳng định đây là giá trị lớn nhất UI cho phép. |
| BVA-FR07-06 | `D = 0` (`3`, LB; `8*`) | EC01, EC03, EC12 | Oracle: FR-07, FR-24. Mở `C = []`. | Empty state có hình minh họa và thông báo rõ ràng. |
| BVA-FR07-07 | `D = 1` (`2`, LB+1) | EC01, EC04, EC13 | Oracle: FR-07, FR-21. Mở `C = [A×1]`. | Một dòng A, đủ 5 cột; thành tiền/tổng `10.000 ₫`. |
| BVA-FR07-08 | `D = 2` (danh nghĩa) | EC01, EC04, EC13 | Oracle: FR-07, FR-21. Mở `C = [A×1, B×1]`. | Hai dòng; thành tiền từng dòng đúng; tổng `30.000 ₫`. |

### 3.3 Giả định và điểm yếu (HW02)

- FR-06 không mô tả cách xử lý chuỗi rỗng, khoảng trắng, `NaN` hay số rất lớn trong ô số lượng, nên không tự gán Expected Output cho các trường hợp này.
- FR-07 không nói nút `-` tại `q = 1` sẽ bị vô hiệu, giữ nguyên hay xóa dòng. Đây là câu hỏi cần làm rõ, không đưa vào oracle.
- FR-23 không xác định badge đếm số dòng hay tổng đơn vị, nên chỉ kiểm tra badge có hiện số, không kiểm tra con số cụ thể.
- Domain Testing có thể bỏ sót lỗi về **chuỗi trạng thái** (thêm nhiều sản phẩm → xóa một dòng). HW02 đề xuất bổ sung state transition testing; HW04 thực hiện trong TC-FR07-11.

---

## 4. Kết quả chạy tay ở HW02 và bug đã ghi nhận

Chạy tay ngày 20/10/2026 trên Web `http://localhost:5173`, dùng sản phẩm seed (ví dụ iPhone 15 Pro Max 30.000.000 ₫) thay cho A/B. Kết quả 16 case: **1 PASS, 15 FAIL**.

| Test ID | Kết quả | Actual Output |
|---|---|---|
| TC-FR07-01 | FAIL | Giỏ trống có câu "Giỏ hàng của bạn đang trống" nhưng không có icon/hình minh họa; không có breadcrumb, badge hoặc `<h1>`. |
| TC-FR07-02 | FAIL | Bấm **Thêm vào giỏ hàng** một lần với `q = 1` không thêm hàng và không có phản hồi; giỏ có hàng không có nút `+/-`, breadcrumb, badge, `<h1>`. |
| TC-FR07-03 | FAIL | Thêm lại iPhone tạo hai dòng iPhone riêng, mỗi dòng `q = 1`, thay vì một dòng `q = 2`. |
| TC-FR07-04 | FAIL | Nhập `q = 0`; lần bấm thứ hai tạo dòng `q = 0`, thành tiền `0 ₫`. |
| TC-FR07-05 | FAIL | Ô nhận `1.5`; lần bấm thứ hai thêm một dòng `q = 1` (bị cắt phần thập phân), không từ chối. |
| TC-FR07-06 | FAIL | Bấm **Xóa** xóa dòng ngay; không có dialog để hủy. |
| TC-FR07-07 | FAIL | Dòng bị xóa và tổng cập nhật, nhưng không có dialog xác nhận bắt buộc. |
| TC-FR07-08 | PASS | Link **Tiếp tục mua sắm** ở empty state điều hướng về `/`. |
| BVA-FR07-01 | FAIL | `q = 0` được thêm sau lần bấm thứ hai, thành tiền `0 ₫`. |
| BVA-FR07-02 | FAIL | `q = 1`: lần bấm đầu không thêm sản phẩm; giỏ vẫn rỗng. |
| BVA-FR07-03 | FAIL | `q = 2`: lần bấm đầu không thêm sản phẩm. |
| BVA-FR07-04 | FAIL | `q = 10`: lần bấm đầu không thêm sản phẩm. |
| BVA-FR07-05 | FAIL | `q = 10.000`: ô nhận giá trị nhưng lần bấm đầu không thêm sản phẩm. |
| BVA-FR07-06 | FAIL | `D = 0`: có thông báo nhưng thiếu hình minh họa; thiếu breadcrumb, badge, `<h1>`. |
| BVA-FR07-07 | FAIL | `D = 1`: tính tiền đúng nhưng thiếu `+/-`; cột là **Giá** thay vì **Đơn giá**; nhãn là **Tổng tạm tính** thay vì **Tổng cộng**; thiếu breadcrumb/heading. |
| BVA-FR07-08 | FAIL | `D = 2`: hai dòng, tổng đúng số học, nhưng vẫn thiếu `+/-`, dùng **Giá** và **Tổng tạm tính**, thiếu breadcrumb/badge/`<h1>`. |

| Bug ID | Test liên quan | Mô tả | GitHub Issue | Ảnh |
|---|---|---|---|---|
| BUG-FR07-01 | TC-FR07-01, BVA-FR07-06 | Empty state thiếu hình minh họa. | [#6](https://github.com/minhthang2k5/eshop-sut/issues/6) | [ảnh](evidence-hw02/bug-fr07-1.png) |
| BUG-FR07-02 | TC-FR07-03 | Thêm cùng sản phẩm tạo dòng mới thay vì tăng số lượng. | [#7](https://github.com/minhthang2k5/eshop-sut/issues/7) | [ảnh](evidence-hw02/bug-fr07-2.png) |
| BUG-FR07-03 | TC-FR07-02, BVA-FR07-07, BVA-FR07-08 | Thiếu nút `+/-`; cột "Giá" thay vì "Đơn giá"; nhãn "Tổng tạm tính"; thiếu breadcrumb, badge, `<h1>`. | [#8](https://github.com/minhthang2k5/eshop-sut/issues/8) | [ảnh](evidence-hw02/bug-fr07-2.png) |
| BUG-FR07-04 | TC-FR07-04, TC-FR07-05, BVA-FR07-01 | Cho phép số lượng `0` và `1.5`. | [#9](https://github.com/minhthang2k5/eshop-sut/issues/9) | [ảnh](evidence-hw02/bug-fr07-3.png) |
| BUG-FR07-05 | TC-FR07-02, TC-FR07-06, TC-FR07-07, BVA-FR07-02…05 | Lần bấm "Thêm vào giỏ hàng" đầu tiên không làm gì; nút Xóa xóa ngay, không có dialog. | [#10](https://github.com/minhthang2k5/eshop-sut/issues/10) | [ảnh](evidence-hw02/bug-fr07-4.png) |

Ảnh bằng chứng của HW02 được chép vào thư mục [`evidence-hw02/`](evidence-hw02/) cạnh tài liệu này.

---

## 5. Bổ sung ở HW04

### 5.1 Khảo sát SUT (17/11/2026)

Đọc mã nguồn SUT (`frontend-web/src/context/CartContext.jsx`, `pages/Cart.jsx`, `pages/ProductDetail.jsx`, `pages/Home.jsx`, `backend/server.js`). Các điểm này sẽ được kiểm chứng lại khi chạy script:

| Điểm khảo sát | Kết quả |
|---|---|
| Giỏ hàng trên Web | Chỉ nằm trong state React (`CartContext`), **không gọi API giỏ**, không lưu `localStorage`. Tải lại trang thì giỏ mất. |
| Nút "Thêm vào giỏ hàng" ở trang chi tiết | Lần bấm đầu tiên bị bỏ qua có chủ đích (`clickCount === 0`), lần thứ hai mới thêm. Số lượng đi qua `parseInt`, nên `1.5` thành 1 và `0` vẫn được thêm. |
| Nút "Thêm vào giỏ" ở trang chủ | Thêm ngay với số lượng 1 (không có lỗi lần bấm đầu). |
| Giỏ có hàng | Không có nút **Tiếp tục mua sắm**, chỉ có link **"← Mua tiếp"**. Link "Tiếp tục mua sắm" chỉ có ở giỏ trống. |
| `GET/POST /api/cart` không token | 401 `Unauthorized`; token sai: 403 `Forbidden`. |
| `POST /api/cart` cùng sản phẩm hai lần | Backend `push` thêm phần tử, **không gộp** số lượng. Giỏ lưu trong RAM theo từng user. |

HW04 bổ sung 3 case:

| Test ID | Loại | Căn cứ | Dữ liệu / thao tác | Expected Output |
|---|---|---|---|---|
| TC-FR07-09 | negative | API 4, SEC-02 (EC02, EC15; ca HW02 đã loại khỏi phạm vi) | Gọi `GET /api/cart` và `POST /api/cart` không có token, và với token sai | Cả 4 request bị từ chối (mã 4xx), không trả về danh sách giỏ. |
| TC-FR07-10 | edge · exploratory | R2 áp dụng cho API 4.2 (đặc tả API không nói rõ việc gộp) | Tài khoản có giỏ API rỗng; `POST /api/cart` A với `quantity = 1` hai lần, rồi `GET /api/cart` | Giỏ có đúng 1 phần tử A với `quantity = 2`. |
| TC-FR07-11 | positive | R3, EC17 "xóa đúng dòng" (state transition HW02 đề xuất) | Từ `C = [A×1, B×1]`, xóa A (xác nhận nếu có dialog) | Chỉ còn dòng B; thành tiền và tổng `20.000 ₫`. |

### 5.2 Tổng hợp

**19 test case** (16 từ HW02 + 3 mới): 7 positive, 3 negative, 9 edge; 1 case mang tag `@exploratory`.

---

## 6. Cách tự động hóa từng case

**Dựng dữ liệu chung.** Fixture DB (giống FR-05) tạm thay bảng `products` bằng A (id 101, 10.000) và B (id 102, 20.000), khôi phục seed sau mỗi test. Token của `test@eshop.com` được đặt sẵn vào `localStorage` trước khi mở trang để thỏa điều kiện `auth` hợp lệ.

**Vì giỏ chỉ nằm trong state React**, mọi bước sau khi thêm hàng phải điều hướng **trong app** (bấm link "Giỏ hàng", "Xem chi tiết"), không dùng `page.goto`, nếu không giỏ sẽ bị xóa và test fail vì lý do sai.

**Dựng trạng thái giỏ:**
- `C = []`: mở trang chủ rồi bấm link "Giỏ hàng".
- `A×1`, `[A×1, B×1]` (tiền điều kiện): bấm "Thêm vào giỏ" ở trang chủ, vì nút này hoạt động đúng ngay lần đầu. Như vậy lỗi bấm lần đầu ở trang chi tiết không làm hỏng tiền điều kiện của test khác.
- Thêm từ trang chi tiết (đối tượng kiểm thử): bấm "Xem chi tiết" → nhập số lượng → bấm "Thêm vào giỏ hàng".

| Test ID | Loại | Tag | Cách thực hiện | Ghi chú automation |
|---|---|---|---|---|
| TC-FR07-01 | positive | | Giỏ trống | Kiểm tra thông báo, có `img`/`svg` trong vùng empty state, `<h1>`, breadcrumb |
| TC-FR07-02 | positive | | Chi tiết A, `q = 1`, bấm **một lần**; vào giỏ; bấm `+` rồi `-` | Kiểm tra phản hồi sau khi thêm (toast/badge), 5 cột, breadcrumb, badge, `<h1>` bằng `expect.soft`; sau đó số lượng và tổng sau từng lần bấm |
| TC-FR07-03 | positive | | `A×1` từ trang chủ; thêm A lần nữa | Đếm số dòng A, đọc số lượng và tổng |
| TC-FR07-04 | negative | | Chi tiết A, `q = 0`, bấm **hai lần** | Bấm hai lần để vượt qua lỗi bấm lần đầu (#10); nếu bấm một lần, test sẽ **pass sai** vì không có gì được thêm |
| TC-FR07-05 | negative | | Chi tiết A, `q = 1.5`, bấm **hai lần** | Như trên |
| TC-FR07-06 | positive | | `A×1`; bấm Xóa; hủy dialog | Bắt cả dialog trình duyệt (`confirm`) lẫn dialog HTML (`role="dialog"`/`alertdialog`) |
| TC-FR07-07 | positive | | `A×1`; bấm Xóa; xác nhận | Kiểm tra dialog đã xuất hiện, rồi giỏ chuyển sang empty state |
| TC-FR07-08 | positive | | Giỏ trống; bấm **Tiếp tục mua sắm** | Kiểm tra URL về `/` và danh sách sản phẩm hiện ra |
| BVA-FR07-01 | edge | | Như TC-FR07-04 | Cùng dữ liệu, khác góc nhìn (biên LB-1) |
| BVA-FR07-02 | edge | | Chi tiết A, `q = 1`, bấm một lần | Một dòng, thành tiền và "Tổng cộng" `10.000 ₫` |
| BVA-FR07-03 | edge | | `q = 2`, bấm một lần | `20.000 ₫` |
| BVA-FR07-04 | edge | | `q = 10`, bấm một lần | `100.000 ₫` |
| BVA-FR07-05 | edge | | `q = 10000`, bấm một lần | `100.000.000 ₫` |
| BVA-FR07-06 | edge | | Giỏ trống | Như TC-FR07-01 |
| BVA-FR07-07 | edge | | `A×1` từ trang chủ | 5 cột đúng tên, "Tổng cộng", thành tiền |
| BVA-FR07-08 | edge | | `A×1`, `B×1` từ trang chủ | 2 dòng, thành tiền từng dòng, tổng `30.000 ₫` |
| TC-FR07-09 | negative | | Gọi API bằng `request` của Playwright | Không cần trình duyệt |
| TC-FR07-10 | edge | exploratory | Dùng tài khoản admin (không test UI nào dùng giỏ API của admin); kiểm tra giỏ rỗng trước khi gọi | Giỏ API lưu trong RAM theo user nên cần tài khoản riêng. Không đăng ký user mới vì sẽ làm lệch số user mà FR-19 và global-setup kiểm tra |
| TC-FR07-11 | positive | | `A×1`, `B×1` từ trang chủ; xóa A | Chấp nhận dialog nếu có; kiểm tra B còn lại và tổng |

Toàn bộ input, expected output và fixture được lưu trong `automation/data/fr07.json`, script không chứa dữ liệu viết cứng.

### 6.1 Kiểu assertion dự kiến (đề yêu cầu ≥ 3)

1. `toHaveCount`: số dòng trong giỏ, số `<h1>`.
2. `toHaveText` / `toContainText` + regex: tên cột, nhãn "Tổng cộng", số tiền dạng `10.000 ₫`.
3. `toBeVisible` / `toBeHidden`: empty state, hình minh họa, dialog, breadcrumb, nút `+/-`.
4. `toHaveURL`: điều hướng về trang chủ.
5. Kiểm tra API: `status()` và nội dung JSON (`toEqual`, `toHaveLength`).
6. `expect.soft`: kiểm nhiều yêu cầu giao diện mà không dừng ở lỗi đầu tiên.
7. Bắt sự kiện `dialog` của trình duyệt (`page.on('dialog')`).

### 6.2 Điểm không tự động hóa được hoàn toàn

- **"Hình minh họa" của empty state:** chỉ kiểm tra có phần tử ảnh/icon (`img`, `svg`) trong vùng empty state, không đánh giá ảnh có phù hợp hay không.
- **"Thông báo rõ ràng", "phản hồi trực quan":** câu chữ không được quy định; dùng regex nới rộng (`trống|chưa có sản phẩm`, `đã thêm`) hoặc `role="status"`/`alert`, kèm badge có số.
- **Breadcrumb:** đặc tả không nói cấu trúc; nhận `nav[aria-label*=breadcrumb]` hoặc chuỗi điều hướng chứa "Trang chủ".
- **Dialog xác nhận:** có thể là `window.confirm` hoặc dialog HTML; script chấp nhận cả hai.
- **Định dạng tiền:** SUT dùng `toLocaleString()` nên dấu phân cách phụ thuộc locale của trình duyệt. Test cố định locale `vi-VN` (cấu hình chung) để kết quả giống nhau trên cả 3 trình duyệt.
