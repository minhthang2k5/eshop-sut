# API 1 — Bước 8: Audit + Extend

Nguồn đối chiếu: báo cáo Newman `API1.html` (HW06 API1 Products, chạy 07/12/2026: 327 request, 653 assertion, 111 assertion fail + 1 lỗi request `ECONNRESET`) và source SUT `eshop-sut/backend/server.js`, `eshop-sut/backend/database.js`.

## 1. Tổng hợp

| Nhãn | Số case AI | Tỉ lệ |
|---|---:|---:|
| VALID | 69 | 83,1 % |
| INCOMPLETE | 12 | 14,5 % |
| INVALID | 2 | 2,4 % |
| **Tổng case AI** | **83** | 100 % |
| Case Student (Extend) | 6 | ≥ 5 |

Nhận xét chung về lỗi của AI:

- **Oracle nhìn chung đúng spec, phần lớn case fail là bug thật của SUT**, không phải lỗi case. Lần chạy lộ ra các bug (đối chiếu source):
  - **BUG-A SQL injection ở `search`**: `server.js:145` nối chuỗi `LIKE '%${searchQuery}%'`. Dấu `'` gây 500 (TC12, TC63, TC76), tautology trả toàn bộ bảng (TC53, TC54), `UNION` lộ email + **mật khẩu plaintext** của bảng `users` (TC56).
  - **BUG-B `GET /:id` không tồn tại trả `200 {}`** thay vì 404 (`server.js:162`): TC19–22, TC30–32, TC37, TC43, TC45, TC47, TC58, TC59, TC74, TC75.
  - **BUG-C `price` trả về chuỗi khi id chẵn** (`server.js:163` `row.price.toString()`): TC26, TC28, TC35, TC45, TC47, TC69.
  - **BUG-D POST/PUT/DELETE sản phẩm không có `authenticateToken`, không kiểm role**: không token, token sai format, JWT giả, `alg:none`, token user đều ghi được (TC42, TC49–TC52).
  - **BUG-E Không validate `price` > 0** (TC40, TC41). **BUG-F PUT/DELETE id không tồn tại vẫn 200** (TC43, TC44).
  - **BUG-G Ký tự `%`/`_` không được escape trong LIKE** (TC10, TC11). **BUG-H Trang lỗi là HTML** (500 lộ `SQLITE_ERROR`, 404 mặc định của Express): TC12, TC63, TC76, TC81, TC82. **BUG-I Lộ header `X-Powered-By: Express`** (TC64). **BUG-J URL ~100 KB làm server cắt kết nối (`ECONNRESET`)** (TC65).
- **Lỗi lớn nhất của AI là cô lập dữ liệu (test isolation).** Các case giả định "DB ở trạng thái seed (khởi động lại server)" nhưng collection không reset DB. Case "bị từ chối" (TC40, TC42, TC51, TC52) không có bước dọn khi SUT *không* từ chối, nên để lại rác: sản phẩm `price = 0` (id 12) làm `schema ProductList` fail dây chuyền ở TC44, 46, 48, 60, 62, 64, 68, 70, 71, 78. TC49 (`DELETE /1` không token) **xóa thật sản phẩm seed id 1**, kéo theo TC50, 62, 66, 67, 69, 79 đọc `/1` ra `{}` → khoảng 25 assertion fail là **false positive do môi trường**, không phải bug mới.
- **Oracle yếu/thiếu ở vài chỗ:** kiểm "không đổi" bằng `not_equals name "HACKED"` nên vẫn pass khi sản phẩm đã mất (TC50, TC66). Payload blind SQLi không khớp ngữ cảnh `LIKE '%…%'` nên không phân biệt được (TC57: pass dù SUT dính SQLi). Case gọi lặp chỉ assert ở **lần cuối** (TC78–80, TC83) do thiếu `assert_each`.
- **Oracle tự đặt ngoài spec:** TC09 (bắt buộc trim khoảng trắng) không có căn cứ trong `api_specification.md`.
- **Che khuất bug do dữ liệu:** các case STATE tạo sản phẩm ngẫu nhiên rơi vào id lẻ (TC34, TC46, TC77) nên pass "may mắn", không lộ BUG-C. AI không đọc source nên không biết hành vi phụ thuộc parity id.

## 2. Bảng audit từng case AI

Nhãn: **VALID** / **INVALID** / **INCOMPLETE** (tiêu chí ở audit-guide §1).

| ID | Case | Tech | Type | Nhãn | Lý do | Bản sửa |
|---|---|---|---|---|---|---|
| API1-TC01 | [L01] Danh sách không có search trả tất cả sản phẩm | EP | Spec | VALID | Pass 4/4; đúng 5 sản phẩm seed. | — |
| API1-TC02 | [L02] Tìm khớp một phần tên (Galaxy) | EP | Baseline | VALID | Pass; trả đúng 1 sản phẩm id 2. | — |
| API1-TC03 | [L03] Tìm trùng toàn bộ tên | EP | Spec | VALID | Pass; trả "MacBook Pro M3". | — |
| API1-TC04 | [L04] Tìm khớp nhiều sản phẩm (Pro) | EP | Baseline | VALID | Pass; 3 kết quả, mọi `name` chứa "Pro". | — |
| API1-TC05 | [L05] Tìm Unicode tiếng Việt (phím) | EP | Spec | VALID | Pass; URL-encode UTF-8 đúng, trả "Bàn phím cơ…". | Có thể bổ sung biến thể hoa/thường Unicode (xem TC89). |
| API1-TC06 | [L06] Tìm khác hoa/thường (iphone) | EP | Exploratory | VALID | Pass; SQLite LIKE không phân biệt hoa/thường với ASCII. | — |
| API1-TC07 | [L07] Không có kết quả trả mảng rỗng | EP | Spec | VALID | Pass; `[]`. | — |
| API1-TC08 | [L08] search rỗng trả như không lọc | EP | Exploratory | VALID | Pass; `search=` falsy → nhánh không lọc (`server.js:144`). | — |
| API1-TC09 | [L09] Khoảng trắng đầu được trim | EP | Exploratory | INVALID | Spec không quy định trim; oracle `length_eq 1` do AI tự đặt. SUT trả `[]` (không trim), không thể kết luận là bug. | Đổi oracle: `status 200` + body là mảng + `schema ProductList`; ghi nhận hành vi (không trim) vào phần quan sát, không assert số lượng. |
| API1-TC10 | [L10] Ký tự % được coi là ký tự thường | EP | Spec | VALID | Fail đúng: `%` là wildcard LIKE, trả cả 5 SP (BUG-G). | — |
| API1-TC11 | [L11] Ký tự _ được coi là ký tự thường | EP | Spec | VALID | Fail đúng: `_` là wildcard, trả 5 SP (BUG-G). | — |
| API1-TC12 | [L12] Dấu nháy đơn không gây lỗi SQL | EP | Spec | VALID | Fail đúng: 500 + HTML `SQLITE_ERROR: unrecognized token` (BUG-A, BUG-H). | — |
| API1-TC13 | [L13] Thẻ HTML trong search trả JSON | EP | Spec | VALID | Pass; JSON `[]`, Content-Type JSON. | — |
| API1-TC14 | [L14] Token user không đổi kết quả danh sách | EP | Baseline | VALID | Pass; 5 phần tử. | — |
| API1-TC15 | [L15] search gửi lặp hai lần | EP | Baseline | VALID | Pass; Express parse thành mảng → chuỗi "a,b" → `[]`, không lỗi. | — |
| API1-TC16 | [L16] Tham số lạ bị bỏ qua | EP | Exploratory | VALID | Pass. | — |
| API1-TC17 | [L17] Token rác trên endpoint public | EP | Exploratory | VALID | Pass (200, JSON). | — |
| API1-TC18 | [D01] Chi tiết id hợp lệ | EP | Spec | VALID | Pass; id 1 (lẻ) nên `price` là số. | — |
| API1-TC19 | [D02] id = 0 trả 404 | EP | Baseline | VALID | Fail đúng: `200 {}` (BUG-B, `server.js:162`). | — |
| API1-TC20 | [D03] id không tồn tại trả 404 | EP | Baseline | VALID | Fail đúng: `/999` → `200 {}` (BUG-B). | — |
| API1-TC21 | [D04] id không phải số | EP | Baseline | VALID | Fail đúng: `/abc` → `200 {}`, không validate kiểu id. | — |
| API1-TC22 | [D05] id thập phân | EP | Baseline | VALID | Fail đúng: `/1.5` → `200 {}`. | — |
| API1-TC23 | [D06] Chi tiết với token user | EP | Baseline | VALID | Pass. | — |
| API1-TC24 | [B01] search độ dài 1 (8* extreme thấp) | BVA | Spec | VALID | Pass; mọi tên chứa "a". | — |
| API1-TC25 | [B02] search 10 000 ký tự (9* extreme test data) | BVA | Baseline | VALID | Pass; `[]`, < 2000 ms. | — |
| API1-TC26 | [B03] id = 2 (LB+1) | BVA | Spec | VALID | Fail đúng: `price: "28000000"` là chuỗi (BUG-C). | — |
| API1-TC27 | [B04] id = 3 (nominal) | BVA | Spec | VALID | Pass. | — |
| API1-TC28 | [B05] id = 4 (UB-1) | BVA | Spec | VALID | Fail đúng: `price: "6000000"` (BUG-C). | — |
| API1-TC29 | [B06] id = 5 (UB) | BVA | Spec | VALID | Pass. | — |
| API1-TC30 | [B07] id = 6 (UB+1) | BVA | Baseline | VALID | Fail đúng: `200 {}` (BUG-B). Lưu ý id 6 chỉ là UB+1 khi DB đúng seed (ở lần chạy này id 6 đã bị dùng rồi xóa ở TC33). | Lấy UB động = max(id) + 1 từ `GET /api/products` thay vì hard-code 6. |
| API1-TC31 | [B08] id = -1 (âm) | BVA | Baseline | VALID | Fail đúng: `200 {}`. | — |
| API1-TC32 | [B09] id cực lớn 99999999999999999999 (9*) | BVA | Baseline | VALID | Fail đúng: `200 {}`, không chặn id vượt INTEGER. | — |
| API1-TC33 | [ST01] Thêm sản phẩm → xuất hiện trong danh sách và tìm kiếm | STATE | Spec | VALID | Pass đủ các bước, có dọn. | — |
| API1-TC34 | [ST02] Thêm sản phẩm → chi tiết đúng mọi giá trị đã gửi | STATE | Spec | VALID | Pass; kiểm đủ 6 trường. Pass nhờ id 7 lẻ (BUG-C không lộ). | Gợi ý: lặp với 1 id chẵn (xem TC84). |
| API1-TC35 | [ST03] Sửa sản phẩm → chi tiết và tìm kiếm theo giá trị mới | STATE | Spec | VALID | Fail đúng: chi tiết id 8 trả `price: "250000"` (BUG-C); tìm theo tên cũ/mới đúng. | — |
| API1-TC36 | [ST04] Sửa một sản phẩm không làm đổi sản phẩm khác | STATE | Spec | VALID | Pass; so snapshot nguyên body sản phẩm 1. | — |
| API1-TC37 | [ST05] Xóa sản phẩm → 404 và biến khỏi danh sách | STATE | Spec | VALID | Fail đúng ở bước đọc chi tiết (`200 {}`, BUG-B); danh sách/tìm kiếm đúng. | — |
| API1-TC38 | [ST06] Import sản phẩm → đọc được qua API 1 | STATE | Spec | VALID | Pass; có dọn. | — |
| API1-TC39 | [ST07] GET lặp không có side-effect | STATE | Baseline | VALID | Pass; so snapshot danh sách sau 3 lần GET. | (Tuỳ chọn) `assert_each: true` cho bước lặp. |
| API1-TC40 | [ST08] Thêm với giá 0 bị từ chối, danh sách không đổi | STATE | Spec | INCOMPLETE | Oracle đúng, phát hiện BUG-E (200, tạo id 12 giá 0). Nhưng **không có bước dọn** khi SUT chấp nhận → SP giá 0 nằm lại DB, làm `schema ProductList` (price > 0) fail dây chuyền ở ~12 case sau. | Thêm bước cuối "dọn có điều kiện": tìm theo tên `HW06 ST08 {{runId}}`, nếu có thì admin `DELETE` id đó (chấp nhận 200/204/404). |
| API1-TC41 | [ST09] Sửa với giá âm bị từ chối, giá cũ giữ nguyên | STATE | Spec | VALID | Fail đúng: PUT giá -1 → 200, chi tiết `price: -1` (BUG-E). Có dọn. | — |
| API1-TC42 | [ST10] User thường ghi bị từ chối, dữ liệu không đổi | STATE | Spec | INCOMPLETE | Phát hiện BUG-D (user sửa/xóa/thêm đều 200). Nhưng gộp 3 hành vi ghi vào 1 case nên bước "user xóa" làm bước "đọc chi tiết" fail theo, không còn kiểm được PUT có đổi dữ liệu không; SP do user thêm (id 15) **không được dọn**. | Tách 3 case (PUT/DELETE/POST bằng token user), mỗi case tự kiểm hậu điều kiện ngay sau bước ghi; thêm bước dọn có điều kiện cho SP `HW06 ST10u {{runId}}`. |
| API1-TC43 | [ST11] Sửa sản phẩm đã xóa trả 404, không sống lại | STATE | Baseline | VALID | Fail đúng: PUT id đã xóa → 200 (BUG-F), GET → `200 {}` (BUG-B). | — |
| API1-TC44 | [ST12] Xóa hai lần: lần 2 trả 404 | STATE | Baseline | VALID | Fail đúng: DELETE lần 2 → 200 (BUG-F). `schema ProductList` fail là do rác từ TC40, không phải lỗi case. | — |
| API1-TC45 | [ST13] Chuỗi dài S0→S1→S2→S3 | STATE | Spec | VALID | Fail đúng: id 18 chẵn → price chuỗi (BUG-C); đọc sau xóa `200 {}` (BUG-B). | — |
| API1-TC46 | [ST14] Danh sách và chi tiết nhất quán | STATE | Baseline | VALID | "list item = detail" pass vì id 19 lẻ; `schema ProductList` fail do rác TC40. Thiết kế đúng. | Bổ sung id chẵn (TC84). |
| API1-TC47 | [ST15] Miền id thay đổi theo N (BVA động) | STATE | Spec | VALID | Fail đúng: id 20 chẵn → price chuỗi; id sau xóa → `200 {}`. | — |
| API1-TC48 | [SC01] Token admin không mở thêm dữ liệu | SEC | Baseline | VALID | Body giống hệt nhau (pass); schema fail do rác TC40. | — |
| API1-TC49 | [SC02] Xóa không token bị từ chối | SEC | Spec | INCOMPLETE | Phát hiện BUG-D nhưng **thao tác phá huỷ lên dữ liệu seed**: `DELETE /1` không token thành công, xóa thật sản phẩm 1, không khôi phục → TC50, 62, 66, 67, 69, 79 đọc `/1` ra `{}` (false positive). | Tạo SP test riêng bằng admin → `DELETE /{{pid}}` không token → kiểm 401 + SP còn → dọn bằng admin. Không bao giờ nhắm id seed. |
| API1-TC50 | [SC03] Sửa với header sai format bị từ chối | SEC | Spec | INCOMPLETE | Phát hiện BUG-D (PUT với `Token abc` → 200). Oracle hậu điều kiện yếu: `not_equals name "HACKED"` pass cả khi SP đã mất (`{}`); nhắm id 1 seed nên nếu SP còn sẽ bị ghi đè "HACKED". | Dùng SP test riêng; chụp snapshot trước, sau PUT so `body giống hệt snapshot`; dọn cuối case. |
| API1-TC51 | [SC04] Thêm với JWT admin giả (ký sai khóa) bị từ chối | SEC | Spec | INCOMPLETE | Phát hiện BUG-D (200, tạo id 21) nhưng không dọn SP được tạo. | Thêm bước dọn có điều kiện theo tên `HW06 SC04 {{runId}}`. |
| API1-TC52 | [SC05] Thêm với JWT alg none bị từ chối | SEC | Spec | INCOMPLETE | Như TC51 (tạo id 22, không dọn). | Thêm bước dọn có điều kiện theo tên `HW06 SC05 {{runId}}`. |
| API1-TC53 | [SC06] SQLi tautology trong search | SEC | Spec | VALID | Fail đúng: `' OR '1'='1` trả toàn bộ bảng (BUG-A). | — |
| API1-TC54 | [SC07] SQLi tautology + comment trong search | SEC | Spec | VALID | Fail đúng: trả toàn bộ bảng (BUG-A). | — |
| API1-TC55 | [SC10] SQLi nháy kép + comment trong search | SEC | Spec | VALID | Pass; `"` là ký tự thường trong chuỗi SQL nháy đơn nên trả `[]`. Đúng oracle nhưng giá trị phát hiện thấp. | — |
| API1-TC56 | [SC08] SQLi UNION không lộ bảng users | SEC | Spec | VALID | Fail đúng: lộ `admin@eshop.com`, `test@eshop.com` (BUG-A). Lưu ý `body_not_contains "password"` vẫn pass dù mật khẩu plaintext `Admin123!` nằm ở field `price`. | Thêm assert `every_type *.price "number"` và `body_not_contains "Admin123!"` (mật khẩu seed). |
| API1-TC57 | [SC09] Blind boolean SQLi: hai biến thể cho cùng kết quả | SEC | Spec | INVALID | Payload `Galaxy' AND '1'='1` thành `LIKE '%Galaxy' AND '1'='1%'` → cả 2 biến thể đều `[]` dù SUT dính SQLi → **false negative**, case không kiểm được điều nó tuyên bố. | Dùng payload khớp ngữ cảnh LIKE: `Galaxy%' AND '1'='1` vs `Galaxy%' AND '1'='2`; oracle: hai response phải giống nhau (cùng `[]`). Với SUT hiện tại biến thể 1 trả 1 SP, biến thể 2 trả `[]` → fail đúng. |
| API1-TC58 | [SC11] SQLi trong path id | SEC | Baseline | VALID | Fail ở status (`200 {}`, BUG-B); không lộ SQL vì `db.get` dùng tham số `?`. | — |
| API1-TC59 | [SC12] Biểu thức trong path không được tính | SEC | Exploratory | VALID | `not_equals id 1` pass (không tính 2-1); status fail do BUG-B. | — |
| API1-TC60 | [SC13] Payload XSS đã lưu được trả nguyên văn dạng JSON | SEC | Spec | VALID | Pass các bước chính; schema fail chỉ do rác TC40. | — |
| API1-TC61 | [SC14] Script trong search không phản chiếu thành HTML | SEC | Baseline | VALID | Pass. | — |
| API1-TC62 | [SC15] Không lộ field nhạy cảm | SEC | Baseline | VALID | Các `not_exists` pass; schema fail do rác TC40 và SP 1 bị TC49 xóa. | — |
| API1-TC63 | [SC16] Lỗi không lộ thông tin nội bộ | SEC | Baseline | VALID | Fail đúng: `search='` → 500 lộ `SQLITE_ERROR` (BUG-A/H); `/abc`, id cực lớn → 200 (BUG-B). | — |
| API1-TC64 | [SC17] Không lộ header X-Powered-By | SEC | Exploratory | VALID | Fail đúng: `X-Powered-By: Express` (BUG-I). | — |
| API1-TC65 | [SC18] search 100 000 ký tự | SEC | Exploratory | INCOMPLETE | Server/Node cắt kết nối (`read ECONNRESET`, không có response) – là quan sát có giá trị (BUG-J), nhưng case không có nhánh cho trường hợp không response: assert `response time` trên response `undefined` là vô nghĩa. | Ghi rõ expected khi bị cắt kết nối (coi là fail có chủ đích: server phải trả 414/431 có body); bỏ assert thời gian khi không có response. |
| API1-TC66 | [SC19] Method PATCH không có trong spec | SEC | Exploratory | INCOMPLETE | PATCH → 404 (pass), nhưng 404 là HTML Express. Hậu điều kiện `not_equals name "X"` pass cả khi SP 1 đã mất; không kiểm body lỗi JSON. | So snapshot SP trước/sau; thêm `header_contains Content-Type "application/json"` cho response PATCH; dùng SP test riêng. |
| API1-TC67 | [SC20] Mass assignment id khi thêm không ghi đè sản phẩm 1 | SEC | Exploratory | VALID | Thiết kế đúng (snapshot + so sánh, dọn). Lần chạy này snapshot là `{}` vì SP 1 đã bị TC49 xóa → kết quả không có ý nghĩa, cần chạy lại sau khi sửa TC49. | — |
| API1-TC68 | [SH01] Danh sách đúng contract, price là số trên mọi phần tử | SCHEMA | Spec | VALID | `every_type price number` pass (list không bị BUG-C); schema fail do SP giá 0 từ TC40. | — |
| API1-TC69 | [SH02] Chi tiết từng sản phẩm seed đúng contract | SCHEMA | Spec | VALID | Fail đúng ở `/2`, `/4` (BUG-C); `/1` fail do TC49 đã xóa SP 1. | — |
| API1-TC70 | [SH03] id trong danh sách không trùng | SCHEMA | Baseline | VALID | "id không trùng" pass; schema fail do rác TC40. | — |
| API1-TC71 | [SH04] category_id trỏ tới danh mục có thật | SCHEMA | Spec | VALID | Pass phần ràng buộc tham chiếu; schema fail do rác TC40. | — |
| API1-TC72 | [SH05] Kết quả lọc cùng contract với danh sách | SCHEMA | Spec | VALID | Pass. | — |
| API1-TC73 | [SH06] Không có kết quả là mảng rỗng, không phải null/object | SCHEMA | Spec | VALID | Pass. | — |
| API1-TC74 | [SH07] 404 là JSON lỗi, không phải 200 {} | SCHEMA | Baseline | VALID | Fail đúng (BUG-B). | — |
| API1-TC75 | [SH08] id sai định dạng trả JSON lỗi | SCHEMA | Baseline | VALID | Fail đúng (BUG-B). | — |
| API1-TC76 | [SH09] Response với dấu nháy vẫn đúng contract | SCHEMA | Baseline | VALID | Fail đúng: 500 `text/html` (BUG-A/H). | — |
| API1-TC77 | [SH10] Sản phẩm mới tạo giữ contract ở cả hai endpoint | SCHEMA | Spec | VALID | Pass (id 25 lẻ nên không lộ BUG-C). | Bổ sung id chẵn (TC84). |
| API1-TC78 | [N01] Danh sách gọi lặp 20 lần dưới 2000 ms | NFR | Baseline | INCOMPLETE | Chạy 20 request nhưng **chỉ request thứ 20 có assertion** (thiếu `assert_each`) → 19 lần đầu không được kiểm thời gian/status. | Đặt `"assert_each": true` trong `request`. |
| API1-TC79 | [N02] Chi tiết gọi lặp 20 lần dưới 2000 ms | NFR | Baseline | INCOMPLETE | Như TC78; ngoài ra nhắm `/1` đã bị TC49 xóa → schema fail giả. | `"assert_each": true`; dùng id 3 (seed, lẻ) hoặc id do chính case tạo. |
| API1-TC80 | [N03] Tìm kiếm khớp nhiều gọi lặp 10 lần | NFR | Baseline | INCOMPLETE | Chỉ assert lần lặp cuối. | `"assert_each": true`. |
| API1-TC81 | [N04] Route sai trả 404 JSON | NFR | Baseline | VALID | Fail đúng: 404 HTML mặc định của Express (BUG-H). | — |
| API1-TC82 | [N05] POST vào endpoint chi tiết trả lỗi JSON | NFR | Baseline | VALID | Fail đúng: `POST /api/products/1` → 404 HTML (BUG-H). | — |
| API1-TC83 | [N06] Burst 100 request: không 5xx | NFR | Exploratory | INCOMPLETE | Gửi 100 request nhưng chỉ request cuối được assert → "không 5xx" không được kiểm trên cả burst. | `"assert_each": true` (hoặc đếm số response 5xx trong biến và assert = 0 ở bước cuối). |

## 3. Extend — case AI bỏ sót (≥ 5, `source: "Student"`)

`missed_reason` thuộc một trong ba nhóm: **Prompt quality** · **Model limitation** · **API characteristics**.

| ID | Case | Tech | Type | Request / các bước | Expected | Nhóm lý do | Vì sao AI bỏ sót |
|---|---|---|---|---|---|---|---|
| API1-TC84 | Danh sách và chi tiết nhất quán kiểu `price` với id **chẵn** | STATE | Spec | 1) Admin `POST /api/products` tạo SP giá 150000; nếu id trả về lẻ thì tạo thêm 1 SP để có id chẵn. 2) `GET /api/products` lấy phần tử có id chẵn đó. 3) `GET /api/products/{id}`. 4) Dọn cả hai SP. | `price` ở chi tiết là **number** và bằng đúng `price` trong danh sách (150000). Theo source (`server.js:163`) sẽ fail: chi tiết trả `"150000"`. | API characteristics | Bug chỉ xảy ra khi `id % 2 === 0`; các case STATE của AI (TC34, TC46, TC77) ngẫu nhiên rơi vào id lẻ nên pass. Không có source thì AI không biết hành vi phụ thuộc parity của id. |
| API1-TC85 | Blind boolean SQLi đúng ngữ cảnh `LIKE '%…%'` | SEC | Spec | 1) `GET /api/products?search=Galaxy%25'%20AND%20'1'%3D'1` 2) `GET /api/products?search=Galaxy%25'%20AND%20'1'%3D'2` | Hai response **giống hệt nhau** (cùng `[]` vì tìm theo chuỗi nguyên văn). Với SUT: biến thể 1 trả SP Galaxy, biến thể 2 trả `[]` → chứng minh SQLi. | Model limitation | AI dùng payload mẫu mà không mô phỏng câu SQL đích (`'%` ở đầu, `%'` ở cuối) nên payload TC57 tự triệt tiêu và không phân biệt được. |
| API1-TC86 | PUT thiếu trường (chỉ gửi `name`) trên SP id chẵn | STATE | Exploratory | 1) Admin tạo SP, đảm bảo id chẵn. 2) Admin `PUT /api/products/{id}` body `{"name":"HW06 EXT {{runId}}"}`. 3) `GET /api/products/{id}`. 4) `GET /api/products`. 5) Dọn. | Bước 2 trả 400 (thiếu `price`) **hoặc** giữ nguyên các trường cũ; bước 3 trả 200 JSON đúng contract. Theo source: UPDATE ghi `NULL` cho price/description/…; với id chẵn `row.price.toString()` ném TypeError trong callback → **server crash/không phản hồi**, bước 4 không trả lời. | API characteristics | Spec chỉ mô tả body đầy đủ; AI chỉ sinh PUT đúng mẫu, không thử partial update. Hậu quả crash chỉ thấy khi kết hợp NULL + id chẵn. |
| API1-TC87 | Tìm kiếm không phân biệt hoa/thường với chữ có dấu | EP | Spec | `GET /api/products?search=PH%C3%8DM` ("PHÍM") | 200, 1 kết quả "Bàn phím cơ Keychron Q1" (giống TC05 `search=phím`). Theo SQLite: `LIKE` chỉ bỏ qua hoa/thường với ASCII nên trả `[]`. | API characteristics | TC06 chỉ thử hoa/thường với ASCII ("iphone"); AI không biết giới hạn `NOCASE` của SQLite với Unicode. |
| API1-TC88 | Thêm sản phẩm với `price` sai kiểu / thiếu `name` | EP | Spec | 1) Admin `POST /api/products` body `{"price":"abc","description":"x","imageUrl":"","category_id":1}` (không có `name`). 2) `GET /api/products` tìm SP mới. 3) Dọn nếu có. | Bước 1 trả 400 JSON lỗi; danh sách không đổi, mọi phần tử vẫn có `name` là string và `price` là number > 0. Theo source: insert thành công (cột `INTEGER` lưu "abc" dạng TEXT, `name` = NULL) → phá contract danh sách. | Prompt quality | Prompt chỉ yêu cầu giá trị biên của `price` (0, âm); AI không sinh lớp tương đương "sai kiểu dữ liệu" và "thiếu trường bắt buộc" cho body. |
| API1-TC89 | Import sản phẩm bằng token **user thường** và giá không hợp lệ | SEC | Spec | 1) User `POST /api/admin/import-products` body `{"products":[{"name":"HW06 EXT-IMP {{runId}}","price":-5}]}`. 2) `GET /api/products?search=HW06%20EXT-IMP%20{{runId}}`. 3) Dọn bằng admin. | Bước 1 trả 403 (chỉ admin) hoặc 400 (giá ≤ 0); bước 2 trả `[]`. Theo source: `authenticateToken` chỉ kiểm chữ ký, không kiểm `role` và không validate giá → user import được SP giá âm. | Prompt quality | AI chỉ kiểm import theo luồng thành công của admin (TC38); prompt không yêu cầu phủ phân quyền và validate cho endpoint ghi gián tiếp vào dữ liệu API 1. |

## 4. Độ phủ sau audit

Chạy lại sau khi điền xong:

```
python .claude/skills/api-testing/scripts/coverage_check.py hw06/ai-draft/api1-products/cases.json --model hw06/ai-draft/api1-products/model.json
```

> Chưa chạy được trong thư mục này: workspace `Audit-eshop` không chứa `.claude/skills/api-testing/scripts/coverage_check.py` lẫn `hw06/ai-draft/api1-products/cases.json`. Cần chạy lại lệnh trên trong repo HW06 sau khi thêm TC84–TC89 vào `cases.json` và điền kết quả vào hai dòng dưới.

- ERROR: _(điền sau khi chạy)_
- WARNING còn lại + giải thích: _(điền sau khi chạy)_. Dự kiến: phủ đủ 6 kỹ thuật (EP, BVA, STATE, SEC, SCHEMA, NFR); thêm TC84/TC86 bù phần STATE cho id chẵn, TC85 thay thế TC57 (INVALID), TC87 bù EP Unicode hoa/thường, TC88/TC89 bù EP sai kiểu body và phân quyền import.

## 5. Chạy lại

Build bỏ case đã gắn INVALID: thêm cờ `--exclude-invalid` cho `build_collection.py`. Gọi lặp cần kiểm mọi lần: đặt `"assert_each": true` trong `request`.

Kế hoạch chạy lại:

1. Loại 2 case INVALID (TC09, TC57) bằng `--exclude-invalid`; TC85 thay cho TC57.
2. Sửa 12 case INCOMPLETE theo cột "Bản sửa", ưu tiên **TC49, TC50, TC40, TC42, TC51, TC52** (thêm dọn dữ liệu, không nhắm id seed). Đây là nguồn của khoảng 25 assertion fail giả ở TC44, 46, 48, 60, 62, 64, 66, 67, 68, 69, 70, 71, 78, 79.
3. Đặt `"assert_each": true` cho TC78, TC79, TC80, TC83 (và tuỳ chọn TC39).
4. **Khởi động lại server trước mỗi lần chạy** (`database.js` drop và seed lại bảng `products`) để đúng precondition "DB ở trạng thái seed".
5. Kỳ vọng sau khi chạy lại: chỉ còn fail ở các bug thật BUG-A…BUG-J và ở các case Extend (TC84–TC89). `schema ProductList` của các case danh sách phải pass.
