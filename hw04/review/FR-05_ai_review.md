# FR-05: Review script do AI sinh

- **Bản AI sinh nguyên gốc:** [`ai-draft-fr05/`](ai-draft-fr05/) (spec, Page Object, dữ liệu JSON, helper DB, chép lại ngay sau khi sinh, trước khi chạy).
- **Bản sau review:** `automation/tests/fr05-product-search.spec.ts` và các file liên quan.
- **Công cụ AI:** Claude Code (claude-opus-5-5). Toàn bộ prompt/output nằm trong `ai-audit/AI_Audit_Log.md`.

> Mục 1 là những lỗi phát hiện được khi **chạy** bản nháp và đọc kết quả (AI tự review dưới sự giám sát của sinh viên).
> Mục 3 dành cho **sinh viên** ghi thêm những gì tự phát hiện khi đọc code. Đề yêu cầu sinh viên chịu trách nhiệm cuối cùng.

## 1. Lỗi trong bản AI sinh và cách sửa

| # | Nhóm lỗi (theo đề) | Bản AI sinh | Hậu quả khi chạy | Cách sửa | Vì sao AI sinh sai |
|---|---|---|---|---|---|
| 1 | Wait không ổn định / timeout | `expectCardsWellFormed` dùng `expect.soft(locator).toHaveAttribute/toHaveText` cho alt và giá. Mỗi lệnh **retry 7 s** khi giá trị sai. | TC-FR05-01 chạm timeout 30 s (5 alt + 5 giá × 7 s). Kiểm tra `<h1>` ở cuối test **không bao giờ chạy**; báo cáo ghi "Test timeout" thay vì lỗi thật. BVA-FR05-06 mất 29,6 s, suýt timeout. | Đọc giá trị một lần sau khi danh sách đã render (`getAttribute`, `textContent`) rồi so sánh **không retry** bằng `expect.soft(value)`. TC-FR05-01 còn 9,4 s và báo đủ 12 lỗi (loading, 5 alt, 5 giá, `<h1>`). | AI chọn mẫu "web-first assertion có retry" là best practice cho phần tử **đang thay đổi**, nhưng áp dụng máy móc cho dữ liệu **tĩnh** đã render xong. Prompt không nói trước rằng nhiều assertion sẽ fail do bug thật, nên AI tối ưu cho trường hợp pass. |
| 2 | Wait không ổn định | Kiểm tra ảnh tải được bằng `expect.soft.poll(() => naturalWidth)`. | Poll lặp lại đến hết timeout khi ảnh lỗi; kết quả phụ thuộc thời điểm ảnh từ `placehold.co` tải xong. | Chờ đúng sự kiện `load` / `error` của ảnh trong `evaluate`, trả `naturalWidth` hoặc 0. | Mô hình chọn cách "an toàn" chung chung (poll) thay vì cơ chế đặc thù của thẻ `<img>`. |
| 3 | Assertion yếu (có thể pass/fail do tình cờ) | Test loading chặn request bằng glob `**/api/products*` nhưng **không kiểm tra** route có thật sự bắt được request hay không. | Nếu pattern không khớp (ví dụ query string `?search=`), request không bị làm chậm, test vẫn fail "R5: không có loading", tức là fail đúng nhưng vì lý do sai. | Chuyển sang predicate `url.pathname === '/api/products'`, đếm số request bị làm chậm và `expect(delayed).toBeGreaterThan(0)`. | AI không tự kiểm chứng điều kiện tiên quyết (precondition) của test; chỉ viết assertion cho kết quả mong đợi. |

| 4 | Đặc thù trình duyệt / thiếu tính độc lập giữa các test | Đọc `response.json()` và kỳ vọng `status() === 200` cho mọi request API. | Chỉ trên **Firefox**: Firefox stable (BiDi) giữ HTTP cache giữa các test, backend trả `304 Not Modified` không có body. BVA-FR05-02/03 (pass trên Chromium) **fail** trên Firefox với lỗi `Response body is unavailable`. | Thêm fixture tự động `freshApi` trong `fixtures/base.ts`: bỏ header `If-None-Match` / `If-Modified-Since` cho mọi request `/api/*`. Route riêng trong test gọi `route.fallback()` để đi qua fixture này. | Bản nháp chỉ được chạy thử trên Chromium (mỗi context có cache riêng). AI không lường trước khác biệt về cache giữa các trình duyệt, vì cấu hình Firefox qua channel `moz-firefox` là đặc thù của máy này. |
| 5 | Selector/thao tác dễ vỡ gây **pass sai** | `searchInput.fill(query)` để nhập từ khóa. | Chỉ trên **Firefox**: `fill()` gán value nhưng không kích hoạt `onChange` của React, nên app tìm với từ khóa **rỗng**. TC-FR05-09 (`o'`) **pass sai** vì `o'` chưa từng được gửi lên server; TC-FR05-02 pass "ăn may" vì tìm rỗng cũng trả về iPhone. Phát hiện được nhờ so sánh kết quả 3 trình duyệt (chỉ Firefox pass TC-FR05-09). | `typeQuery()`: `fill()` mọi ký tự trừ ký tự cuối, rồi gõ phím thật ký tự cuối (`pressSequentially`) để React đọc lại cả value. Thêm **kiểm tra điều kiện tiên quyết** trong `search()`: từ khóa trong request phải đúng bằng từ khóa đã nhập, sai thì test fail rõ ràng thay vì pass lặng lẽ. | AI mặc định coi `fill()` là cách nhập chuẩn và không kiểm chứng rằng input đã thực sự đi tới API. Đây là giới hạn khi chỉ quan sát kết quả cuối (số thẻ), không quan sát trạng thái trung gian (request gửi đi). |

| 6 | Wait không ổn định (lỗi 1 còn sót) | Nhóm "Tìm kiếm không có kết quả" vẫn dùng `expect.soft(locator).toBeVisible/toContainText/toHaveCount` có retry cho empty state và dòng từ khóa. | TC-FR05-03 chạy khoảng **22 s** trên cả 3 trình duyệt (3 × 7 s chờ). Chưa chạm timeout nên không ai để ý. | Đọc một lần sau khi danh sách đã về 0 thẻ (`count()`, `textContent()`). TC-FR05-03 còn 1,8 s, vẫn báo đủ 3 lỗi. | Lần sửa lỗi 1 chỉ sửa đúng hàm gây timeout (`expectCardsWellFormed`), không rà các chỗ cùng mẫu. Phát hiện ngày 17/11/2026 bằng `scripts/summarize.mjs` của skill `playwright-feature-automation` (cờ **CHẬM**). |

**Kết quả sau khi sửa (Chromium):** 3 pass / 15 fail. Ba case pass (TC-FR05-02, BVA-FR05-02, BVA-FR05-03) đúng bằng ba case PASS khi chạy tay ở HW02. Mọi case fail đều do lỗi thật của SUT hoặc do kỳ vọng exploratory chưa được đáp ứng (xem mục 2).

**Kết quả sau khi sửa lỗi 4 và 5 (3 trình duyệt, 17/11/2026, Run by 23120354):** Chromium, Firefox, WebKit đều **3 pass / 15 fail**, cùng một tập case pass, không còn lỗi harness hay timeout.

| Lượt | Trước sửa lỗi 4–5 | Sau sửa |
|---|---|---|
| Chromium | 3 pass / 15 fail | 3 pass / 15 fail |
| Firefox | 1 pass / 17 fail (cache 304); sau khi sửa cache là 4 pass / 14 fail (TC-FR05-09 pass sai) | 3 pass / 15 fail |
| WebKit | 3 pass / 15 fail | 3 pass / 15 fail |

## 2. Phân loại các case fail sau khi sửa

| Test ID | Lỗi báo cáo | Kết luận | Bug / Issue |
|---|---|---|---|
| TC-FR05-01 | Không có loading; 5 ảnh `alt=""`; giá dạng `30.000.000 VND`; 2 thẻ `<h1>` | Lỗi SUT | #4 (alt, giá, h1); loading là phát hiện mới so với Issue |
| BVA-FR05-07 | 2 thẻ `<h1>` | Lỗi SUT | #4 |
| TC-FR05-03 | Không có empty state; từ khóa bị render thành `<b>` | Lỗi SUT | #1 |
| BVA-FR05-04, BVA-FR05-08 | Không có empty state | Lỗi SUT | #1 |
| TC-FR05-08 | Không có empty state (0 thẻ, đúng) | Lỗi SUT | #1 (cùng lỗi empty state) |
| TC-FR05-10 | `%` trả về cả 5 sản phẩm | Lỗi SUT (exploratory) | #47 (mới, HW04) |
| TC-FR05-04, TC-FR05-05, BVA-FR05-01 | Không yêu cầu nhập từ khóa; vẫn gửi request rỗng | Kỳ vọng exploratory | #2 |
| TC-FR05-06 | Không có thông báo khi API lỗi | Kỳ vọng exploratory | #3 |
| TC-FR05-07 | Thẻ thiếu ảnh không có `src` / placeholder | Kỳ vọng exploratory | #5 |
| TC-FR05-09 | HTTP 500, lộ "Database Error"/SQLite | Lỗi SUT (exploratory) | #22 (BUG-02 của HW03, đã thêm comment bằng chứng automation) |
| BVA-FR05-05, BVA-FR05-06 | `alt=""`, giá `1.000 VND` | Lỗi SUT | #4 |

## 3. Điểm còn yếu, chưa sửa (sinh viên cân nhắc)

- **TC-FR05-06:** assertion "không hiện empty state" (`toBeHidden`) luôn pass với SUT hiện tại vì SUT không có empty state nào. Assertion này chỉ có ý nghĩa sau khi SUT có empty state.
- **TC-FR05-04 và BVA-FR05-01** có cùng dữ liệu (`q = ""`). Giữ cả hai để truy vết đúng mã HW02 (một từ góc Domain Testing, một từ góc BVA), nhưng về thực thi là trùng.
- **Ảnh seed tải từ `placehold.co`:** khi máy không có mạng, kiểm tra "ảnh tải được" của TC-FR05-01 sẽ fail vì lý do môi trường.
- **Locator thẻ sản phẩm** = phần tử cha của heading cấp 2. Không dùng class Tailwind, nhưng vẫn phụ thuộc cấu trúc DOM (tên nằm ngay trong thẻ).
- **Regex trạng thái** (empty state / lỗi / loading) nới rộng vì đặc tả không có câu chữ cụ thể. Ví dụ `lỗi` có thể khớp nhầm một đoạn chữ khác chứa "lỗi".

### Sinh viên tự review (điền thêm)

| # | Phát hiện | Đã sửa? | Ghi chú |
|---|---|---|---|
| 1 | `expectCardsWellFormed` lấy giá bằng `card.locator('p').first()`: dựa vào tag `<p>` và thứ tự thẻ, vi phạm quy ước locator. | Có (96f0c7e) | Tìm phần tử theo chữ chứa đúng số tiền API trả về (dấu ngăn nhóm lấy từ `fr05.json`), yêu cầu khớp đúng một phần tử. Vẫn fail đúng lý do: SUT hiện `2.000 VND` thay vì `₫`. |
| 2 | Nhóm từ khóa rỗng: `toBeNull` và `toBeHidden` chạy ngay sau khi bấm Tìm, có thể pass vì React chưa render lại (P2). Timeout 2 s viết cứng. Thông điệp ghi R3/R4 trong khi case là exploratory. | Có (96f0c7e) | Hai nhánh: (a) app có gửi request (SUT hiện tại) thì neo dương vào response: danh sách phải render đủ số thẻ của response rồi mới đọc điều kiện phủ định; (b) app không gửi request thì bằng chứng "không có" là cửa sổ quan sát `noRequestWindowMs` đã trôi qua trong `search()`, không có điểm neo dương nào khác. Kiểm tra `toHaveValue` của ô tìm kiếm chỉ xác nhận input đúng (đúng cả trước khi bấm), không phải neo. Sau đó đọc điều kiện phủ định một lần. `noRequestWindowMs` chuyển vào JSON; thông điệp ghi `Exploratory (EC03, EC04)`. |
| 3 | TC-FR05-06: chờ response (luôn null vì request bị abort) rồi `toBeHidden` empty state, nên pass ngay cả khi trang chưa xử lý xong lỗi. | Có (96f0c7e) | Chờ sự kiện `requestfailed` của đúng request tìm kiếm, chờ thông báo lỗi (có retry), rồi mới đếm empty state. Lưu ý: SUT vẫn không có empty state nên assertion này chỉ có ý nghĩa khi SUT có empty state (đã ghi ở mục 3). |
