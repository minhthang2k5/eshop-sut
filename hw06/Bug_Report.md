# HW06 — Bug Report (API Testing)

- **Sinh viên:** Trịnh Hồ Minh Thắng — 23120354 (Nhóm 4)
- **Phạm vi:** API 1 — Products (FR-05), API 2 — Cart (FR-07), API 3 — Admin users (FR-19).
- **Nguồn phát hiện:** assertion fail của Newman **lần chạy 2** (sau audit), SUT chạy local `http://localhost:3000`, mọi request có header `X-Student-Id: 23120354`.
  - Báo cáo HTML: `reports/newman/API1_run2.html`, `API2_run2.html`, `API3_run2.html` (lần 1: `*_run1.html`).
  - Response chi tiết theo case: `ai-draft/<api>/09-run1.md`, `09-run2.md`. Kết quả từng case: `testcases/TestCases_API*.xlsx`.
- **GitHub Issues:** https://github.com/minhthang2k5/eshop-sut/issues
- **Ảnh bằng chứng:** `bug-evidence/` — mỗi bug một ảnh `HW06-Bxx.png` (response trong HTML report / Postman) và ảnh trang Issue tương ứng `bug-evidence/github-issues/`.
- **Nội dung Issue soạn sẵn:** `bug-evidence/issues_draft.md` (tiêu đề + mô tả cho Issue mới, comment bằng chứng cho Issue đã có).

> Bản nháp do AI (Claude Code) tổng hợp từ response thật và nhãn audit của sinh viên (`08-audit.md`); **mức độ là đề xuất**, sinh viên kiểm lại trước khi nộp. Case bị sinh viên gắn INVALID hoặc fail giả (do oracle sai) **không** được tính là bug.

## 1. Tổng hợp

| API | Số bug | Critical | High | Medium | Low | Issue đã có (thêm bằng chứng) | Issue mới đã tạo (#65–#79) |
|---|---:|---:|---:|---:|---:|---|---:|
| API 1 — Products | 12 | 3 | 2 | 3 | 4 | #22, #47, #56, #59 | 7 |
| API 2 — Cart | 7 | 3 | 4 | 0 | 0 | #48, #53, #54, #61 | 3 |
| API 3 — Admin users | 8 | 2 | 3 | 3 | 0 | #12, #13, #15, #55, #57, #60 | 2 |
| Dùng chung nhiều API | 3 | 0 | 1 | 1 | 1 | — | 3 |
| **Tổng** | **30** | **8** | **10** | **7** | **5** | **14 Issue** | **15 Issue** |

**Phân loại oracle** (giống cột `type` của test case):
- **Spec:** vi phạm câu chữ trong `README.md` (FR-xx, SEC-0x) hoặc `api_specification.md`.
- **Baseline:** spec không nói mã lỗi cụ thể; kỳ vọng theo ngữ nghĩa HTTP / chuẩn chung của API (slide 22, 24) và OWASP API Top 10. Là *candidate bug*.
- **Exploratory:** giả thuyết rủi ro ngoài spec. Là *candidate bug*.

**Không tính là bug** (theo audit của sinh viên):
- API 2 TC51 (sản phẩm đã xóa vẫn nằm trong giỏ) — INVALID: spec không quy định.
- API 3: danh sách admin có `login_attempts`, `locked_until`, thiếu `phone` — oracle quá chặt (fail giả), đã sửa ở lần chạy 2.
- Fail dây chuyền: API 3 TC47 (do TC56 tạo email trùng — đã tính ở B25), API 3 TC10 ở lần 2 (admin đã bị xóa ở TC42 — đã tính ở B22).

## 2. API 1 — Products (`GET /api/products`, `?search=`, `/:id`; ghi: `POST`/`PUT`/`DELETE`)

| ID | Bug | Mức độ | Oracle | Test case fail (run 2) | Actual | Expected | Issue |
|---|---|---|---|---|---|---|---|
| B01 | **SQL injection ở `search`** — tautology trả toàn bộ bảng; `UNION` đọc bảng `users`, lộ email và **mật khẩu dạng rõ** | Critical | Spec — SEC-05, SEC-01 | TC53, TC54, TC56 | `search=' OR '1'='1` → mọi sản phẩm; `UNION SELECT … FROM users` → `{"name":"admin@eshop.com","price":"Admin123!",…}` | Từ khóa là dữ liệu (câu lệnh tham số hóa); không đọc được bảng khác; mật khẩu không lưu dạng rõ | [#65](https://github.com/minhthang2k5/eshop-sut/issues/65) |
| B02 | Dấu `'` trong `search` gây `500`, trang HTML lộ `SQLITE_ERROR` | High | Spec — SEC-05; Baseline — OWASP-API8 | TC12, TC63, TC76 | `500 text/html` `<h1>Database Error</h1><p>SQLITE_ERROR: unrecognized token: "'"</p>` | `200 []` (hoặc `400` JSON), không lộ lỗi DB | [#22](https://github.com/minhthang2k5/eshop-sut/issues/22) |
| B03 | `%`, `_` không được escape trong `LIKE` | Medium | Spec — SEC-05 | TC10, TC11 | `search=%` / `search=_` → cả 5 sản phẩm | Ký tự thường: `[]` | [#47](https://github.com/minhthang2k5/eshop-sut/issues/47) |
| B04 | **API ghi sản phẩm không kiểm tra token / role** — không token, token sai format, JWT ký sai khóa, `alg:none`, token user đều thêm/sửa/xóa/import được | Critical | Spec — FR-12, SEC-02, SEC-03 | TC42, TC42b, TC42c, TC49, TC50, TC51, TC52, TC89 | `DELETE /api/products/{id}` không token → `200 {"message":"Product deleted"}`; user `POST /api/admin/import-products` → `200` | `401` (không/sai token), `403` (user thường); dữ liệu không đổi | [#59](https://github.com/minhthang2k5/eshop-sut/issues/59) |
| B05 | Không validate dữ liệu sản phẩm — giá `0`, âm, chuỗi; thiếu `name` | High | Spec — FR-15 | TC40, TC41, TC88, TC89 | `POST price:0` → `200`; `PUT price:-1` → `200`, đọc lại `-1`; `POST {"price":"abc"}` (không `name`) → `200 {"id":6}` | `400` JSON; không tạo/sửa | [#66](https://github.com/minhthang2k5/eshop-sut/issues/66) |
| B06 | Sản phẩm không tồn tại / id sai định dạng trả `200 {}` | Medium | Baseline — slide 22, 24 | TC19–TC22, TC30–TC32, TC37, TC43, TC45, TC47, TC58, TC59, TC63, TC74, TC75 | `GET /api/products/999` → `200 {}`; `/abc`, `/1.5`, `/-1` cùng kết quả | `404` (hoặc `400`) + JSON lỗi | [#56](https://github.com/minhthang2k5/eshop-sut/issues/56) |
| B07 | `price` trả về **chuỗi** khi id chẵn — không nhất quán với danh sách | Medium | Spec — §3.3 | TC26, TC28, TC34, TC38, TC45, TC47, TC69, TC84 | `GET /api/products/2` → `"price":"28000000"`; danh sách trả `28000000` (số) | `price` là số ở mọi endpoint | [#56](https://github.com/minhthang2k5/eshop-sut/issues/56) |
| B08 | Sửa / xóa sản phẩm không tồn tại vẫn `200` | Low | Baseline — slide 24 | TC43, TC44 | `PUT` sản phẩm đã xóa → `200`; `DELETE` lần 2 → `200` | `404` | [#67](https://github.com/minhthang2k5/eshop-sut/issues/67) |
| B09 | **`PUT` thiếu `price` làm sập server** khi đọc lại sản phẩm id chẵn | Critical | Exploratory — OWASP-API4 | TC86 | `PUT {"name":"…"}` → `200`; `GET /api/products/{id chẵn}` → server thoát (`TypeError: Cannot read properties of null (reading 'toString')`), các request sau `ECONNREFUSED` | `PUT` thiếu trường bị từ chối (`400`) hoặc giữ giá cũ; server không dừng | [#68](https://github.com/minhthang2k5/eshop-sut/issues/68) |
| B10 | Tìm kiếm phân biệt hoa/thường với chữ có dấu | Low | Spec — FR-05 | TC87 | `search=phím` → 1 kết quả; `search=PHÍM` → `[]` | Cùng kết quả | [#69](https://github.com/minhthang2k5/eshop-sut/issues/69) |
| B11 | `search` 100 000 ký tự: server cắt kết nối, không có response | Low | Exploratory — OWASP-API4 | TC65 | `ECONNRESET`, không status | `414`/`431` có body | [#70](https://github.com/minhthang2k5/eshop-sut/issues/70) |
| B12 | Lộ header `X-Powered-By: Express` | Low | Exploratory — OWASP-API8 | TC64 | Header có trong mọi response | Không có header này | [#71](https://github.com/minhthang2k5/eshop-sut/issues/71) |

## 3. API 2 — Cart (`GET`/`POST /api/cart`, `POST /api/checkout`)

| ID | Bug | Mức độ | Oracle | Test case fail (run 2) | Actual | Expected | Issue |
|---|---|---|---|---|---|---|---|
| B13 | **`POST /api/cart` không validate body** — `{}`, thiếu `id`, id không tồn tại / `0` / âm / chuỗi / `null`, `quantity` `0` / âm / thập phân / chuỗi / `null` / thiếu, body là mảng, `text/plain`, field thừa đều được **lưu nguyên vào giỏ** | High | Spec — FR-06, FR-07; Baseline — slide 24 | TC05–TC17, TC33, TC38, TC39, TC46, TC65, TC71, TC79, TC82, TC83 | `POST {}` → `200 {"message":"Added to cart"}`, giỏ `[{}]`; `text/plain` → giỏ `[null]`; field `"role":"admin","__proto__":{…}` lưu nguyên | `400` JSON; giỏ không đổi; chỉ lưu `id`, `name`, `price`, `quantity` | [#72](https://github.com/minhthang2k5/eshop-sut/issues/72) |
| B14 | **Giỏ tin giá và tên do client gửi** | Critical | Spec — FR-08; OWASP-API6 | TC18–TC22, TC52, TC66, TC67 | Gửi `price:1` cho id 2 → dòng `{"id":2,"price":1}` (giá thật 28 000 000); tên `HACKED`, `<img src=x onerror=alert(1)>` lưu nguyên | Giá, tên lấy từ DB theo `id` | [#73](https://github.com/minhthang2k5/eshop-sut/issues/73) |
| B15 | Thêm lại sản phẩm đã có tạo dòng mới, không cộng dồn | High | Spec — FR-07 | TC23, TC42, TC43, TC74, TC75, TC77 | 20 lần `POST id 4` → 20 dòng `quantity 1` | Một dòng, `quantity` = tổng | [#48](https://github.com/minhthang2k5/eshop-sut/issues/48) |
| B16 | `quantity` âm được lưu, làm giảm tổng giỏ | High | Spec — FR-06; OWASP-API6 | TC68 | Giỏ `[{"id":1,"quantity":3},{"id":1,"quantity":-2}]` | `400`; giỏ không đổi | [#74](https://github.com/minhthang2k5/eshop-sut/issues/74) |
| B17 | Checkout không xóa giỏ | High | Spec — FR-08 | TC48, TC49 | `POST /api/checkout` → `200 {"orderId":…}`; `GET /api/cart` vẫn còn dòng cũ | Giỏ rỗng sau checkout | [#54](https://github.com/minhthang2k5/eshop-sut/issues/54) |
| B18 | **Checkout tin `total_amount` client gửi** — tổng sai, âm, giỏ rỗng vẫn tạo đơn | Critical | Spec — FR-08 | TC50, TC54, TC80 | Giỏ 2 × 6 000 000, gửi `total_amount: 2` → đơn `2`; `total_amount: -1000` → đơn `-1000`, `shipping_address: null`; giỏ rỗng → đơn `0` | Server tự tính tổng từ giỏ; giỏ rỗng / thiếu địa chỉ → `400` | [#53](https://github.com/minhthang2k5/eshop-sut/issues/53) |
| B19 | **Khóa JWT viết cứng trong source** — tự ký token `{id: A}` đọc được giỏ của A | Critical | Spec — SEC-02 | TC84 | JWT tự ký bằng khóa trong `server.js` → `GET /api/cart` `200`, trả giỏ của A | Khóa bí mật không lộ; token giả → `401` | [#61](https://github.com/minhthang2k5/eshop-sut/issues/61) |

## 4. API 3 — Admin users (`GET /api/admin/users`, `DELETE /api/admin/users/:id`)

| ID | Bug | Mức độ | Oracle | Test case fail (run 2) | Actual | Expected | Issue |
|---|---|---|---|---|---|---|---|
| B20 | **API admin không kiểm tra role** — user thường xem toàn bộ danh sách, xóa được user khác và chính mình | Critical | Spec — FR-12, SEC-03; OWASP-API5 | TC04, TC09, TC26, TC36 | Token user → `GET` `200` + mảng mọi user; `DELETE` nạn nhân → `200 {"message":"User deleted"}`, nạn nhân không đăng nhập được | `403`; dữ liệu không đổi | [#13](https://github.com/minhthang2k5/eshop-sut/issues/13) |
| B21 | **Leo quyền admin qua `PUT /api/users/me` kèm `role`** (mass assignment) | Critical | Spec — SEC-06; OWASP-API3 | TC38 (và bước 1 của TC55) | `PUT {"name":"…","role":"admin"}` → `200`; đăng nhập lại: token `{"role":"admin"}`, danh sách ghi `role: "admin"`, gọi được API admin | Bỏ qua / từ chối `role`; user vẫn `role: "user"` | [#75](https://github.com/minhthang2k5/eshop-sut/issues/75) |
| B22 | Admin tự xóa được tài khoản của mình — kể cả viết id `01` | High | Spec — FR-19; OWASP-API6 | TC42, TC10 | `DELETE /api/admin/users/01` (token admin) → `200`; admin id 1 biến mất, `admin@eshop.com` đăng nhập → `401` | Từ chối (`400`/`403`); admin còn | [#12](https://github.com/minhthang2k5/eshop-sut/issues/12) |
| B23 | `DELETE` id không tồn tại / sai định dạng vẫn `200 "User deleted"` | Medium | Baseline — slide 24 | TC11–TC15, TC17, TC18, TC21, TC40, TC41, TC46, TC52 | `/999999`, `/0`, `/-1`, `/abc`, `/1.5`, id đã xóa, `/0 OR 1=1` → `200 {"message":"User deleted"}` (không xóa nhầm ai) | `404` / `400` + JSON lỗi | [#15](https://github.com/minhthang2k5/eshop-sut/issues/15) |
| B24 | `GET /api/users/me` (và login) trả **mật khẩu dạng rõ** và `reset_token` | High | Spec — SEC-01 | TC54 | `{"id":27,…,"password":"Api3pass!",…,"reset_token":null,…}` | Không có `password`, `reset_token`; mật khẩu lưu dạng băm | [#57](https://github.com/minhthang2k5/eshop-sut/issues/57) |
| B25 | Đăng ký trùng email khi tài khoản cũ còn | Medium | Spec — FR-01 | TC56 (kéo theo TC47) | Đăng ký email E lần 2 → `200 id 33`; danh sách có 2 user cùng email | `400`/`409`; email duy nhất | [#60](https://github.com/minhthang2k5/eshop-sut/issues/60) |
| B26 | OTP đặt lại mật khẩu chỉ 4 chữ số | High | Spec — SEC-07 | TC57 | `POST /api/forgot-password` → `{"resetToken":"9276"}`; OTP đó đặt lại được mật khẩu nạn nhân | OTP ≥ 6 chữ số | [#76](https://github.com/minhthang2k5/eshop-sut/issues/76) |
| B27 | Khóa tài khoản sau **2** lần sai (bộ đếm +2), khóa 3 phút | Medium | Spec — FR-02 | TC58 | Sau 2 lần sai: `login_attempts: 4`, `locked_until` ≈ +3 phút; đăng nhập đúng → `403 "Tài khoản đã bị khóa"` | Mỗi lần sai +1; khóa khi ≥ 3 lần; khóa 30 giây | [#55](https://github.com/minhthang2k5/eshop-sut/issues/55) |

## 5. Bug dùng chung nhiều API

| ID | Bug | Mức độ | Oracle | Test case fail (run 2) | Actual | Expected | Issue |
|---|---|---|---|---|---|---|---|
| B28 | **Token của tài khoản đã bị xóa vẫn hợp lệ** — kể cả token có quyền admin | High | Spec — SEC-02; OWASP-API2 | API 2: TC61 · API 3: TC22, TC55 | Sau khi xóa user: token cũ `GET`/`POST /api/cart` → `200`; `/api/users/me` → `200` body rỗng. Admin phụ bị xóa: token cũ vẫn `GET` danh sách và `DELETE` user khác → `200` | `401`/`403` | [#77](https://github.com/minhthang2k5/eshop-sut/issues/77) |
| B29 | Token rác / JWT ký sai khóa / `alg:none` / payload bị sửa trả `403` thay vì `401` (request **bị chặn đúng**) | Low | Spec — SEC-02 (mã lỗi) | API 2: TC03, TC26, TC57–TC60 · API 3: TC03, TC08, TC31–TC35 | `403 {"error":"Forbidden"}` | `401` | [#78](https://github.com/minhthang2k5/eshop-sut/issues/78) |
| B30 | Lỗi trả **trang HTML** mặc định của Express, lộ stack trace và đường dẫn tuyệt đối | Medium | Baseline — slide 22; OWASP-API8 | API 1: TC66, TC81, TC82 · API 2: TC04, TC69, TC70, TC79 | JSON hỏng → `400 text/html` `<pre>SyntaxError … node_modules…`; body lớn → `413` `PayloadTooLargeError … at readStream (D:\…\node_modules\raw-body\index.js…)`; route sai → `404` `Cannot GET /api/product` | JSON lỗi `{"error": …}`, không stack trace | [#79](https://github.com/minhthang2k5/eshop-sut/issues/79) |

## 6. Ánh xạ bug ↔ GitHub Issue

| Issue | Bug HW06 | Việc cần làm |
|---|---|---|
| #12 | B22 | Comment bằng chứng HW06 (thêm trường hợp `/01`) |
| #13 | B20 | Comment bằng chứng HW06 |
| #15 | B23 | Comment bằng chứng HW06 |
| #22 | B02 | Comment bằng chứng HW06 |
| #47 | B03 | Comment (thêm `_`) |
| #48 | B15 | Comment bằng chứng HW06 |
| #53 | B18 | Comment (thêm `total_amount` sai khi giỏ có hàng) |
| #54 | B17 | Comment bằng chứng HW06 |
| #55 | B27 | Comment (thêm thời gian khóa 3 phút ≠ 30 giây) |
| #56 | B06, B07 | Comment bằng chứng HW06 |
| #57 | B24 | Comment (thêm `/api/users/me`) |
| #59 | B04 | Comment (thêm JWT giả, `alg:none`, token user, `import-products`) |
| #60 | B25 | Comment bằng chứng HW06 |
| #61 | B19 | Comment (tự ký token đọc được giỏ người khác) |
| [#65](https://github.com/minhthang2k5/eshop-sut/issues/65) | B01 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#66](https://github.com/minhthang2k5/eshop-sut/issues/66) | B05 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#67](https://github.com/minhthang2k5/eshop-sut/issues/67) | B08 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#68](https://github.com/minhthang2k5/eshop-sut/issues/68) | B09 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#69](https://github.com/minhthang2k5/eshop-sut/issues/69) | B10 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#70](https://github.com/minhthang2k5/eshop-sut/issues/70) | B11 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#71](https://github.com/minhthang2k5/eshop-sut/issues/71) | B12 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#72](https://github.com/minhthang2k5/eshop-sut/issues/72) | B13 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#73](https://github.com/minhthang2k5/eshop-sut/issues/73) | B14 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#74](https://github.com/minhthang2k5/eshop-sut/issues/74) | B16 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#75](https://github.com/minhthang2k5/eshop-sut/issues/75) | B21 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#76](https://github.com/minhthang2k5/eshop-sut/issues/76) | B26 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#77](https://github.com/minhthang2k5/eshop-sut/issues/77) | B28 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#78](https://github.com/minhthang2k5/eshop-sut/issues/78) | B29 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |
| [#79](https://github.com/minhthang2k5/eshop-sut/issues/79) | B30 | Issue mới đã tạo (nhãn `bug`; nhãn `hw06` chưa có trong repo) |

## 7. Cách tái hiện chung

1. `cd backend && node server.js` (khởi động lại để DB về seed).
2. `cd hw06 && npx newman run postman/APIx.postman_collection.json -e postman/APIx.postman_environment.json -r cli,htmlextra`.
3. Mở `reports/newman/APIx_run2.html`, lọc theo ID case ở cột "Test case fail".
4. Sau khi chạy: `git checkout -- backend/database.sqlite`.
