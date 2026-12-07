# API 2 — Bước 8: Audit + Extend

> Hướng dẫn: `.claude/skills/api-testing/references/audit-guide.md`. Kết quả chạy lần 1: `09-run1.md`, `reports/newman/API2_run1.html`.
> Bản AI gốc: `cases.ai-original.json` (không sửa). Sửa trên `cases.json`: điền `audit.verdict` / `reason` / `fix` cho từng case, case thêm dùng `source: "Student"` + `missed_reason`.

Nguồn đối chiếu: `API2_run1.html` / `API2_run1.json` / `API2_run1_cli.txt` (438 request, 1253 assertion, **192 assertion fail**, không có lỗi request) và source SUT `eshop-sut/backend/server.js` (`GET/POST /api/cart` dòng 284–295, `POST /api/checkout` dòng 297–309).

## 1. Tổng hợp

| Nhãn | Số case AI | Tỉ lệ |
|---|---:|---:|
| VALID | 70 | 88,6 % |
| INCOMPLETE | 8 | 10,1 % |
| INVALID | 1 | 1,3 % |
| **Tổng case AI** | **79** | 100 % |
| Case Student (Extend) | 5 | ≥ 5 |

Nhận xét chung về lỗi của AI:

- **Oracle của AI phần lớn đúng; đa số fail là bug thật của SUT.** Source cho thấy `POST /api/cart` chỉ làm `userCarts[userId].push(req.body)`: không validate, không tra giá/tên thật từ DB, không cộng dồn. `POST /api/checkout` tin `total_amount` client gửi và không xóa giỏ. Các bug lộ ra:
  - **BUG-A Không validate body**: `{}`, thiếu `id`, id 999/0/-1/6/"abc"/null, quantity 0/âm/1.5/"2"/null đều 200 và được lưu nguyên (TC05–TC16, TC38, TC39, TC65, TC71).
  - **BUG-B Tin giá/tên client gửi**: lưu `price: 1`, `price: -100`, thiếu price, tên "HACKED" (TC18–TC22, TC43).
  - **BUG-C Không cộng dồn**: thêm lại cùng sản phẩm tạo thêm dòng mới (TC23, TC29–TC37, TC42, TC74, TC75, TC77).
  - **BUG-D Checkout**: không xóa giỏ (TC48, TC49), tin `total_amount` (đơn 2 đ thay vì 12 000 000 đ, TC50), cho checkout giỏ rỗng (TC54).
  - **BUG-E Token của user đã bị xóa vẫn dùng được** (TC61): `authenticateToken` chỉ verify chữ ký, không tra lại DB.
  - **BUG-F Trang lỗi HTML lộ stack trace và đường dẫn tuyệt đối** (`SyntaxError … at JSON.parse`, `PayloadTooLargeError … D:\HCMUS\…`) ở TC04, TC69, TC70, TC79.
  - **BUG-G Quantity âm làm giảm giỏ** (TC68). **BUG-H Sản phẩm bị xóa vẫn nằm trong giỏ** (TC51, xem ghi chú nhãn).
  - **Lệch quy ước 401/403**: token sai/giả/`alg:none` trả **403** thay vì 401 (TC03, TC26, TC57–TC60). Đây là deviation nhẹ so với RFC 6750; yêu cầu bảo mật (không đọc/ghi được giỏ) vẫn đạt.
- **Lỗi lớn nhất của AI là dùng chung một giỏ (user `buyer`) cho toàn bộ nhóm P và B (TC01–TC23, TC29–TC39) và nhiều case SEC/SCHEMA (TC55, TC64, TC65, TC67, TC70–TC72).** SUT không có API xóa giỏ, nên mỗi request sai để lại dòng rác (`{}` từ TC05, `price: 1` từ TC18, thiếu price từ TC19, `price: -100` từ TC20…). Hệ quả:
  - Bước snapshot `schema Cart` fail ở **mọi** case sau TC05 (khoảng 60 assertion fail giả).
  - Các assertion đọc "dòng đầu tiên có id = N" lấy nhầm dòng rác của case trước. Có **false fail** (TC34, TC35, TC37, TC67: đơn giá sai do dòng của TC18/TC19/TC20) và **false pass** (TC21, TC22: kiểm tên trên dòng cũ nên không thấy tên "HACKED"/thiếu tên vừa lưu).
  - Nhóm STATE (TC40–TC54) và NFR thì AI đã tạo user riêng cho từng case nên kết quả sạch. AI không áp dụng nhất quán cho P/B.
- **Oracle tự đặt hoặc thiếu** ở vài case Exploratory: TC51 (spec không nói giỏ phải tự xóa dòng của SP bị xóa), TC52 (không có oracle về giá sau khi đổi giá), TC66 (chỉ kiểm "GET còn chạy", không kiểm tên lưu là tên thật; payload SQL nhắm bảng `cart` không tồn tại vì giỏ nằm trong RAM).
- **Điểm tốt:** các case lặp TC53, TC76–TC78 đã đặt `assert_each` (mỗi lần lặp đều có assertion); các case nguy hiểm (TC66 DROP TABLE, TC79) đã `run_last`.

## 2. Bảng audit từng case AI

Nhãn: **VALID** / **INVALID** / **INCOMPLETE** (tiêu chí ở audit-guide §1).

| ID | Case | Tech | Type | Nhãn | Lý do | Bản sửa |
|---|---|---|---|---|---|---|
| API2-TC01 | [P01] Thêm sản phẩm hợp lệ → giỏ có dòng đúng quantity và giá thật | EP | Spec | VALID | Pass 14/14; giỏ có dòng id 1, quantity 2, giá 30 000 000. | — |
| API2-TC02 | [P02] POST không token | EP | Spec | VALID | Pass: 401 `{"error":"Unauthorized"}`. | — |
| API2-TC03 | [P03] POST token rác | EP | Spec | VALID | Fail ở status: SUT trả 403 thay vì 401 (`server.js` `jwt.verify` lỗi → 403). Request vẫn bị chặn; đây là lệch quy ước RFC 6750. | (Tuỳ chọn) nếu nhóm chấp nhận 403 thì đổi thành `status in [401, 403]` và ghi chú deviation. |
| API2-TC04 | [P04] Body không phải JSON | EP | Baseline | VALID | Fail đúng: 400 nhưng body HTML lộ `SyntaxError … at JSON.parse` (BUG-F). | — |
| API2-TC05 | [P05] Body rỗng {} | EP | Baseline | VALID | Fail đúng: `{}` được nhận 200 và lưu vào giỏ (BUG-A). Chính dòng `{}` này làm snapshot `schema Cart` của mọi case dùng chung giỏ fail. | Chạy trên user riêng (xem ghi chú chung). |
| API2-TC06 | [P06] Thiếu id | EP | Baseline | VALID | Fail đúng: 200, lưu dòng không có id (BUG-A). | User riêng cho case. |
| API2-TC07 | [P07] id không tồn tại (999) | EP | Baseline | VALID | Fail đúng: 200, không tra DB (BUG-A). | User riêng. |
| API2-TC08 | [P08] id = 0 | EP | Baseline | VALID | Fail đúng (BUG-A). | User riêng. |
| API2-TC09 | [P09] id chuỗi "abc" | EP | Baseline | VALID | Fail đúng (BUG-A). | User riêng. |
| API2-TC10 | [P10] id null | EP | Baseline | VALID | Fail đúng (BUG-A). | User riêng. |
| API2-TC11 | [P11] id chuỗi số "4" | EP | Exploratory | VALID | Chấp nhận 400 hoặc 2xx; với 2xx kiểm `id` phải là số → fail đúng (lưu chuỗi "4"). | — |
| API2-TC12 | [P12] quantity = 0 | EP | Spec | VALID | Fail đúng (BUG-A). | User riêng. |
| API2-TC13 | [P13] quantity âm | EP | Spec | VALID | Fail đúng (BUG-A). | User riêng. |
| API2-TC14 | [P14] quantity thập phân | EP | Spec | VALID | Fail đúng: lưu 1.5 (BUG-A). | User riêng. |
| API2-TC15 | [P15] quantity chuỗi "2" | EP | Spec | VALID | Fail đúng (BUG-A). | User riêng. |
| API2-TC16 | [P17] quantity null | EP | Spec | VALID | Fail đúng (BUG-A). | User riêng. |
| API2-TC17 | [P16] Thiếu quantity | EP | Exploratory | VALID | Chấp nhận 400 hoặc 2xx (mặc định 1); SUT lưu dòng không có quantity, không cộng dồn → fail đúng. | — |
| API2-TC18 | [P18] Giá giả mạo bị bỏ qua | EP | Spec | VALID | Fail đúng: lưu `price: 1` (BUG-B). | User riêng (dòng `price:1` làm TC34 fail giả). |
| API2-TC19 | [P19] Thiếu price → dùng giá thật | EP | Spec | VALID | Fail đúng: dòng không có price (BUG-B). | User riêng. |
| API2-TC20 | [P20] price âm | EP | Spec | VALID | Fail đúng: lưu `price: -100` (BUG-B). | User riêng (dòng này làm TC37, TC67 fail giả). |
| API2-TC21 | [P21] Tên giả mạo bị bỏ qua | EP | Spec | INCOMPLETE | Assertion tên đọc **dòng đầu tiên có id 4** trong giỏ dùng chung (dòng thật từ case trước) nên pass, trong khi SUT thực ra lưu "HACKED" (BUG-B) → **false pass** cho đúng mục tiêu của case; chỉ fail ở phần cộng dồn. | Dùng user mới (giỏ rỗng), sau POST kiểm `every *.name` của dòng id 4 = "Tai nghe AirPods Pro 2" hoặc kiểm dòng **cuối** vừa thêm. |
| API2-TC22 | [P22] Thiếu name → dùng tên thật | EP | Spec | INCOMPLETE | Như TC21: kiểm tên trên dòng id 4 cũ nên không phát hiện dòng mới thiếu `name` → false pass. | Như TC21. |
| API2-TC23 | [P23] Thêm sản phẩm đã có → cộng dồn | EP | Spec | VALID | Fail đúng: 3 dòng id 1, quantity không cộng (BUG-C). | User riêng. |
| API2-TC24 | [G01] Giỏ của user mới là mảng rỗng | EP | Spec | VALID | Pass: `[]`. | — |
| API2-TC25 | [G02] GET không token | EP | Spec | VALID | Pass: 401. | — |
| API2-TC26 | [G03] GET token rác | EP | Spec | VALID | Fail ở status 403 ≠ 401 (như TC03); dữ liệu không lộ. | Như TC03. |
| API2-TC27 | [G04] Giỏ 1 dòng | EP | Spec | VALID | Pass (user riêng). | — |
| API2-TC28 | [G05] Giỏ nhiều dòng | EP | Spec | VALID | Pass. | — |
| API2-TC29 | [B01] quantity = 1 (LB) | BVA | Spec | VALID | Fail đúng ở cộng dồn (BUG-C); quantity 1 được nhận. | User riêng. |
| API2-TC30 | [B02] quantity = 2 (LB+1) | BVA | Spec | VALID | Fail đúng (BUG-C). | User riêng. |
| API2-TC31 | [B03] quantity = 5 (nominal) | BVA | Spec | VALID | Fail đúng (BUG-C). | User riêng. |
| API2-TC32 | [B04] quantity = 1 000 000 (extreme) | BVA | Exploratory | VALID | Chấp nhận 400 hoặc 2xx; 2xx nhưng không cộng đúng (BUG-C). | — |
| API2-TC33 | [B05] quantity = 9007199254740993 (9*) | BVA | Exploratory | VALID | 2xx; giá trị vượt `Number.MAX_SAFE_INTEGER` bị làm tròn khi parse, oracle "số nguyên an toàn" fail đúng. | — |
| API2-TC34 | [B06] id = 2 (LB+1) với giá thật | BVA | Spec | INCOMPLETE | "đơn giá = 28000000" fail **giả**: lấy dòng id 2 đầu tiên là dòng `price: 1` của TC18. Phần cộng dồn fail là thật. | User riêng; kiểm giá trên dòng vừa thêm (dòng cuối) hoặc trên giỏ chỉ có 1 dòng. |
| API2-TC35 | [B07] id = 3 (nominal) với giá thật | BVA | Spec | INCOMPLETE | "đơn giá = 45000000" nhận `undefined` vì đọc dòng thiếu price của TC19 → false fail. | Như TC34. |
| API2-TC36 | [B08] id = 4 (UB-1) với giá thật | BVA | Spec | VALID | Fail đúng ở cộng dồn; giá pass. | User riêng. |
| API2-TC37 | [B09] id = 5 (UB) với giá thật | BVA | Spec | INCOMPLETE | "đơn giá = 4000000" nhận -100 từ dòng của TC20 → false fail. | Như TC34. |
| API2-TC38 | [B10] id = 6 (UB+1) | BVA | Baseline | VALID | Fail đúng: id 6 không tồn tại vẫn 200 (BUG-A). | User riêng; UB lấy động = max(id)+1. |
| API2-TC39 | [B11] id = -1 | BVA | Baseline | VALID | Fail đúng (BUG-A). | User riêng. |
| API2-TC40 | [ST01] Giỏ rỗng → thêm sản phẩm đầu tiên | STATE | Spec | VALID | Pass (user riêng). | — |
| API2-TC41 | [ST02] Thêm sản phẩm thứ hai → thêm dòng | STATE | Spec | VALID | Pass. | — |
| API2-TC42 | [ST03] Thêm cùng sản phẩm 3 lần → một dòng quantity 3 | STATE | Spec | VALID | Fail đúng: 3 dòng quantity 1 (BUG-C). | — |
| API2-TC43 | [ST04] Cộng dồn với giá/tên giả mạo vẫn giữ giá/tên thật | STATE | Spec | VALID | Fail đúng: thêm dòng `HACKED`, `price: 1` (BUG-B, BUG-C). | — |
| API2-TC44 | [ST05] Cô lập giỏ giữa hai user | STATE | Spec | VALID | Pass: giỏ A/B tách biệt. | — |
| API2-TC45 | [ST06] Đăng nhập lại vẫn thấy giỏ cũ | STATE | Baseline | VALID | Pass (giỏ theo `user.id`). | — |
| API2-TC46 | [ST07] Thêm sai khi giỏ rỗng → giỏ vẫn rỗng | STATE | Spec | VALID | Fail đúng: quantity 0 được lưu (BUG-A). | — |
| API2-TC47 | [ST08] POST không token không làm đổi giỏ của user | STATE | Spec | VALID | Pass. | — |
| API2-TC48 | [ST09] Checkout xong giỏ rỗng | STATE | Spec | VALID | Fail đúng: giỏ còn dòng sau checkout (BUG-D). | — |
| API2-TC49 | [ST10] Sau checkout thêm mới không có dòng cũ | STATE | Spec | VALID | Fail đúng (BUG-D). | — |
| API2-TC50 | [ST11] Checkout tính theo giá thật, không theo giá/tổng client gửi | STATE | Spec | VALID | Fail đúng: đơn lưu `total_amount: 2` (BUG-D). | — |
| API2-TC51 | [ST12] Sản phẩm bị xóa khi đang trong giỏ | STATE | Exploratory | INVALID | Oracle "giỏ không còn dòng của SP đã xóa" do AI tự đặt; spec không quy định. Hành vi hợp lý khác (giữ dòng nhưng đánh dấu/khóa checkout) cũng đúng → kết quả fail không chứng minh được bug. | Đổi oracle sang hành vi có căn cứ: sau khi SP bị xóa, `POST /api/checkout` phải bị từ chối (400/409) hoặc tổng tiền không tính SP đó; GET giỏ chỉ cần đúng contract. |
| API2-TC52 | [ST13] Sản phẩm đổi giá khi đang trong giỏ | STATE | Exploratory | INCOMPLETE | Pass nhưng chỉ kiểm dòng còn tồn tại; không có oracle về giá → không ghi nhận giỏ giữ giá cũ 100 000 trong khi giá thật đã là 200 000. | Thêm assert rõ ràng: đơn giá trong giỏ = giá hiện tại (200 000), **hoặc** checkout tính theo giá hiện tại; chọn một và ghi vào oracle. |
| API2-TC53 | [ST14] GET lặp không làm đổi giỏ | STATE | Baseline | VALID | Pass; so snapshot sau 3 lần GET. | — |
| API2-TC54 | [ST15] Checkout khi giỏ rỗng bị từ chối | STATE | Exploratory | VALID | Fail đúng: tạo đơn `total_amount: 0` (BUG-D). Quy tắc nghiệp vụ hiển nhiên dù spec không ghi. | — |
| API2-TC55 | [SC01] POST header 'Bearer' rỗng | SEC | Spec | VALID | Pass 401, giỏ không đổi; fail duy nhất là snapshot schema do giỏ chung bẩn. | User riêng. |
| API2-TC56 | [SC02] GET header 'Bearer' rỗng | SEC | Spec | VALID | Pass 401. | — |
| API2-TC57 | [SC03] POST JWT ký sai khóa không đổi giỏ admin | SEC | Spec | VALID | Bị chặn (403) và giỏ admin không đổi (pass); fail ở 401≠403 (deviation). | Như TC03. |
| API2-TC58 | [SC04] GET JWT ký sai khóa | SEC | Spec | VALID | Như TC57. | Như TC03. |
| API2-TC59 | [SC05] POST JWT alg none | SEC | Spec | VALID | Bị chặn 403. | Như TC03. |
| API2-TC60 | [SC06] GET JWT alg none | SEC | Spec | VALID | Bị chặn 403. | Như TC03. |
| API2-TC61 | [SC07] Token của user đã bị xóa mất hiệu lực | SEC | Spec | VALID | Fail đúng: user bị xóa vẫn GET/POST giỏ được (BUG-E). | — |
| API2-TC62 | [SC08] BOLA: tham số user_id không lộ giỏ người khác | SEC | Spec | VALID | Pass: `?user_id=A` bị bỏ qua. | — |
| API2-TC63 | [SC09] BOLA: field user_id không ghi vào giỏ người khác | SEC | Spec | VALID | Pass: giỏ A không đổi. (Dòng của B vẫn lưu field thừa `user_id`, xem TC83.) | — |
| API2-TC64 | [SC10] Dòng giỏ không lộ field nhạy cảm | SEC | Baseline | VALID | Các `not_exists` pass; schema fail do giỏ chung bẩn. | User riêng. |
| API2-TC65 | [SC11] SQLi qua id | SEC | Spec | VALID | Fail đúng ở validate (id "1 OR 1=1" được nhận, BUG-A). Không có SQLi thật vì giỏ ở RAM. | User riêng. |
| API2-TC66 | [SC12] SQLi DROP TABLE qua name | SEC | Spec | INCOMPLETE | Pass nhưng oracle chỉ kiểm "GET giỏ vẫn chạy"; giỏ không dùng SQL (bảng `cart` không tồn tại) nên payload vô hiệu. Không kiểm tên lưu là tên thật (SUT lưu nguyên `x'); DROP TABLE cart; --`). | Thêm assert `name` = tên thật của id 4; chuyển payload sang luồng có SQL (`/api/checkout` `shipping_address`) và sau đó kiểm `GET /api/orders/my-orders` vẫn hoạt động. |
| API2-TC67 | [SC13] XSS qua name: giỏ lưu tên thật | SEC | Spec | INCOMPLETE | Đọc dòng id 5 đầu tiên trong giỏ chung (dòng `price:-100` của TC20) nên phần giá fail giả; phần tên kiểm sai dòng nên không thấy payload `<img onerror>` được lưu nguyên. | User riêng; kiểm dòng vừa thêm: `name` = "Bàn phím cơ Keychron Q1" và body JSON không chứa `<img`. |
| API2-TC68 | [SC14] Số âm không dùng để giảm số lượng | SEC | Spec | VALID | Fail đúng: quantity -2 được nhận (BUG-G). | — |
| API2-TC69 | [SC15] name 1 000 000 ký tự | SEC | Exploratory | VALID | Fail đúng: 413 trả HTML lộ stack trace + đường dẫn `D:\HCMUS\…` (BUG-F). | Thêm `body_not_contains "node_modules"`/`"at "` để bắt rõ lỗi lộ thông tin. |
| API2-TC70 | [SC16] JSON hỏng không lộ stack trace | SEC | Baseline | VALID | Fail đúng: lộ `SyntaxError … at JSON.parse` (BUG-F). | — |
| API2-TC71 | [SC17] Content-Type text/plain | SEC | Exploratory | VALID | Fail đúng: 200 và đẩy body rỗng vào giỏ (body-parser bỏ qua text/plain → `req.body = {}`). | User riêng. |
| API2-TC72 | [SC18] DELETE /api/cart không token | SEC | Exploratory | VALID | Pass (404 – route không tồn tại, giỏ không đổi). Body 404 là HTML nhưng case không yêu cầu JSON. | — |
| API2-TC73 | [SH01] Giỏ đủ 5 sản phẩm: đúng contract và khớp dữ liệu sản phẩm | SCHEMA | Spec | VALID | Pass; so từng dòng với `GET /api/products/:id`. | — |
| API2-TC74 | [SH03] Cộng dồn giữ quantity là số nguyên | SCHEMA | Spec | VALID | Fail đúng: không cộng dồn (BUG-C). | — |
| API2-TC75 | [SH04] Mỗi sản phẩm một dòng (id không trùng) | SCHEMA | Spec | VALID | Fail đúng: id 1 xuất hiện 2 lần (BUG-C). | — |
| API2-TC76 | [N01] GET giỏ lặp 20 lần | NFR | Baseline | VALID | Pass; `assert_each` có hiệu lực (20/20 lần đều được assert). | — |
| API2-TC77 | [N02] POST liên tiếp 20 lần cộng dồn chính xác | NFR | Baseline | VALID | Fail đúng: 20 dòng quantity 1 thay vì 1 dòng quantity 20 (BUG-C). | — |
| API2-TC78 | [N03] Burst 100 GET | NFR | Exploratory | VALID | Pass 100/100, không 5xx, < 2000 ms. | — |
| API2-TC79 | [N04] Server vẫn phục vụ đúng sau request lỗi | NFR | Baseline | VALID | Server vẫn sống (pass); fail đúng: JSON hỏng trả HTML (BUG-F), `{}` được nhận và nằm lại trong giỏ (BUG-A). | — |

## 3. Extend — case AI bỏ sót (≥ 5, `source: "Student"`)

`missed_reason` thuộc một trong ba nhóm: **Prompt quality** · **Model limitation** · **API characteristics**.

| ID | Case | Tech | Type | Request / các bước | Expected | Nhóm lý do | Vì sao AI bỏ sót |
|---|---|---|---|---|---|---|---|
| API2-TC80 | Checkout với `total_amount` âm và thiếu `shipping_address` | EP | Spec | 1) User mới thêm id 1 ×1. 2) `POST /api/checkout` body `{"total_amount": -1000}`. 3) `GET /api/orders/my-orders`. | Bước 2 trả 400 JSON lỗi; bước 3 không có đơn mới. Theo source (`server.js:299–305`) sẽ insert đơn `total_amount = -1000`, `shipping_address = NULL`. | Prompt quality | Prompt tập trung vào `/api/cart`; checkout chỉ được dùng làm bước chuyển trạng thái (TC48–TC50, TC54) nên AI không phân hoạch giá trị cho body checkout. |
| API2-TC81 | Giỏ hàng phải bền sau khi khởi động lại server | STATE | Spec | 1) User mới thêm id 3 ×1, GET thấy 1 dòng. 2) Khởi động lại backend (bước thủ công, `run_last: true`). 3) Đăng nhập lại, `GET /api/cart`. | Bước 3 vẫn thấy dòng id 3 ×1. Theo source giỏ lưu trong biến `userCarts` (RAM, `server.js:15`) nên sẽ trả `[]`. | API characteristics | Cách lưu giỏ trong bộ nhớ chỉ thấy khi đọc source; từ spec AI mặc định giỏ được lưu bền như các tài nguyên khác. |
| API2-TC82 | Body là mảng JSON thay vì object | EP | Baseline | 1) User mới `POST /api/cart` body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}]`. 2) `GET /api/cart`. | Bước 1 trả 400; bước 2 trả `[]`. Theo source `push(req.body)` sẽ lưu cả mảng thành **một phần tử** → giỏ `[[{…}]]`, phá `schema Cart`. | Model limitation | AI phân hoạch giá trị từng field nhưng không phân hoạch **kiểu của cả body** (object/array/primitive); TC04/TC70 chỉ thử JSON hỏng và form-urlencoded. |
| API2-TC83 | Field thừa / mass assignment được lưu vào dòng giỏ | SEC | Spec | 1) User mới `POST /api/cart` body `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1,"discount":100,"role":"admin","__proto__":{"x":1}}`. 2) `GET /api/cart`. | Mỗi dòng giỏ chỉ có `id, name, price, quantity` (schema `additionalProperties: false`). Theo source toàn bộ body được lưu và trả lại, kể cả `discount`, `role`. | API characteristics | Schema `Cart` của AI không khóa field thừa; TC63 chỉ kiểm `user_id` có ghi sang giỏ người khác không, không kiểm field thừa có bị lưu. |
| API2-TC84 | JWT tự ký bằng secret hard-code để đọc giỏ của user khác | SEC | Spec | 1) User A thêm id 2 ×1. 2) Tạo JWT `{"id": <id A>, "role":"user"}` ký HS256 bằng khóa lộ trong source (`SECRET_KEY` ở `server.js:10`). 3) `GET /api/cart` bằng token đó. | Token không do server cấp phải bị từ chối (401), không đọc được giỏ A. Theo source sẽ trả 200 cùng giỏ của A → chiếm quyền mọi tài khoản. | Model limitation | AI chỉ thử JWT ký sai khóa và `alg:none` (TC57–TC60); không có source nên không biết secret bị hard-code, nên không sinh được kịch bản giả mạo token hợp lệ. |

## 4. Độ phủ sau audit

Chạy lại sau khi điền xong:

```
python .claude/skills/api-testing/scripts/coverage_check.py hw06/ai-draft/api2-cart/cases.json --model hw06/ai-draft/api2-cart/model.json
```

> Đã chạy trong repo HW06 sau khi chép nhãn và thêm TC80–TC84 vào `cases.json` (84 case: 79 AI + 5 Student; 42/42 partition được phủ).

- ERROR: 0
- WARNING còn lại (6) + giải thích — giống `07-coverage.md`, không có WARNING mới:
  - `price`, `name` chỉ có lớp Valid: theo Q1 giá/tên client gửi bị bỏ qua nên mọi giá trị đều là input hợp lệ.
  - `cart state (POST)`, `cart state (GET)` chỉ có lớp Valid: trục trạng thái hệ thống, không có giá trị "không hợp lệ".
  - TC51, TC52 dùng profile `admin`: chỉ để tạo/sửa/xóa sản phẩm riêng của case; giỏ thuộc user riêng.
  - WARNING "0 case Student" của lần trước đã hết (5 case TC80–TC84).

## 5. Chạy lại

Build bỏ case đã gắn INVALID: thêm cờ `--exclude-invalid` cho `build_collection.py`. Gọi lặp cần kiểm mọi lần: đặt `"assert_each": true` trong `request`. Case có thể làm sập server: `"run_last": true`.

Kế hoạch chạy lại:

1. Loại TC51 (INVALID) bằng `--exclude-invalid`; nếu giữ thì viết lại oracle theo cột "Bản sửa".
2. **Tách giỏ dùng chung:** cho mỗi case nhóm P/B và các SEC/SCHEMA đang dùng `buyer` (TC01–TC23, TC29–TC39, TC55, TC64, TC65, TC67, TC70–TC72) tự đăng ký + đăng nhập user riêng ở pre-request, như nhóm STATE đang làm. Làm vậy sẽ hết khoảng 60 assertion `schema Cart` fail giả ở bước snapshot và hết false pass/false fail ở TC21, TC22, TC34, TC35, TC37, TC67.
3. Sửa 8 case INCOMPLETE theo cột "Bản sửa" (đặc biệt kiểm **dòng vừa thêm** chứ không phải dòng đầu tiên có cùng id).
4. Giữ `assert_each` cho TC53, TC76–TC78; giữ `run_last: true` cho TC66, TC79 và đặt thêm cho TC81 (cần restart server).
5. Quyết định thống nhất về 401/403 cho TC03, TC26, TC57–TC60 (ghi deviation hoặc nới thành `status in [401, 403]`).
6. Kỳ vọng sau khi chạy lại: chỉ còn fail ở bug thật BUG-A…BUG-H và các case Extend TC80–TC84.
