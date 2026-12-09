# HW06 — API Testing với AI: Báo cáo chính

| | |
|---|---|
| **Sinh viên** | Trịnh Hồ Minh Thắng — **23120354** — Nhóm 4 |
| **Môn** | Kiểm thử phần mềm (CS423 / CSC15003), FIT@HCMUS |
| **SUT** | EShop (Node.js/Express + SQLite), chạy local `http://localhost:3000` |
| **Repository** | https://github.com/minhthang2k5/eshop-sut — nhánh `HW6_THMTHAN` |
| **Công cụ** | Claude Code (Claude Opus 5.5; một số lượt Claude Sonnet) · Postman + Newman · GitHub Actions |
| **Phụ lục** | [AI Audit Report](AI_Audit_Report.md) · [AI Critique](AI_Critique.md) · [Bug Report](Bug_Report.md) · [CI/CD Report](ci/CI_CD_Report.md) · [Git commit log](GIT_COMMIT_LOG.txt) |

---

## 1. Tóm tắt kết quả

| Chỉ số | API 1 | API 2 | API 3 | Tổng |
|---|---:|---:|---:|---:|
| Test case AI sinh | 83 | 79 | 53 | **215** |
| Audit: VALID / INCOMPLETE / INVALID | 69 / 14 / 2 ¹ | 70 / 8 / 1 | 47 / 6 / 0 | 186 / 28 / 3 |
| Test case sinh viên bổ sung (Extend) | 6 | 5 | 5 | **16** |
| Test case đã chạy (lần 2, sau audit) | 89 | 82 ² | 58 | **229** |
| Passed | 41 | 29 | 25 | **95** |
| Failed | 48 | 53 | 33 | **134** |
| Request / assertion (assertion fail) | 378 / 1199 (115) | 532 / 1329 (120) | 366 / 966 (64) | 1276 / 3494 (299) |
| Bug báo cáo | 12 | 7 | 8 | **30** ³ |

¹ API 1 có 85 case AI sau audit: TC42 được tách thành TC42, TC42b, TC42c theo bản sửa của audit.
² Không tính TC81 (`manual`: cần khởi động lại server giữa hai bước) và TC51 (INVALID).
³ Gồm 3 bug dùng chung nhiều API (B28–B30). 30 bug ứng với 29 GitHub Issue: 14 Issue đã có (bổ sung bằng chứng) và 15 Issue mới (#65–#79).

Ngoài ra:
- **Data-driven run** (API 1): 28 iteration từ file CSV, 148 assertion, 25 fail — tất cả ở dòng gắn known bug ([§6](#6-tính-năng-postman-đã-dùng)).
- **CI/CD**: bộ regression 92 case trên GitHub Actions, hai lần chạy mẫu (xanh / đúng 1 case fail) ([§7](#7-cicd)).
- **AI test generator**: sơ đồ tự vẽ + pseudocode + Agent Skill chạy được ([§8](#8-ai-driven-api-test-generator-agent-skill)).

Case FAIL ở lần chạy 2 phần lớn là **bug thật của SUT**: mỗi case fail được gắn trường `known_bug` trỏ tới bug trong `Bug_Report.md`. Số còn lại là fail dây chuyền đã giải thích ở [§5.3](#53-fail-không-phải-bug).

## 2. Phạm vi

| # | Pool | Yêu cầu | Endpoint chính | Endpoint phụ (dùng để tạo trạng thái / đọc lại side-effect) |
|---|---|---|---|---|
| API 1 | A | FR-05 Xem danh sách & tìm kiếm sản phẩm | `GET /api/products[?search=]`, `GET /api/products/:id` | `POST`/`PUT`/`DELETE /api/products`, `POST /api/import-products` |
| API 2 | B | FR-07 Giỏ hàng | `POST /api/cart`, `GET /api/cart` | `POST /api/checkout`, `GET /api/my-orders` |
| API 3 | C | FR-19 Quản lý người dùng (Admin) | `GET /api/admin/users`, `DELETE /api/admin/users/:id` | `/api/register`, `/api/login`, `/api/users/me`, `/api/forgot-password` |

Đặc tả dùng làm oracle: `api_specification.md` và `README.md` (FR-xx, bảng SEC-01…SEC-07). Chi tiết phạm vi: [`scope.md`](scope.md).

## 3. Quy trình và cách dùng AI

### 3.1 Quy trình cho mỗi API

AI được điều khiển **từng bước**, mỗi bước một prompt, một file kết quả và một điểm dừng để sinh viên duyệt — không dùng một prompt chung. Quy trình được đóng gói thành Agent Skill `api-testing` (xem [§8](#8-ai-driven-api-test-generator-agent-skill)).

| Bước | Việc | Người làm | File (trong `ai-draft/<api>/`) |
|---|---|---|---|
| 0 | Trích model endpoint từ spec | Script, sinh viên xác nhận | `model.json` |
| 1 | Input / Output (anatomy) | AI soạn, sinh viên duyệt | `01-input-output.md` |
| 2 | Domain partitions + BVA | AI soạn, sinh viên duyệt | `02-partitions.md` |
| 3 | State transitions | AI soạn, sinh viên duyệt | `03-state.md` |
| 4 | Security (SEC-01…07, OWASP API Top 10) | AI soạn, sinh viên duyệt | `04-security.md` |
| 5 | Schema / contract | AI soạn, sinh viên duyệt | `05-schema.md` |
| 6 | NFR kiểm được bằng black-box | AI soạn, sinh viên duyệt | `06-nfr.md` |
| 7 | Ghép case + kiểm độ phủ | AI ghép, script kiểm, sinh viên duyệt WARNING | `cases.json`, `07-coverage.md` |
| — | **Execute lần 1** (bản AI gốc) | Script + Newman | `09-run1.md`, `reports/newman/APIx_run1.*` |
| 8 | **Audit + Extend** | **Sinh viên** gắn nhãn, viết lý do, bản sửa, thêm case; AI chỉ tạo bảng trống và chép lại | `08-audit.md`, `cases.ai-original.json` |
| 9 | **Execute lần 2** (sau audit) | Script + Newman | `09-run2.md`, `reports/newman/APIx_run2.*`, `testcases/TestCases_APIx.xlsx` |
| — | Báo bug | AI tổng hợp dữ kiện; sinh viên kết luận và đăng Issue | `Bug_Report.md`, `bug-evidence/` |

Mỗi bước có một commit riêng (ví dụ API 1: `8163b2a` → `8ddb1c4` → `de4c1cd` → `5652c90` → `a61277c` → `e2c4d2a` → `9857c2a` → `82a60eb` → `400f403`). Toàn bộ log: [`GIT_COMMIT_LOG.txt`](GIT_COMMIT_LOG.txt).

### 3.2 Nguyên tắc oracle

- **Đặc tả quyết định đúng/sai**, không phải code. Mã nguồn `server.js` chỉ được đọc ở bước triage để giải thích *vì sao* fail.
- Mỗi case ghi `type`: **Spec** (trích được FR/SEC), **Baseline** (chuẩn chung của API: mã HTTP đúng ngữ nghĩa, không lộ stack trace, JSON hợp lệ), **Exploratory** (giả thuyết rủi ro ngoài spec). Chỉ FAIL của case Spec mới là vi phạm requirement; FAIL Baseline/Exploratory là *candidate bug* có lý do.
- Mỗi lần chạy bắt đầu từ DB seed (khởi động lại `node server.js`), sau khi chạy khôi phục `backend/database.sqlite`.
- Kết quả PASS/FAIL chỉ lấy từ Newman; **không** sửa Expected Output cho khớp bug.

### 3.3 Minh bạch về vai trò của AI

- Ở API 1, lượt đầu AI có đề xuất sẵn nhãn audit (commit `9a91471`). Sinh viên đã cho gỡ toàn bộ đề xuất này và thay bằng bảng trống (`5f34e96`), rồi tự gắn nhãn (`82a60eb`). Từ API 2 trở đi, AI chỉ tạo bảng trống (`e0fcbae`, `0e16bf8`).
- File `09-run*.md` do AI viết chỉ ghi **dữ kiện quan sát được** (status, body, side-effect); nhãn audit và kết luận bug do sinh viên quyết định.
- Toàn bộ prompt và output: [`ai-audit/AI_Audit_Log.md`](ai-audit/AI_Audit_Log.md), tổng hợp ở [AI Audit Report](AI_Audit_Report.md).

## 4. Kết quả theo từng API

### 4.1 API 1 — Products (FR-05)

**Generate.** 83 case: EP 25 · BVA 9 · State 19 · Security 22 · Schema 10 · NFR 6 (đếm trên bộ cuối 91 case). Theo oracle: Spec 48 · Baseline 31 · Exploratory 12.

**Audit.** 69 VALID · 14 INCOMPLETE · 2 INVALID ([`08-audit.md`](ai-draft/api1-products/08-audit.md)). Lỗi chính của AI:

| Loại lỗi | Case | Hậu quả |
|---|---|---|
| Thao tác phá hủy lên dữ liệu seed, không khôi phục | TC49 (`DELETE /1` không token xóa thật sản phẩm 1) | Fail dây chuyền ở TC50, 62, 66, 79… |
| Không có bước dọn khi SUT chấp nhận dữ liệu sai | TC40, TC51, TC52 | Sản phẩm giá 0 nằm lại DB, làm schema của case sau fail |
| Gộp nhiều hành vi vào một case | TC42 (user sửa + xóa + thêm) | Bước xóa làm bước đọc chi tiết fail theo → tách thành TC42/42b/42c |
| Lặp N lần nhưng chỉ assert lần cuối | TC78–TC80, TC83 | 19/20 (hoặc 99/100) request không được kiểm |
| Oracle do AI tự đặt, spec không quy định | TC09 (trim khoảng trắng) — **INVALID** | Fail không chứng minh được bug |
| Payload SQLi tự triệt tiêu trong `LIKE '%…%'` | TC57 — **INVALID** | False negative: SUT dính SQLi nhưng case không phát hiện |

**Extend.** 6 case sinh viên (TC84–TC89):

| Case | Nội dung | Vì sao AI bỏ sót |
|---|---|---|
| TC84 | `price` ở danh sách và chi tiết không nhất quán khi id **chẵn** | *Đặc điểm API*: bug phụ thuộc `id % 2`; case STATE của AI tình cờ rơi vào id lẻ |
| TC85 | Blind boolean SQLi đúng ngữ cảnh `LIKE '%…%'` | *Giới hạn mô hình*: AI dùng payload mẫu, không mô phỏng câu SQL đích |
| TC86 | `PUT` thiếu trường trên sản phẩm id chẵn | *Đặc điểm API*: spec chỉ mô tả body đầy đủ; AI không thử partial update |
| TC87 | Tìm kiếm hoa/thường với chữ có dấu (`PHÍM`) | *Đặc điểm API*: AI chỉ thử ASCII; không biết giới hạn `NOCASE` của SQLite |
| TC88 | `price` sai kiểu, thiếu `name` khi thêm | *Chất lượng prompt*: prompt chỉ hỏi giá trị biên của `price` |
| TC89 | Import sản phẩm bằng token user thường | *Chất lượng prompt*: không yêu cầu phủ phân quyền cho endpoint ghi gián tiếp |

**Execute.**

| | Lần 1 (bản AI) | Lần 2 (sau audit) |
|---|---:|---:|
| Case chạy | 83 | 89 |
| Pass / Fail | 32 / 51 | 41 / 48 |
| Assertion (fail) | 653 (111) | 1199 (115) |

Báo cáo: [`API1_run2.html`](reports/newman/API1_run2.html), [`09-run2.md`](ai-draft/api1-products/09-run2.md). TC86 làm **sập server** (`TypeError` ở `server.js:162`) nên được xếp chạy cuối (`run_last`).

**Bug:** B01–B12 — nặng nhất: SQL injection ở `search` đọc được bảng `users` (B01), API ghi sản phẩm không kiểm tra token/role (B04), `PUT` thiếu `price` làm sập server (B09).

### 4.2 API 2 — Cart (FR-07)

**Generate.** 79 case: EP 30 · BVA 11 · State 16 · Security 20 · Schema 3 · NFR 4 (bộ cuối 84 case). Spec 56 · Baseline 17 · Exploratory 11.

**Audit.** 70 VALID · 8 INCOMPLETE · 1 INVALID ([`08-audit.md`](ai-draft/api2-cart/08-audit.md)). Lỗi chính của AI:

| Loại lỗi | Case | Hậu quả |
|---|---|---|
| Nhiều case dùng **chung một giỏ**, assertion đọc "dòng đầu tiên có id X" | TC21, TC22, TC34, TC35, TC37, TC67 | False pass (đọc dòng của case trước, không thấy `name: "HACKED"`) và false fail (đọc `price: 1`, `-100` của case khác) |
| Oracle yếu, không kiểm giá trị cần kiểm | TC52 (không kiểm giá), TC66 (chỉ kiểm "GET vẫn chạy") | Pass nhưng bỏ lỡ bug giỏ tin giá client |
| Oracle do AI tự đặt | TC51 — **INVALID** | Spec không quy định sản phẩm bị xóa phải biến khỏi giỏ |

Bản sửa: 39 case đăng ký **user riêng** (giỏ riêng, bắt đầu `[]`), assertion đọc đúng dòng vừa thêm.

**Extend.** 5 case sinh viên (TC80–TC84):

| Case | Nội dung | Vì sao AI bỏ sót |
|---|---|---|
| TC80 | Checkout với `total_amount` âm, thiếu `shipping_address` | *Chất lượng prompt*: checkout chỉ được dùng làm bước chuyển trạng thái |
| TC81 | Giỏ phải bền sau khi khởi động lại server (`manual`) | *Đặc điểm API*: giỏ lưu trong bộ nhớ, spec không nói |
| TC82 | Body là mảng JSON thay vì object | *Giới hạn mô hình*: AI phân hoạch từng field, không phân hoạch kiểu của cả body |
| TC83 | Field thừa (mass assignment) được lưu vào dòng giỏ | *Đặc điểm API*: schema `Cart` của AI không khóa field thừa |
| TC84 | JWT tự ký bằng secret viết cứng để đọc giỏ người khác | *Giới hạn mô hình*: AI chỉ thử JWT sai khóa và `alg:none` |

**Execute.**

| | Lần 1 | Lần 2 |
|---|---:|---:|
| Case chạy | 79 | 82 |
| Pass / Fail | 20 / 59 | 29 / 53 |
| Assertion (fail) | 1253 (192) | 1329 (120) |

Báo cáo: [`API2_run2.html`](reports/newman/API2_run2.html), [`09-run2.md`](ai-draft/api2-cart/09-run2.md).

**Bug:** B13–B19 — nặng nhất: giỏ tin giá và tên do client gửi (B14), checkout tin `total_amount` client gửi (B18), khóa JWT viết cứng cho phép giả mạo người dùng (B19).

### 4.3 API 3 — Admin users (FR-19)

**Generate.** 53 case: EP 16 · BVA 3 · State 12 · Security 20 · Schema 3 · NFR 4 (bộ cuối 58 case). Spec 37 · Baseline 14 · Exploratory 7.

**Audit.** 47 VALID · 6 INCOMPLETE · 0 INVALID ([`08-audit.md`](ai-draft/api3-admin-users/08-audit.md)). Lỗi chính của AI:

| Loại lỗi | Case | Hậu quả |
|---|---|---|
| Schema `User` quá chặt: cấm `login_attempts`, `locked_until` mà spec không cấm | TC01, TC39 và mọi case kiểm schema | 82/138 assertion fail ở lần 1 (≈ 59 %) là fail giả |
| Thứ tự case phá hủy sai: TC10 xóa admin trước khi TC15, TC42 cần admin | TC15, TC42 | Không kết luận được mục tiêu của case |
| Oracle sai mục tiêu | TC37 (fail ở bước đọc danh sách bằng token user, trong khi mục tiêu "không leo quyền" đạt), TC48 (so cả `phone` không có trong danh sách) | Fail giả |

Bản sửa: schema chỉ cấm `password`, `reset_token`; thứ tự chạy cuối TC15 → TC40 → TC42 → TC10 (`run_last` dạng số).

**Extend.** 5 case sinh viên (TC54–TC58):

| Case | Nội dung | Vì sao AI bỏ sót |
|---|---|---|
| TC54 | `GET /api/users/me` không được trả mật khẩu | *Chất lượng prompt*: `/users/me` chỉ được dùng làm bước phụ, không có oracle bảo mật |
| TC55 | Admin đã bị xóa thì token admin cũ mất quyền | *Giới hạn mô hình*: AI kiểm token của user bị xóa nhưng không suy rộng sang token admin |
| TC56 | Đăng ký trùng email khi tài khoản cũ còn | *Chất lượng prompt*: không yêu cầu phủ ràng buộc duy nhất |
| TC57 | Chiếm tài khoản qua OTP yếu của forgot-password | *Đặc điểm API*: AI chỉ dùng forgot-password để tạo dữ liệu |
| TC58 | Khóa tài khoản sai ngưỡng (`login_attempts` tăng 2) | *Đặc điểm API*: AI coi hai trường này là "không được lộ" thay vì dùng làm oracle |

**Execute.**

| | Lần 1 | Lần 2 |
|---|---:|---:|
| Case chạy | 53 | 58 |
| Pass / Fail | 5 / 48 | 25 / 33 |
| Assertion (fail) | 908 (138) | 966 (64) |

Báo cáo: [`API3_run2.html`](reports/newman/API3_run2.html), [`09-run2.md`](ai-draft/api3-admin-users/09-run2.md).

**Bug:** B20–B27 — nặng nhất: API admin không kiểm tra role (B20), leo quyền admin qua `PUT /api/users/me` kèm `role` (B21).

## 5. Bug

Chi tiết từng bug (mức độ, oracle, case fail, actual / expected, cách tái hiện, Issue): [**Bug_Report.md**](Bug_Report.md). Ảnh bằng chứng: `bug-evidence/HW06-B01…B30.png`; ảnh trang Issue: `bug-evidence/github-issues/`.

### 5.1 Tổng hợp

| Mức độ | Critical | High | Medium | Low | Tổng |
|---|---:|---:|---:|---:|---:|
| Số bug | 8 | 10 | 7 | 5 | **30** |

### 5.2 Bug AI bỏ sót

Bảy bug **chỉ** được phát hiện bởi case sinh viên bổ sung — không case AI nào fail vì chúng:

| Bug | Mức độ | Case sinh viên | Nội dung |
|---|---|---|---|
| B09 | Critical | API1-TC86 | `PUT` thiếu `price` làm sập server |
| B19 | Critical | API2-TC84 | Khóa JWT viết cứng — tự ký token đọc được giỏ người khác |
| B24 | High | API3-TC54 | `/api/users/me` trả mật khẩu dạng rõ và `reset_token` |
| B26 | High | API3-TC57 | OTP đặt lại mật khẩu chỉ 4 chữ số |
| B25 | Medium | API3-TC56 | Đăng ký trùng email |
| B27 | Medium | API3-TC58 | Khóa tài khoản sau 2 lần sai thay vì đúng ngưỡng |
| B10 | Low | API1-TC87 | Tìm kiếm phân biệt hoa/thường với chữ có dấu |

Ngoài ra, case sinh viên làm rõ thêm phạm vi của B05, B07, B18, B21, B28 (AI có phát hiện nhưng chưa đủ trường hợp).

### 5.3 Fail không phải bug

- **INVALID** (không chạy ở lần 2): API1-TC09, API1-TC57, API2-TC51.
- **Fail dây chuyền**: API3-TC47 fail vì TC56 đã tạo email trùng (đã tính ở B25); API3-TC10 fail vì admin đã bị TC42 xóa bằng id `01` (đã tính ở B22).
- **Phụ thuộc id chẵn/lẻ** (B07): API1-TC34, TC35, TC38, TC46, TC60, TC77 pass hay fail tùy sản phẩm vừa tạo có id chẵn hay lẻ.

## 6. Tính năng Postman đã dùng

| Tính năng | Dùng như thế nào | Bằng chứng |
|---|---|---|
| **Workspace** | Workspace cá nhân trong Postman app, import 3 collection + environment | `evidence/postman_xstudentid_api1.png` |
| **Collections + folder** | Mỗi API một collection; folder theo kỹ thuật: `00 Setup`, `01 Domain partitions (EP)`, `02 Boundary values (BVA)`, `03 State transitions`, `04 Security`, `05 Schema & contract`, `06 Non-functional`, `99 Run last` | `postman/API1–3.postman_collection.json` |
| **Collection variables** | `baseUrl`, `studentId`, `runId`; token và id của từng case lưu giữa các request (`pm.collectionVariables.set`) | |
| **Environments** | `API1–3.postman_environment.json` (local), `ci/CI.postman_environment.json` (CI) | |
| **Pre-request script cấp collection** | Gắn header `X-Student-Id: 23120354` cho **mọi** request và `console.log` | Console screenshot, log Newman |
| **Pre-request script cấp request** | Khởi tạo `runId`, tạo user/token riêng cho từng case | Folder `00 Setup` |
| **Test scripts** (`pm.test`, `pm.expect`) | Status, thời gian phản hồi, body, header, side-effect đọc lại | ≈ 2 500 lệnh `pm.expect` trong 3 collection |
| **JSON Schema validation** | `pm.response.to.have.jsonSchema` với schema viết từ spec (`ProductList`, `Product`, `Cart`, `UserList`, `Error`…) | |
| **Request chaining** | Lưu token, id, snapshot ở bước trước để bước sau dùng (đăng nhập → thêm giỏ → đọc lại) | |
| **Postman Console** | Xem log `[X-Student-Id: 23120354] METHOD URL` và Request Headers | `evidence/postman_xstudentid_api1.png` |
| **Collection Runner** | Chạy toàn bộ collection API 1 trong app (1190 test) | `evidence/postman_xstudentid_api1.png` |
| **Data-driven run** (data file) | Collection `DataDriven_API1` + `data/API1_products.csv` (28 dòng = 28 case EP/BVA/SQLi): một request, URL và kỳ vọng lấy từ dòng CSV. Collection Runner của Postman app yêu cầu gói trả phí cho data file nên chạy bằng **Newman `-d`** (cùng collection, cùng CSV) | [`postman/data/README.md`](postman/data/README.md), `evidence/newman_datadriven_api1_*.png` |
| **Newman CLI + reporter** | `cli`, `htmlextra` (HTML), `json` (điền Excel), `junit` (CI) | `reports/newman/*.html` |
| **CI với Newman** | GitHub Actions chạy Newman trên mỗi push | [§7](#7-cicd) |

**Không dùng:**
- **Monitors** — monitor chạy trên cloud của Postman nên không gọi được SUT ở `localhost`.
- **Mock servers** — bài kiểm thử SUT thật; không cần server giả.

## 7. CI/CD

Workflow [`.github/workflows/hw06-api-tests.yml`](../.github/workflows/hw06-api-tests.yml) trên GitHub Actions: checkout → Node 22 + Python 3.12 → `npm ci` backend → khởi động SUT và chờ `200` → build collection từ 3 `cases.json` → Newman (`cli`, `htmlextra`, `junit`) → upload artifact.

**Bộ regression** = mọi case đã audit của 3 API, trừ case INVALID, case `manual` và case gắn `known_bug` (bug đã báo) → **92 case**.

| Mẫu | Commit | Kết quả | Run |
|---|---|---|---|
| 1 — tất cả pass | `459f46b` | ✅ success | [48016291343](https://github.com/minhthang2k5/eshop-sut/actions/runs/48016291343) |
| 2 — một case fail | `9e45b7f` (`FAIL_DEMO_CASE: "API3-TC04"`) | ❌ failure — đúng 1 case fail | [48016545442](https://github.com/minhthang2k5/eshop-sut/actions/runs/48016545442) |
| 3 — xanh trở lại | `efd6bdd` | ✅ success | [48016822331](https://github.com/minhthang2k5/eshop-sut/actions/runs/48016822331) |

Chi tiết và ảnh chụp: [**ci/CI_CD_Report.md**](ci/CI_CD_Report.md).

## 8. AI-driven API test generator (Agent Skill)

| Thành phần | File |
|---|---|
| Sơ đồ thiết kế **tự vẽ** (draw.io, 2 trang) | [`generator/generator_page1.png`](generator/generator_page1.png), [`generator/generator_page2.png`](generator/generator_page2.png) |
| Pseudocode | [`generator/pseudocode.md`](generator/pseudocode.md) |
| Cài đặt: Agent Skill `api-testing` | [`.claude/skills/api-testing/`](../.claude/skills/api-testing/SKILL.md) |
| **Video demo** (skill sinh test cho API mới `POST /api/apply-coupon`, FR-09) | https://youtu.be/WskogWtBXOs |

**Ý tưởng thiết kế:** đặc tả → model endpoint → LLM soạn nháp **từng kỹ thuật** (Input/Output → EP+BVA → State → Security → Schema → NFR), mỗi bước có điểm dừng cho người duyệt → script ghép case và kiểm độ phủ (lặp tới khi hết ERROR) → **người** audit và bổ sung case → script build Postman collection (có `X-Student-Id`), chạy Newman, xuất Excel → người kết luận bug, gắn `known_bug`, chạy CI.

Phân công: phần sáng tạo (soạn case) do LLM; phần tất định (trích model, kiểm độ phủ, build collection, xuất Excel) do script Python; phần phán đoán (duyệt, audit, kết luận bug) do người.

| Script | Việc |
|---|---|
| `spec_to_model.py` | Trích method, path, auth, body, response mẫu từ `api_specification.md` |
| `coverage_check.py` | ERROR (sai cấu trúc) / WARNING (hổng độ phủ: thiếu kỹ thuật, EC chưa có case, auth matrix thiếu…) |
| `build_collection.py` | `cases.json` → Postman collection + environment; lọc `--exclude-invalid`, `--exclude-known-bugs`, `--allow-known-bug`; thứ tự `run_last` |
| `cases_to_xlsx.py` | `cases.json` (+ Newman JSON) → Excel test case + test summary |

Skill đã dùng để sinh cả 3 bộ test của bài này. Video demo: https://youtu.be/WskogWtBXOs

## 9. Bằng chứng chạy thật (§11)

| Yêu cầu | Bằng chứng |
|---|---|
| Header `X-Student-Id: 23120354` qua pre-request script | `evidence/postman_xstudentid_api1.png` — Console Postman và Request Headers |
| Output Newman với hostname `localhost` | `reports/newman/*_cli.txt` (`[X-Student-Id: 23120354] GET http://localhost:3000/...`); `evidence/newman_datadriven_api1_start.png`, `evidence/newman_datadriven_api1_summary.png` (sinh viên tự chạy) |
| Sơ đồ generator tự vẽ | `generator/generator_page1.png`, `generator_page2.png` (draw.io) |

## 10. Danh mục file nộp

| Nội dung | File |
|---|---|
| Báo cáo chính | `Main_Report.md` / `.pdf` |
| Postman collection + environment | `postman/API1–3.postman_collection.json`, `postman/*.postman_environment.json`, `postman/DataDriven_API1.postman_collection.json`, `postman/data/API1_products.csv` |
| Báo cáo Newman (HTML) | `reports/newman/API1–3_run1.html`, `API1–3_run2.html`, `DataDriven_API1.html` |
| Test case Excel + test summary | `testcases/TestCases_API1.xlsx`, `TestCases_API2.xlsx`, `TestCases_API3.xlsx` |
| Bug report | `Bug_Report.md`, `bug-evidence/` |
| CI/CD report | `ci/CI_CD_Report.md`, `ci/img/` |
| Generator | `generator/` |
| AI Audit Report, AI Critique | `AI_Audit_Report.md` / `.pdf`, `AI_Critique.md` / `.pdf` |
| Git commit log | `GIT_COMMIT_LOG.txt` |
| Tự đánh giá + test summary | `README.md` |
