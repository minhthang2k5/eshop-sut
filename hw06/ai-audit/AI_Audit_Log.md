# AI Audit Log — HW06

> I use AI tools for the following tasks.

_Tự động ghi bởi hook `audit_hook.py` (UserPromptSubmit + Stop). Giờ theo UTC+07:00. Cập nhật lần cuối: 2026-12-07T20:49:12+07:00._

Mỗi mục gồm: **tên công cụ AI**, **ngày giờ**, **prompt** (nguyên văn) và **output của AI** (toàn bộ văn bản AI trả lời trong lượt đó). Các thao tác công cụ AI đã chạy được liệt kê kèm theo để đối chiếu.

---

## 2026-12-07 15:17:26+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-07T15:17:26+07:00
- **Ngày giờ (kết thúc):** 2026-12-07T15:18:34+07:00
- **Session:** `308e7739-677e-4833-a4f2-f85e4b89a7d1`

### Prompt

```text
Bạn đọc toàn bộ file trong folder hw06 để phân tích những gì tui cần làm để hoàng thành bài tập hw06
```

### Output của AI

```text
Đã đọc xong đề HW06, file quy định chung và các template AI. Giờ tôi đang kiểm tra repo xem đã có gì để dùng lại (SEC-01..07, CI, Newman).

Mình đã đọc hết các file trong `hw06/`: đề bài [2026.HW06.API Testing_En.pdf](hw06/2026.HW06.API%20Testing_En.pdf), file quy định chung [___2026.Homework.Policies.md.pdf](hw06/___2026.Homework.Policies.md.pdf), 6 template trong `AI Templates/` và log trong `ai-audit/`. Sau đó mình so với repo. Dưới đây là những việc bạn cần làm.

## 1. Chọn 3 API, mỗi Pool một API
Mỗi API sẽ được chấm 30 điểm. Bộ 3 API của bạn không được trùng với bộ 3 của bạn nào khác trong nhóm. Mình gợi ý bộ sau vì có chuyển trạng thái và có lỗ hổng bảo mật rõ trong code:

| Pool | Gợi ý | Lý do |
|---|---|---|
| A | `POST /api/login` (FR-02) | Chuyển trạng thái khi khóa tài khoản sau nhiều lần sai, có SQL injection |
| B | `PUT /api/orders/:id/cancel` hoặc `POST /api/checkout` (FR-08/10) | Quy tắc hủy đơn, IDOR. Nhân tiện, `GET /api/orders/:id` hoàn toàn không cần token |
| C | `PUT /api/admin/orders/:id/status` (FR-18) | Bộ trạng thái pending → confirmed → shipping → delivered/canceled, và kiểm tra quyền admin (SEC-03) |

Lưu ý: bản spec trong `api_specification.md` không có SEC-01…07. Các yêu cầu này nằm ở [README.md:278](README.md:278). Một điểm nữa: `POST/PUT/DELETE /api/products` trong [server.js:167](backend/server.js:167) không có `authenticateToken`, nhiều khả năng đây là bug SEC-02.

## 2. Năm bước làm cho mỗi API
1. **Cho AI sinh test case** theo từng bước, không dùng một prompt chung chung. Mỗi API cần **≥ 35 case** và phải bao phủ: domain partitions cho mọi tham số, state transitions, security (SEC-01..07: SQLi, IDOR, leo quyền) và schema validation.
2. **Audit:** gắn nhãn từng case là VALID / INVALID / INCOMPLETE, kèm lý do, và sửa các case bị sai.
3. **Mở rộng:** tự thêm **≥ 5 case** mà AI bỏ sót (tập trung vào security và state). Mỗi case cần giải thích *vì sao* AI bỏ sót.
4. **Chạy test** bằng Postman + Newman. **Mọi request** phải có header `X-Student-Id: 23120354` (đặt trong pre-request script). Xuất báo cáo HTML của Newman.
5. **Báo cáo bug** trong Markdown và đăng lên GitHub Issues của repo `minhthang2k5/eshop-sut`, mỗi issue kèm một ảnh chụp màn hình.

## 3. Yêu cầu chung cho cả bộ test
- **Dùng càng nhiều tính năng Postman càng tốt:** workspace, collection, variables, environment, chạy data-driven bằng Collection Runner + file dữ liệu, monitor, mock server. Sau đó liệt kê các tính năng đã dùng trong báo cáo.
- **CI/CD:** chạy Newman trên GitHub Actions. Hiện repo **chưa có `.github/workflows`** và máy **chưa cài `newman`** (đã có node/npm). Cần **2 commit mẫu**: một lần chạy pass toàn bộ, một lần chạy có đúng 1 case fail. Viết thêm một báo cáo CI/CD ngắn có ảnh chụp và link.
- **Agent Skill (10 điểm):** thiết kế một bộ sinh test API bằng AI, gồm **sơ đồ do bạn tự vẽ** (không được để AI vẽ) và pseudocode. Bạn có thể làm thành skill thật và quay video YouTube demo (không bắt buộc).

## 4. Các phần không được để AI làm hoặc làm giả (TA sẽ kiểm tra)
- Ảnh chụp console của pre-request script cho thấy header `X-Student-Id`.
- Output của lần chạy Newman phải có hostname là localhost/127.0.0.1.
- Sơ đồ test generator phải do bạn tự vẽ.

## 5. Nộp bài: `23120354_HW06_AI_API_<điểm>.zip`
Thiếu bất kỳ file bắt buộc nào thì bị 0 điểm. File zip cần có:
- Main Report (bản .md và .pdf)
- Link repo GitHub public
- Postman collection `.json` và báo cáo HTML của Newman
- Báo cáo CI/CD
- **File Excel test case và test summary** (phải copy bảng tổng hợp vào Markdown)
- Sơ đồ và pseudocode của test generator
- Bug report kèm ảnh GitHub Issues
- AI Critique **200–300 từ** và AI Audit Report (bản .md và .pdf)
- `GIT_COMMIT_LOG.txt`
- `README.md` có bảng tự chấm và thống kê: số API, số case sinh ra / thêm / chạy / pass / fail, số bug
- Không bắt buộc: file OpenAPI `.yaml`. Nếu do AI sinh thì cũng phải audit.

Quy định về git: mỗi bước (generate, audit, extend, execute cho từng API) là **một commit riêng**. Nộp trên Moodle, tối đa 20 file, mỗi file ≤ 20MB.

## Hiện trạng
- Hook ghi audit log đang ghi vào `hw06/ai-audit/` (đã ghi lại prompt này). Bạn có thể dùng lại cấu trúc của HW05: Main_Report, AI_Audit_Report, AI_Critique, Bug_Report, script đóng gói.
- Tên nhánh hiện tại là `HW6_THMTHAN`, **thiếu chữ G** so với cách đặt tên các nhánh trước (`HW5_THMTHANG`). Nếu muốn thống nhất thì nên đổi tên trước khi push.
```

<details><summary>Thao tác công cụ AI đã chạy (13)</summary>

- `mcp__ccd_turn__update_plan`
- `Bash: List all files in hw06 folder`
- `Read: D:\HCMUS\Nam_4\Testing\eshop-sut\hw06\2026.HW06.API Testing_En.pdf`
- `Read: D:\HCMUS\Nam_4\Testing\eshop-sut\hw06\___2026.Homework.Policies.md.pdf`
- `Bash: Inspect AI audit files`
- `Bash: Read audit log and extract template text`
- `mcp__ccd_turn__update_plan`
- `Bash: Inspect repo structure, spec headings, tooling`
- `Bash: Read API spec and prior HW scope`
- `Bash: Look for SEC requirements, skills, branches`
- `Bash: Check group task assignment doc`
- `Bash: List backend routes`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-12-07 19:41:03+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-07T19:41:03+07:00
- **Ngày giờ (kết thúc):** 2026-12-07T19:41:31+07:00
- **Session:** `308e7739-677e-4833-a4f2-f85e4b89a7d1`

### Prompt

```text
Bạn đọc lại cái HW2 xem coi tui đã chọn pool nào thì lấy lại cái pool đó
```

### Output của AI

```text
Trong HW2, bạn đã chọn 3 tính năng sau ở Pool A, B, C (Pool D là FR-20 mobile, HW06 không dùng). Mình lấy từ file `hw02/HW02_feature_scope.md` và Main Report trên nhánh `HW2_THMTHANG`:

| Pool | Tính năng đã chọn ở HW2 | API dùng cho HW06 |
|---|---|---|
| A | FR-05: Danh sách và tìm kiếm sản phẩm | `GET /api/products?search=` (có thể thêm `GET /api/products/:id` cho FR-06) |
| B | FR-07: Giỏ hàng | `POST /api/cart` + `GET /api/cart` |
| C | FR-19: Quản lý người dùng (Admin) | `GET /api/admin/users` + `DELETE /api/admin/users/:id` |

Mình cũng đã đọc code backend của 3 API này. Có khá nhiều lỗi rõ ràng, sẽ tạo được nhiều test case và bug:

- **FR-05**, [server.js:141](backend/server.js:141)
  - Ô tìm kiếm ghép thẳng từ khóa vào câu SQL nên bị SQL injection (vi phạm SEC-05).
  - Khi có lỗi, server trả về HTML `<h1>Database Error</h1>` kèm thông báo lỗi của database, không phải JSON.
  - API xem chi tiết trả về `200 {}` khi không tìm thấy sản phẩm, thay vì 404.
  - Sản phẩm có id chẵn bị trả `price` dạng chuỗi, nên rất hợp cho test kiểm tra schema.
- **FR-07**, [server.js:290](backend/server.js:290)
  - API nhận nguyên dữ liệu client gửi mà không kiểm tra gì: `quantity` âm hoặc bằng 0 vẫn được, `price` do client tự đặt.
  - Thêm lại cùng một sản phẩm thì tạo dòng mới thay vì cộng dồn số lượng.
  - Giỏ hàng chỉ nằm trong bộ nhớ server.
- **FR-19**, [server.js:494](backend/server.js:494)
  - Chỉ kiểm tra có token, không kiểm tra `role = 'admin'`, nên user thường cũng xem và xóa được người dùng (vi phạm SEC-03).
  - Admin xóa được chính tài khoản của mình.
  - Xóa một id không tồn tại vẫn trả về "User deleted".
  - Danh sách người dùng lộ thông tin `login_attempts`, `locked_until`, `shipping_address`.

Riêng phần chuyển trạng thái của FR-10 (pending → confirmed → …) không nằm trong 3 API này. Phần state transition sẽ dựa vào các thay đổi trạng thái riêng của từng API: giỏ hàng rỗng → có hàng, tài khoản bị khóa ảnh hưởng tới quyền admin, và user đã bị xóa mà vẫn dùng token cũ.

Bạn vẫn nên hỏi lại nhóm để chắc bộ 3 API này không trùng với ai.
```

<details><summary>Thao tác công cụ AI đã chạy (5)</summary>

- `mcp__ccd_turn__update_plan`
- `Bash: List HW2 branch files`
- `Bash: Read HW2 feature scope and README`
- `Bash: Confirm FRs in HW2 report and view endpoint code`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-12-07 19:41:54+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-07T19:41:54+07:00
- **Ngày giờ (kết thúc):** 2026-12-07T19:43:10+07:00
- **Session:** `308e7739-677e-4833-a4f2-f85e4b89a7d1`

### Prompt

```text
Ừ, bắt đầu
```

### Output của AI

```text
Mình đã tạo xong khung thư mục `hw06/` và 3 file tài liệu đầu tiên. Chưa commit gì.

- **[scope.md](hw06/scope.md)** mô tả phạm vi kiểm thử cho 3 API:
  - Ánh xạ 3 API sang các tính năng đã chọn ở HW02.
  - Các yêu cầu FR và SEC áp dụng cho từng API.
  - Bảng thiết kế test cho mỗi API theo 4 nhóm đề yêu cầu: domain partitions, state transitions, security, schema validation.
  - 10 giả thuyết rủi ro R1–R10, có dẫn số dòng trong `server.js`. Đây mới là suy ra từ việc đọc code, **chưa chạy test để xác nhận**.
- **[README.md](hw06/README.md)**: thông tin sinh viên, bảng tự chấm điểm và bảng thống kê test, hiện đang để trống chờ điền số liệu.
- **[PLAN.md](hw06/PLAN.md)**: kế hoạch theo từng giai đoạn, mỗi bước một commit, kèm danh sách bằng chứng bạn phải tự làm, không để AI tạo.
- **Thư mục con:** `spec/`, `ai-draft/` (mỗi API một thư mục), `review/`, `testcases/`, `postman/data/`, `reports/newman/`, `bug-evidence/`, `ci/`, `evidence/`, `generator/`. Mỗi thư mục có sẵn file `.gitkeep` để git vẫn theo dõi được thư mục rỗng.

Có một điểm bạn cần quyết định trước khi làm CI/CD. Đề yêu cầu một lần chạy pipeline mà **toàn bộ test pass**. Nhưng những test phát hiện bug sẽ luôn fail trên SUT hiện tại. Vì vậy cần tách ra một bộ regression riêng, hoặc đánh dấu các bug đã biết, để có được lần chạy toàn bộ pass. Mình đã ghi chú việc này trong PLAN.md.

Còn một việc nữa: bạn nên xác nhận lại với nhóm 4 rằng không ai chọn trùng bộ ba API này.
```

<details><summary>Thao tác công cụ AI đã chạy (11)</summary>

- `mcp__ccd_turn__update_plan`
- `Bash: Read FR rows, auth middleware, DB schema`
- `Bash: Read FR details, users/products schema, login`
- `mcp__ccd_turn__update_plan`
- `Bash: Create hw06 folder skeleton`
- `mcp__ccd_turn__update_plan`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\hw06\scope.md`
- `mcp__ccd_turn__update_plan`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\hw06\README.md`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\hw06\PLAN.md`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-12-07 19:45:39+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-07T19:45:39+07:00
- **Ngày giờ (kết thúc):** 2026-12-07T19:45:59+07:00
- **Session:** `308e7739-677e-4833-a4f2-f85e4b89a7d1`

### Prompt

```text
Ủa mà có skill để làm AI-LOG chưa á
```

### Output của AI

```text
Có rồi, và skill này đang tự ghi log cho HW06 mà bạn không cần làm gì thêm.

- **Skill:** [.claude/skills/ai-audit-log/](.claude/skills/ai-audit-log/SKILL.md). Đây là skill bạn tạo từ HW04 và đã dùng tiếp ở HW05.
- **Cách hoạt động:** hai hook trong [.claude/settings.json](.claude/settings.json) tự chạy mỗi lượt:
  - Hook `UserPromptSubmit` ghi lại nguyên văn prompt và giờ gửi.
  - Hook `Stop` ghi output của AI và danh sách thao tác công cụ AI đã chạy.
- **Nơi lưu log:** script tự chọn thư mục `hwNN` có số lớn nhất, nên hiện log đang ghi vào [hw06/ai-audit/AI_Audit_Log.md](hw06/ai-audit/AI_Audit_Log.md). Mình đã mở file ra xem: cả 4 prompt từ đầu phiên này đều có trong log, kèm giờ (UTC+7), tên công cụ, output và danh sách thao tác. Đầu file đã có sẵn câu khai báo *"I use AI tools for the following tasks."* như đề yêu cầu.
- **Lệnh khi cần dùng:**
  - Dựng lại báo cáo: `python .claude/skills/ai-audit-log/scripts/audit_hook.py render`
  - Ghi bù các phiên chat cũ: `... audit_hook.py backfill <transcript.jsonl>`

Có 2 điểm cần lưu ý:
1. Skill chỉ ghi được phiên **Claude Code** trong repo này. Nếu bạn dùng ChatGPT, Gemini hay công cụ khác thì phải tự ghi tay theo cùng mẫu.
2. Skill này chỉ ghi log. Nó **không phải** phần Agent Skill 10 điểm của HW06. Phần đó là bộ sinh test API bằng AI, cần sơ đồ tự vẽ và pseudocode, sẽ nằm trong `hw06/generator/`.
```

<details><summary>Thao tác công cụ AI đã chạy (4)</summary>

- `Bash: Check ai-audit-log skill and hook setup`
- `Bash: Read ai-audit-log skill usage`
- `Bash: Read skill doc and target-folder logic`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-12-07 19:47:22+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-07T19:47:22+07:00
- **Ngày giờ (kết thúc):** 2026-12-07T19:47:46+07:00
- **Session:** `308e7739-677e-4833-a4f2-f85e4b89a7d1`

### Prompt

```text
Ủa còn cái skill là bạn dự tính làm như thế nào á
```

### Output của AI

````text
Mình định làm phần Agent Skill (10 điểm) như sau. Đây mới là đề xuất để bạn duyệt, mình chưa code gì.

## Ý tưởng chính
Làm một skill tên **`api-test-generator`**, đặt trong `.claude/skills/` giống các skill trước. Đầu vào là `api_specification.md`, phần FR/SEC trong `README.md` và tên endpoint cần test. Đầu ra là bộ test case kèm Postman collection chạy được ngay bằng Newman.

Skill **không làm một phát ra hết**. Đề cấm kiểu dùng một prompt chung chung, nên skill sẽ đi lần lượt từng bước đúng kỹ thuật đã học. Mỗi bước dừng lại cho người duyệt rồi mới qua bước sau.

## Các bước
| # | Bước | Ai làm | Kết quả |
|---|---|---|---|
| 1 | Đọc spec, tách endpoint thành model gồm tham số, kiểu dữ liệu, auth, response mẫu, FR/SEC liên quan | script `spec_to_model.py` (cố định, không phụ thuộc AI) | `model.json` |
| 2 | Chia **domain partitions** cho từng tham số (hợp lệ / không hợp lệ / biên) | AI, theo file hướng dẫn kỹ thuật | danh sách partition |
| 3 | Lập **state model**: các trạng thái, các bước chuyển hợp lệ và không hợp lệ | AI | bảng chuyển trạng thái |
| 4 | Đối chiếu **ma trận SEC-01…07** với endpoint: SQLi, IDOR, leo quyền, thiếu token, lộ dữ liệu | AI, dựa trên checklist cố định | danh sách case security |
| 5 | Sinh **schema** từ response trong spec, thành các assertion kiểm tra cấu trúc response | AI + script | JSON schema |
| 6 | Ghép tất cả thành test case theo mẫu chung (ID, kỹ thuật, dữ liệu vào, kết quả mong đợi, FR/SEC) | AI | `cases.json` |
| 7 | **Tự kiểm tra:** đủ ≥ 35 case chưa, mỗi tham số đã có partition chưa, mỗi SEC liên quan đã có case chưa, có case trùng không | script `coverage_check.py` | báo cáo các chỗ còn thiếu, thiếu thì quay lại bước 2–6 |
| 8 | Chuyển sang **Postman collection**: pre-request script gắn `X-Student-Id`, test script kiểm tra status và schema, file CSV cho data-driven | script `build_collection.py` | `.postman_collection.json` + Excel |
| 9 | (Tùy chọn) Chạy Newman, xuất HTML report | script | báo cáo |

Nguyên tắc chia việc: **AI làm phần cần suy luận** (bước 2–6), **script làm phần cố định** (đọc spec, kiểm độ phủ, xuất collection). Như vậy kết quả lặp lại được và dễ kiểm tra.

## Cấu trúc thư mục
```
.claude/skills/api-test-generator/
  SKILL.md                  quy trình các bước + điểm dừng cho người duyệt
  references/
    techniques.md           cách chia partition, state, schema theo bài giảng
    sec-checklist.md        SEC-01…07, mỗi mục kèm payload mẫu
    case-template.md        mẫu test case
  scripts/
    spec_to_model.py
    coverage_check.py
    build_collection.py
```
Khi nộp sẽ chép skill vào `hw06/generator/`, kèm `pseudocode.md`/`.py` và sơ đồ.

## Phần bạn phải tự làm
- **Sơ đồ tự vẽ:** đề cấm sơ đồ do AI vẽ. Mình chỉ đưa bảng các bước ở trên làm gợi ý. Bạn tự vẽ bằng draw.io hoặc Excalidraw rồi xuất ra PNG.
- **Video YouTube demo** (không bắt buộc): quay cảnh chạy skill sinh test cho một API.

## Thứ tự làm
Mình đề xuất làm skill **trước**, rồi dùng chính skill đó cho bước Generate của cả 3 API. Lợi ích:
- Quá trình sinh test theo từng bước được ghi lại trong AI log.
- Phần Agent Skill có bằng chứng dùng thật.
- Lỗi của AI ở mỗi bước là tư liệu cho phần Audit và AI Critique.

Bạn đồng ý với thiết kế này thì mình bắt đầu viết skill luôn nhé?
````

---

## 2026-12-07 20:05:52+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-07T20:05:52+07:00
- **Ngày giờ (kết thúc):** 2026-12-07T20:14:56+07:00
- **Session:** `308e7739-677e-4833-a4f2-f85e4b89a7d1`

### Prompt

```text
Bạn dựa vào folder Base_knowledge để tạo skill cho api testing cho tui trong folder có 1 file về lý thuyết API và 1 skill về domaning testing bạn đọc lại và tạo skill từ đó cho tui
```

### Output của AI

```text
Đã đọc xong skill domain-testing. Giờ mình đọc file PDF lý thuyết API Testing.

Đã đọc xong cả PDF (35 slide). Giờ mình kiểm tra môi trường Python rồi bắt đầu viết skill.

Mình đã đọc đủ tài liệu nguồn. Giờ mình viết file chính `SKILL.md` của skill `api-testing`, sau đó viết các tài liệu tham chiếu và script.

Mình đã tạo xong skill **`api-testing`** trong [.claude/skills/api-testing/](.claude/skills/api-testing/SKILL.md). Skill này dựa trên 2 tài liệu trong `Base_knowledge`. Các script đã chạy được trên ví dụ, nhưng **chưa chạy thật bằng Newman** vì máy chưa có newman và backend chưa cài thư viện. Chưa commit gì.

## Skill dùng 2 tài liệu như thế nào
- **Skill domain-testing (HW02):** mình chép nguyên vào `references/domain-testing/`, gồm quy trình 4 bước (I/O, EC, chọn test, BVA), guidelines, errata và ví dụ. Nó là phần lõi của **Bước 2** (chia domain partitions).
- **Slide API Testing (35 slide):** mình ghi rõ slide nào dùng ở bước nào trong [theory-map.md](.claude/skills/api-testing/references/theory-map.md). Ví dụ: anatomy (slide 6), contract testing (slide 10–13), 9 NFR (slide 15–23), bảng mã HTTP (slide 24), OWASP API Top 10 (slide 26), AI chỉ là bản nháp cần review (slide 31).

## Quy trình 9 bước
Mỗi bước tạo ra một file và dừng lại chờ bạn duyệt, nên đáp ứng đúng yêu cầu "step by step, không dùng 1 prompt chung" của đề.

| Bước | Việc làm | Công cụ |
|---|---|---|
| 0 | Trích model endpoint từ spec | `spec_to_model.py` |
| 1 | Liệt kê Input/Output theo anatomy | AI |
| 2 | Chia domain partitions + BVA theo S04 | AI + domain-testing |
| 3 | State transitions | AI |
| 4 | Security: auth matrix, BOLA/BFLA, SEC-01…07, OWASP | AI + [security-checklist.md](.claude/skills/api-testing/references/security-checklist.md) |
| 5 | Schema/contract | AI |
| 6 | Các NFR kiểm được bằng Postman | AI |
| 7 | Ghép thành `cases.json`, kiểm độ phủ | `coverage_check.py` |
| 8 | Audit VALID/INVALID/INCOMPLETE và Extend | **bạn**, có [audit-guide.md](.claude/skills/api-testing/references/audit-guide.md) hỗ trợ |
| 9 | Xuất Postman collection, Excel và chạy Newman | `build_collection.py`, `cases_to_xlsx.py` |

Nguyên tắc quan trọng nhất của skill: **oracle (kỳ vọng đúng/sai) lấy từ spec, không lấy từ code**. Mỗi case được gắn nhãn Spec, Baseline hoặc Exploratory. Chỉ khi case Spec fail mới được gọi là bug vi phạm requirement.

## 4 script, đã chạy thử
- **`spec_to_model.py`**: đọc `api_specification.md` ra đủ 30 endpoint. Nó lấy được cả field trong body, query `search` và danh sách trạng thái đơn hàng. Nó cũng đọc FR-01…24 và SEC-01…07 từ README.
- **`build_collection.py`**: sinh Postman collection có pre-request script gắn `X-Student-Id` kèm `console.log`, và folder Setup để đăng nhập lấy token. Hỗ trợ token giả mạo (`forged:admin`, `alg_none`) cho test bảo mật. Có cờ `--exclude-known-bugs` để tạo bộ test chạy pass hết cho lần CI "all pass". Mình đã kiểm cú pháp: 14 script JS, không có lỗi.
- **`coverage_check.py`**: báo các chỗ còn thiếu, ví dụ: chưa đủ 35 case, thiếu kỹ thuật nào, EC chưa được phủ, tham số thiếu lớp Invalid, endpoint admin chưa có case gọi bằng token user thường, case bị trùng.
- **`cases_to_xlsx.py`**: xuất file Excel gồm sheet Summary và mỗi API một sheet. Script không cần thư viện openpyxl vì máy chưa có. Khi đưa thêm báo cáo Newman dạng JSON, nó tự điền cột Passed/Failed.

File [examples/login.cases.json](.claude/skills/api-testing/examples/login.cases.json) là ví dụ mẫu về định dạng, dùng `POST /api/login`. Đây không phải một trong 3 API của bạn.

## Còn lại
Để chạy collection thật, cần tải thư viện từ npm: `npm install` trong thư mục `backend/` (hiện chưa có `node_modules`) và cài `newman` cùng `newman-reporter-htmlextra`. Đằng nào bài HW06 cũng cần các thư viện này.

Một lưu ý nhỏ: skill đặt trong `.claude/skills/` thì Claude Code mới dùng được. Khi nộp bài, mình sẽ chép một bản sang `hw06/generator/`, giống cách làm ở HW04 và HW05.
```

<details><summary>Thao tác công cụ AI đã chạy (36)</summary>

- `mcp__ccd_turn__update_plan`
- `Bash: Locate Base_knowledge folder`
- `Bash: List Base_knowledge files`
- `Read: D:\HCMUS\Nam_4\Testing\eshop-sut\hw06\Base_knowledge\domain-testing\SKILL.md`
- `Read: D:\HCMUS\Nam_4\Testing\eshop-sut\hw06\Base_knowledge\domain-testing\references\guidelines.md`
- `Read: D:\HCMUS\Nam_4\Testing\eshop-sut\hw06\Base_knowledge\domain-testing\references\slide-errata.md`
- `Read: D:\HCMUS\Nam_4\Testing\eshop-sut\hw06\Base_knowledge\domain-testing\references\examples.md`
- `Read: D:\HCMUS\Nam_4\Testing\eshop-sut\hw06\Base_knowledge\EN.API Testing (Redesigned) — Requirements, Techniques, Examples.pdf`
- `mcp__ccd_turn__update_plan`
- `Bash: Check openpyxl and existing skill layout`
- `Bash: Create skill folders and copy domain-testing refs`
- `Bash: Fix links and frontmatter in copied procedure`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\SKILL.md`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\references\theory-map.md`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\references\api-techniques.md`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\references\security-checklist.md`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\references\case-format.md`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\references\audit-guide.md`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\references\prompts.md`
- `mcp__ccd_turn__update_plan`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\scripts\spec_to_model.py`
- `Bash: Test spec_to_model on the real spec`
- `Bash: Fix body/encoding handling and retest`
- `Bash: Rerun spec_to_model with path conversion off`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\scripts\build_collection.py`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\scripts\coverage_check.py`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\scripts\cases_to_xlsx.py`
- `Bash: Read FR-01/FR-02 requirement text`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\examples\login.cases.json`
- `mcp__ccd_turn__update_plan`
- `Bash: Run coverage, build collection, export xlsx on example`
- `Bash: Syntax-check generated Postman scripts`
- `Edit: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\references\case-format.md`
- `Edit: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\SKILL.md`
- `Bash: Validate xlsx XML and list skill files`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-12-07 20:15:29+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-07T20:15:29+07:00
- **Ngày giờ (kết thúc):** 2026-12-07T20:18:34+07:00
- **Session:** `308e7739-677e-4833-a4f2-f85e4b89a7d1`

### Prompt

```text
Ừ, cài và chạy thử
```

### Output của AI

```text
Đã cài xong thư viện backend và newman 6.2.3. Giờ mình bật backend (mỗi lần khởi động DB tự reset về dữ liệu seed), rồi chạy collection ví dụ.

Mình đã cài xong và chạy thử skill từ đầu đến cuối trên backend thật. Các bước chạy được hết, và quá trình này còn giúp phát hiện một lỗi thiết kế trong skill, mình đã sửa.

## Đã cài
- **Backend:** chạy `npm ci` trong `backend/`, thư viện sqlite3 load được bình thường.
- **Newman:** cài newman 6.2.3 và newman-reporter-htmlextra **cục bộ trong `hw06/`**. Có thêm [hw06/package.json](hw06/package.json) và `package-lock.json` để sau này CI cài lại đúng phiên bản. Thư mục `node_modules` đã nằm trong `.gitignore`.

## Kết quả chạy collection ví dụ (POST /api/login)
- 12 request, 24 assertion. Log console ghi `[X-Student-Id: 23120354] GET http://localhost:3000/...` trên **mọi** request. Đây chính là bằng chứng mà mục chống gian lận của đề yêu cầu.
- **Lần chạy đầu có 3 fail sai**, nguyên nhân nằm ở thiết kế test chứ không phải SUT. Case kiểm tra khóa tài khoản dùng chung tài khoản với các case khác, nên bộ đếm đăng nhập sai bị nhiễm theo thứ tự chạy. Mình đã sửa trong skill:
  - Thêm quy tắc "cô lập dữ liệu" cho các case STATE trong [api-techniques.md](.claude/skills/api-testing/references/api-techniques.md).
  - `coverage_check.py` giờ cảnh báo khi một case STATE dùng chung dữ liệu với case khác. Mình đã thử với một ví dụ cố tình dùng chung và nó bắt được.
  - Có thể khai báo profile chỉ để đăng ký (không đăng nhập), dùng để tạo dữ liệu riêng cho từng case.
- **Lần chạy sau còn 5 assertion fail (3 case), tất cả là bug thật của SUT:**
  1. Sau đúng 2 lần đăng nhập sai, tài khoản đã bị khóa. Lý do là bộ đếm tăng 2 mỗi lần, trong khi FR-02 yêu cầu tăng đúng 1.
  2. Response đăng nhập trả về **mật khẩu plaintext** trong `user.password`. Lỗi này lộ dữ liệu nhạy cảm, và còn là bằng chứng mật khẩu không được mã hóa (SEC-01).
  3. Gửi JSON hỏng thì server trả về trang HTML có **stack trace và đường dẫn thư mục trên máy** (vi phạm Baseline về error handling, slide 22). Lỗi này xảy ra với mọi endpoint POST, nên các case cart của API 2 cũng dùng được.
- **Excel:** `cases_to_xlsx.py --newman` tự điền kết quả: 7 case chạy, 4 pass, 3 fail. Báo cáo HTML của htmlextra cũng xuất được.

Mấy bug này là của `/api/login`, không thuộc 3 API bạn chọn. Nếu muốn đưa vào báo cáo thì phải ghi rõ là phát hiện ngoài phạm vi.

## Dọn dẹp
Mình đã tắt backend. Lần chạy test đã ghi dữ liệu vào `backend/database.sqlite` (file này có trong git), nên mình đã khôi phục file về bản seed. Hiện working tree chỉ còn 2 thư mục mới là `.claude/skills/api-testing/` và `hw06/`, chưa commit.
```

<details><summary>Thao tác công cụ AI đã chạy (30)</summary>

- `mcp__ccd_turn__update_plan`
- `Bash: Inspect backend package and run script`
- `Bash: Check DB init logic and gitignore`
- `Bash: Install backend dependencies from lockfile`
- `Bash: Check sqlite3 native binding loads`
- `mcp__ccd_turn__update_plan`
- `Bash: Install newman and htmlextra reporter in hw06`
- `mcp__ccd_turn__update_plan`
- `Bash: Confirm DB reset on start and port free`
- `Bash: Start EShop backend server on port 3000`
- `Bash: Wait for server and run example collection in Newman`
- `Bash: Rerun and show assertion results summary`
- `Bash: Rerun Newman and show results tail`
- `Bash: Rerun Newman without color and summarize`
- `Bash: Inspect TC06 response body evidence`
- `Bash: Reproduce malformed JSON response`
- `Bash: Fix log URL and isolate state case data`
- `Read: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\scripts\build_collection.py`
- `Edit: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\scripts\build_collection.py`
- `Edit: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\references\api-techniques.md`
- `Read: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\scripts\coverage_check.py`
- `Edit: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\scripts\coverage_check.py`
- `mcp__ccd_turn__update_plan`
- `Bash: Verify isolation warning, rebuild, rerun Newman`
- `Bash: Export xlsx with Newman results and inspect`
- `Edit: D:\HCMUS\Nam_4\Testing\eshop-sut\.claude\skills\api-testing\SKILL.md`
- `TaskStop`
- `Bash: Check working tree changes`
- `Bash: Restore seed database changed by the test run`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-12-07 20:43:14+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-07T20:43:14+07:00
- **Ngày giờ (kết thúc):** 2026-12-07T20:43:40+07:00
- **Session:** `308e7739-677e-4833-a4f2-f85e4b89a7d1`

### Prompt

```text
Bạn ghi tóm tắt skill cho tui check
```

### Output của AI

```text
Dưới đây là tóm tắt skill **`api-testing`** để bạn duyệt. Toàn bộ nằm trong [.claude/skills/api-testing/](.claude/skills/api-testing/SKILL.md).

## 1. Skill dùng để làm gì
Skill sinh test case API từ spec theo đúng trình tự kỹ thuật đã học, sau đó xuất ra Postman collection, file Excel và chạy Newman. AI chỉ soạn nháp, **mỗi bước dừng lại cho bạn duyệt**. Như vậy đáp ứng yêu cầu "step by step, không dùng 1 prompt chung" của đề.

Skill được kích hoạt khi bạn nói kiểu: "sinh test cho GET /api/products", "audit test case API 2", "build collection cho API cart", "chạy newman".

## 2. Nguồn lý thuyết
| Nguồn | Dùng ở đâu |
|---|---|
| Skill domain-testing (HW02) | Chép nguyên vào `references/domain-testing/`, là phần lõi của Bước 2 (EC, minimum set, BVA 9 điểm, errata slide) |
| Slide API Testing (35 slide) | Bảng slide nào dùng ở bước nào nằm trong [theory-map.md](.claude/skills/api-testing/references/theory-map.md) |

## 3. Quy trình 9 bước
| Bước | Việc | File đầu ra |
|---|---|---|
| 0 | Trích model endpoint từ spec bằng script | `model.json` |
| 1 | Liệt kê Input/Output theo anatomy (status, body, schema, header, latency, side-effect) | `01-input-output.md` |
| 2 | Chia domain partitions + BVA theo S04, kèm các trục riêng của API (thiếu field, sai kiểu, null, JSON hỏng…) | `02-partitions.md` |
| 3 | State transitions: bảng chuyển hợp lệ/không hợp lệ, test nhiều bước có đọc lại kết quả | `03-state.md` |
| 4 | Security: auth matrix, OWASP API Top 10, SEC-01…07 | `04-security.md` |
| 5 | Schema/contract: JSON Schema lấy từ spec, kiểm trên mọi phần tử của mảng | `05-schema.md` |
| 6 | Các NFR kiểm được bằng Postman (error handling, reliability, thời gian phản hồi, rate limit). NFR nào không kiểm được thì ghi "Không áp dụng" | `06-nfr.md` |
| 7 | Ghép thành `cases.json` và chạy kiểm tra độ phủ | `cases.json`, `07-coverage.md` |
| 8 | Audit VALID/INVALID/INCOMPLETE và thêm ≥ 5 case tự làm (**bạn quyết định nhãn**) | `08-audit.md` |
| 9 | Xuất Postman collection + environment, Excel, chạy Newman | `.json`, `.xlsx`, `.html` |

## 4. Năm nguyên tắc oracle
1. **Kỳ vọng đúng/sai lấy từ spec, không lấy từ code.** Code chỉ dùng để giải thích vì sao fail.
2. Mỗi case được gắn một nhãn:
   - **Spec**: có FR/SEC làm căn cứ. Chỉ case Spec fail mới gọi là bug vi phạm requirement.
   - **Baseline**: dựa theo chuẩn HTTP ở slide 22/24. Nếu fail thì gọi là *candidate bug*.
   - **Exploratory**: giả thuyết rủi ro chưa có tài liệu nào nói tới. Nếu fail cũng chỉ là *candidate bug*.
3. Spec không nêu mã lỗi thì dùng ngữ nghĩa HTTP (400/401/403/404) và gắn nhãn Baseline. Không tự bịa thông báo lỗi.
4. Không kết luận PASS/FAIL khi chưa chạy. Kết quả chỉ lấy từ Newman.
5. Mỗi case STATE dùng dữ liệu riêng, để các case không ảnh hưởng nhau.

## 5. Bốn script (Python, không cần cài thêm thư viện)
| Script | Việc làm | Đã thử |
|---|---|---|
| `spec_to_model.py` | Đọc spec Markdown ra endpoint, auth, field, query, enum. Đọc README ra FR và SEC | Đọc đủ 30 endpoint của EShop |
| `coverage_check.py` | Báo **ERROR** khi sai cấu trúc. Báo **WARNING** khi: thiếu 35 case AI hoặc 5 case tự làm, thiếu kỹ thuật, EC chưa phủ, tham số thiếu lớp Invalid, endpoint admin chưa có case gọi bằng token user thường, case trùng, case STATE dùng chung dữ liệu | Có |
| `build_collection.py` | Sinh collection gồm: header `X-Student-Id` + `console.log`, folder Setup (smoke-call, đăng ký, đăng nhập lấy token), folder chia theo kỹ thuật, token giả mạo cho test bảo mật, cờ `--exclude-known-bugs` để có lần chạy CI pass hết | 15 script JS không lỗi cú pháp, Newman chạy được |
| `cases_to_xlsx.py` | Xuất Excel gồm sheet Summary và mỗi API một sheet. Có `--newman` thì tự điền PASS/FAIL và số Executed/Passed/Failed | Có |

## 6. Các tài liệu tham chiếu
- [api-techniques.md](.claude/skills/api-testing/references/api-techniques.md): những gì phải assert, oracle Baseline, các trục partition của API, state, schema, NFR.
- [security-checklist.md](.claude/skills/api-testing/references/security-checklist.md): auth matrix A1–A8, OWASP API1–10, SEC-01…07, payload mẫu (SQLi, XSS, mass assignment).
- [case-format.md](.claude/skills/api-testing/references/case-format.md): định dạng `cases.json`, 19 loại assertion.
- [audit-guide.md](.claude/skills/api-testing/references/audit-guide.md): tiêu chí gắn nhãn VALID/INVALID/INCOMPLETE, mẫu bảng audit, 3 nhóm lý do AI bỏ sót.
- [prompts.md](.claude/skills/api-testing/references/prompts.md): prompt mẫu cho từng bước. **Bạn nên tự viết lại bằng lời của mình**, vì đề cấm chép prompt giữa các sinh viên.
- [examples/login.cases.json](.claude/skills/api-testing/examples/login.cases.json): ví dụ 7 case, đã chạy thật.

## 7. Những chỗ mình tự quyết, bạn nên xem lại
1. Ngưỡng thời gian phản hồi mặc định là **2000 ms**, lấy theo slide 15.
2. Thiếu token kỳ vọng **401**. Riêng token sai thì chấp nhận 401 hoặc 403, vì spec EShop không nói rõ.
3. Rate limit được xếp là **Exploratory**, vì spec EShop không yêu cầu.
4. Kiểm SEC-04 (XSS) qua API chỉ ở mức "lưu rồi đọc lại đúng nguyên văn". Phần hiển thị thuộc về UI.
5. Script kiểm độ phủ chỉ đếm số **case AI** để so với mục tiêu ≥ 35. Case tự thêm được đếm riêng, cần ≥ 5.
6. Mỗi lần chạy, DB được reset bằng cách khởi động lại backend.

## 8. Giới hạn
- Script chỉ đọc được spec dạng Markdown giống `api_specification.md`. Spec OpenAPI thì phải nhập tay.
- Muốn kiểm tra phức tạp hơn 19 loại assertion có sẵn thì viết JS thô trong trường `expect.script`.
- Phần Agent Skill (10 điểm) còn thiếu **sơ đồ tự vẽ**, bạn phải tự làm. Mình có thể viết pseudocode và bảng các bước để bạn dựa vào đó mà vẽ.
```

---

## 2026-12-07 20:45:47+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-07T20:45:47+07:00
- **Ngày giờ (kết thúc):** 2026-12-07T20:46:08+07:00
- **Session:** `308e7739-677e-4833-a4f2-f85e4b89a7d1`

### Prompt

```text
Ủa mà nếu làm theo plan với theo skill là hoàn thành đủ 100/100 đ mà đúng không
```

### Output của AI

```text
Không phải. Làm theo plan và skill thì sẽ **đủ hạng mục**, nhưng **không đảm bảo 100/100**. Có 3 lý do:

1. **Đề chấm theo chất lượng, không chỉ theo việc nộp đủ** ("Quality over completion"). File quy định chung còn ghi rõ số test case và số bug tìm được dùng để phân hạng giữa các sinh viên. Skill chỉ giúp làm đúng quy trình, còn điểm phụ thuộc vào chất lượng audit, số bug thật và cách bạn giải thích.
2. **Có những phần chỉ bạn làm được.** Skill không làm thay được, và TA sẽ kiểm tra các phần này.
3. **Plan và skill hiện còn thiếu vài hạng mục** (bảng dưới).

## Đối chiếu yêu cầu của đề

| Yêu cầu | Plan/skill đã lo | Còn thiếu / ai làm |
|---|---|---|
| Sinh ≥ 35 case cho mỗi API, theo từng bước | ✅ Bước 0–7 | Chưa làm cho API nào |
| Audit VALID/INVALID/INCOMPLETE | ⚠️ Có hướng dẫn | **Bạn** gắn nhãn và viết lý do. Đây là phần TA đánh giá kỹ |
| Thêm ≥ 5 case kèm lý do AI bỏ sót | ⚠️ Có hướng dẫn | **Bạn** tìm và tự giải thích được khi vấn đáp |
| Chạy Postman + Newman, header X-Student-Id | ✅ Script + đã chạy thử | **Bạn** chụp màn hình console (bằng chứng không được để AI tạo) |
| Báo bug trên GitHub Issues, mỗi issue có ảnh | ❌ Chưa có | Tạo issue và chụp ảnh. Đăng issue công khai thì cần bạn đồng ý |
| Dùng nhiều tính năng Postman (workspace, environment, data-driven, **monitor, mock server**) | ⚠️ Mới có collection, biến, environment | Data-driven bằng file CSV chưa có. Monitor và mock server phải làm **trên app Postman, cần tài khoản**, **bạn** làm |
| CI/CD: 2 commit (một lần pass hết, một lần có case fail) + báo cáo | ⚠️ Mới có cờ `--exclude-known-bugs` | Chưa có workflow GitHub Actions, chưa có báo cáo CI |
| Agent Skill: **sơ đồ tự vẽ** + pseudocode | ⚠️ Đã có skill | **Bạn** tự vẽ sơ đồ. Pseudocode chưa viết. Video YouTube không bắt buộc nhưng được khuyến khích |
| Excel test case + test summary (copy bảng vào Markdown) | ✅ Script xuất Excel | Chép bảng tổng hợp vào README |
| Main report, AI Critique 200–300 từ, AI Audit Report (**Markdown + PDF**) | ⚠️ Đã có log AI tự động | Chưa viết báo cáo, chưa chuyển sang PDF. AI Critique nên do **bạn** viết |
| Mỗi bước một commit + `GIT_COMMIT_LOG.txt` | ⚠️ Có trong plan | Phải commit đều theo từng bước, không dồn một lần cuối |
| README có bảng tự chấm + thống kê | ⚠️ Mới có khung | Điền số liệu thật |
| Tên file zip, tối đa 20 file, mỗi file ≤ 20MB | ✅ Có trong plan | Lúc đóng gói |

## Những rủi ro có thể làm mất điểm nặng
- **Thiếu bất kỳ tài liệu bắt buộc nào thì bị 0 điểm.** Dễ quên nhất là bản PDF, báo cáo CI/CD và ảnh chụp GitHub Issues.
- **Vấn đáp 5–7 phút** (30% sinh viên bị gọi ngẫu nhiên): bạn phải tự giải thích được từng nhãn audit, từng bug và thiết kế của skill.
- **Chép prompt giữa các sinh viên thì cả hai bị 0.** Trong `prompts.md` chỉ là prompt mẫu, bạn nên tự viết lại bằng lời của mình.
- **Không trùng API với các bạn cùng nhóm.**

## Để tiến gần 100 điểm nhất
1. Làm thật kỹ 3 API, mỗi API có các bug thật kèm bằng chứng. Code đã cho thấy khá nhiều lỗi, ví dụ SQLi, thiếu kiểm tra quyền admin, giỏ hàng không kiểm tra dữ liệu.
2. Audit có chính kiến, không gắn VALID hàng loạt.
3. Làm đủ các tính năng Postman, kể cả monitor và mock server.
4. Quay video demo skill.

Mình sẽ bổ sung các hạng mục còn thiếu (data-driven CSV, workflow CI, pseudocode, báo cáo CI) vào [PLAN.md](hw06/PLAN.md) để không bị sót.
```

---

## 2026-12-07 20:46:49+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-07T20:46:49+07:00
- **Ngày giờ (kết thúc):** 2026-12-07T20:47:09+07:00
- **Session:** `308e7739-677e-4833-a4f2-f85e4b89a7d1`

### Prompt

```text
Ủa các mục đó có trong yêu cầu k
```

### Output của AI

```text
Phần lớn các mục đó có trong đề thật. Nhưng có vài mục mình đã nói quá: đề chỉ đưa làm ví dụ hoặc chỉ khuyến khích, còn một số chỗ là lời khuyên riêng của mình. Mình đối chiếu lại từng mục theo file đề [2026.HW06.API Testing_En.pdf](hw06/2026.HW06.API%20Testing_En.pdf) và file quy định chung:

## Bắt buộc (đề ghi rõ)

| Mục | Nằm ở đâu trong đề |
|---|---|
| Báo bug trên GitHub Issues, mỗi issue có ảnh | §6.5 *"both in the Markdown report and on your GitHub Issues page, with a screenshot attached to each issue"* và §14 |
| Liệt kê các tính năng Postman đã dùng | §6 *"List the Postman features you used in your report"* |
| CI/CD: 2 commit mẫu (một lần pass hết, một lần có 1 case fail) + báo cáo CI/CD ngắn có ảnh và link | §6 *"Integrate into CI/CD"* và §14 |
| Sơ đồ test generator **tự vẽ** + pseudocode | §7 và §11 (TA kiểm tra) |
| Ảnh console của pre-request script có X-Student-Id | §11 |
| File Excel test case + test summary | §14 |
| Copy các bảng tổng hợp từ Excel vào Markdown | File quy định chung: *"summary tables must be copied into the Markdown file"* |
| Main report, AI Critique, AI Audit Report, mỗi file có bản **Markdown + PDF** | §14 và file quy định chung (*"Save-As-PDF"*) |
| AI Critique 200–300 từ | §10 |
| Mỗi bước một commit + file commit log dạng text | §12 |
| README có bảng tự chấm + test summary | §14 |
| Tên file zip, tối đa 20 file, mỗi file ≤ 20 MB | §14 và file quy định chung |
| Thiếu tài liệu bắt buộc → 0 điểm; chép prompt → 0 điểm | §17 |

## Không bắt buộc (mình đã nói quá)

| Mục | Đề ghi gì |
|---|---|
| **Monitor, mock server, data-driven (CSV)** | Chỉ là **ví dụ**. Đề yêu cầu *"Exercise as many Postman features as you **reasonably** can — **for example**: …"*. Không bắt buộc từng tính năng, nhưng dùng càng nhiều thì càng tốt. Mình nói "phải làm đủ kể cả monitor và mock server" là sai. |
| Video YouTube demo skill | §7: *"You are **encouraged** to…"*, tức là khuyến khích |
| Làm skill thành Agent Skill chạy được thật | §7: cũng là *encouraged*. Phần bắt buộc chỉ là sơ đồ + pseudocode |
| Chuyển spec sang OpenAPI | §14: *"Optionally"* |
| Dùng các template AI | §9–10: *"if needed"* |
| Vấn đáp | §13: 30% sinh viên **có thể** bị gọi |

## Lời khuyên của mình, đề không ghi
- **"AI Critique nên do bạn tự viết"**: đề không cấm dùng AI để viết. Mình khuyên vậy vì nội dung critique là nhận xét của bạn về AI, và lúc vấn đáp bạn phải tự bảo vệ được.
- **"Audit có chính kiến, không gắn VALID hàng loạt"**: đề chỉ yêu cầu gắn nhãn kèm lý do. Lời khuyên này dựa vào câu *"quality over completion"*.

Tóm lại, khi bổ sung vào PLAN.md, mình sẽ tách thành hai nhóm: **"bắt buộc"** (GitHub Issues, CI/CD, sơ đồ + pseudocode, PDF, Excel…) và **"nên làm để có điểm cao"** (monitor, mock server, data-driven, video).
```

---

## 2026-12-07 20:48:22+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-07T20:48:22+07:00
- **Ngày giờ (kết thúc):** 2026-12-07T20:49:03+07:00
- **Session:** `308e7739-677e-4833-a4f2-f85e4b89a7d1`

### Prompt

```text
Ừ, cập nhật PLAN.md theo hai nhóm đó
```

### Output của AI

```text
Mình đã cập nhật [hw06/PLAN.md](hw06/PLAN.md) thành hai nhóm. Mỗi mục đều ghi số mục trong đề làm căn cứ, và đánh dấu **[Tôi]** cho những phần bạn phải tự làm.

**A — Bắt buộc** (thiếu tài liệu bắt buộc là 0 điểm):
- **A0 Chuẩn bị:** đã đánh dấu xong chọn API, cài newman, tạo skill. Còn lại việc xác nhận với nhóm là không trùng API.
- **A1 Pipeline cho 3 API:** có bảng theo dõi 5 bước × 3 API. Cột Bugs ghi rõ là phải đăng GitHub Issues có ảnh.
- **A2 Tính năng Postman:** phải liệt kê trong báo cáo. Mình đã ghi những tính năng hiện đang dùng.
- **A3 CI/CD:** workflow, 2 commit mẫu (một lần pass hết, một lần fail 1 case), báo cáo có ảnh và link.
- **A4 Agent Skill:** sơ đồ tự vẽ và pseudocode.
- **A5 Bằng chứng chống gian lận:** ảnh console X-Student-Id, output Newman có localhost, sơ đồ tự vẽ.
- **A6 Báo cáo:** Main report, Bug report, Excel kèm bảng tổng hợp chép vào Markdown, AI Audit, AI Critique 200–300 từ, README, bản PDF.
- **A7 Git và nộp bài:** commit theo từng bước, file commit log, đặt tên zip, giới hạn 20 file.

**B — Nên làm để điểm cao:**
- Các tính năng Postman đề chỉ nêu làm ví dụ: data-driven, mock server, monitor, workspace.
- Skill chạy được thật, video YouTube, OpenAPI, các template AI.
- Vượt mức tối thiểu về số bug và chất lượng audit.

Mình có ghi thêm một lưu ý ở B3: monitor của Postman chạy trên cloud nên không gọi được `localhost`. Phần này bạn chỉ chụp lại cấu hình và ghi rõ giới hạn đó.
```

<details><summary>Thao tác công cụ AI đã chạy (4)</summary>

- `mcp__ccd_turn__update_plan`
- `Read: D:\HCMUS\Nam_4\Testing\eshop-sut\hw06\PLAN.md`
- `Write: D:\HCMUS\Nam_4\Testing\eshop-sut\hw06\PLAN.md`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-12-07 20:49:12+07:00

- **Công cụ AI:** Claude Code
- **Ngày giờ (prompt):** 2026-12-07T20:49:12+07:00
- **Session:** `308e7739-677e-4833-a4f2-f85e4b89a7d1`

### Prompt

```text
Commit the working tree changes with a sensible message.
```

### Output của AI

_Chưa có output (lượt đang chạy hoặc bị ngắt)._
