# HW06 — Nội dung GitHub Issue soạn sẵn

> Sinh tự động từ `Bug_Report.md` (bảng §2–§5). Sinh viên tự đăng lên https://github.com/minhthang2k5/eshop-sut/issues, đính kèm ảnh `HW06-Bxx.png`, rồi chụp trang Issue lưu vào `bug-evidence/github-issues/` và điền số Issue mới vào `Bug_Report.md` §6.

## 1. Issue mới (15)

### B01 — Issue mới

**Tiêu đề:** BUG-HW06-B01 — SQL injection ở search — tautology trả toàn bộ bảng; UNION đọc bảng users, lộ email và mật khẩu dạng rõ  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — API 1 — Products  
**Mức độ (đề xuất):** Critical  
**Oracle:** Spec — SEC-05, SEC-01

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `search=' OR '1'='1` → mọi sản phẩm; `UNION SELECT … FROM users` → `{"name":"admin@eshop.com","price":"Admin123!",…}`

**Expected:** Từ khóa là dữ liệu (câu lệnh tham số hóa); không đọc được bảng khác; mật khẩu không lưu dạng rõ

**Test case fail (Newman lần 2):** TC53, TC54, TC56 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B01.png` vào đây)_
```

### B05 — Issue mới

**Tiêu đề:** BUG-HW06-B05 — Không validate dữ liệu sản phẩm — giá 0, âm, chuỗi; thiếu name  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — API 1 — Products  
**Mức độ (đề xuất):** High  
**Oracle:** Spec — FR-15

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `POST price:0` → `200`; `PUT price:-1` → `200`, đọc lại `-1`; `POST {"price":"abc"}` (không `name`) → `200 {"id":6}`

**Expected:** `400` JSON; không tạo/sửa

**Test case fail (Newman lần 2):** TC40, TC41, TC88, TC89 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B05.png` vào đây)_
```

### B08 — Issue mới

**Tiêu đề:** BUG-HW06-B08 — Sửa / xóa sản phẩm không tồn tại vẫn 200  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — API 1 — Products  
**Mức độ (đề xuất):** Low  
**Oracle:** Baseline — slide 24

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `PUT` sản phẩm đã xóa → `200`; `DELETE` lần 2 → `200`

**Expected:** `404`

**Test case fail (Newman lần 2):** TC43, TC44 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B08.png` vào đây)_
```

### B09 — Issue mới

**Tiêu đề:** BUG-HW06-B09 — PUT thiếu price làm sập server khi đọc lại sản phẩm id chẵn  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — API 1 — Products  
**Mức độ (đề xuất):** Critical  
**Oracle:** Exploratory — OWASP-API4

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `PUT {"name":"…"}` → `200`; `GET /api/products/{id chẵn}` → server thoát (`TypeError: Cannot read properties of null (reading 'toString')`), các request sau `ECONNREFUSED`

**Expected:** `PUT` thiếu trường bị từ chối (`400`) hoặc giữ giá cũ; server không dừng

**Test case fail (Newman lần 2):** TC86 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B09.png` vào đây)_
```

### B10 — Issue mới

**Tiêu đề:** BUG-HW06-B10 — Tìm kiếm phân biệt hoa/thường với chữ có dấu  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — API 1 — Products  
**Mức độ (đề xuất):** Low  
**Oracle:** Spec — FR-05

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `search=phím` → 1 kết quả; `search=PHÍM` → `[]`

**Expected:** Cùng kết quả

**Test case fail (Newman lần 2):** TC87 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B10.png` vào đây)_
```

### B11 — Issue mới

**Tiêu đề:** BUG-HW06-B11 — search 100 000 ký tự: server cắt kết nối, không có response  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — API 1 — Products  
**Mức độ (đề xuất):** Low  
**Oracle:** Exploratory — OWASP-API4

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `ECONNRESET`, không status

**Expected:** `414`/`431` có body

**Test case fail (Newman lần 2):** TC65 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B11.png` vào đây)_
```

### B12 — Issue mới

**Tiêu đề:** BUG-HW06-B12 — Lộ header X-Powered-By: Express  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — API 1 — Products  
**Mức độ (đề xuất):** Low  
**Oracle:** Exploratory — OWASP-API8

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** Header có trong mọi response

**Expected:** Không có header này

**Test case fail (Newman lần 2):** TC64 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B12.png` vào đây)_
```

### B13 — Issue mới

**Tiêu đề:** BUG-HW06-B13 — POST /api/cart không validate body — {}, thiếu id, id không tồn tại / 0 / âm / chuỗi / null, quantity 0 / âm / thập phân / chuỗi / null / thiếu, body là mảng, text/plain, field thừa đều được lưu nguyên vào giỏ  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — API 2 — Cart  
**Mức độ (đề xuất):** High  
**Oracle:** Spec — FR-06, FR-07; Baseline — slide 24

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `POST {}` → `200 {"message":"Added to cart"}`, giỏ `[{}]`; `text/plain` → giỏ `[null]`; field `"role":"admin","__proto__":{…}` lưu nguyên

**Expected:** `400` JSON; giỏ không đổi; chỉ lưu `id`, `name`, `price`, `quantity`

**Test case fail (Newman lần 2):** TC05–TC17, TC33, TC38, TC39, TC46, TC65, TC71, TC79, TC82, TC83 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B13.png` vào đây)_
```

### B14 — Issue mới

**Tiêu đề:** BUG-HW06-B14 — Giỏ tin giá và tên do client gửi  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — API 2 — Cart  
**Mức độ (đề xuất):** Critical  
**Oracle:** Spec — FR-08; OWASP-API6

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** Gửi `price:1` cho id 2 → dòng `{"id":2,"price":1}` (giá thật 28 000 000); tên `HACKED`, `<img src=x onerror=alert(1)>` lưu nguyên

**Expected:** Giá, tên lấy từ DB theo `id`

**Test case fail (Newman lần 2):** TC18–TC22, TC52, TC66, TC67 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B14.png` vào đây)_
```

### B16 — Issue mới

**Tiêu đề:** BUG-HW06-B16 — quantity âm được lưu, làm giảm tổng giỏ  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — API 2 — Cart  
**Mức độ (đề xuất):** High  
**Oracle:** Spec — FR-06; OWASP-API6

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** Giỏ `[{"id":1,"quantity":3},{"id":1,"quantity":-2}]`

**Expected:** `400`; giỏ không đổi

**Test case fail (Newman lần 2):** TC68 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B16.png` vào đây)_
```

### B21 — Issue mới

**Tiêu đề:** BUG-HW06-B21 — Leo quyền admin qua PUT /api/users/me kèm role (mass assignment)  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — API 3 — Admin users  
**Mức độ (đề xuất):** Critical  
**Oracle:** Spec — SEC-06; OWASP-API3

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `PUT {"name":"…","role":"admin"}` → `200`; đăng nhập lại: token `{"role":"admin"}`, danh sách ghi `role: "admin"`, gọi được API admin

**Expected:** Bỏ qua / từ chối `role`; user vẫn `role: "user"`

**Test case fail (Newman lần 2):** TC38 (và bước 1 của TC55) — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B21.png` vào đây)_
```

### B26 — Issue mới

**Tiêu đề:** BUG-HW06-B26 — OTP đặt lại mật khẩu chỉ 4 chữ số  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — API 3 — Admin users  
**Mức độ (đề xuất):** High  
**Oracle:** Spec — SEC-07

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `POST /api/forgot-password` → `{"resetToken":"9276"}`; OTP đó đặt lại được mật khẩu nạn nhân

**Expected:** OTP ≥ 6 chữ số

**Test case fail (Newman lần 2):** TC57 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B26.png` vào đây)_
```

### B28 — Issue mới

**Tiêu đề:** BUG-HW06-B28 — Token của tài khoản đã bị xóa vẫn hợp lệ — kể cả token có quyền admin  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — Nhiều API  
**Mức độ (đề xuất):** High  
**Oracle:** Spec — SEC-02; OWASP-API2

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** Sau khi xóa user: token cũ `GET`/`POST /api/cart` → `200`; `/api/users/me` → `200` body rỗng. Admin phụ bị xóa: token cũ vẫn `GET` danh sách và `DELETE` user khác → `200`

**Expected:** `401`/`403`

**Test case fail (Newman lần 2):** API 2: TC61 · API 3: TC22, TC55 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B28.png` vào đây)_
```

### B29 — Issue mới

**Tiêu đề:** BUG-HW06-B29 — Token rác / JWT ký sai khóa / alg:none / payload bị sửa trả 403 thay vì 401 (request bị chặn đúng)  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — Nhiều API  
**Mức độ (đề xuất):** Low  
**Oracle:** Spec — SEC-02 (mã lỗi)

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `403 {"error":"Forbidden"}`

**Expected:** `401`

**Test case fail (Newman lần 2):** API 2: TC03, TC26, TC57–TC60 · API 3: TC03, TC08, TC31–TC35 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B29.png` vào đây)_
```

### B30 — Issue mới

**Tiêu đề:** BUG-HW06-B30 — Lỗi trả trang HTML mặc định của Express, lộ stack trace và đường dẫn tuyệt đối  
**Nhãn:** `bug`, `hw06`

**Mô tả:**

```markdown
**Phạm vi:** HW06 API testing — Nhiều API  
**Mức độ (đề xuất):** Medium  
**Oracle:** Baseline — slide 22; OWASP-API8

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** JSON hỏng → `400 text/html` `<pre>SyntaxError … node_modules…`; body lớn → `413` `PayloadTooLargeError … at readStream (D:\…\node_modules\raw-body\index.js…)`; route sai → `404` `Cannot GET /api/product`

**Expected:** JSON lỗi `{"error": …}`, không stack trace

**Test case fail (Newman lần 2):** API 1: TC66, TC81, TC82 · API 2: TC04, TC69, TC70, TC79 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B30.png` vào đây)_
```

## 2. Comment vào Issue đã có (15)

### B02 — comment vào #22

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B02: Dấu `'` trong `search` gây `500`, trang HTML lộ `SQLITE_ERROR`**

**Phạm vi:** HW06 API testing — API 1 — Products  
**Mức độ (đề xuất):** High  
**Oracle:** Spec — SEC-05; Baseline — OWASP-API8

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `500 text/html` `<h1>Database Error</h1><p>SQLITE_ERROR: unrecognized token: "'"</p>`

**Expected:** `200 []` (hoặc `400` JSON), không lộ lỗi DB

**Test case fail (Newman lần 2):** TC12, TC63, TC76 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B02.png` vào đây)_
```

### B03 — comment vào #47

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B03: `%`, `_` không được escape trong `LIKE`**

**Phạm vi:** HW06 API testing — API 1 — Products  
**Mức độ (đề xuất):** Medium  
**Oracle:** Spec — SEC-05

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `search=%` / `search=_` → cả 5 sản phẩm

**Expected:** Ký tự thường: `[]`

**Test case fail (Newman lần 2):** TC10, TC11 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B03.png` vào đây)_
```

### B04 — comment vào #59

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B04: API ghi sản phẩm không kiểm tra token / role — không token, token sai format, JWT ký sai khóa, `alg:none`, token user đều thêm/sửa/xóa/import được**

**Phạm vi:** HW06 API testing — API 1 — Products  
**Mức độ (đề xuất):** Critical  
**Oracle:** Spec — FR-12, SEC-02, SEC-03

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `DELETE /api/products/{id}` không token → `200 {"message":"Product deleted"}`; user `POST /api/admin/import-products` → `200`

**Expected:** `401` (không/sai token), `403` (user thường); dữ liệu không đổi

**Test case fail (Newman lần 2):** TC42, TC42b, TC42c, TC49, TC50, TC51, TC52, TC89 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B04.png` vào đây)_
```

### B06 — comment vào #56

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B06: Sản phẩm không tồn tại / id sai định dạng trả `200 {}`**

**Phạm vi:** HW06 API testing — API 1 — Products  
**Mức độ (đề xuất):** Medium  
**Oracle:** Baseline — slide 22, 24

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `GET /api/products/999` → `200 {}`; `/abc`, `/1.5`, `/-1` cùng kết quả

**Expected:** `404` (hoặc `400`) + JSON lỗi

**Test case fail (Newman lần 2):** TC19–TC22, TC30–TC32, TC37, TC43, TC45, TC47, TC58, TC59, TC63, TC74, TC75 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B06.png` vào đây)_
```

### B07 — comment vào #56

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B07: `price` trả về chuỗi khi id chẵn — không nhất quán với danh sách**

**Phạm vi:** HW06 API testing — API 1 — Products  
**Mức độ (đề xuất):** Medium  
**Oracle:** Spec — §3.3

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `GET /api/products/2` → `"price":"28000000"`; danh sách trả `28000000` (số)

**Expected:** `price` là số ở mọi endpoint

**Test case fail (Newman lần 2):** TC26, TC28, TC34, TC38, TC45, TC47, TC69, TC84 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B07.png` vào đây)_
```

### B15 — comment vào #48

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B15: Thêm lại sản phẩm đã có tạo dòng mới, không cộng dồn**

**Phạm vi:** HW06 API testing — API 2 — Cart  
**Mức độ (đề xuất):** High  
**Oracle:** Spec — FR-07

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** 20 lần `POST id 4` → 20 dòng `quantity 1`

**Expected:** Một dòng, `quantity` = tổng

**Test case fail (Newman lần 2):** TC23, TC42, TC43, TC74, TC75, TC77 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B15.png` vào đây)_
```

### B17 — comment vào #54

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B17: Checkout không xóa giỏ**

**Phạm vi:** HW06 API testing — API 2 — Cart  
**Mức độ (đề xuất):** High  
**Oracle:** Spec — FR-08

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `POST /api/checkout` → `200 {"orderId":…}`; `GET /api/cart` vẫn còn dòng cũ

**Expected:** Giỏ rỗng sau checkout

**Test case fail (Newman lần 2):** TC48, TC49 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B17.png` vào đây)_
```

### B18 — comment vào #53

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B18: Checkout tin `total_amount` client gửi — tổng sai, âm, giỏ rỗng vẫn tạo đơn**

**Phạm vi:** HW06 API testing — API 2 — Cart  
**Mức độ (đề xuất):** Critical  
**Oracle:** Spec — FR-08

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** Giỏ 2 × 6 000 000, gửi `total_amount: 2` → đơn `2`; `total_amount: -1000` → đơn `-1000`, `shipping_address: null`; giỏ rỗng → đơn `0`

**Expected:** Server tự tính tổng từ giỏ; giỏ rỗng / thiếu địa chỉ → `400`

**Test case fail (Newman lần 2):** TC50, TC54, TC80 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B18.png` vào đây)_
```

### B19 — comment vào #61

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B19: Khóa JWT viết cứng trong source — tự ký token `{id: A}` đọc được giỏ của A**

**Phạm vi:** HW06 API testing — API 2 — Cart  
**Mức độ (đề xuất):** Critical  
**Oracle:** Spec — SEC-02

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** JWT tự ký bằng khóa trong `server.js` → `GET /api/cart` `200`, trả giỏ của A

**Expected:** Khóa bí mật không lộ; token giả → `401`

**Test case fail (Newman lần 2):** TC84 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B19.png` vào đây)_
```

### B20 — comment vào #13

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B20: API admin không kiểm tra role — user thường xem toàn bộ danh sách, xóa được user khác và chính mình**

**Phạm vi:** HW06 API testing — API 3 — Admin users  
**Mức độ (đề xuất):** Critical  
**Oracle:** Spec — FR-12, SEC-03; OWASP-API5

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** Token user → `GET` `200` + mảng mọi user; `DELETE` nạn nhân → `200 {"message":"User deleted"}`, nạn nhân không đăng nhập được

**Expected:** `403`; dữ liệu không đổi

**Test case fail (Newman lần 2):** TC04, TC09, TC26, TC36 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B20.png` vào đây)_
```

### B22 — comment vào #12

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B22: Admin tự xóa được tài khoản của mình — kể cả viết id `01`**

**Phạm vi:** HW06 API testing — API 3 — Admin users  
**Mức độ (đề xuất):** High  
**Oracle:** Spec — FR-19; OWASP-API6

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `DELETE /api/admin/users/01` (token admin) → `200`; admin id 1 biến mất, `admin@eshop.com` đăng nhập → `401`

**Expected:** Từ chối (`400`/`403`); admin còn

**Test case fail (Newman lần 2):** TC42, TC10 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B22.png` vào đây)_
```

### B23 — comment vào #15

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B23: `DELETE` id không tồn tại / sai định dạng vẫn `200 "User deleted"`**

**Phạm vi:** HW06 API testing — API 3 — Admin users  
**Mức độ (đề xuất):** Medium  
**Oracle:** Baseline — slide 24

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `/999999`, `/0`, `/-1`, `/abc`, `/1.5`, id đã xóa, `/0 OR 1=1` → `200 {"message":"User deleted"}` (không xóa nhầm ai)

**Expected:** `404` / `400` + JSON lỗi

**Test case fail (Newman lần 2):** TC11–TC15, TC17, TC18, TC21, TC40, TC41, TC46, TC52 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B23.png` vào đây)_
```

### B24 — comment vào #57

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B24: `GET /api/users/me` (và login) trả mật khẩu dạng rõ và `reset_token`**

**Phạm vi:** HW06 API testing — API 3 — Admin users  
**Mức độ (đề xuất):** High  
**Oracle:** Spec — SEC-01

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** `{"id":27,…,"password":"Api3pass!",…,"reset_token":null,…}`

**Expected:** Không có `password`, `reset_token`; mật khẩu lưu dạng băm

**Test case fail (Newman lần 2):** TC54 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B24.png` vào đây)_
```

### B25 — comment vào #60

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B25: Đăng ký trùng email khi tài khoản cũ còn**

**Phạm vi:** HW06 API testing — API 3 — Admin users  
**Mức độ (đề xuất):** Medium  
**Oracle:** Spec — FR-01

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** Đăng ký email E lần 2 → `200 id 33`; danh sách có 2 user cùng email

**Expected:** `400`/`409`; email duy nhất

**Test case fail (Newman lần 2):** TC56 (kéo theo TC47) — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B25.png` vào đây)_
```

### B27 — comment vào #55

```markdown
**Tái hiện ở HW06 (API testing, Newman lần 2) — B27: Khóa tài khoản sau 2 lần sai (bộ đếm +2), khóa 3 phút**

**Phạm vi:** HW06 API testing — API 3 — Admin users  
**Mức độ (đề xuất):** Medium  
**Oracle:** Spec — FR-02

**Môi trường:** SUT local `http://localhost:3000` (DB seed), Newman 6, header `X-Student-Id: 23120354`.

**Actual:** Sau 2 lần sai: `login_attempts: 4`, `locked_until` ≈ +3 phút; đăng nhập đúng → `403 "Tài khoản đã bị khóa"`

**Expected:** Mỗi lần sai +1; khóa khi ≥ 3 lần; khóa 30 giây

**Test case fail (Newman lần 2):** TC58 — báo cáo `hw06/reports/newman/` (`*_run2.html`), chi tiết response `hw06/ai-draft/<api>/09-run2.md`.

**Bằng chứng:** _(kéo thả ảnh `hw06/bug-evidence/HW06-B27.png` vào đây)_
```
