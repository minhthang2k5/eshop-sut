# AI Audit Log — HW05

> I use AI tools for the following tasks.

_Tự động ghi bởi hook `audit_hook.py` (UserPromptSubmit + Stop). Giờ theo UTC+07:00. Cập nhật lần cuối: 2026-12-01T19:30:14+07:00._

Mỗi mục gồm: **tên công cụ AI**, **ngày giờ**, **prompt** (nguyên văn) và **output của AI** (toàn bộ văn bản AI trả lời trong lượt đó). Các thao tác công cụ AI đã chạy được liệt kê kèm theo để đối chiếu.

---

## 2026-11-29 09:33:29+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-29T09:33:29+07:00
- **Ngày giờ (kết thúc):** 2026-11-29T09:34:44+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Bạn đọc đề ở file 2026.HW05.Performance Testing_En.docx và phân tích những gì tui cần làm và lên kế hoạch thực hiện để tui đạt 100/100 cho tui
```

### Output của AI

```text
Đã đọc xong đề và xem qua code SUT, giờ mình tổng hợp phân tích và kế hoạch.

# HW05 Performance Testing: phân tích đề và kế hoạch đạt 100/100

## 1. Đề yêu cầu gì

**Thang điểm:**

| # | Tiêu chí | Điểm | Cần có để được trọn điểm |
|---|---|---|---|
| 1 | Load test | 30 | Test plan + CSV + report view riêng + chạy thật + ảnh tool và resource monitor + `.jtl` + HTML report + **endurance/soak 10–15 phút** (Load là kịch bản hợp lý nhất để gắn phần này) |
| 2 | Stress test | 20 | Như trên, thêm phần reset lockout giữa các lần chạy |
| 3 | Spike test | 20 | Như trên |
| 4 | AI analysis + tìm chỗ AI đọc sai | 10 | Mỗi chỗ AI hiểu sai phải trích **giá trị đúng từ `.jtl`**, và phân loại từng đề xuất tối ưu là feasible hay hallucinated |
| 5 | Continuous Perf Testing (G9.6) | 10 | Flow chart + cơ chế phát hiện p95 regression + trade-off (chi phí, false alarm) |
| 6 | Agent Skill | 10 | Skill + video YouTube demo chạy skill trọn một endpoint group |

**Các điều kiện bắt buộc, thiếu là bị 0 điểm** (mục 11 và 17 của đề):
- Tên test plan đúng dạng `23120354_Load_YYYYMMDD.jmx`, tương tự cho `_Stress_` và `_Spike_`.
- File `.jtl` thô nộp đầy đủ, không chỉ bản summary.
- Video giọng thật tiếng Việt, tổng ≥ 6 phút, unlisted, tool và resource monitor **cùng một khung hình**.
- Hostname trong hardware report phải trùng các HW trước. Máy bạn là **`LAPTOP-M79V9ABJ`**.
- Mỗi bước một commit, có file git log dạng text.
- 3 report view khác loại nhau. Ví dụ: Load dùng Aggregate Report, Stress dùng Summary Report, Spike dùng View Results Tree hoặc Response Time Graph.
- Không trùng workflow với thành viên khác trong nhóm 4. **Bạn cần tự hỏi nhóm.**

## 2. Những điểm trong SUT ảnh hưởng trực tiếp tới thiết kế (đọc từ `backend/server.js`)

Phần này là "đạn" cho mục Review and fix và cho phần bug:

1. **Lockout sai đặc tả.** Mỗi lần sai mật khẩu, bộ đếm tăng `+2` thay vì `+1` ([server.js:54](backend/server.js:54)). Vì vậy tài khoản bị khóa sau **2 lần sai** chứ không phải 3, và khóa trong 180 giây. Đây là bug thật để log, đồng thời là thứ AI gần như chắc chắn sẽ bỏ sót.
2. **Chỉ có 2 user seed** (`admin@eshop.com`, `test@eshop.com`). Nếu hàng trăm VU dùng chung một account thì kết quả test không thực tế. Cách xử lý: thêm một **setUp Thread Group** gọi `POST /api/register` để tạo N user, rồi ghi ra `users.csv`.
3. **Giỏ hàng lưu trong RAM** (`userCarts = {}`), push mãi mà không bao giờ bị xóa, kể cả sau checkout. Khi soak test, bộ nhớ process node sẽ tăng dần. Đây là bằng chứng đẹp cho phần "memory ceiling" và là một performance issue để log.
4. `GET /api/products?search=` ghép chuỗi SQL trực tiếp (SQL injection), và trả về **HTML khi lỗi 500**. Assertion JSON sẽ bắt được trường hợp này.
5. `GET /api/products/:id` trả `price` dạng **string với id chẵn**, và trả `200 {}` khi không tìm thấy. Đây là chỗ cho thấy assertion yếu kiểu "chỉ check 200" của AI là chưa đủ.
6. `POST /api/checkout` nhận `total_amount` do client gửi và không đối chiếu với giỏ hàng. Bạn sẽ nhận checkout từ CSV `orders.csv`.
7. SQLite **không bật WAL**. Vì vậy đề xuất "bật WAL" của AI là feasible. Còn đề xuất "thêm connection pool" là hallucinated hoặc không áp dụng được, vì `sqlite3` chỉ dùng một connection duy nhất. Hai ví dụ này dùng ngay được cho Task 2.

**Workflow đề xuất cho cả 3 plan:** `POST /api/login` (auth) → `GET /api/products?search=` → `GET /api/products/:id` (read) → `POST /api/cart` → `POST /api/checkout` → `GET /api/orders/my-orders` (transactional). Dùng JSON Extractor để lấy token, CSV Data Set cho `users.csv`, `search_terms.csv`, `products.csv`.

## 3. Công cụ trên máy

- **JMeter chưa cài.** Đây là việc đầu tiên. Java 25 đã có.
- **k6 đã cài.** Có thể làm thêm bản k6 cho kịch bản Load để lấy điểm bonus, nhưng JMeter vẫn là bản chính.

## 4. Kế hoạch thực hiện (branch `HW5_THMTHANG`, thư mục `hw05/`)

| GĐ | Việc | Ai làm | Commit |
|---|---|---|---|
| 0 | Cài JMeter, dựng khung `hw05/` theo cấu trúc HW04, bật `ai-audit-log` skill để ghi log từ đầu | Mình | `chore(hw05): scaffold` |
| 1 | Chọn endpoint + chụp hardware report (`dxdiag`, bảng spec có hostname) | Mình làm bảng, **bạn chụp dxdiag** | `docs(hw05): scope + hardware` |
| 2 | Dùng AI thiết kế **từng bước**: workflow → tham số từng kịch bản → sinh `.jmx`. Giữ nguyên bản AI gốc trong `review/ai-draft/` | Mình | mỗi plan 1 commit |
| 3 | Human review: so bản nháp với bản đã sửa, ghi lỗi AI và nguyên nhân (lockout, think-time, assertion, user dùng chung…) | Mình viết nháp, **bạn duyệt** | `docs(hw05): AI plan review` |
| 4 | Chạy Load → Stress → Spike bằng non-GUI (`jmeter -n -t … -l x.jtl -e -o html/`). Reset DB và lockout giữa các lần chạy (script `reset-lockout`), ghi lại các bước | Mình chạy, **bạn quay video + chụp Task Manager cùng khung** | mỗi run 1 commit |
| 5 | Soak test 12 phút ở khoảng 70% điểm gãy tìm được từ Stress. Ghi max stable RPS, p95, RAM node đỉnh | Như GĐ 4 | `test(hw05): soak` |
| 6 | Log bug lên GitHub Issues (lockout +2, cart leak, price string, lỗi 500 trả HTML…) + chụp ảnh | Mình soạn nội dung, **bạn duyệt trước khi post** | `docs(hw05): bug report` |
| 7 | Task 2: đưa `.jtl` cho AI phân tích, rồi kiểm lại từng con số bằng script tự tính p50/p95/p99, error%, RPS từ `.jtl`. Lập bảng "AI nói X, `.jtl` nói Y" + bảng feasible/hallucinated | Mình | `docs(hw05): AI analysis critique` |
| 8 | Task 3: mô hình CI (GitHub Actions: lọc theo path thay đổi → smoke perf → so p95 với baseline ± ngưỡng, lặp lại để giảm false alarm) + flow chart Mermaid + trade-off | Mình | `docs(hw05): continuous perf proposal` |
| 9 | Agent Skill `jmeter-perf-testing` (sinh plan, chạy, parse `.jtl`, xuất bảng). Demo skill trên một endpoint group khác, ví dụ coupon | Mình viết skill, **bạn quay video demo** | `feat(hw05): perf skill` |
| 10 | Main Report, AI Critique (200–300 từ, **bạn tự viết hoặc sửa lại bằng giọng của bạn**), AI Audit Report, README kèm bảng tự đánh giá, PDF, git log, zip `23120354_HW05_AI_Performance_100.zip` | Mình + bạn | `docs(hw05): submission` |

## 5. Những phần chỉ bạn làm được

Đề cấm AI làm những phần này, và TA sẽ kiểm tra:
- Quay video, thuyết minh tiếng Việt, upload unlisted.
- Chụp dxdiag và Task Manager.
- Hỏi nhóm để tránh trùng workflow.
- Duyệt bản sửa test plan và bài critique, vì có thể bị gọi oral defense.

Ước tính khoảng 10 giờ như đề ghi. Riêng phần chạy test (GĐ 4–5) mất khoảng 1,5 giờ do có soak test và thời gian chờ reset lockout.
```

<details><summary>Thao tác công cụ AI đã chạy (8)</summary>

- `mcp__ccd_turn__update_plan`
- `Bash: List folder and extract docx text`
- `Bash: Extract full docx text and list SUT folder`
- `Bash: Inspect SUT repo, endpoints and lockout logic`
- `Bash: Read login, product, cart, checkout code`
- `Bash: Read HW04 README and task assignment`
- `Bash: Check tools installed, branches, seed data`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-11-29 09:45:12+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-29T09:45:12+07:00
- **Ngày giờ (kết thúc):** 2026-11-29T09:45:43+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Tui mới bổ sung thêm 1 file yêu cầu chung của bài tập bạn đọc thử xem coi cần cập nhật gì k ___2026.Homework.Policies.md
```

### Output của AI

```text
Mình đọc xong file Policies rồi. Phần lớn nội dung trùng với đề HW05, nhưng có **5 điểm cần cập nhật vào kế hoạch**:

## 1. Giới hạn nộp: tối đa 20 file trên Moodle, mỗi file ≤ 20 MB (ảnh hưởng lớn nhất)
- Đây là rủi ro chính vì `.jtl` của bài soak có thể vượt 20 MB. Ví dụ ~200 RPS × 12 phút ≈ 144k dòng, tức khoảng 30 MB.
- **Cập nhật:**
  - Ghi `.jtl` ở dạng CSV và tắt các trường không cần, như `responseData` và `samplerData` (cấu hình trong `user.properties`). Đừng dùng View Results Tree khi chạy non-GUI có tải lớn.
  - Thêm bước kiểm tra kích thước file vào GĐ 10. Nếu zip vượt 20 MB thì dùng split-zip (`.zip.001`, `.002`…). Mỗi phần tính là một file, nên tổng số file vẫn phải ≤ 20.
- Đề bắt nộp `.jtl` **đầy đủ**, nên không được cắt bớt dòng. Chỉ được bớt cột.

## 2. Dùng link online quá nhiều sẽ bị 0 điểm
- **Cập nhật:** mọi bằng chứng phải nằm **trong file zip**: `.jmx`, CSV, `.jtl`, HTML report, ảnh Task Manager và dxdiag, ảnh GitHub Issues. Link GitHub và YouTube chỉ là phần bổ sung, như đề yêu cầu. Báo cáo không được viết kiểu "xem chi tiết tại repo".

## 3. Số test và số bug được dùng để phân loại điểm giữa các sinh viên
- Độ khó của task trong nhóm cũng phải cân bằng: task quá dễ sẽ bị giới hạn điểm tối đa.
- **Cập nhật:**
  - Không chỉ chạy 3 kịch bản tối thiểu. Thêm một lần **breakpoint/step stress** để tìm điểm gãy, cộng soak test và phần k6 bonus cho Load.
  - Log đủ các bug đã thấy trong code: lockout +2, cart bị leak bộ nhớ, `price` trả về string, lỗi 500 trả HTML, SQL injection ở search, checkout tin `total_amount` từ client. Nếu bug nào đã có Issue từ HW trước thì liên kết lại, đừng tạo trùng.
  - Workflow của bạn đã phủ cả 3 nhóm endpoint nên đủ độ khó. Chỉ cần xác nhận với nhóm là không bị trùng.

## 4. Peer review chéo với thành viên trong nhóm
- Đề HW05 không nhắc phần này nhưng Policies có. Review chỉ khen sẽ không được đánh giá cao.
- **Cập nhật:** thêm **GĐ 11 – Peer review**. Bạn review test plan hoặc kết quả của 1–2 bạn cùng nhóm và ghi feedback có tính xây dựng vào `hw05/peer-review/`. Mình có thể soạn checklist review, ví dụ: think-time, cách xử lý lockout, cách dùng CSV, cách đọc p95.

## 5. Định dạng file
- Markdown kèm PDF là đúng như kế hoạch.
- Nếu dùng Excel cho bảng tham số hoặc so sánh, phải chép bảng tổng hợp vào Markdown.
- Tên zip: Policies ghi dạng chung `StudentID_ExerciseID_Grade`, còn đề HW05 ghi cụ thể `23120354_HW05_AI_Performance_<điểm>.zip`. Mình giữ **theo đề HW05** vì đó là quy định riêng của bài này.

Ngoài ra, các mục còn lại (dùng Git và commit cho từng bước, tự đánh giá điểm 3 chữ số, không nộp trễ) đều đã có sẵn trong kế hoạch, không cần thay đổi.
```

<details><summary>Thao tác công cụ AI đã chạy (4)</summary>

- `mcp__ccd_turn__update_plan`
- `Bash: Locate the policies file`
- `Read: D:\HCMUS\Nam_4\Testing\HW\HW5\___2026.Homework.Policies.md`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-11-29 09:47:21+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-29T09:47:21+07:00
- **Ngày giờ (kết thúc):** 2026-11-29T09:47:32+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Giờ workflow của tui là gì vậy để tui kiểm tra để tránh trùng với các bạn khác
```

### Output của AI

```text
Đây là workflow mình đề xuất cho bạn. Hiện mới là đề xuất, chưa chốt, nên bạn cứ đối chiếu với nhóm trước.

## Workflow: Đăng nhập → Tìm kiếm & xem sản phẩm → Thêm giỏ → Checkout → Xem đơn

| Bước | Endpoint | Nhóm endpoint | FR | Dữ liệu CSV |
|---|---|---|---|---|
| 1 | `POST /api/login` | **Auth-heavy** | FR-02 (có xử lý lockout) | `users.csv` (email, password) |
| 2 | `GET /api/products?search={keyword}` | **Read-heavy** | FR-05 | `search_terms.csv` |
| 3 | `GET /api/products/{id}` | **Read-heavy** | FR-06 | `products.csv` (id) |
| 4 | `POST /api/cart` | **Transactional** | FR-07 | lấy từ `products.csv` + số lượng |
| 5 | `POST /api/checkout` | **Transactional** | FR-08 | `orders.csv` (shipping_address, total_amount) |
| 6 | `GET /api/orders/my-orders` | Read (xác nhận đơn) | FR-11 | lấy từ token |

Trước khi chạy có một bước setUp gọi `POST /api/register` (FR-01) để tạo nhiều user test. Bước này chỉ để chuẩn bị dữ liệu, không tính vào workflow đo.

**Tóm tắt một dòng để gửi nhóm:**
> Mình (23120354) làm HW05 với workflow: Login → Search + Product detail → Add to cart → Checkout → My orders (FR-02, 05, 06, 07, 08, 11).

## Nếu bị trùng

Workflow này là luồng "mua hàng cơ bản", nên khả năng có bạn chọn giống là khá cao. Nếu trùng, mình gợi ý 2 hướng khác. Cả hai vẫn đủ 3 nhóm endpoint và không dễ hơn:

- **Phương án B (luồng có coupon):** Login → `GET /api/categories` + `GET /api/products` → `POST /api/cart` → `POST /api/apply-coupon` → `POST /api/checkout` → `POST /api/coupon-usage` (FR-02, 05, 07, 09, 08)
- **Phương án C (luồng có hủy đơn):** Login → Search → Product detail → Add to cart → Checkout → `PUT /api/orders/{id}/cancel` (FR-02, 05, 06, 07, 08, 10)

Bạn hỏi nhóm xong thì báo mình phương án được chốt, mình sẽ dựng test plan theo đó.
```

---

## 2026-11-29 10:02:43+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-29T10:02:43+07:00
- **Ngày giờ (kết thúc):** 2026-11-29T10:02:56+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Ủa là chỉ cần làm 1 luồng trên là đủ điểm hả
```

### Output của AI

````text
Đúng vậy. Về yêu cầu, **một luồng là đủ**, và đề còn bắt buộc như thế. Task 1 ghi rõ cả 3 test plan phải chạy **cùng một** luồng end-to-end:

> "All three test plans must exercise the same end-to-end workflow, covering all three endpoint groups…"

Nên bài của bạn gồm 1 luồng duy nhất, chạy theo 3 kịch bản:

```
1 luồng (Login → Search/Detail → Cart → Checkout)
   ├── Load   (30đ) + soak 10–15 phút
   ├── Stress (20đ)
   └── Spike  (20đ)
```

Đề không thưởng thêm điểm cho việc làm nhiều luồng. Làm thêm luồng còn dễ đụng phần của bạn khác trong nhóm, mà đụng là vi phạm.

**Nhưng "đủ yêu cầu" chưa chắc đã được 100.** Đề nói chấm theo "quantity and quality", còn Policies dùng số test và số bug để phân loại sinh viên. Vì vậy điểm nằm ở **độ sâu của luồng đó**, không nằm ở số luồng:

- **Assertion chặt ở từng bước:** kiểm tra cả status, JSON schema và kiểu dữ liệu. Nhờ vậy bắt được bug `price` bị trả về dạng string, hay lỗi 500 trả về HTML.
- **Xử lý lockout cẩn thận:** đủ user trong CSV, có script reset giữa các lần chạy, và ghi lại từng bước.
- **Tham số có lý do:** think-time, ramp-up, số VU đều được giải thích. Dùng kết quả Stress để chọn mức tải cho soak.
- **Làm thêm trong cùng luồng:** một lần step/breakpoint stress để tìm điểm gãy, và bản k6 cho Load để lấy điểm bonus.
- **Log bug thật** lên GitHub Issues.
- **Task 2:** càng tìm được nhiều chỗ AI đọc sai, mỗi chỗ có số liệu `.jtl` đối chứng, thì điểm càng chắc.

**Một chỗ cần lưu ý thêm là Agent Skill (10đ).** Video demo skill phải cho thấy skill chạy trọn một nhóm endpoint. Nhóm đó có thể nằm ngoài luồng chính, ví dụ coupon, để chứng minh skill dùng lại được. Khi hỏi nhóm về luồng chính, bạn hỏi luôn nhóm endpoint dùng cho demo skill để tránh trùng.
````

---

## 2026-11-29 10:04:47+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-29T10:04:47+07:00
- **Ngày giờ (kết thúc):** 2026-11-29T10:04:56+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Là 1 luồn mà đủ các cái về Read-heavy Auth-heavy  Transactional  hả
```

### Output của AI

````text
Đúng rồi, đề yêu cầu chính xác như vậy: **một luồng duy nhất**, và mỗi virtual user đi qua **đủ cả 3 nhóm** trong cùng một vòng lặp. Đề còn đưa sẵn ví dụ:

> "a virtual user may log in, browse or search products, then add an item to the cart and complete checkout"

Với luồng của bạn, một vòng lặp của mỗi VU sẽ như sau:

```
[Auth-heavy]     POST /api/login              → lấy token
      ↓
[Read-heavy]     GET  /api/products?search=   → tìm sản phẩm
                 GET  /api/products/{id}      → xem chi tiết
      ↓
[Transactional]  POST /api/cart               → thêm vào giỏ (dùng token)
                 POST /api/checkout           → tạo đơn (dùng token)
                 GET  /api/orders/my-orders   → xác nhận đơn
```

Các bước phụ thuộc nhau theo thứ tự. Token lấy ở bước login được dùng cho cart và checkout, nên không thể tách thành 3 test rời.

Đề cũng yêu cầu bạn "briefly justify how the workflow covers each endpoint group". Trong báo cáo, bạn giải thích ngắn gọn từng nhóm như sau:

- **Auth-heavy:** login tốn CPU vì phải truy vấn DB và ký JWT, lại dính cơ chế khóa tài khoản. Vì vậy phải dùng nhiều user từ CSV và có cách reset khi bị khóa.
- **Read-heavy:** search dùng `LIKE '%…%'`, không có index nên SQLite phải quét toàn bảng. Đây là phần chiếm nhiều request nhất trong mỗi vòng.
- **Transactional:** checkout ghi vào SQLite, mà SQLite chỉ cho một tiến trình ghi tại một thời điểm, nên dễ nghẽn khi tải cao. Còn giỏ hàng nằm trong RAM nên bộ nhớ tăng dần trong lúc soak.

Có thể **điều chỉnh tỉ lệ** để luồng sát thực tế hơn. Ví dụ, mỗi vòng search 2–3 lần và xem chi tiết 2 sản phẩm rồi mới thêm vào giỏ, vì người dùng thật xem nhiều hơn mua. Luồng vẫn là một, chỉ có trọng số của từng bước khác đi.
````

---

## 2026-11-29 10:07:25+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-29T10:07:25+07:00
- **Ngày giờ (kết thúc):** 2026-11-29T10:07:54+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Bạn tui nó tính chia 3 luồng trên để làm không bị trùng thì bạn thấy sao
[image attached]
[image attached]
[image attached]
```

### Output của AI

```text
Cách chia này **về cơ bản ổn**: cả 3 luồng đều phủ đủ Auth, Read và Transactional, và mỗi luồng có điểm riêng là đăng ký, coupon, hoặc luồng chuẩn. Nhưng mình đã đối chiếu với code backend và thấy **3 chỗ cần sửa** trước khi chốt:

## 1. WF3, bước 5 "Update quantities / remove items": API không có endpoint này
- Backend chỉ có `GET /api/cart` và `POST /api/cart` ([server.js:284-295](eshop-sut/backend/server.js:284)). Không có PUT hay DELETE cho giỏ hàng. Việc sửa hay xóa món chỉ xảy ra trên giao diện frontend.
- JMeter test ở tầng API nên **bước này không thể đo được**. Bạn đó nên bỏ bước 5, hoặc thay bằng `GET /api/cart` để xem giỏ.
- Bạn đó cần lưu ý thêm về coupon: mỗi mã giới hạn số lần dùng cho mỗi user (`max_uses_per_user` = 1 hoặc 2). Khi chạy tải, từ vòng lặp thứ 2 trở đi coupon sẽ bị từ chối, trừ khi có rất nhiều user trong CSV. Đây là "đặc tính endpoint" rất đáng đưa vào phần review lỗi của AI.

## 2. WF1 ghi FR-10 (Order state machine) nhưng luồng không làm gì để chuyển trạng thái đơn
- Checkout chỉ tạo đơn ở trạng thái `pending`. Không có bước nào chuyển trạng thái nên chưa thể nói là phủ FR-10.
- **Đề xuất:** thêm bước 7 `PUT /api/orders/{id}/cancel`, dùng `orderId` lấy từ response của checkout. Cách này vừa phủ đúng FR-10, vừa **tách hẳn WF1 khỏi WF2**. Hiện tại WF1 gần như là WF2 bỏ đi bước đăng ký.
- WF1 hiện là luồng đơn giản nhất. Policies ghi rằng "task quá dễ sẽ bị giới hạn điểm tối đa", nên thêm bước cancel cũng là để tránh rủi ro này.

## 3. Ranh giới giữa các luồng
- Cả 3 luồng đều chung lõi Login → Search → Detail → Cart → Checkout → History. Như vậy là hợp lệ, vì chính đề đưa ví dụ luồng này. Nhưng nên ghi rõ **điểm khác biệt** của mỗi luồng trong báo cáo:

| Luồng | Điểm khác biệt | Endpoint riêng |
|---|---|---|
| WF1 | Vòng đời đơn hàng (tạo → hủy) | `PUT /api/orders/{id}/cancel` |
| WF2 | Ghi DB nặng ở bước auth (đăng ký mỗi vòng) | `POST /api/register`, `GET /api/categories` |
| WF3 | Giảm giá | `POST /api/apply-coupon`, `POST /api/coupon-usage` |

- **Lưu ý cho WF2:** bảng `users` không có ràng buộc UNIQUE cho email, nên đăng ký trùng email vẫn thành công. Đây là bug chức năng log được. Email phải sinh duy nhất cho mỗi lần đăng ký, ví dụ `${__UUID()}`, kết hợp với CSV để vẫn đảm bảo data-driven.

## Tóm lại
Cứ chia theo 3 luồng này, chỉ cần sửa 3 điểm trên. Nếu bạn nhận WF1 thì nó trùng với luồng mình đề xuất trước đó. Mình sẽ thêm bước cancel và cập nhật bảng FR, khi đó bạn có FR-02, 05, 06, 07, 08, 10, 11.
```

<details><summary>Thao tác công cụ AI đã chạy (2)</summary>

- `Bash: Verify cart, coupon, cancel endpoints and email constraint`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-11-30 21:23:30+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-30T21:23:30+07:00
- **Ngày giờ (kết thúc):** 2026-11-30T21:24:15+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Tui chọn cái WF3 á
```

### Output của AI

```text
Chọn WF3 hay đó. Đây là luồng có nhiều logic nhất trong 3 luồng, và mình đọc code coupon thì thấy **nhiều bug thật**, rất có lợi cho phần chấm. Dưới đây là WF3 đã chỉnh lại cho khớp với API thật.

## WF3 ở tầng API (dùng cho cả 3 test plan)

| # | Request | Nhóm | FR | Dữ liệu |
|---|---|---|---|---|
| 0 | *(setUp)* `POST /api/register` × N user | chuẩn bị dữ liệu | FR-01 | `users.csv` |
| 1 | `POST /api/login` → lấy `token`, `user.id` | **Auth-heavy** | FR-02 | `users.csv` |
| 2 | `GET /api/products?search={kw}` | **Read-heavy** | FR-05 | `search_terms.csv` |
| 3 | `GET /api/products/{id}`, gọi 2–3 lần | **Read-heavy** | FR-06 | `products.csv` |
| 4 | `POST /api/cart`, gọi 2–3 lần cho nhiều sản phẩm | **Transactional** | FR-07 | `products.csv` |
| 5 | `GET /api/cart`, thay cho bước "update/remove" | Transactional | FR-07 | lấy từ token |
| 6 | `POST /api/apply-coupon` → lấy `coupon_id`, `final_amount` | **Transactional** | FR-09 | `coupons.csv` |
| 7 | `POST /api/checkout` | **Transactional** | FR-08 | `orders.csv` (địa chỉ) |
| 8 | `POST /api/coupon-usage` | Transactional | FR-09 | lấy từ bước 6 |
| 9 | `GET /api/orders/my-orders` | Read | FR-11 | lấy từ token |

Bước 5 được đổi vì backend không có API cập nhật hay xóa món trong giỏ. Phần đó chỉ xử lý ở frontend. Bước 8 làm đúng như frontend thật: sau khi checkout thành công thì mới gọi API ghi nhận lượt dùng coupon. Bạn nhắn nhóm biết là WF3 đã bỏ bước "update/remove items" và vì sao.

## Điểm khó riêng của WF3: coupon có giới hạn lượt dùng mỗi user

`SAVE10` và `BIGBUY` chỉ dùng được 1 lần cho mỗi user, `VIP100` được 2 lần. Khi chạy tải, từ vòng lặp thứ 2 trở đi user cũ sẽ bị trả lỗi 400. Cách xử lý:
- Tạo pool user lớn trong setUp, khoảng 300–500 user, để mỗi vòng lặp lấy một user mới.
- Cho `coupons.csv` có cột `expected_status` và trộn các trường hợp: mã hợp lệ, `EXPIRED`, mã không tồn tại, đơn chưa đủ tối thiểu. Assertion kiểm tra theo cột này, nên lỗi 400 đúng kỳ vọng không bị tính là lỗi hệ thống.
- AI gần như chắc chắn sẽ bỏ sót chuyện này. Đó là mục đầu tiên cho phần "AI got wrong" trong Task 1.

## Bug đã thấy trong code, dùng cho GitHub Issues và assertion

1. **Tính sai giảm giá theo %** ([server.js:399](eshop-sut/backend/server.js:399)): code tính `total × (1 − 10)` = `−9 × total`. Kết quả là dùng `SAVE10` thì số tiền phải trả **gấp 10 lần** giá gốc. Đây là bug nghiêm trọng nhất.
2. Điều kiện đơn tối thiểu dùng `>` thay vì `>=`. Đơn đúng bằng 300.000đ sẽ bị từ chối.
3. `user_id` lấy từ body thay vì từ token. Chỉ cần không gửi `user_id` là **vượt qua giới hạn lượt dùng**.
4. `/api/coupon-usage` không kiểm tra gì cả, gọi bao nhiêu lần cũng được ghi.
5. Checkout tin `total_amount` do client gửi lên.
6. `GET /api/products/{id}` trả `price` dạng string với id chẵn. Nếu cộng tổng giỏ hàng bằng script, kết quả sẽ thành nối chuỗi.

Có thể bug 1, 2, 5 đã có Issue từ HW trước. Lúc log mình sẽ kiểm tra trước để không tạo trùng.

## Thay đổi so với kế hoạch cũ
- FR của bạn giờ là **FR-02, 05, 06, 07, 08, 09, 11**.
- Video demo Agent Skill nên dùng một nhóm endpoint **ngoài** 3 luồng của nhóm, ví dụ category hoặc admin product. Nhóm endpoint đó cũng nên hỏi nhóm trước.

Mình cũng đã lưu lựa chọn WF3 vào memory để các phiên sau nhớ.
```

<details><summary>Thao tác công cụ AI đã chạy (5)</summary>

- `Read: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\backend\server.js`
- `Grep: apply-coupon|coupon-usage|api/checkout|api/cart`
- `Write: C:\Users\Minh Thang\.claude\projects\D--HCMUS-Nam-4-Testing-HW-HW5\memory\hw05-workflow-choice.md`
- `Bash: Add memory index entry`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-11-30 21:24:35+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-30T21:24:35+07:00
- **Ngày giờ (kết thúc):** 2026-11-30T21:24:40+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Bắt đầu luôn
```

### Output của AI

_Chưa có output (lượt đang chạy hoặc bị ngắt)._

---

## 2026-11-30 21:24:48+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-30T21:24:48+07:00
- **Ngày giờ (kết thúc):** 2026-11-30T21:25:25+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Ủa mà nó cóa cái skill AI log chưa á
```

### Output của AI

```text
Skill ghi log AI đã có sẵn từ HW04, nằm ở `eshop-sut/.claude/skills/ai-audit-log/`. Nhưng **phiên chat này hiện không được ghi**, vì 2 lý do:

1. **Hook không chạy trong phiên này.** Hook ghi prompt và output chỉ khai báo trong [eshop-sut/.claude/settings.json](eshop-sut/.claude/settings.json). Phiên này lại được mở ở thư mục cha `HW5/`, nơi không có `.claude/settings.json`, nên hook không được nạp.
2. **Vẫn trỏ về HW04.** Script mặc định ghi vào `hw04/ai-audit/` ([audit_hook.py:52](eshop-sut/.claude/skills/ai-audit-log/scripts/audit_hook.py:52)).

Transcript đầy đủ của phiên này vẫn còn trong máy, nên **không mất gì**: mọi lượt chat từ đầu tới giờ đều backfill vào log được.

**Mình đề xuất sửa như sau:**
- Thêm `"env": { "AUDIT_LOG_DIR": "hw05/ai-audit" }` vào `eshop-sut/.claude/settings.json` để log HW05 ghi riêng. Log HW04 giữ nguyên.
- Từ phiên sau, bạn **mở Claude Code ngay trong thư mục `eshop-sut`** thì hook tự chạy. Cách khác là mình tạo thêm `HW5/.claude/settings.json` trỏ hook sang script trong `eshop-sut`, nhưng mở đúng thư mục thì gọn hơn.
- Chạy `backfill` cho transcript phiên này để `hw05/ai-audit/AI_Audit_Log.md` có đủ các lượt, kể cả lượt phân tích đề và chọn WF3. Những lượt này cũng chính là bằng chứng "dẫn dắt AI từng bước" mà đề yêu cầu.

Sửa xong là mình bắt tay vào Giai đoạn 0 luôn.
```

<details><summary>Thao tác công cụ AI đã chạy (4)</summary>

- `Bash: Inspect AI audit log skill and hook settings`
- `Bash: Check audit script config and transcript location`
- `Read: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\ai-audit-log\scripts\audit_hook.py`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-11-30 21:26:46+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-30T21:26:46+07:00
- **Ngày giờ (kết thúc):** 2026-11-30T21:27:50+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Sửa và backfill đồng thời chỉnh lại hook sao cho không cần đánh số thứ tự đâu
```

### Output của AI

```text
Giờ tạo `hw05/`, thêm hook ở thư mục cha HW5 để phiên mở ở đó cũng ghi log, rồi backfill.

Hook AI log giờ tự nhận ra đang làm HW05, không cần sửa số bài nữa. Log của phiên này cũng đã được backfill đủ 10 lượt chat.

**Chỗ mình hiểu yêu cầu "không cần đánh số thứ tự":** mình hiểu là không phải sửa số bài (`hw04` thành `hw05`…) mỗi lần qua bài mới. Nếu ý bạn là bỏ số "Interaction 1, 2, 3…" trong báo cáo log thì nói mình, mình sửa thêm.

**Những gì đã thay đổi:**
- **Tự chọn thư mục bài mới nhất** ([audit_hook.py](eshop-sut/.claude/skills/ai-audit-log/scripts/audit_hook.py)): script tìm thư mục `hwNN` có số lớn nhất trong repo, hiện là `hw05`, và ghi log vào `hwNN/ai-audit/`. Tiêu đề báo cáo cũng tự đổi thành "AI Audit Log — HW05". Qua HW06 chỉ cần tạo thư mục `hw06/` là log tự chuyển sang đó.
- **Chạy được khi mở ở thư mục cha:** script giờ tự tìm gốc repo theo vị trí của chính nó. Mình cũng thêm hook vào [HW5/.claude/settings.json](.claude/settings.json), nên mở Claude Code ở `HW5/` hay ở `eshop-sut/` đều ghi log.
- **Lọc dòng rác:** lượt "[Request interrupted by user]" do app tự chèn, bạn không gõ, nên không còn bị ghi vào log.
- **Cập nhật tài liệu skill:** [SKILL.md](eshop-sut/.claude/skills/ai-audit-log/SKILL.md) đã sửa theo cách chọn thư mục mới.
- **Kết quả backfill:** đủ 10 lượt, từ lúc đọc đề tới lượt này, nằm trong [hw05/ai-audit/AI_Audit_Log.md](eshop-sut/hw05/ai-audit/AI_Audit_Log.md). Log HW04 không bị đụng tới.

**Lưu ý:** hook trong `HW5/.claude/settings.json` vừa được tạo trong phiên này nên có thể chưa chạy ngay. Nếu các lượt tiếp theo không tự ghi, cuối buổi mình chạy backfill lại một lần là đủ. Lệnh backfill chạy lại bao nhiêu lần cũng không bị trùng.
```

<details><summary>Thao tác công cụ AI đã chạy (10)</summary>

- `mcp__ccd_turn__update_plan`
- `Read: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\ai-audit-log\scripts\audit_hook.py`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\ai-audit-log\scripts\audit_hook.py`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\ai-audit-log\scripts\audit_hook.py`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\ai-audit-log\scripts\audit_hook.py`
- `mcp__ccd_turn__update_plan`
- `Bash: Add parent hooks, backfill session into hw05`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\ai-audit-log\scripts\audit_hook.py`
- `Bash: Update skill doc, re-run backfill, verify`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-11-30 21:29:17+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-30T21:29:17+07:00
- **Ngày giờ (kết thúc):** 2026-11-30T21:29:41+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Ủa bạn phải tạo một file AI-LOG mới cho hw05 đúng không và chỉnh hook làm sao cho nó không cần bảng tổng kết ở đầu và các prompt không cần đánh số thứ tự
```

### Output của AI

```text
Đúng rồi, HW05 có file log riêng là [hw05/ai-audit/AI_Audit_Log.md](eshop-sut/hw05/ai-audit/AI_Audit_Log.md), tách hẳn khỏi log của HW04 (`hw04/ai-audit/`, mình không đụng vào). Mình đã sửa hook theo 2 ý của bạn và tạo lại file log từ đầu phiên.

**Đã sửa trong hook** ([audit_hook.py](eshop-sut/.claude/skills/ai-audit-log/scripts/audit_hook.py)):
- **Bỏ bảng tổng hợp ở đầu file.** Phần đầu chỉ còn câu khai báo "I use AI tools for the following tasks." và một dòng mô tả.
- **Bỏ số thứ tự.** Tiêu đề mỗi lượt giờ là ngày giờ gửi prompt, ví dụ `## 2026-11-29 09:33:29+07:00`, thay cho "Interaction 1, 2, 3…". Danh sách thao tác công cụ cũng đổi từ đánh số sang gạch đầu dòng.
- Nội dung bắt buộc của mỗi lượt vẫn giữ nguyên: tên công cụ AI, ngày giờ, prompt nguyên văn và output của AI.

Mình cũng sửa câu hướng dẫn tương ứng trong [SKILL.md](eshop-sut/.claude/skills/ai-audit-log/SKILL.md), vì câu cũ nhắc tới bảng tổng hợp đã bỏ.

Mình đã mở file sau khi tạo lại để kiểm tra: không còn bảng hay số thứ tự. Các tiêu đề con kiểu "## 1. …" bạn có thể thấy trong file là một phần câu trả lời của AI. Chúng nằm trong khối code nên không lẫn với tiêu đề của log.
```

<details><summary>Thao tác công cụ AI đã chạy (5)</summary>

- `mcp__ccd_turn__update_plan`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\ai-audit-log\scripts\audit_hook.py`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\ai-audit-log\scripts\audit_hook.py`
- `Bash: Re-render HW05 log and verify format`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-11-30 21:35:07+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-30T21:35:07+07:00
- **Ngày giờ (kết thúc):** 2026-11-30T21:49:27+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Bắt đầu luôn
```

### Output của AI

```text
Tải JMeter đang chậm nên mình để chạy nền. Trong lúc chờ, mình dựng khung `hw05/` và cài thư viện cho backend.

Bản tải JMeter đang rất chậm (còn khoảng 10 MB), nên mình dừng nó và tải tiếp phần còn thiếu qua kết nối mới.

Tải xong rồi. Giờ mình kiểm tra checksum, giải nén và chạy thử JMeter.

JMeter 5.6.3 chạy được với Java 25. Giờ mình chạy thử một test plan nhỏ để kiểm tra file `user.properties`, file `.jtl` và HTML report.

Smoke test chạy tốt: 100/100 mẫu thành công, `.jtl` gọn khoảng 110 byte mỗi dòng, HTML report sinh đủ. Giờ mình tắt backend, khôi phục DB rồi commit giai đoạn 0.

Đã xong Giai đoạn 0: JMeter cài xong và chạy được, khung `hw05/` đã dựng, đã tạo 2 commit local (chưa push).

**Kết quả kiểm tra:**
- **JMeter 5.6.3:** tải từ trang chính thức của Apache, mã SHA-512 khớp, giải nén vào `C:\Users\Minh Thang\tools\apache-jmeter-5.6.3`. Chạy được với Java 25 có sẵn trên máy.
- **Smoke test:** chạy thử 100 request vào backend, không có lỗi nào. File `.jtl` và HTML report sinh ra đầy đủ.
- **Dung lượng `.jtl`:** khoảng 110 byte cho mỗi mẫu, tức một file 20 MB chứa được khoảng 180.000 mẫu. Như vậy giới hạn 20 MB của Moodle không còn là vấn đề.
- **Hai bug thật đã thấy khi gọi API trực tiếp:**
  - Áp mã `SAVE10` cho đơn 1.000.000đ thì giá phải trả thành **10.000.000đ**.
  - Sản phẩm id 2 có `price` trả về dạng chuỗi `"28000000"` thay vì số.

**Các file đã tạo trong `hw05/`:**
- [README.md](hw05/README.md): đã có workflow WF3, cấu trúc thư mục và bảng tự đánh giá. Phần số liệu để trống, chỉ điền khi có kết quả chạy thật.
- [tools/jmeter/user.properties](hw05/tools/jmeter/user.properties): cấu hình để `.jtl` ghi dạng CSV gọn.
- [evidence/hardware/Hardware_Spec.md](hw05/evidence/hardware/Hardware_Spec.md): bảng thông số máy, hostname `LAPTOP-M79V9ABJ`, CPU i5-11400H (6 nhân / 12 luồng), RAM 16 GB.

**Hai commit:** `289a416` là phần sửa hook AI log, `9a38241` là phần dựng khung `hw05/`.

**Việc bạn cần làm:** bấm Win+R, gõ `dxdiag`, chụp tab System (thấy rõ dòng Computer Name) và tab Display, rồi lưu vào `hw05/evidence/hardware/` với tên `dxdiag_system.png` và `dxdiag_display.png`.
```

<details><summary>Thao tác công cụ AI đã chạy (23)</summary>

- `mcp__ccd_turn__update_plan`
- `Bash: Check git state, tools folder, backend deps`
- `Bash: Download JMeter 5.6.3 from Apache and checksum`
- `mcp__ccd_turn__update_plan`
- `Bash: Create hw05 folder skeleton and install backend deps`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\tools\jmeter\user.properties`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\README.md`
- `Bash: Start backend and smoke-test key endpoints`
- `Bash: Check expected JMeter zip size`
- `PowerShell: Collect hardware and software specs`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\evidence\hardware\Hardware_Spec.md`
- `Bash: Check JMeter download progress`
- `ToolSearch: select:TaskStop`
- `TaskStop`
- `Bash: Resume JMeter download from where it stopped`
- `Bash: Verify checksum, extract, run JMeter version`
- `mcp__ccd_turn__update_plan`
- `Write: C:\Users\MINHTH~1\AppData\Local\Temp\claude\440d19128dfadbe9\16587c16-f326-45e5-84e3-b68e58798420\scratchpad\smoke.jmx`
- `Bash: Run smoke test plan with HW05 properties`
- `PowerShell: Stop backend, restore DB, show git status`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\tools\jmeter\user.properties`
- `Bash: Commit skill change and HW05 scaffold`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-11-30 21:50:59+07:00

- **Công cụ AI:** Claude Code (<synthetic>)
- **Ngày giờ (prompt):** 2026-11-30T21:50:59+07:00
- **Ngày giờ (kết thúc):** 2026-12-01T18:30:53+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Vậy bạn lên plan để hoàn thiện 100 đ cho tui chưa nếu không thì lên cho tui
```

### Output của AI

```text
No response requested.
```

<details><summary>Thao tác công cụ AI đã chạy (1)</summary>

- `mcp__ccd_turn__update_plan`

</details>

---

## 2026-12-01 18:30:55+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-01T18:30:55+07:00
- **Ngày giờ (kết thúc):** 2026-12-01T18:32:01+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Tiếp tục
```

### Output của AI

```text
Mình đã viết kế hoạch đầy đủ ra file [hw05/PLAN.md](hw05/PLAN.md) và commit local (`a01ee01`, chưa push).

**File gồm 5 phần:**
1. **Điểm số → sản phẩm phải nộp:** cho từng mục trong 6 mục chấm điểm, ghi chính xác cần nộp gì để lấy trọn điểm. Mỗi kịch bản dùng một loại report riêng: Load dùng Aggregate Report, Stress dùng Summary Report, Spike dùng View Results Tree (chỉ ghi lỗi). Phần này cũng liệt kê các tài liệu chung, thiếu cái nào là 0 điểm.
2. **Ràng buộc phải nhớ:** quy tắc đặt tên, `.jtl` nộp đầy đủ, giới hạn 20 file × 20 MB, không dựa vào link online, hostname, yêu cầu video, commit cho từng bước, peer review.
3. **12 giai đoạn có checklist:** đánh dấu 🤖 cho việc AI làm và bạn duyệt, 🙋 cho việc chỉ bạn làm được. Mỗi giai đoạn có sẵn tên commit.
   - Kế hoạch có thêm 2 giai đoạn so với bản trong chat: **GĐ 10 làm bản k6 để lấy điểm bonus** và **GĐ 11 peer review**.
   - Thông số dự kiến cho từng kịch bản đã ghi sẵn, nhưng số cuối cùng sẽ chốt sau khi review và chạy thử.
4. **Bảng việc chỉ bạn làm được:** chụp dxdiag, quay video ≥ 6 phút, duyệt và đăng Issue, quay video demo skill, peer review, viết lại AI Critique, nộp bài.
5. **Rủi ro và cách xử lý:** JMeter và SUT tranh CPU vì chạy chung máy, coupon hết lượt dùng, `.jtl` quá 20 MB, lockout làm hỏng các lần chạy sau, database bị thay đổi sau khi chạy.

GĐ 0 đã đánh dấu xong, chỉ còn thiếu ảnh dxdiag do bạn chụp.
```

<details><summary>Thao tác công cụ AI đã chạy (5)</summary>

- `mcp__ccd_turn__update_plan`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\PLAN.md`
- `mcp__ccd_turn__update_plan`
- `Bash: Commit the HW05 plan`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-12-01 18:37:49+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-01T18:37:49+07:00
- **Ngày giờ (kết thúc):** 2026-12-01T18:40:51+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Sang GĐ 1
```

### Output của AI

```text
Đã chốt đủ payload từ code, spec API và frontend. Giờ mình viết `scope.md` và sinh dữ liệu CSV.

Dữ liệu đã sinh xong. Giờ mình viết script xem và reset trạng thái khóa tài khoản.

Đã xong GĐ 1: phạm vi, dữ liệu CSV và các script hỗ trợ đều có. Mình đã chạy thử cả luồng WF3 trên DB sạch, mọi bước trả về đúng như mong đợi. Đã commit local `ec67e97`, chưa push.

**Các file đã tạo trong `hw05/`:**
- [scope.md](hw05/scope.md):
  - Luồng 10 bước, mỗi bước ghi nhóm endpoint, FR và dữ liệu vào/ra.
  - Giải thích vì sao luồng phủ đủ 3 nhóm endpoint.
  - Bảng so với bản đề xuất của nhóm: bước "sửa/xóa món" được thay bằng `GET /api/cart` vì không có API sửa hay xóa.
  - 9 đặc tính của SUT ảnh hưởng tới thiết kế test.
- **Dữ liệu CSV** trong [data/](hw05/data/README.md):
  - 1000 user mua hàng và 20 tài khoản chỉ dùng để thử đăng nhập sai.
  - Từ khóa tìm kiếm (có tiếng Việt và một từ khóa không có kết quả), cặp sản phẩm cho giỏ hàng, địa chỉ giao hàng.
  - Danh sách coupon có cột kết quả kỳ vọng.
  - Sinh lại được bằng [gen_data.py](hw05/scripts/gen_data.py).
- [sut_state.js](hw05/scripts/sut_state.js): xem số user, số tài khoản bị khóa, số đơn hàng, và reset khóa tài khoản giữa các lần chạy Stress/Spike.
- [flow_check.js](hw05/scripts/flow_check.js): chạy thử cả luồng với dữ liệu CSV trước mỗi lần chạy tải. Kết quả lưu ở [flow_check_2026-12-01.txt](hw05/evidence/flow_check_2026-12-01.txt).

**Lần chạy thử xác nhận 4 điểm:**
- **Lockout đến sớm hơn đặc tả:** lần sai thứ 2 đã khóa tài khoản, nên lần thử thứ 3 bị trả 403. Đặc tả là khóa sau 3 lần sai. Mình đã sửa lại câu mô tả trong `scope.md` cho đúng.
- **`SAVE10` tính sai:** giỏ 62.000.000đ thành **620.000.000đ** sau khi áp mã.
- **Giới hạn lượt dùng coupon hoạt động:** dùng `SAVE10` lần thứ 2 bị trả 400 "đã đạt giới hạn".
- **`price` trả dạng chuỗi** với sản phẩm id chẵn (2 và 4).

**Một điều chỉnh so với kế hoạch:** mình bỏ trường hợp "đơn chưa đủ giá trị tối thiểu" khỏi CSV. Mọi sản phẩm đều từ 4.000.000đ trở lên, nên luồng mua thật không thể tạo ra đơn dưới mức tối thiểu của coupon.

Hook AI log giờ đã tự ghi các lượt mới vào `hw05/ai-audit/`.
```

<details><summary>Thao tác công cụ AI đã chạy (21)</summary>

- `mcp__ccd_turn__update_plan`
- `Bash: Read cart shape, checkout payload, orders schema, auth`
- `Bash: Check who uses cart API and spec`
- `Bash: Read cart/checkout/coupon API spec`
- `mcp__ccd_turn__update_plan`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\scope.md`
- `mcp__ccd_turn__update_plan`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\scripts\gen_data.py`
- `Bash: Generate CSV data files and preview`
- `mcp__ccd_turn__update_plan`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\scripts\sut_state.js`
- `mcp__ccd_turn__update_plan`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\scripts\flow_check.js`
- `Bash: Start backend, run flow check and state script`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\scope.md`
- `PowerShell: Re-run flow check on clean DB and save evidence`
- `mcp__ccd_turn__update_plan`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\data\README.md`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\PLAN.md`
- `Bash: Commit GĐ1 scope, data and scripts`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-12-01 18:45:37+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-01T18:45:37+07:00
- **Ngày giờ (kết thúc):** 2026-12-01T18:46:06+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Giờ tui muốn đổi kế hoạch tui muốn bạn tạo skill trước rồi dùng skill đó để hoàn thành được không, ban nghĩ sao và tui nên tạo skill ở mục nào và làm gì á
```

### Output của AI

````text
Mình thấy làm skill trước là hợp lý, và nó có lợi cho điểm. Có 3 điều kiện cần giữ để không bị trừ điểm.

## Vì sao nên làm skill trước

- **Mục Agent Skill (10đ) chắc điểm hơn.** Skill được dùng thật để làm cả bài, nên lúc quay video demo sẽ có lịch sử sử dụng thật, không phải làm cho có ở cuối.
- **Bài làm đồng bộ hơn.** Cả 3 kịch bản (Load, Stress, Spike) và lần soak đều chạy theo cùng một quy trình, cùng script, cùng cách đặt tên file.
- **Đúng tinh thần HW04.** Ở HW04 bạn đã làm theo hướng này với skill `playwright-feature-automation`, kể cả việc skill "học" thêm quy tắc sau mỗi lần dùng. TA đã quen với cách làm đó.

## 3 điều kiện để không bị trừ điểm

1. **Skill phải dừng lại ở từng bước, không làm hết một lèo.** Đề yêu cầu dẫn AI từng bước và có human review. Vì vậy skill phải chia thành các bước có điểm dừng: thiết kế → **dừng để bạn duyệt** → chạy → **dừng để bạn duyệt** → phân tích. Bản nháp AI sinh ra vẫn phải được lưu vào `ai-draft/` trước khi sửa.
2. **Video demo skill nên dùng một nhóm endpoint khác WF3.** Đề muốn chứng minh skill dùng lại được cho endpoint mới, ví dụ category hoặc quản lý sản phẩm (admin). Nhóm endpoint này nhớ hỏi nhóm trước để tránh trùng.
3. **Skill phải được cập nhật sau mỗi lần dùng.** Lỗi nào phát hiện khi chạy WF3 thì thêm vào checklist của skill, và ghi lại trong commit. Đây là bằng chứng tốt cho mức Collaborate (G9.4).

## Đặt skill ở đâu

- **Bản dùng thật:** `eshop-sut/.claude/skills/jmeter-perf-testing/`, cùng chỗ với `ai-audit-log`, để Claude Code tự nhận ra skill.
- **Bản nộp:** cuối bài chép sang `hw05/skills/jmeter-perf-testing/`, giống cách HW04 đã làm với `hw04/skills/`.

## Skill gồm những gì

```
jmeter-perf-testing/
├── SKILL.md                  quy trình 6 bước, mỗi bước có điểm dừng để duyệt
├── scripts/
│   ├── gen_data.py           sinh CSV (tổng quát hóa từ script của GĐ 1)
│   ├── build_jmx.py          sinh .jmx từ file mô tả luồng + tham số kịch bản
│   ├── flow_check.js         chạy thử luồng một user trước khi chạy tải
│   ├── sut_state.js          xem / reset lockout
│   ├── run_scenario.ps1      khởi động lại backend, chạy JMeter non-GUI, ghi CPU/RAM
│   │                         của process node mỗi giây ra CSV, đặt tên file đúng quy tắc
│   └── jtl_stats.py          tính p50/p90/p95/p99, error %, RPS theo label và theo giây
├── templates/                khung Thread Group, listener, assertion, mẫu báo cáo
└── references/
    ├── ai-pitfalls.md        checklist lỗi AI hay mắc (lockout, coupon, think-time…)
    └── scenario-profiles.md  hình dạng tải cho Load / Stress / Spike / Soak
```

Các file của GĐ 1 (`gen_data.py`, `flow_check.js`, `sut_state.js`, `scope.md`) không bỏ đi. Chúng sẽ được tổng quát hóa thành script của skill, còn `scope.md` trở thành kết quả bước 1 của skill khi chạy cho WF3.

Riêng script ghi CPU/RAM của process `node` theo từng giây là điểm cộng lớn: soak test sẽ có số liệu RAM đỉnh thật, không chỉ dựa vào ảnh chụp Task Manager.

## Kế hoạch sau khi đổi

| GĐ | Việc |
|---|---|
| 0–1 | ✅ Đã xong |
| **2 (mới)** | Xây skill: SKILL.md + scripts + checklist; thử nhanh trên WF3 |
| 3 | Dùng skill cho WF3: thiết kế → bạn duyệt → sinh 3 file `.jmx` |
| 4–5 | Dùng skill chạy Load / Stress / Spike / Soak (bạn quay video) |
| 6 | Bug report |
| 7 | Task 2: phân tích bằng skill (`jtl_stats.py`) + săn lỗi AI |
| 8 | Task 3: đề xuất CI |
| 9 | Demo skill trên một nhóm endpoint khác + quay video |
| 10–12 | k6 bonus, peer review, báo cáo và đóng gói |

Nếu bạn đồng ý, mình cập nhật `PLAN.md` theo bảng trên rồi bắt đầu xây skill luôn nhé?
````

---

## 2026-12-01 18:47:26+07:00

- **Công cụ AI:** Claude Code
- **Ngày giờ (prompt):** 2026-12-01T18:47:26+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Ok cập nhật PLAN cho tui
```

### Output của AI

_Chưa có output (lượt đang chạy hoặc bị ngắt)._

---

## 2026-12-01 18:47:35+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-01T18:47:35+07:00
- **Ngày giờ (kết thúc):** 2026-12-01T18:50:04+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Ok cập nhật PLAN rồi xây skill luôn
```

### Output của AI

```text
Mình viết lại phần giai đoạn trong PLAN theo hướng làm skill trước.

PLAN đã cập nhật và commit. Giờ mình viết phần lõi của skill: `build_jmx.py` sinh `.jmx` từ file mô tả luồng và hồ sơ tải.
```

<details><summary>Thao tác công cụ AI đã chạy (6)</summary>

- `mcp__ccd_turn__update_plan`
- `Read: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\PLAN.md`
- `Read: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\PLAN.md`
- `Bash: Rewrite PLAN phases for skill-first approach`
- `Bash: Commit updated plan`
- `mcp__ccd_turn__update_plan`

</details>

---

## 2026-12-01 18:50:36+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-01T18:50:36+07:00
- **Ngày giờ (kết thúc):** 2026-12-01T19:15:30+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Bạn có thể dựa vào slide EN.Performance & Stress Testing AI-First (Redesigned).pdf để sinh cho đúng với lý thuyết tui học hơn
```

### Output của AI

```text
Mình đã đọc xong slide. Còn bảng cấu hình ở slide 7 bị vỡ chữ khi trích, nên mình chuyển trang đó thành ảnh để đọc cho chính xác.

Giờ mình tạo các profile mặc định theo slide và một spec ví dụ để chạy thử builder.

JMeter 5.6.3 dùng một bản Groovy chưa chạy được trên Java 25 (lỗi "class file major version 69"). Mình kiểm tra xem máy có sẵn JDK cũ hơn không.

Giờ là script ghi CPU/RAM của process backend và JMeter theo từng giây.

Giờ là `run_scenario.ps1`, chạy trọn một kịch bản bằng một lệnh.

Lần chạy lâu hơn dự kiến (lẽ ra khoảng 90 giây), nên mình xem log để biết nó đang kẹt ở đâu.

Phân tích chia đúng các chặng: ở chặng 40 VU throughput đạt 39 req/s, đúng với 40 VU có think-time khoảng 1 giây. Mình xem nhanh biểu đồ.

Giờ là các tài liệu tham chiếu: bảng đối chiếu slide ↔ skill, định dạng spec, hình dạng tải, checklist lỗi AI, prompt mẫu và các template.

If Controller chạy đúng: bước 04 có chạy, bước 05 bị bỏ qua. Riêng bước 06 vẫn fail dù trả đúng 400, nên mình xem thông điệp lỗi.

Mình đã cập nhật PLAN và xây xong skill `jmeter-perf-testing`, bám theo slide môn học. Skill đã được tự kiểm tra trên EShop và mọi tính năng đều chạy đúng. Đã commit local (`6339552` cho PLAN, `0be4777` cho skill), chưa push.

## Skill bám slide ở những điểm nào

- **Quy trình theo đúng vòng lặp Model → Script → Baseline → Run → Analyze → Tune** (slide 17).
  - Có 3 điểm dừng 🛑 để bạn duyệt: sau bước mô hình hóa, sau bước thiết kế test plan, và sau bước phân tích.
  - Nhờ vậy vẫn đúng yêu cầu "dẫn AI từng bước" và có human review.
- **Hồ sơ tải viết dạng `stages` giống ví dụ k6 trong slide** (slide 7–8, 11–13):

  | Kịch bản | Hình dạng |
  |---|---|
  | Load | ramp → hold → ramp-down |
  | Stress | tăng bậc thang vượt đỉnh, rồi hạ về mức thường để đo hồi phục |
  | Spike | từ mức nền nhảy vọt trong 10 s, giữ 1 phút, rồi về lại mức nền |
  | Soak | giữ tải vừa phải để đo độ trôi |

  JMeter thuần không có ramp-down, nên builder xấp xỉ đường cong bằng nhiều Thread Group. Không cần cài plugin.
- **Số liệu là percentile, không phải trung bình** (slide 15, 43).
  - SLO được đo trên chặng hold, nên đã loại phần warm-up.
  - Stress có bảng response time theo mức tải kèm điểm knee.
  - Spike có thời gian hồi phục; Soak có độ dốc p95 và RAM theo thời gian.
- **SLI/SLO dùng làm gate:** `jtl_stats.py --gate` trả mã lỗi khi vi phạm SLO (slide 21, 23). Phần này dùng lại được cho Task 3.
- **Đối chiếu với tài nguyên:** CPU/RAM của backend và JMeter được ghi theo từng giây (slide 16).

Bảng đối chiếu đầy đủ giữa slide và skill nằm ở [theory-map.md](.claude/skills/jmeter-perf-testing/references/theory-map.md).

## Nội dung skill

Thư mục: [.claude/skills/jmeter-perf-testing/](.claude/skills/jmeter-perf-testing/SKILL.md)

- **5 script:**
  - `build_jmx.py`: sinh `.jmx` từ file spec luồng và hồ sơ tải.
  - `run_scenario.ps1`: chạy trọn một kịch bản bằng một lệnh và giữ mọi bằng chứng.
  - `monitor_process.ps1`: ghi CPU/RAM theo giây.
  - `jtl_stats.py`: tính số liệu gốc từ `.jtl` và vẽ biểu đồ.
  - `sut_state.js`: xem và reset khóa tài khoản.
- **5 hồ sơ tải mẫu:** smoke, load, stress, spike, soak.
- **Tài liệu tham chiếu:**
  - Checklist lỗi AI hay mắc gồm 30 mục, chia 4 nhóm: đặc tính SUT, thiết kế test plan, đọc kết quả, môi trường chạy.
  - 6 prompt mẫu để dẫn AI từng bước.
  - Template cho review test plan và review phân tích của AI.

## Kết quả tự kiểm tra

Chi tiết ở [SELFTEST.md](.claude/skills/jmeter-perf-testing/examples/SELFTEST.md):
- Chạy trọn quy trình với một spike thu nhỏ: 1.232 mẫu, 0 lỗi, sinh đủ `.jtl`, HTML report, file CPU/RAM, báo cáo phân tích và biểu đồ.
- Assertion bắt được bug thật của SUT: `price` của sản phẩm id chẵn trả về dạng chuỗi.

**6 lỗi phát hiện trong lúc tự kiểm tra, đã sửa và ghi vào checklist:**
- **JMeter không chạy được trên Java 25:** Groovy đi kèm JMeter 5.6.3 không biên dịch được trên Java 25. Script giờ tự dùng JRE 8 có sẵn trên máy bạn.
- **Script bị treo:** PowerShell coi stderr của `java -version` là lỗi, khiến monitor chạy mãi; backend khởi động từ script giữ pipe của shell.
- **Stress hạ về 0 VU:** như vậy không đo được hồi phục, nên đã đổi sang hạ về mức thường rồi giữ.
- **File JSON có BOM:** PowerShell 5.1 ghi BOM, script không đọc được.
- **`.jtl` thiếu cấu hình gọn:** file có thêm cột URL và dataType vì chưa nạp file cấu hình.
```

<details><summary>Thao tác công cụ AI đã chạy (61)</summary>

- `Glob: **/*Performance*Stress*.pdf`
- `Bash: Check PDF page count and tools`
- `Bash: Extract slide text to scratchpad`
- `Read: C:\Users\MINHTH~1\AppData\Local\Temp\claude\440d19128dfadbe9\16587c16-f326-45e5-84e3-b68e58798420\scratchpad\slides.txt`
- `Read: D:\HCMUS\Nam_4\Testing\HW\HW5\EN.Performance & Stress Testing AI-First (Redesigned).pdf`
- `Bash: Render slide 7 to PNG`
- `Bash: Extract slide 7 in raw reading order`
- `Write: C:\Users\Minh Thang\.claude\projects\D--HCMUS-Nam-4-Testing-HW-HW5\memory\course-perf-slides.md`
- `Bash: Index memory; check matplotlib availability`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\scripts\build_jmx.py`
- `Bash: Create default load-shape profiles from slides`
- `Bash: Create example spec and build all profiles`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\scripts\build_jmx.py`
- `Bash: Build example plans for all profiles`
- `Bash: Fix stress profile; run example smoke in JMeter`
- `Bash: Look for other installed JDKs and Groovy version`
- `Bash: Rerun example smoke with Java 8`
- `Bash: Rerun smoke with JRE 8 first on PATH`
- `mcp__ccd_turn__update_plan`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\scripts\jtl_stats.py`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\scripts\monitor_process.ps1`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\scripts\run_scenario.ps1`
- `Bash: Fix PowerShell $args name; add sut_state to skill`
- `mcp__ccd_turn__update_plan`
- `PowerShell: Run mini spike scenario end to end via skill`
- `Bash: Inspect hanging run output and logs`
- `PowerShell: List running java/cmd/powershell/node processes`
- `TaskStop`
- `PowerShell: Stop orphaned monitor process`
- `Read: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\scripts\run_scenario.ps1`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\scripts\run_scenario.ps1`
- `PowerShell: Rerun mini spike scenario end to end`
- `Bash: Inspect run log of second attempt`
- `TaskStop`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\scripts\run_scenario.ps1`
- `Bash: Show generated analysis report`
- `Read: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\.skilltest\results\analysis\example_mini_spike_timeline.png`
- `mcp__ccd_turn__update_plan`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\SKILL.md`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\references\theory-map.md`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\references\spec-format.md`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\references\scenario-profiles.md`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\references\ai-pitfalls.md`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\references\prompts.md`
- `Bash: Write review templates; list skill tree`
- `Bash: Build feature-coverage test plan`
- `PowerShell: Run feature plan and show per-sample results`
- `PowerShell: Rerun feature plan with continue-on-error`
- `Bash: Accept BOM in JSON loaders`
- `PowerShell: Rebuild and rerun feature plan`
- `Bash: Show coupon assertion failure message`
- `Bash: Bundle jtl properties in skill; repair test spec`
- `Read: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\scripts\run_scenario.ps1`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\scripts\run_scenario.ps1`
- `PowerShell: Rerun feature plan with default properties`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\examples\SELFTEST.md`
- `Bash: Add environment pitfalls and doc links`
- `PowerShell: Stop backend, restore DB, remove test scratch`
- `mcp__ccd_turn__update_plan`
- `Bash: Update PLAN and commit the skill`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-12-01 19:18:21+07:00

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-12-01T19:18:21+07:00
- **Ngày giờ (kết thúc):** 2026-12-01T19:18:39+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Tóm tắt nội dụng skill cho tui
```

### Output của AI

```text
Skill `jmeter-perf-testing` là một quy trình kiểm thử hiệu năng bằng JMeter, đi theo đúng vòng lặp trong slide môn học: **Model → Script → Baseline → Run → Analyze → Tune**. Phân công là: AI soạn nháp, tính toán và giải thích; **bạn đặt SLO, duyệt và đưa ra kết luận**.

## 7 bước

| Bước | Làm gì | Kết quả |
|---|---|---|
| 1. **Model** 🛑 | Đọc code backend, xếp request vào nhóm auth / read / transactional, liệt kê đặc tính SUT có thể làm sai lệch test, mô hình tải (tỉ lệ bước, think-time), đặt SLO | `scope.md` |
| 2. **Dữ liệu** | Sinh CSV có seed cố định, nhiều user, có cột kết quả kỳ vọng | `data/*.csv` |
| 3. **Spec + hồ sơ tải** 🛑 | AI soạn spec luồng (JSON) và hồ sơ Load/Stress/Spike/Soak; lưu bản nháp gốc; review theo checklist | `ai-draft/`, `design/`, `review/` |
| 4. **Sinh test plan + smoke** | `build_jmx.py` sinh `.jmx`, mỗi kịch bản một loại listener; chạy 1 VU để chắc mọi bước pass | `test-plans/*.jmx` |
| 5. **Chạy** | `run_scenario.ps1` chạy trọn một kịch bản; bạn quay màn hình JMeter cùng Task Manager | `.jtl`, HTML, CPU/RAM, phân tích |
| 6. **Analyze** 🛑 | Đưa `.jtl` cho AI phân tích, rồi đối chiếu từng con số với `jtl_stats.py`; phân loại đề xuất tối ưu là feasible hay hallucinated | bảng review phân tích |
| 7. **Tune + học thêm** | Ghi bài học mới vào checklist | `ai-pitfalls.md` |

🛑 = điểm dừng để bạn duyệt trước khi đi tiếp.

## 4 quy tắc cứng

- Bản nháp của AI phải được lưu nguyên văn trước khi sửa.
- **Không bịa số liệu**: mọi con số phải lấy từ `.jtl`, file monitor, hoặc file thống kê của HTML report.
- Không cắt bớt file `.jtl`.
- Đánh giá SLO bằng **percentile trên chặng giữ tải ổn định**, không dùng giá trị trung bình của cả lần chạy.

## Script

- **`build_jmx.py`:** ghép file spec luồng với hồ sơ tải để sinh `.jmx`, không cần plugin. File sinh ra có sẵn setUp đăng ký user, đọc CSV, trích token, assertion nghiệp vụ, think-time và rẽ nhánh theo điều kiện hoặc theo tỉ lệ. Script còn cảnh báo các lỗi thiết kế hay gặp.
- **`run_scenario.ps1`:** chạy trọn một kịch bản bằng một lệnh. Script khởi động lại backend để DB sạch, ghi trạng thái SUT trước và sau, bật ghi CPU/RAM, chạy JMeter non-GUI, xuất `.jtl` và HTML report, rồi gọi phân tích. Script cũng tự chọn Java 8–21, vì JMeter 5.6.3 không chạy được trên Java 25.
- **`jtl_stats.py`:** tính số liệu gốc từ `.jtl`. Theo từng request và từng chặng tải, script tính p50/p90/p95/p99 và error %. Ngoài ra script kiểm tra SLO (có chế độ gate cho CI), tìm knee cho Stress, đo thời gian hồi phục cho Spike, đo độ trôi cho Soak, và vẽ biểu đồ.
- **`monitor_process.ps1`:** ghi CPU/RAM của backend và JMeter theo từng giây.
- **`sut_state.js`:** xem và reset khóa tài khoản giữa các lần chạy.

## Hồ sơ tải mẫu (theo slide)

| Kịch bản | Hình dạng | Listener |
|---|---|---|
| Load | ramp 2 phút → giữ 5 phút → hạ 2 phút | Aggregate Report |
| Stress | tăng bậc thang 50 → 400 VU → hạ về 50 VU để xem hồi phục | Summary Report |
| Spike | 10 VU → 200 VU trong 10 s → giữ 1 phút → về 10 VU | View Results Tree |
| Soak | khoảng 70% knee, giữ 12 phút | Aggregate Report |
| Smoke | 1 VU × 1 vòng | — |

Các con số này chỉ là mẫu. Khi làm WF3, bạn sẽ chỉnh lại và ghi lý do vào từng hồ sơ.

## Tài liệu đi kèm

- **`theory-map.md`:** bảng đối chiếu từng slide với phần tương ứng trong skill.
- **`ai-pitfalls.md`:** checklist 30 lỗi AI hay mắc, chia 4 nhóm: đặc tính SUT, thiết kế test plan, đọc kết quả, môi trường chạy.
- **`prompts.md`:** 6 prompt mẫu để dẫn AI từng bước.
- **`spec-format.md`, `scenario-profiles.md`:** cách viết file spec luồng và cách chọn con số cho hồ sơ tải.
- **2 template review:** một cho review test plan, một cho review phân tích của AI.
- **`SELFTEST.md`:** kết quả tự kiểm tra skill trên EShop (mọi tính năng đều đạt).

Skill nằm ở `.claude/skills/jmeter-perf-testing/`. Cuối bài sẽ chép sang `hw05/skills/` để nộp.
```

---

## 2026-12-01 19:19:37+07:00

- **Công cụ AI:** Claude Code (claude-sonnet-5-5)
- **Ngày giờ (prompt):** 2026-12-01T19:19:37+07:00
- **Ngày giờ (kết thúc):** 2026-12-01T19:25:45+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Sang GĐ 3
```

### Output của AI

```text
Bước 1 của skill (Model) còn thiếu phần mô hình workload và SLO, nên mình bổ sung vào `scope.md` trước.

Giờ mình soạn bản nháp đầu tiên của spec và các hồ sơ tải, lưu nguyên vào `ai-draft/` trước khi kiểm tra.

Dữ liệu đã sinh lại (10.000 user và 300 tài khoản thử đăng nhập sai). Mình kiểm tra dòng cảnh báo mới thêm vào script vì Python báo một escape lạ.

GĐ 3 xong, và hiện đang dừng chờ bạn duyệt 4 câu hỏi trước khi chạy tải. Đã commit local `8748b22`, chưa push.

## Đã làm
- **Bước MODEL:** [scope.md](hw05/scope.md) mục 5 có mô hình workload và SLI/SLO. Các giả định là 100 VU kỳ vọng, think-time 1–3 s, p95 < 2000 ms, lỗi < 1%.
- **Bản nháp của AI** nằm nguyên văn trong [ai-draft/](hw05/ai-draft/wf3.spec.ai-draft.json): spec luồng 12 bước và 4 hồ sơ tải. Bản đã duyệt nằm ở [design/](hw05/design/).
- **4 test plan** trong [test-plans/](hw05/test-plans/): `23120354_Load_20261201.jmx`, `_Stress_`, `_Spike_`, `_Soak_`. Load dùng Aggregate Report, Stress dùng Summary Report, Spike dùng View Results Tree.
- **Functional smoke** trên dữ liệu mới: 60 vòng chạy trọn luồng, 0 lỗi. Kết quả nằm ở [results/smoke/](hw05/results/smoke/).

## 5 vấn đề review tìm thấy ([AI_TestPlan_Review.md](hw05/review/AI_TestPlan_Review.md))
1. **Pool user quá nhỏ.** Mỗi mã coupon chỉ dùng được 1–2 lần cho mỗi user, và mỗi vòng mất khoảng 24 giây. Stress sẽ chạy khoảng 9.600 vòng, nên 1.000 user làm lượng ghi vào DB giảm dần theo thời gian. Mình tăng lên 10.000 user.
2. **Tài khoản thử đăng nhập sai quá ít.** Do lỗi lockout của SUT, mỗi tài khoản chỉ cho 2 lượt 401 rồi bị khóa, sau đó chỉ trả 403 mà không ghi DB. Mình tăng từ 20 lên 300 tài khoản.
3. **Các con số VU của Stress, Spike, Soak mới là tạm thời.** Với think-time 1–3 s, 800 VU chỉ tạo khoảng 400 req/s nên backend có thể không gãy. Mình giữ số và ghi cách xử lý vào từng hồ sơ.
4. **Bản nháp ghi sai ngày** (12-02 thay vì 12-01). Bản nháp giữ nguyên, bản đã duyệt đã sửa.
5. **Lỗi của chính mình khi kiểm tra:** build `.jmx` ra chỗ khác rồi chuyển file làm đường dẫn CSV sai. Lúc đó JMeter vẫn trả exit 0 nhưng `.jtl` rỗng. Skill giờ báo lỗi khi `.jtl` rỗng.

## 4 câu hỏi cần bạn quyết
1. Mức tải **100 VU** và SLO **p95 < 2000 ms, lỗi < 1%** có chấp nhận không?
2. Bug chức năng (`SAVE10` tính sai, `price` kiểu chuỗi) **không tính vào error rate**, chỉ ghi ở báo cáo bug. Bạn có đồng ý không?
3. Plan Soak dùng thêm listener thứ tư (Response Time Graph) vì đề chỉ bắt buộc 3 listener khác nhau cho Load/Stress/Spike. Bạn có đồng ý không?
4. File `.jtl` của Stress ước tính khoảng 13–14 MB, sát giới hạn 20 MB mỗi file của Moodle. Nếu vượt thì nén split-zip, không cắt dòng. Bạn có đồng ý không?

Phần review còn ghi những gì AI làm đúng, để bạn đối chiếu. Vì có thể bị gọi oral defense, bạn nên đọc file review và tự kiểm tra lại vài điểm trước khi xác nhận.

## Tiếp theo
GĐ 4 sẽ chạy Load baseline trước (khoảng 9 phút). Bạn cần mở sẵn phần mềm quay màn hình, JMeter và Task Manager cùng khung hình để thuyết minh bằng tiếng Việt.
```

<details><summary>Thao tác công cụ AI đã chạy (20)</summary>

- `mcp__ccd_turn__update_plan`
- `Edit: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\.claude\skills\jmeter-perf-testing\scripts\build_jmx.py`
- `Bash: Add profile think-time override; document it`
- `Bash: Add workload model and SLO section to scope.md`
- `mcp__ccd_turn__update_plan`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\ai-draft\wf3.spec.ai-draft.json`
- `Bash: Save AI draft, copy to design, lint and build functional plan`
- `PowerShell: Run functional smoke of drafted WF3 plan`
- `Bash: Inspect smoke run log and outputs`
- `Bash: Find why no samples were produced`
- `PowerShell: Rebuild in place and rerun functional smoke`
- `Bash: Check setup speed, HTML filter, coupon code mix`
- `Bash: Add empty-jtl guard, pitfall D3, enlarge user pools`
- `Bash: Check the inserted guard line`
- `mcp__ccd_turn__update_plan`
- `Bash: Annotate profiles; build 4 named plans and functional plan`
- `PowerShell: Rerun functional smoke on enlarged data`
- `Write: D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut\hw05\review\AI_TestPlan_Review.md`
- `Bash: Fix spec date, update docs, commit GĐ3`
- `mcp__ccd_turn__wrap_up`

</details>

---

## 2026-12-01 19:30:14+07:00

- **Công cụ AI:** Claude Code
- **Ngày giờ (prompt):** 2026-12-01T19:30:14+07:00
- **Session:** `16587c16-f326-45e5-84e3-b68e58798420`

### Prompt

```text
Duyệt cả 4
```

### Output của AI

_Chưa có output (lượt đang chạy hoặc bị ngắt)._
