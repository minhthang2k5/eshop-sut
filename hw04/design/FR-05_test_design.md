# FR-05: Thiết kế test case cho automation

- **Sinh viên:** Trịnh Hồ Minh Thắng, MSSV 23120354
- **Tính năng:** FR-05, Xem danh sách & Tìm kiếm sản phẩm (Web, Pool A)
- **Nguồn test case:** 15 test case do sinh viên thiết kế và chạy tay ở HW02 (Domain Testing + BVA, ngày 19–21/10/2026). Toàn bộ nội dung được chép lại đầy đủ dưới đây để tài liệu này đọc được độc lập. Phần HW04 bổ sung 3 case mới và ghi cách tự động hóa từng case.
- **Trạng thái:** bản nháp do AI (Claude Code) soạn từ báo cáo HW02 và khảo sát SUT, chờ sinh viên duyệt trước khi sinh dữ liệu JSON và script.

---

## 1. Căn cứ đặc tả

Trích từ `README.md` của SUT (repo `ttbhanh/eshop-sut`) và `api_specification.md`.

**FR-05: Xem danh sách & Tìm kiếm sản phẩm**

| Mã | Quy tắc |
|---|---|
| R1 | Trang chủ hiển thị danh sách **tất cả** sản phẩm dạng lưới (grid). |
| R2 | Mỗi sản phẩm hiển thị: **Ảnh** (tỷ lệ chuẩn, có **alt text mô tả**), **Tên sản phẩm**, **Giá** (đơn vị **₫**, định dạng phân cách hàng nghìn). |
| R3 | Thanh tìm kiếm tìm **theo tên** sản phẩm. |
| R4 | Từ khóa tìm kiếm phải được **hiển thị an toàn** (không render HTML). |
| R5 | Khi đang tải dữ liệu phải hiển thị trạng thái **loading**. |
| R6 | Khi không có kết quả tìm kiếm phải hiển thị thông báo **empty state** phù hợp. |
| R7 | Trang chủ chỉ có **đúng một thẻ `<h1>`**. |

**Yêu cầu chung liên quan**

| Nguồn | Nội dung dùng cho FR-05 |
|---|---|
| FR-21 | Luôn dùng ký hiệu `₫` với phân cách hàng nghìn; mỗi trang có đúng 1 thẻ `<h1>` mô tả nội dung trang. |
| FR-24 | Empty state phải có icon/hình minh họa và message thân thiện; mọi ảnh sản phẩm phải có `alt` mô tả nội dung (không để rỗng). |
| API 3.1 | `GET /api/products`, query tùy chọn `?search=keyword` để tìm sản phẩm theo tên. |

**Dữ liệu seed của SUT** (backend seed lại mỗi lần khởi động):

| id | Tên | Giá | Mô tả |
|---|---|---|---|
| 1 | iPhone 15 Pro Max | 30.000.000 | Điện thoại cao cấp của Apple |
| 2 | Samsung Galaxy S24 Ultra | 28.000.000 | Màn hình hiển thị xuất sắc, camera siêu zoom |
| 3 | MacBook Pro M3 | 45.000.000 | Laptop chuyên nghiệp mạnh mẽ |
| 4 | Tai nghe AirPods Pro 2 | 6.000.000 | Chống ồn chủ động xuất sắc |
| 5 | Bàn phím cơ Keychron Q1 | 4.000.000 | Gõ cực sướng, thiết kế kim loại |

---

## 2. Domain Testing (HW02)

### 2.1 Biến Input / Output

| Biến | Input/Output | Kiểu / đơn vị | Quy tắc / căn cứ |
|---|---|---|---|
| `P`: danh sách sản phẩm backend trả về | Input dữ liệu | Danh sách; mỗi bản ghi dùng được có `name`, `price`, `imageUrl`; có thể rỗng | Trang chủ hiển thị tất cả sản phẩm (R1); API 3.1 cung cấp danh sách. |
| `q`: từ khóa tìm kiếm | Input người dùng | Chuỗi, có thể không truyền | Tìm theo **tên** (R3); `search` là tham số tùy chọn. Có nội dung là Valid; rỗng/chỉ khoảng trắng là Invalid (kỳ vọng exploratory). |
| Trạng thái tải dữ liệu | Input môi trường | Đang chờ / thành công / lỗi hoặc không phản hồi | Đang chờ thì có loading (R5); thành công thì hiện danh sách hoặc empty state; lỗi thì có trạng thái lỗi. |
| `R`: tập kết quả | Output | Danh sách sản phẩm | Không tìm: toàn bộ sản phẩm. Có tìm: sản phẩm có tên phù hợp. Rỗng: empty state (R6). |
| Lưới và thẻ sản phẩm | Output UI | Mỗi thẻ: ảnh, tên, giá | Ảnh tỷ lệ chuẩn, alt mô tả; giá `₫` có phân cách hàng nghìn (R2, FR-21, FR-24). |
| Từ khóa được hiển thị | Output UI | Văn bản | Không render HTML (R4). |
| Chỉ báo loading | Output UI | Trạng thái | Có trong lúc chờ dữ liệu (R5). |
| Empty state | Output UI | Trạng thái | Có khi tìm không ra kết quả (R6); câu chữ cụ thể không được quy định. |
| Thông báo lỗi tải dữ liệu | Output UI | Trạng thái | Có khi API lỗi; không thay bằng empty state (kỳ vọng exploratory). |
| Số thẻ `<h1>` | Output UI | Số nguyên | Đúng 1 (R7, FR-21). |

Nguyên tắc: xác nhận dữ liệu sản phẩm hiện có trước khi chọn từ khóa; **không** suy ra thuật toán khớp tên, giới hạn độ dài `q` hay quy tắc hoa/thường từ mã nguồn SUT.

### 2.2 Lớp tương đương (EC)

| Mã EC | Điều kiện / biến | Equivalence Class | Valid / Invalid | Expected Output |
|---|---|---|---|---|
| EC01 | `q`, chế độ xem | Không truyền `q` (xem trang chủ) | Valid | Hiện toàn bộ `P` dạng lưới. |
| EC02 | `q`, nội dung | Có ít nhất một ký tự không phải khoảng trắng | Valid | Tìm theo tên; kết quả rơi vào EC05 hoặc EC06. |
| EC03 | `q`, nội dung | Người dùng chủ động gửi `q = ""` | Invalid | Không tìm kiếm rỗng; yêu cầu nhập từ khóa, không hiện empty state như một kết quả. |
| EC04 | `q`, nội dung | `q` chỉ gồm khoảng trắng, ví dụ `"   "` | Invalid | Sau khi bỏ khoảng trắng đầu/cuối, xử lý như EC03. |
| EC05 | Quan hệ `q`–`P` | `q` ∈ EC02 và có ít nhất một sản phẩm có tên phù hợp | Valid | Hiện tập kết quả khác rỗng gồm các sản phẩm phù hợp. |
| EC06 | Quan hệ `q`–`P` | `q` ∈ EC02 và không sản phẩm nào có tên phù hợp | Valid | Hiện empty state phù hợp. Đây là kết quả hợp lệ vì FR-05 yêu cầu xử lý trường hợp này. |
| EC07 | Phản hồi API | API trả thành công | Valid | Khi chờ có loading; sau đó render theo EC01, EC05 hoặc EC06. |
| EC08 | Phản hồi API | API không phản hồi, lỗi mạng hoặc lỗi HTTP | Invalid | Có trạng thái lỗi dễ hiểu, ứng dụng không vỡ, không hiện empty state thay cho lỗi. |
| EC09 | Bản ghi sản phẩm | Mỗi bản ghi có `name`, `price`, `imageUrl` dùng được | Valid | Mỗi thẻ có ảnh đúng tỷ lệ, alt mô tả, tên và giá `₫` có phân cách hàng nghìn. |
| EC10 | Bản ghi sản phẩm | Một bản ghi thiếu hoặc sai giá trị ở `name`, `price` hoặc `imageUrl` | Invalid | UI không vỡ, không render sai định dạng; bỏ qua bản ghi hoặc hiện placeholder. |

**Kỳ vọng exploratory:** EC03, EC04 (validate query rỗng/khoảng trắng), EC08 (trạng thái lỗi) và EC10 (fallback cho bản ghi lỗi) là kỳ vọng do người kiểm thử bổ sung. FR-05 không quy định các hành vi này, nên Pass/Fail được chấm theo oracle bổ sung và **không** coi là vi phạm đặc tả.

**Output checkpoint:** từ khóa có dạng HTML (ví dụ `<b>ao</b>`) vẫn là một đại diện của EC02, không phải input Invalid; nó phải hiện dưới dạng chữ (R4). Trang chủ có đúng một `<h1>` (R7). Đây là yêu cầu output áp dụng đồng thời với các EC, không phải một cặp phân lớp của input.

### 2.3 Test case phủ từng EC

| Test ID | EC được phủ | Dữ liệu / thao tác | Expected Output |
|---|---|---|---|
| TC-FR05-01 | EC01 | Mở trang chủ, không truyền `q`; API trả thành công 5 bản ghi seed. Quan sát trong lúc request đang chờ và sau khi hoàn tất. | Lúc chờ có loading. Sau đó hiện đủ 5 sản phẩm dạng lưới; mỗi thẻ có ảnh, alt, tên, giá `₫`; trang có đúng một `<h1>`. |
| TC-FR05-02 | EC02 | Nhập `iPhone` rồi tìm. | Hiện kết quả theo tên, gồm `iPhone 15 Pro Max`. |
| TC-FR05-03 | EC02 | Nhập `<b>ZZZ-no-match</b>` rồi tìm. | Không có kết quả nên hiện empty state; từ khóa hiện dạng chữ, không render thẻ `<b>`. |
| TC-FR05-04 | EC03 | Chủ động gửi tìm kiếm với `q = ""`. | Không tìm kiếm rỗng; yêu cầu nhập từ khóa, không hiện empty state như kết quả. |
| TC-FR05-05 | EC04 | Chủ động gửi tìm kiếm với `q = "   "`. | Xử lý như TC-FR05-04 sau khi bỏ khoảng trắng đầu/cuối. |
| TC-FR05-02 | EC05 | Dùng lại TC-FR05-02. | Có tập kết quả khác rỗng phù hợp với tên. |
| TC-FR05-03 | EC06 | Dùng lại TC-FR05-03. | Có empty state phù hợp. |
| TC-FR05-01 | EC07 | Dùng lại TC-FR05-01. | API thành công; loading kết thúc và giao diện render dữ liệu. |
| TC-FR05-06 | EC08 | Nhập `iPhone`; mô phỏng API không phản hồi / lỗi mạng / lỗi HTTP. | Có trạng thái lỗi dễ hiểu, ứng dụng không vỡ, không thay lỗi bằng empty state. |
| TC-FR05-01 | EC09 | Dùng lại TC-FR05-01. | Bản ghi đầy đủ được render đúng trên thẻ. |
| TC-FR05-07 | EC10 | Mở trang chủ; API trả thành công một danh sách có đúng một bản ghi thiếu `imageUrl`. | UI không vỡ, không render sai định dạng; bỏ qua bản ghi lỗi hoặc có placeholder. |

### 2.4 Bộ test tối thiểu (minimum set)

EC01, EC05, EC06 là ba hành vi hợp lệ loại trừ nhau nên cần ba test riêng. EC03, EC04, EC08, EC10 là bốn điều kiện Invalid cần cô lập. Vậy cần tối thiểu **7 test**.

| Test ID | EC được phủ | Dữ liệu / thao tác | Expected Output |
|---|---|---|---|
| TC-FR05-01 | EC01, EC07, EC09 | Không truyền `q`; API thành công trả 5 bản ghi seed. | Loading khi chờ; sau đó đủ 5 sản phẩm đúng lưới/thẻ và đúng một `<h1>`. |
| TC-FR05-02 | EC02, EC05, EC07, EC09 | Tìm `iPhone`. | Kết quả khác rỗng, gồm `iPhone 15 Pro Max`. |
| TC-FR05-03 | EC02, EC06, EC07 | Tìm `<b>ZZZ-no-match</b>`. | Empty state; từ khóa hiện dạng chữ, không render HTML. |
| TC-FR05-04 | EC03 | Gửi `q = ""`. | Không tìm kiếm rỗng; yêu cầu nhập từ khóa. |
| TC-FR05-05 | EC04 | Gửi `q = "   "`. | Xử lý như tìm kiếm rỗng sau khi bỏ khoảng trắng. |
| TC-FR05-06 | EC02, EC08 | Tìm `iPhone`; mô phỏng API lỗi. | Có trạng thái lỗi, không vỡ giao diện, không hiện empty state. |
| TC-FR05-07 | EC01, EC07, EC10 | Không truyền `q`; API trả một bản ghi thiếu `imageUrl`. | Không vỡ giao diện; bản ghi lỗi bị bỏ qua hoặc có placeholder. |

---

## 3. Boundary Value Analysis (HW02)

### 3.1 Biến có biên

| Biến / điều kiện | LB/UB từ đặc tả | Điểm biên chọn | Lý do |
|---|---|---|---|
| Độ dài `trim(q)` | LB = 1; UB không quy định | 0, 1, 2; `8*` = 1; `9*` = 10.000 | Độ dài 0 thuộc EC03/EC04; từ 1 trở lên thuộc EC02. `8*` là từ khóa hợp lệ ngắn nhất; `9*` là 10.000 ký tự để kiểm tra dữ liệu rất lớn. Không tự đặt UB. |
| Số phần tử của `R` | LB = 0; UB không quy định | 0, 1, 2 | `|R| = 0` → empty state (EC06); `|R| ≥ 1` → hiện thẻ (EC05). |
| Số thẻ `<h1>` | LB = UB = 1 | 0, 1, 2 | Ràng buộc output. Kiểm tra điểm hợp lệ 1; 0 và 2 là lỗi cấu trúc chỉ phát hiện được bằng assertion trên DOM. |

**Fixture có kiểm soát cho BVA:** khi cần đúng 1 hoặc 2 kết quả, bảng sản phẩm được thay tạm bằng các sản phẩm có tên trùng chính xác với `q` (`a`, `ab`), để kết quả không phụ thuộc vào quy tắc khớp một phần. Mọi sản phẩm trong fixture đều có `name`, `price`, `imageUrl` hợp lệ. Sau mỗi case, dữ liệu seed được khôi phục.

### 3.2 Test case BVA

| Test ID | Biến / điểm biên | EC | Dữ liệu / thao tác tại biên | Expected Output |
|---|---|---|---|---|
| BVA-FR05-01 | `len(trim(q)) = 0` (LB−1) | EC03 | Gửi `q = ""`; dữ liệu sản phẩm hợp lệ. | Không tìm kiếm rỗng; yêu cầu nhập từ khóa. |
| BVA-FR05-02 | `len(trim(q)) = 1` (LB, `8*`) | EC02, EC05 | Fixture có đúng 1 sản phẩm tên `a`; tìm `a`. | Hiện đúng 1 sản phẩm. |
| BVA-FR05-03 | `len(trim(q)) = 2` (LB+1) | EC02, EC05 | Fixture có đúng 1 sản phẩm tên `ab`; tìm `ab`. | Hiện đúng 1 sản phẩm. |
| BVA-FR05-04 | `|R| = 0` (LB) | EC02, EC06 | Không có sản phẩm tên `not-found`; tìm `not-found`. | Hiện empty state. |
| BVA-FR05-05 | `|R| = 1` (LB+1) | EC02, EC05, EC09 | Fixture có đúng 1 sản phẩm tên `a`; tìm `a`. | Đúng 1 thẻ có ảnh, alt, tên, giá đúng định dạng. |
| BVA-FR05-06 | `|R| = 2` | EC02, EC05, EC09 | Fixture có 2 sản phẩm khác `id`, cùng tên `a`; tìm `a`. | Đúng 2 thẻ đúng định dạng. |
| BVA-FR05-07 | `<h1> = 1` (LB = UB) | Output checkpoint | Mở trang chủ với dữ liệu hợp lệ; đếm `<h1>` trong DOM. | Đúng 1 thẻ `<h1>`. |
| BVA-FR05-08 | `len(trim(q)) = 10.000` (`9*`) | EC02, EC06, EC07 | `q` gồm 10.000 ký tự `x`; không có tên phù hợp. | Ứng dụng không vỡ; hiện empty state; từ khóa hiện dạng chữ. |

---

## 4. Kết quả chạy tay ở HW02 và bug đã ghi nhận

Chạy tay ngày 19/10/2026 trên Web `http://localhost:5173`, dữ liệu seed 5 sản phẩm. Minimum set: 1 PASS, 6 FAIL. BVA: 2 PASS, 6 FAIL. Tổng 15 case: **3 PASS, 12 FAIL** (7 FAIL theo đặc tả, 5 FAIL exploratory).

| Test ID | Kết quả | Actual Output |
|---|---|---|
| TC-FR05-01 | FAIL | Đủ 5 thẻ trong grid, nhưng có 2 thẻ `<h1>`; 5 ảnh đều `alt=""`; giá ghi `VND` thay vì `₫`; không thấy loading. |
| TC-FR05-02 | PASS | Tìm `iPhone` trả đúng 1 thẻ `iPhone 15 Pro Max`. |
| TC-FR05-03 | FAIL | 0 thẻ nhưng không có empty state; vùng từ khóa chứa thẻ `<b>` thật, chữ bị in đậm. |
| TC-FR05-04 | FAIL (exploratory) | Không từ chối query rỗng; UI hiện lại toàn bộ 5 sản phẩm. |
| TC-FR05-05 | FAIL (exploratory) | UI hiện "Kết quả tìm kiếm cho:" và vẫn hiện 5 sản phẩm. |
| TC-FR05-06 | FAIL (exploratory) | Không có trạng thái lỗi; vùng kết quả trống. |
| TC-FR05-07 | FAIL (exploratory) | Thẻ có khung ảnh trống, `src = null`, `alt = ""`. |
| BVA-FR05-01 | FAIL (exploratory) | Không có validation cho query rỗng. |
| BVA-FR05-02 | PASS | Fixture 1 sản phẩm `a`; tìm `a` hiện đúng 1 thẻ. |
| BVA-FR05-03 | PASS | Fixture 1 sản phẩm `ab`; tìm `ab` hiện đúng 1 thẻ. |
| BVA-FR05-04 | FAIL | 0 thẻ nhưng không có empty state. |
| BVA-FR05-05 | FAIL | Đúng 1 thẻ nhưng ảnh `alt=""`, giá `1,000 VND`. |
| BVA-FR05-06 | FAIL | Đúng 2 thẻ nhưng ảnh `alt=""`, giá dùng `VND`. |
| BVA-FR05-07 | FAIL | DOM có 2 `<h1>`: "Danh sách sản phẩm" và "Hiển thị n sản phẩm". |
| BVA-FR05-08 | FAIL | Nhận 10.000 ký tự, UI không crash; 0 thẻ nhưng không có empty state. |

| Bug ID | Test liên quan | Mô tả | GitHub Issue | Ảnh |
|---|---|---|---|---|
| BUG-FR05-01 | TC-FR05-03 | Từ khóa có markup bị render thành HTML (nguy cơ XSS). | [#1](https://github.com/minhthang2k5/eshop-sut/issues/1) | [ảnh](evidence-hw02/bug-fr05-01-02-xss-empty.png) |
| BUG-FR05-02 | TC-FR05-03, BVA-FR05-04, BVA-FR05-08 | Không có empty state khi tìm không ra kết quả. | [#1](https://github.com/minhthang2k5/eshop-sut/issues/1) | [ảnh](evidence-hw02/bug-fr05-01-02-xss-empty.png) |
| BUG-FR05-03 | TC-FR05-04, TC-FR05-05, BVA-FR05-01 | Exploratory: không validate query rỗng / chỉ có khoảng trắng. | [#2](https://github.com/minhthang2k5/eshop-sut/issues/2) | [ảnh](evidence-hw02/bug-fr05-03-whitespace.png) |
| BUG-FR05-04 | TC-FR05-06 | Exploratory: API lỗi nhưng UI không báo lỗi. | [#3](https://github.com/minhthang2k5/eshop-sut/issues/3) | [ảnh](evidence-hw02/bug-fr05-04-network-error.png) |
| BUG-FR05-05 | TC-FR05-01, BVA-FR05-05, BVA-FR05-06 | Ảnh `alt=""`; giá dùng `VND` thay vì `₫`. | [#4](https://github.com/minhthang2k5/eshop-sut/issues/4) | [ảnh](evidence-hw02/bug-fr05-05-06-home.png) |
| BUG-FR05-06 | TC-FR05-01, BVA-FR05-07 | Trang chủ có 2 thẻ `<h1>`. | [#4](https://github.com/minhthang2k5/eshop-sut/issues/4) | [ảnh](evidence-hw02/bug-fr05-05-06-home.png) |
| BUG-FR05-07 | TC-FR05-07 | Exploratory: sản phẩm thiếu `imageUrl` hiện khung ảnh trống, không có fallback. | [#5](https://github.com/minhthang2k5/eshop-sut/issues/5) | [ảnh](evidence-hw02/bug-fr05-07-missing-image.png) |

Ảnh bằng chứng của HW02 được chép vào thư mục [`evidence-hw02/`](evidence-hw02/) cạnh tài liệu này.

---

## 5. Bổ sung ở HW04

### 5.1 Khảo sát SUT (17/11/2026)

Gọi thẳng `GET /api/products?search=…` với dữ liệu seed:

| Từ khóa | Kết quả thật |
|---|---|
| `iPhone` | 1 sản phẩm |
| `Pro` | 3 sản phẩm |
| `xyz123` | 0 sản phẩm |
| `Điện thoại` (chỉ có trong mô tả) | 0 sản phẩm |
| `%`, `_`, `' OR '1'='1` | **cả 5 sản phẩm**: backend ghép chuỗi vào câu SQL `LIKE` |
| `o'` | **HTTP 500**, trả trang `<h1>Database Error</h1>` chứa lỗi SQLite |

HW02 chưa có case nào cho ba lớp: từ khóa chỉ khớp mô tả, ký tự đặc biệt của SQL, ký tự đại diện. HW04 bổ sung 3 case:

| Test ID | Loại | Căn cứ | Dữ liệu / thao tác | Expected Output |
|---|---|---|---|---|
| TC-FR05-08 | negative | R3 (chỉ tìm **theo tên**), R6 | Tìm `Điện thoại` (chỉ có trong mô tả của iPhone) | 0 thẻ sản phẩm và có empty state. |
| TC-FR05-09 | negative · exploratory | Không lộ lỗi kỹ thuật cho người dùng (xem bug BUG-02 của HW03) | Tìm `o'` | Trang không chứa "Database Error"/"SQLITE"; hiện kết quả hoặc thông báo thân thiện. |
| TC-FR05-10 | edge · exploratory | R3: `%` không có trong tên sản phẩm nào | Tìm `%` | 0 thẻ sản phẩm và có empty state. |

**Không bổ sung** case về hoa/thường (ví dụ `iphone`, `BÀN PHÍM`): đặc tả không quy định quy tắc hoa/thường, và HW02 đã chủ động không suy ra quy tắc này. HW04 giữ nhất quán.

### 5.2 Tổng hợp

**18 test case** (15 từ HW02 + 3 mới): 2 positive, 6 negative, 10 edge; 7 case mang tag `@exploratory`.

---

## 6. Cách tự động hóa từng case

| Test ID | Loại | Tag | Cách dựng dữ liệu | Ghi chú automation |
|---|---|---|---|---|
| TC-FR05-01 | positive | | Seed thật; `page.route` làm chậm `GET /api/products` 1,5 s | Kiểm tra loading lúc chờ; sau đó 5 thẻ, alt, giá, `<h1>` bằng `expect.soft` để thấy đủ mọi lỗi |
| TC-FR05-02 | positive | | Seed thật | Đối chiếu số thẻ với response API |
| TC-FR05-03 | negative | | Seed thật | Kiểm tra từ khóa hiện nguyên văn, không có `<b>` con trong vùng từ khóa |
| TC-FR05-04 | negative | exploratory | Seed thật | Bấm Tìm với ô trống |
| TC-FR05-05 | negative | exploratory | Seed thật | Gõ 3 khoảng trắng rồi bấm Tìm |
| TC-FR05-06 | negative | exploratory | `page.route` hủy request tìm kiếm (`abort`) | Kiểm tra có thông báo lỗi, không có empty state |
| TC-FR05-07 | edge | exploratory | `page.route` trả danh sách giả có 1 bản ghi `imageUrl = null` | Dữ liệu giả lấy từ file JSON |
| BVA-FR05-01 | edge | exploratory | Seed thật | Giống TC-FR05-04, khác góc nhìn (biên độ dài 0) |
| BVA-FR05-02 | edge | | Fixture DB: tạm thay bảng `products` bằng 1 sản phẩm `a` | Khôi phục seed sau test |
| BVA-FR05-03 | edge | | Fixture DB: 1 sản phẩm `ab` | Khôi phục seed sau test |
| BVA-FR05-04 | edge | | Seed thật | Tìm `not-found` |
| BVA-FR05-05 | edge | | Fixture DB: 1 sản phẩm `a` | Kiểm tra alt, giá `₫` trên thẻ |
| BVA-FR05-06 | edge | | Fixture DB: 2 sản phẩm cùng tên `a` | Kiểm tra 2 thẻ, alt, giá |
| BVA-FR05-07 | edge | | Seed thật | Đếm `<h1>` sau khi danh sách tải xong |
| BVA-FR05-08 | edge | | Seed thật; chuỗi sinh từ JSON (`"x"` lặp 10.000 lần) | Không có lỗi trang; empty state |
| TC-FR05-08 | negative | | Seed thật | Tìm `Điện thoại` |
| TC-FR05-09 | negative | exploratory | Seed thật | Đọc response và nội dung trang |
| TC-FR05-10 | edge | exploratory | Seed thật | Tìm `%` |

Toàn bộ input, expected output và fixture được lưu trong `automation/data/fr05.json`, script không chứa dữ liệu viết cứng.

### 6.1 Kiểu assertion dự kiến (đề yêu cầu ≥ 3)

1. `toHaveCount`: số thẻ sản phẩm, số `<h1>`.
2. `toHaveText` / `toContainText`: tên sản phẩm, dòng từ khóa.
3. `toHaveAttribute` + regex: `alt` không rỗng; giá khớp `^\d{1,3}(\.\d{3})* ₫$`.
4. `toBeVisible` / `toBeHidden`: loading, empty state, thông báo lỗi.
5. Kiểm tra API: `waitForResponse` + `status()`, đối chiếu số thẻ với số bản ghi API trả về.
6. `expect.soft`: kiểm nhiều yêu cầu trên mọi thẻ mà không dừng ở lỗi đầu tiên.

### 6.2 Điểm không tự động hóa được hoàn toàn

- **"Tỷ lệ chuẩn" của ảnh:** đặc tả không nêu tỷ lệ cụ thể; chỉ kiểm tra ảnh tải được (`naturalWidth > 0`).
- **"Alt text mô tả":** chất lượng mô tả là chủ quan; chỉ kiểm tra `alt` không rỗng và chứa tên sản phẩm.
- **Câu chữ của empty state / loading / thông báo lỗi:** đặc tả không quy định; dùng regex nới rộng (ví dụ `không tìm thấy|không có (sản phẩm|kết quả)`) hoặc `role="status"` / `role="alert"`, `aria-busy`.
- **Icon/hình minh họa của empty state (FR-24):** chỉ kiểm tra được có phần tử ảnh/icon trong vùng empty state, không đánh giá được ảnh có "phù hợp" hay không.
- **Fixture DB:** nếu lượt chạy bị ngắt giữa chừng, dữ liệu có thể chưa được khôi phục; khởi động lại backend sẽ seed lại.
