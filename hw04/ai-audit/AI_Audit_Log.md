# AI Audit Log — HW04 Automation Testing

> I use AI tools for the following tasks.

_Tự động ghi bởi hook `audit_hook.py` (UserPromptSubmit + Stop). Giờ theo UTC+07:00. Cập nhật lần cuối: 2026-11-17T12:21:48+07:00._

Mỗi mục gồm: **tên công cụ AI**, **ngày giờ**, **prompt** (nguyên văn) và **output của AI** (toàn bộ văn bản AI trả lời trong lượt đó). Các thao tác công cụ AI đã chạy được liệt kê kèm theo để đối chiếu.

## Tổng hợp

| # | Ngày giờ | Công cụ AI | Prompt (rút gọn) | Trạng thái |
|---|---|---|---|---|
| [1](#interaction-1) | 2026-11-17T09:36:23+07:00 | Claude Code (claude-opus-5-5) | Tuần này tui làm BT trong hw04 bạn đọc đề và dịch sang tiếng việt cho tui | xong |
| [2](#interaction-2) | 2026-11-17T09:43:34+07:00 | Claude Code (claude-opus-5-5) | Giờ bạn đọc lại HW2 xem coi tui đã chọn những tính năng nào | xong |
| [3](#interaction-3) | 2026-11-17T09:45:42+07:00 | Claude Code (claude-opus-5-5) | GIờ lên kế hoạch để tui hoàng thành bài trên mà trọn vẹn 100/100đ cho tui | xong |
| [4](#interaction-4) | 2026-11-17T09:51:32+07:00 | Claude Code (claude-opus-5-5) | Giờ trước tiên bạn tạo skill để tạo ra AI-audit-log ghi lại lịch sử cho tui và a… | xong |
| [5](#interaction-5) | 2026-11-17T09:55:19+07:00 | Claude Code (claude-opus-5-5) | Giờ bắt đầu giai đoạn 0 cho tui | xong |
| [6](#interaction-6) | 2026-11-17T10:04:08+07:00 | Claude Code | <task-notification> <task-id>b0bj8c4jw</task-id> <tool-use-id>toolu_01WEnXmxDZLo… | đang chờ |
| [7](#interaction-7) | 2026-11-17T10:05:08+07:00 | Claude Code (claude-opus-5-5) | Commit the working tree changes with a sensible message. | xong |
| [8](#interaction-8) | 2026-11-17T10:05:38+07:00 | Claude Code (claude-opus-5-5) | MSSV của tui là 23120354 | xong |
| [9](#interaction-9) | 2026-11-17T10:09:35+07:00 | Claude Code (claude-opus-5-5) | Bắt đầu FR-05 | xong |
| [10](#interaction-10) | 2026-11-17T10:13:58+07:00 | Claude Code (claude-opus-5-5) | Bạn có dựa vào testcase đã làm ở HW2 không hay là tự làm lại | xong |
| [11](#interaction-11) | 2026-11-17T10:15:59+07:00 | Claude Code (claude-opus-5-5) | Tui mới khôi phục lại toàn bộ thư mục hw2 bạn đọc lại thử và gitignore cái hw2 | xong |
| [12](#interaction-12) | 2026-11-17T10:19:18+07:00 | Claude Code (claude-opus-5-5) | Bạn ghi lại đầy đủ trong test_design không chỉ ghi là từ HW02 ghi vì tui chỉ nộp… | xong |
| [13](#interaction-13) | 2026-11-17T10:23:20+07:00 | Claude Code (claude-opus-5-5) | Duyệt, sinh script | xong |
| [14](#interaction-14) | 2026-11-17T10:41:08+07:00 | Claude Code (claude-opus-5-5) | Chạy xong rồi báo kết quả cho tui | xong |
| [15](#interaction-15) | 2026-11-17T10:41:53+07:00 | Claude Code | <task-notification> <task-id>bddh2itc4</task-id> <tool-use-id>toolu_016UqgdEc78h… | đang chờ |

---

<a id="interaction-1"></a>
## Interaction 1

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T09:36:23+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T09:37:15+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
Tuần này tui làm BT trong hw04 bạn đọc đề và dịch sang tiếng việt cho tui
```

### Output của AI

```text
Mình đã đọc đề [2026.HW04.Automation Testing_En.pdf](hw04/2026.HW04.Automation%20Testing_En.pdf) (8 trang). Dưới đây là bản dịch đầy đủ.

---

# HW04 – Kiểm thử tự động (Automation Testing)

## 1. Thông tin chung

| Mục | Nội dung |
|---|---|
| Mã bài tập | HW04-AI |
| Thời lượng | 10 giờ |
| Hạn nộp | Xem link nộp bài trên Moodle |
| Hình thức | Bài cá nhân |
| Nộp bài | Moodle (báo cáo) |
| Giảng viên & Trợ giảng | TS. Lâm Quang Vũ / TS. Trần Duy Hoàng / ThS. Trần Thị Bích Hạnh / ThS. Trương Phước Lộc / ThS. Hồ Tuấn Thanh |
| Chính sách AI | Mở: **bắt buộc** có bản khai báo và đính kèm AI Audit Report |
| Mức Bloom-AI yêu cầu | Từ G9.1 đến G9.6 tùy bài (xem bảng CLO Mapping) |

## 2. Nguyên tắc chung

Các nguyên tắc này quy định cách bạn làm việc trong toàn bộ chuỗi bài tập của môn. Bài nộp sẽ được chấm dựa trên chúng.

- **Chiến lược AI-First:** Bạn phải dùng AI cho các kỹ thuật kiểm thử đã học. Nhưng không được chỉ viết một prompt chung chung kiểu *"viết hết script automation cho tính năng này"*. Bạn phải dẫn AI đi qua **từng bước** của kỹ thuật đúng như đã học trên lớp, coi AI là một trợ lý có kỷ luật chứ không phải hộp đen.
- **Con người review:** Mọi kết quả AI tạo ra đều phải được bạn review kỹ. Bạn chịu hoàn toàn trách nhiệm về độ đúng của chúng và phải sửa, tinh chỉnh khi cần. Nộp nguyên output thô của AI mà không review là **không chấp nhận**.
- **AI Audit Report:** Toàn bộ quá trình dùng AI phải được ghi lại thành log đầy đủ. Khuyến khích xây dựng Agent Skill để tự động làm các việc này cho những bài tương tự. Nếu **không** dùng AI thì vẫn phải khai báo rõ.
- **Tài liệu hóa:** Toàn bộ quá trình làm bài phải được ghi lại ở định dạng văn bản, ví dụ Markdown.
- **Chất lượng hơn hoàn thành:** Bài không chỉ được chấm theo việc làm đủ hay chưa, mà còn theo số lượng và chất lượng sản phẩm: script automation, file dữ liệu, báo cáo HTML, bug report, video demo và các link tham chiếu.

## 3. Chuẩn đầu ra

Làm xong bài này, bạn có thể:
- Dùng AI sinh script kiểm thử tự động cho giao diện web của SUT bằng **Playwright hoặc Selenium**, rồi review và tinh chỉnh.
- Áp dụng **data-driven testing** và các mẫu assertion, chạy trọn bộ test trên **nhiều trình duyệt**.
- Đánh giá có phê phán phần automation do AI sinh ra: sửa lỗi, phân tích AI sai hoặc thiếu gì, và tạo ra đầy đủ sản phẩm (báo cáo HTML, bug report).
- Thể hiện năng lực Bloom-AI ở mức **G9.2 (Áp dụng)**, **G9.3 (Phân tích)** và **G9.4 (Cộng tác với AI)**.

## 4. Hệ thống được kiểm thử (SUT)

**SUT:** EShop, một ứng dụng thương mại điện tử demo của Việt Nam, làm ra để thực hành kiểm thử.
**Repo:** https://github.com/ttbhanh/eshop-sut

Các tính năng được chia thành các nhóm (pool):

- **Pool A: Xác thực, Danh mục, Sản phẩm**
  - FR-01: Đăng ký tài khoản
  - FR-02: Đăng nhập và khóa tài khoản
  - FR-03: Quên mật khẩu và đặt lại mật khẩu (2 bước)
  - FR-04: Quản lý hồ sơ cá nhân
  - FR-05: Danh sách và tìm kiếm sản phẩm
  - FR-06: Xem chi tiết sản phẩm
- **Pool B: Giỏ hàng và Thanh toán**
  - FR-07: Giỏ hàng
  - FR-08: Thanh toán (checkout)
  - FR-09: Mã giảm giá (coupon)
  - FR-10: Máy trạng thái đơn hàng
  - FR-11: Xem lịch sử đơn hàng (user)
- **Pool C: Web Admin**
  - FR-12: Phân quyền truy cập
  - FR-13: Dashboard
  - FR-14: Quản lý danh mục (CRUD)
  - FR-15: Quản lý sản phẩm (CRUD)
  - FR-16: Import sản phẩm từ CSV
  - FR-17: Quản lý coupon (CRUD)
  - FR-18: Quản lý đơn hàng (admin)
  - FR-19: Quản lý người dùng (admin)
- **Pool D: Ứng dụng di động**

## 5. Chọn tính năng

- Tự động hóa **đúng 3 tính năng web đã chọn ở HW02**, mỗi tính năng lấy từ một Pool **A, B và C**. Bài này **không** dùng tính năng của Pool D (mobile) vì chỉ tự động hóa giao diện web.
- Nếu chưa làm HW02 thì tự chọn 3 tính năng web từ Pool A–C ngay trong báo cáo này và nêu rõ lý do không có HW02.
- Trong mỗi nhóm, các thành viên **không được chọn trùng** tính năng với nhau, giống như HW02.

## 6. Yêu cầu

Với mỗi task dưới đây, ghi lại quá trình làm trong báo cáo chính và đính kèm minh chứng. Nên xem lại bài giảng về test automation trước khi bắt đầu.

### Task 1: Script automation do AI sinh ra

Theo chiến lược AI-first, dùng công cụ AI để sinh script automation, sau đó review, sửa và chịu hoàn toàn trách nhiệm về chúng.

- **Sinh bằng AI:** Với **mỗi** tính năng (trong 3 tính năng), dẫn AI làm **từng bước** (không dùng một prompt chung chung) để chuyển **ít nhất 12 test case** thành script automation. 12 case này có thể là bất kỳ tổ hợp nào của positive, negative và edge case, loại nào cũng được tính.
- **Script phải data-driven:** Dữ liệu test phải lưu trong **file `.csv` hoặc `.json` riêng**. Mảng hoặc object viết cứng trong script **không được chấp nhận**. Script phải dùng **ít nhất 3 kiểu assertion khác nhau**.
- **Chạy trên ít nhất 3 trình duyệt** (Chromium / Firefox / WebKit, hoặc Chrome / Edge / Firefox). Mỗi tính năng phải chạy trên cả 3 trình duyệt, tức **ít nhất 9 lượt chạy** cho toàn bộ suite. Mỗi lượt chạy phải sinh ra **báo cáo HTML** (Allure hoặc Playwright HTML reporter) hiển thị rõ dòng **"Run by: {MSSV}"** (ở tiêu đề, header, footer hoặc metadata của báo cáo).
- **Review và sửa (con người review):** Đánh giá có phê phán các script AI sinh ra và sửa lại. Báo cáo những gì AI làm sai hoặc bỏ sót, ví dụ: selector dễ vỡ, assertion yếu hoặc thiếu, thiếu edge case, wait không ổn định (flaky). Đồng thời giải thích **vì sao** AI bỏ sót (do prompt chưa tốt, giới hạn của mô hình, hay do đặc thù của tính năng). Bạn chịu hoàn toàn trách nhiệm về script cuối cùng.
- **Làm automation đầy đủ nhất có thể:** Cố gắng để suite chạy trọn từ đầu đến cuối và tạo ra nhiều đầu ra nhất có thể: báo cáo HTML đa trình duyệt, và **bug report** cho mỗi chỗ assertion fail do lỗi thật. Ghi các bug này vào cả báo cáo Markdown lẫn **trang GitHub Issues** của bạn, mỗi issue đính kèm **ảnh chụp màn hình**. Liệt kê những test case không tự động hóa được và giải thích lý do.

### Task 2: Video demo

- Quay một video YouTube ở chế độ **không công khai (unlisted), dài ít nhất 5 phút, thuyết minh bằng tiếng Việt**, demo **một** script automation chạy từ đầu đến cuối (gồm cả phần chạy đa trình duyệt và báo cáo HTML được tạo ra).
- Thuyết minh ít nhất **một chỗ bạn đã sửa** trong script do AI sinh ra khi review.
- Video phải chứng minh chính bạn làm, bằng cách quay **face-cam** hoặc **terminal chạy lệnh `whoami` và `hostname`**.

## 7. Agent Skill

- Khuyến khích xây dựng một Agent Skill áp dụng quy trình automation này (sinh và bảo trì script data-driven, đa trình duyệt) để dùng lại cho các tính năng khác trong các đợt kiểm thử sau.
- Nộp skill kèm một video demo (link YouTube) cho thấy toàn bộ quá trình bạn dùng skill trên một tính năng hoàn chỉnh.

## 8. Công cụ được phép và mức Bloom-AI

Được dùng các công cụ sau và phải khai báo trong AI Audit Report:
- Bất kỳ công cụ AI nào (ChatGPT, Claude, Gemini, Copilot, Cursor…) để sinh script automation.
- **Playwright (khuyến nghị)** hoặc **Selenium 4+**.
- **Allure** hoặc **Playwright HTML reporter**.

Mức Bloom-AI yêu cầu: **G9.2 (Áp dụng)**, **G9.3 (Phân tích)**, **G9.4 (Cộng tác)**.

## 9. AI Audit Report (Phụ lục bắt buộc)

Đính kèm AI Audit Report làm phụ lục, có thể dùng nội dung trong thư mục AI Templates.
- Nếu không dùng AI, ghi: *"I do not use any AI help in this exercise."*
- Nếu có dùng AI, ghi: *"I use AI tools for the following tasks,"* và với **mỗi lần tương tác** nêu: tên công cụ AI, ngày giờ, prompt của bạn, output của AI.

Khuyến khích tạo một skill hoặc rule để tự trích xuất các thông tin trên sau mỗi phiên làm việc với AI.

## 10. Phê bình AI (200–300 từ, bắt buộc)

Viết một đoạn 200–300 từ phê bình AI, trả lời các câu hỏi: AI đã sai, thiên lệch hoặc thiếu sót ở đâu? Vì sao nó không phát hiện ra? Bạn rút ra nguyên tắc gì về cách cộng tác với AI qua bài này? Có thể dùng nội dung trong AI Templates.

## 11. Ràng buộc chống gian lận bằng AI

Bài này dựa trên minh chứng chạy thật và xác định được người làm. Những thứ sau **không được do AI sinh ra hoặc làm giả**, và trợ giảng sẽ kiểm tra khi chấm:
- **Báo cáo HTML**, phải chứa **"Run by: {MSSV}"** kèm **timestamp theo chuẩn ISO**.
- **Video demo**, phải có giọng thuyết minh của chính bạn và có face-cam hoặc terminal chạy `whoami` và `hostname`.

## 12. Git commit log

- Có một **repo GitHub công khai** với lịch sử commit có ý nghĩa, **ít nhất 8 commit**. Chỉ tính các commit có thay đổi **file test script** (`.spec.js`, `.spec.ts` hoặc tương đương). Commit chỉ sửa README, PDF hay tài liệu khác **không được tính**.
- Nộp Git commit log dưới dạng file văn bản.

## 13. Vấn đáp

Ngẫu nhiên **30% sinh viên** có thể được gọi vấn đáp **5–7 phút** trong tuần sau hạn nộp để giải thích cách đã làm bài.

## 14. Quy định nộp bài

- **Tên file:** `<MSSV>_HW04_AI_Automation_<ĐiểmTựĐánhGiá>.zip`
  - Điểm tự đánh giá là số 3 chữ số trong khoảng [000, 100].
  - Ví dụ: `25127001_HW04_AI_Automation_090.zip`
- **File .zip phải có:**
  - Báo cáo chính (Markdown + PDF), gồm báo cáo automation và phần review / phân tích thiếu sót (gap analysis) của script do AI sinh.
  - Link repo GitHub công khai (script, file dữ liệu, báo cáo HTML).
  - Các báo cáo HTML đa trình duyệt (Allure / Playwright).
  - Link video demo YouTube (unlisted).
  - AI Critique và AI Audit Report (Markdown + PDF).
  - Git commit log (file text).
  - Bug report, kèm ảnh chụp các bug trên trang GitHub Issues (nếu có).
  - `README.md` gồm bảng tự đánh giá (bên dưới) và báo cáo tổng kết test: số tính năng; số test case đã tự động hóa, đã chạy, pass, fail; số lượt chạy trình duyệt; số bug; link video demo.
  - Các tài liệu hỗ trợ khác.
- Nộp lên Moodle, hạn nộp xem ở link nộp bài.

## 15. Bảng chấm điểm

| STT | Tiêu chí | Điểm | Tự đánh giá |
|---|---|---|---|
| 1 | Task 1: Tính năng A | 25 | |
| 1 | Task 1: Tính năng B | 25 | |
| 1 | Task 1: Tính năng C | 25 | |
| 2 | Task 2: Video demo | 15 | |
| 3 | Agent Skill | 10 | |
| | **Tổng** | **100** | |

## 16. Tài liệu tham khảo

- ISTQB Foundation Level Syllabus (bản mới nhất).
- Hardman, P. (2025). *A Post-AI Learning Taxonomy.*
- Fuster Rabella, M. (2025). *OECD Education Working Paper No. 338.*
- Anthropic (2025). *Building Reliable AI Test Agents*, bài blog kỹ thuật.
- Tài liệu DeepEval & Promptfoo (framework kiểm thử LLM).

## 17. Quy định khác

- **Không** chấp nhận nộp trễ.
- Thiếu bất kỳ tài liệu bắt buộc nào sẽ bị **0 điểm**.
- Chép bài của nhau, **kể cả chép prompt**, thì **cả hai bên đều bị 0 điểm**.

---

**Những điểm dễ mất điểm cần chú ý:**
1. Mỗi tính năng cần **≥12 test case** và dữ liệu test phải nằm trong file **CSV/JSON riêng**, không viết cứng trong script.
2. Mỗi báo cáo HTML phải có **"Run by: MSSV" kèm timestamp ISO**, và cần đủ **≥9 lượt chạy** (3 tính năng × 3 trình duyệt).
3. Cần **≥8 commit có sửa file `.spec`**, nên commit dần trong lúc làm, đừng dồn lại một lần.
4. Khi dùng AI phải làm **từng bước** và ghi log prompt/output cho AI Audit Report.

Khi nào bạn muốn bắt đầu làm Task 1 thì cho mình biết 3 tính năng bạn đã chọn ở HW02 nhé.
```

<details><summary>Thao tác công cụ AI đã chạy (2)</summary>

1. `Glob: hw04/**/*`
2. `Read: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\2026.HW04.Automation Testing_En.pdf`

</details>

---

<a id="interaction-2"></a>
## Interaction 2

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T09:43:34+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T09:43:48+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
Giờ bạn đọc lại HW2 xem coi tui đã chọn những tính năng nào
```

### Output của AI

```text
Theo báo cáo chính [HW02_Main_Report.md:14-17](hw02/submission/HW02_Main_Report.md:14), ở HW02 bạn đã chọn:

| Pool | Tính năng | Phạm vi |
|---|---|---|
| **A** | **FR-05: Danh sách và tìm kiếm sản phẩm** (Web) | Danh sách sản phẩm, tìm theo tên, trạng thái đang tải/không có kết quả, thông tin trên thẻ sản phẩm, từ khóa có được hiển thị an toàn không |
| **B** | **FR-07: Giỏ hàng** | Hiển thị sản phẩm, tăng/giảm số lượng, thêm lại cùng sản phẩm thì cộng dồn, tính thành tiền/tổng tiền, xác nhận trước khi xóa, tiếp tục mua sắm, giỏ rỗng |
| **C** | **FR-19: Quản lý người dùng** (Admin) | Danh sách người dùng không được lộ mật khẩu, xóa người dùng khác, không cho admin xóa chính tài khoản đang đăng nhập (FR-12 là điều kiện truy cập khi chuẩn bị test) |
| D | FR-20: Mobile, Xem sản phẩm | **HW04 không dùng**, vì bài này chỉ tự động hóa giao diện web |

Vậy với HW04, bạn sẽ tự động hóa **FR-05, FR-07 và FR-19**, mỗi tính năng cần **≥12 test case** và chạy trên 3 trình duyệt.

Bảng tổng kết test ở [dòng 128-131](hw02/submission/HW02_Main_Report.md:128) vẫn đang để trống ("—"), có thể là HW02 chưa có số liệu chạy test. Nếu HW02 đã thiết kế sẵn test case cho 3 tính năng này (ví dụ theo kỹ thuật domain testing trong `hw02/skills/domain-testing`), ta có thể lấy chúng làm đầu vào để chuyển sang script Playwright.
```

<details><summary>Thao tác công cụ AI đã chạy (4)</summary>

1. `Glob: {hw02,hw2,HW02,HW2}*/**/*.md`
2. `Read: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw02\HW02_feature_scope.md`
3. `Grep: FR-\d+`
4. `Grep: FR-(05|07|19|20|\d+)`

</details>

---

<a id="interaction-3"></a>
## Interaction 3

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T09:45:42+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T09:46:47+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
GIờ lên kế hoạch để tui hoàng thành bài trên mà trọn vẹn 100/100đ cho tui
```

### Output của AI

```text
Mình đã xem đề HW04, HW02, kết quả HW03 và đặc tả của 3 tính năng. Có một điều quan trọng cần biết trước: **[HW02_Main_Report.md](hw02/submission/HW02_Main_Report.md) chỉ mới là khung, phần test case còn trống** ("_Chưa điền_"). Vì vậy HW04 phải thiết kế lại ≥12 test case cho mỗi tính năng trước khi viết script. Bù lại, HW03 đã tìm ra nhiều bug liên quan, nên chắc chắn sẽ có assertion fail "thật" để viết bug report.

# Kế hoạch HW04 (mục tiêu 100/100)

## Điểm số và chỗ dễ mất điểm

| Hạng mục | Điểm | Cần có để được trọn điểm |
|---|---|---|
| FR-05 / FR-07 / FR-19 | 25 × 3 | ≥12 TC mỗi tính năng, dữ liệu trong JSON, ≥3 kiểu assertion, chạy 3 trình duyệt, báo cáo HTML "Run by + ISO time", phân tích lỗi AI, bug report kèm GitHub Issue |
| Video demo | 15 | ≥5 phút, tiếng Việt, unlisted, có `whoami` + `hostname`, kể ít nhất 1 chỗ đã sửa script của AI |
| Agent Skill | 10 | Skill dùng lại được, kèm video demo chạy skill trên 1 tính năng hoàn chỉnh |
| **Điểm 0 nếu** | | Thiếu bất kỳ file bắt buộc nào, nộp trễ, hoặc chép prompt của người khác |

## Giai đoạn 0: Chuẩn bị (~45 phút)
- Tạo thư mục `hw04/automation/` gồm Playwright + TypeScript, `playwright.config.ts` với 3 project: **chromium, firefox, webkit**.
- `webServer` trong config tự bật backend, frontend-web (5173) và frontend-admin (5174).
- **Reset DB trước mỗi lượt chạy** (dùng `globalSetup` chép lại một bản snapshot của `backend/database.sqlite`). Bước này bắt buộc, vì test FR-19 có xóa user và test sai mật khẩu có thể khóa tài khoản admin (HW03 từng phải viết `unlock_admin.js`).
- Báo cáo: Playwright HTML reporter với `title: "Run by: <MSSV> — <ISO timestamp>"`, đồng thời ghi vào metadata. Mỗi trình duyệt xuất ra một thư mục riêng: `reports/fr05-chromium/`, …, tổng cộng **9 báo cáo**.
- Thêm 1 script `npm run test:all` để chạy đủ 9 lượt.
- **Commit #1** (có file `.spec.ts` khung).

## Giai đoạn 1: Thiết kế test case, mỗi tính năng ≥12 (~1,5 giờ, làm cùng AI từng bước)
Làm theo trình tự: phân tích đặc tả → EC/BVA → bảng TC → bạn duyệt. **Lưu prompt và output** sau mỗi bước để đưa vào Audit.

| Tính năng | Gợi ý TC (đủ positive/negative/edge) | Bug HW03 có thể làm fail |
|---|---|---|
| **FR-05** | Grid hiển thị đủ sản phẩm; mỗi thẻ có ảnh, alt, tên, giá dạng `1.234.567 ₫`; tìm đúng tên, tìm không phân biệt hoa thường, tìm một phần tên; không có kết quả → empty state; từ khóa `<b>x</b>` / `<img onerror>` hiển thị dạng text; dấu `'`; chuỗi rỗng/khoảng trắng; ký tự tiếng Việt có dấu; trạng thái loading (chặn API bằng `page.route`); đúng **một** `<h1>` | BUG-02 (lộ lỗi SQL), BUG-13 (thiếu empty state), BUG-17 (alt) |
| **FR-07** | Đủ 5 cột; thêm cùng sản phẩm thì cộng dồn số lượng; nút +/−; giảm tại số lượng = 1 (biên); thành tiền = đơn giá × số lượng; tổng = Σ; nhãn **"Tổng cộng"**; xóa có dialog xác nhận (cả Hủy lẫn Đồng ý); "Tiếp tục mua sắm" về trang chủ; giỏ trống có hình và thông báo; F5 giỏ vẫn còn | Nhãn tổng, dialog xóa |
| **FR-19** | Đăng nhập admin → danh sách user; không có cột/giá trị mật khẩu (kiểm tra cả UI lẫn response của API `/api/admin/users`); xóa user khác thành công; **không được tự xóa admin**; có xác nhận khi xóa; truy cập không có token / role user bị chặn (FR-12); không có loading | BUG-03, BUG-04, BUG-11 |

## Giai đoạn 2: Cho AI sinh script theo từng bước (~2,5 giờ)
Với **mỗi** tính năng, chia thành các prompt riêng (không gộp một prompt chung):
1. Sinh **Page Object** (`pages/HomePage.ts`, `CartPage.ts`, `AdminUsersPage.ts`).
2. Sinh **file dữ liệu** `data/fr05.json`, … (mỗi phần tử là 1 TC: `id`, `type`, input, expected).
3. Sinh **spec data-driven**: `for (const tc of data) test(tc.id, …)`.
4. Bổ sung assertion, dùng ít nhất các kiểu: `toHaveText/toContainText`, `toHaveCount`, `toBeVisible/toBeHidden`, `toHaveURL`, `toMatch(regex)` cho giá, kiểm tra `response.status()` và body của API, `expect.soft`.

👉 **Commit sau mỗi bước có sửa `.spec.ts`**, tổng cộng nên có khoảng 12–15 commit (đề yêu cầu ≥8). Nên commit bản AI sinh nguyên gốc trước, rồi commit bản đã sửa riêng, để diff làm bằng chứng cho phần review.

## Giai đoạn 3: Review và sửa, phân tích lỗi của AI (~1,5 giờ)
- Ghi lại trong bảng **"AI sai/thiếu → đã sửa → vì sao AI sai"**, phân loại theo đúng 4 nhóm đề nêu: selector dễ vỡ (CSS class của Tailwind), assertion yếu (chỉ `toBeVisible`), thiếu edge case (XSS, dấu nháy, giảm dưới 1), wait không ổn định (`waitForTimeout`). Nguyên nhân thì gom về: prompt, giới hạn của model, hoặc đặc thù của tính năng.
- Thêm `data-testid`? **Không nên**, vì sửa SUT. Ưu tiên `getByRole` / `getByText`.
- Chạy mỗi tính năng **3 lần liên tiếp** để chắc chắn không flaky.

## Giai đoạn 4: Chạy 9 lượt, viết bug report (~1 giờ)
- `npm run test:all` → 9 báo cáo HTML, kiểm tra từng báo cáo có "Run by" và ISO timestamp.
- Với mỗi test fail **do lỗi thật**: viết bug report trong Markdown, tạo GitHub Issue có ảnh chụp (lấy ảnh từ `screenshot: 'only-on-failure'` của Playwright). Test fail do bug thì để **fail**, không sửa expected để test pass, và ghi rõ trong báo cáo.
- Liệt kê các TC **không tự động hóa được** và lý do (ví dụ: so sánh "hình minh họa phù hợp" mang tính chủ quan).

## Giai đoạn 5: Agent Skill (~1 giờ)
- Viết `hw04/skills/playwright-ddt/SKILL.md`: quy trình đặc tả → TC → JSON → POM → spec → chạy 3 trình duyệt → báo cáo, kèm template config/reporter.
- Có thể dùng lại `ai-audit-log` từ HW03 để trích log Audit tự động.
- **Video 2**: dùng skill chạy trọn một tính năng (ví dụ áp lên FR-06 để chứng minh dùng lại được).

## Giai đoạn 6: Video demo (~45 phút, **bạn tự làm**)
Kịch bản ≥5 phút: chạy `whoami` + `hostname` → giới thiệu cấu trúc, file JSON → chạy đa trình duyệt → mở báo cáo HTML chỉ vào dòng "Run by" → mở diff, kể 1–2 chỗ đã sửa script của AI → một test fail và GitHub Issue tương ứng. Upload ở chế độ **Unlisted**.

## Giai đoạn 7: Hồ sơ nộp bài (~1 giờ)
- `HW04_Main_Report.md` + PDF, `AI_Critique.md` (200–300 từ, đếm số từ) + `AI_Audit_Report.md` + PDF.
- `git_log.txt` (`git log --stat`), `README.md` gồm bảng tự đánh giá và test summary (số tính năng, số TC đã tự động hóa/đã chạy/pass/fail, 9 lượt chạy, số bug, link video).
- Push lên repo **public**, nén zip `<MSSV>_HW04_AI_Automation_100.zip`.

## Phân công
- **Mình có thể làm cùng bạn:** giai đoạn 0–5 và 7 (code, chạy test, viết tài liệu, soạn sẵn nội dung GitHub Issue).
- **Chỉ bạn làm được:** cho mình biết **MSSV**, duyệt các bảng TC, quay 2 video, đồng ý trước khi mình tạo issue hoặc push, kiểm tra nhóm không trùng tính năng, và nộp lên Moodle.

**Lưu ý cuối:** Bài này được chấm theo mức độ bạn tự review được kết quả của AI. Mỗi lần AI sinh xong, bạn nên tự đọc và yêu cầu sửa ít nhất một chỗ, vì đó chính là nội dung cho phần review, phần AI Critique và video.
```

<details><summary>Thao tác công cụ AI đã chạy (5)</summary>

1. `mcp__ccd_turn__update_plan`
2. `Bash: Survey repo layout and existing tests`
3. `Bash: Inspect HW02 report, HW03 assets, setup info`
4. `Bash: Read spec for chosen features and HW03 bug list`
5. `mcp__ccd_turn__wrap_up`

</details>

---

<a id="interaction-4"></a>
## Interaction 4

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T09:51:32+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T09:54:01+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
Giờ trước tiên bạn tạo skill để tạo ra AI-audit-log ghi lại lịch sử cho tui và add hook để mỗi lần tui chat bạn lưu lại được
```

### Output của AI

````text
Mình đã xem cấu trúc transcript của Claude Code. Giờ mình viết script hook: lưu prompt ngay khi bạn gửi, và ghi output khi mình trả lời xong.

Mình đã tạo xong skill và hook. Script đã chạy đúng khi mình thử bằng dữ liệu giả, nhưng mình **chưa xác nhận được hook có tự chạy trong app hay không**. Lý do: hook chỉ chạy khi bạn gửi tin nhắn hoặc khi mình trả lời xong, nên mình không tự kiểm tra trong lượt này được.

## Đã làm

**1. Skill:** [.claude/skills/ai-audit-log/SKILL.md](.claude/skills/ai-audit-log/SKILL.md)
- Hướng dẫn xem lại log, backfill các phiên chat cũ và xuất phụ lục để nộp.

**2. Script hook:** [audit_hook.py](.claude/skills/ai-audit-log/scripts/audit_hook.py), chỉ dùng thư viện chuẩn của Python.
- Khi bạn gửi tin nhắn: lưu **nguyên văn** prompt và giờ gửi.
- Khi mình trả lời xong: đọc transcript và ghi **output của AI**, model, cùng danh sách thao tác mình đã chạy (đọc file, chạy lệnh…).
- Tự loại bỏ phần `<system-reminder>`, nên email của bạn không bị ghi vào log.
- Nếu script lỗi thì chỉ ghi vào `audit_errors.log`, không làm hỏng cuộc chat.

**3. Hook:** [.claude/settings.json](.claude/settings.json), gồm `UserPromptSubmit` và `Stop`.

**4. Kết quả:** [hw04/ai-audit/AI_Audit_Log.md](hw04/ai-audit/AI_Audit_Log.md)
- Đầu file có câu khai báo *"I use AI tools for the following tasks."*, rồi đến bảng tổng hợp và từng lượt chat với đủ 4 trường đề yêu cầu: tên công cụ, ngày giờ, prompt, output.
- Mình đã **backfill 4 lượt chat trước** (dịch đề, xem HW02, lập kế hoạch, lượt này).

## Bạn cần kiểm tra
Gửi tin nhắn tiếp theo, rồi xem có file `hw04/ai-audit/prompts.jsonl` hay chưa:
- **Có file:** hook đã chạy.
- **Không có:** app chưa nạp file settings mới, vì thư mục `.claude/` chưa có settings lúc mở phiên. Mở một **phiên mới** là được. Các lượt bị sót trong lúc đó có thể backfill lại bằng lệnh:

```bash
python .claude/skills/ai-audit-log/scripts/audit_hook.py backfill "<đường dẫn transcript .jsonl>"
```

**Lưu ý:** Log chỉ ghi được các phiên **Claude Code** trong dự án này. Nếu bạn dùng thêm ChatGPT hay Gemini thì phải tự ghi tay theo cùng mẫu. Skill và log này cũng có thể dùng làm minh chứng cho phần Agent Skill (khuyến khích ở mục 9 của đề).
````

<details><summary>Thao tác công cụ AI đã chạy (13)</summary>

1. `mcp__ccd_turn__update_plan`
2. `Bash: Inspect existing audit-log skill and settings`
3. `Bash: Look for prior audit hook and user settings`
4. `Skill: update-config`
5. `Bash: Inspect this session's transcript format`
6. `Bash: Inspect transcript entries with UTF-8 output`
7. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\.claude\skills\ai-audit-log\scripts\audit_hook.py`
8. `Bash: Pipe-test prompt and stop hooks into scratch dir`
9. `Bash: Retest stop hook with Windows-style transcript path`
10. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\.claude\settings.json`
11. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\.claude\skills\ai-audit-log\SKILL.md`
12. `Bash: Validate settings, backfill real log, test hook command form`
13. `mcp__ccd_turn__wrap_up`

</details>

---

<a id="interaction-5"></a>
## Interaction 5

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T09:55:19+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T10:04:40+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
Giờ bắt đầu giai đoạn 0 cho tui
```

### Output của AI

````text
Đã viết xong config. Giờ mình viết globalSetup (kiểm tra DB vừa được seed lại), smoke test và script chạy đủ 9 lượt.

Chromium và WebKit đều pass. Firefox không khởi động được (`spawn UNKNOWN`), mình kiểm tra nguyên nhân.

Firefox chạy được. Giờ mình mở báo cáo HTML để kiểm tra dòng "Run by" có hiện không.

Tiêu đề báo cáo hiện đúng `Run by: DRYRUN | … | 2026-11-17T03:03:32.219Z`. Mình tắt server xem báo cáo và kiểm tra lại git.

Giai đoạn 0 đã xong. Bộ khung Playwright chạy được trên **cả 3 trình duyệt**: smoke test pass 3/3 trên Chromium, Firefox và WebKit. Mình cũng đã mở báo cáo HTML để kiểm tra: tiêu đề hiện `Run by: DRYRUN | Smoke — kiểm tra môi trường | firefox | 2026-11-17T03:03:32.219Z`.

## Đã làm
- **Cài đặt:** dependency cho backend, frontend-web, frontend-admin (trước đó repo chưa có `node_modules`), cùng Playwright 1.65.1 trong `hw04/automation/`.
- **[playwright.config.ts](hw04/automation/playwright.config.ts):**
  - 3 project chromium, firefox, webkit.
  - Tự bật backend (3000), web (5173), admin (5174) trước khi chạy test.
  - Chạy tuần tự để kết quả ổn định.
  - Lưu trace, ảnh chụp và video khi test fail, dùng làm ảnh cho bug report sau này.
- **"Run by: MSSV" + timestamp ISO** hiện ở 3 chỗ: tiêu đề báo cáo, phần Metadata (thêm Host và OS user), và annotation của từng test ([fixtures/base.ts](hw04/automation/fixtures/base.ts)).
- **Reset DB:** backend tự xoá và seed lại DB mỗi lần khởi động, nên mỗi lượt chạy đều bắt đầu từ dữ liệu sạch. [global-setup.ts](hw04/automation/global-setup.ts) kiểm tra lại (đủ 5 sản phẩm, 2 user, admin đăng nhập được) và dừng ngay nếu DB không sạch.
- **Data-driven:** [utils/data.ts](hw04/automation/utils/data.ts) đọc `data/*.json` và báo lỗi nếu thiếu id/title/type hoặc trùng id.
- **[scripts/run-all.mjs](hw04/automation/scripts/run-all.mjs):** chạy 3 tính năng × 3 trình duyệt = 9 lượt, mỗi lượt có báo cáo riêng ở `reports/<tính năng>-<trình duyệt>/`. Test fail không làm dừng cả ma trận, kết quả gom vào `reports/summary.md`.
- **[README.md](hw04/automation/README.md):** hướng dẫn cài đặt và chạy.

## Vấn đề gặp phải
- **Firefox:** bản Firefox do Playwright tải về **bị Windows chặn** (lỗi side-by-side: không nạp được `mozglue`, đã thử cài lại vẫn lỗi). Mình chuyển sang dùng **Firefox stable có sẵn trên máy** qua channel `moz-firefox`, đã ghi chú trong config và README. Vẫn đúng yêu cầu Chromium / Firefox / WebKit của đề, và đây là chi tiết đáng kể trong video hoặc báo cáo.
- **`backend/database.sqlite`** là file git đang theo dõi, nên mỗi lượt chạy đều làm nó thay đổi. Mình đã khôi phục bằng `git restore`. Trước mỗi lần commit nên chạy lại lệnh này.

## Bạn cần làm
**Cho mình MSSV của bạn.** Báo cáo hiện đang ghi `DRYRUN` (chỉ dùng để chạy thử, đã đưa vào gitignore). Báo cáo nộp phải chạy bằng MSSV thật:

```bash
STUDENT_ID=<MSSV> npm run test:all
```

Bước tiếp theo là **Giai đoạn 1: thiết kế ≥12 test case cho FR-05**.
````

<details><summary>Thao tác công cụ AI đã chạy (39)</summary>

1. `mcp__ccd_turn__update_plan`
2. `Bash: Check hook output, student ID, SUT config`
3. `Bash: Read DB init and seeding logic`
4. `Bash: Install dependencies for backend and both frontends`
5. `mcp__ccd_turn__update_plan`
6. `Bash: Install Playwright and three browsers`
7. `Bash: Check HTML reporter options in installed version`
8. `Bash: List backend routes and frontend API base`
9. `mcp__ccd_turn__update_plan`
10. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\run-context.ts`
11. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\playwright.config.ts`
12. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\fixtures\base.ts`
13. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\utils\data.ts`
14. `Bash: Read login and products endpoints`
15. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\data\env.json`
16. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\global-setup.ts`
17. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\data\smoke.json`
18. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\tests\smoke.spec.ts`
19. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\scripts\run-all.mjs`
20. `Bash: Set npm scripts, tsconfig, gitignore; typecheck`
21. `Bash: Fix module resolution and re-run typecheck`
22. `mcp__ccd_turn__update_plan`
23. `Bash: Run smoke suite on all three browsers`
24. `Bash: Check Firefox binary install`
25. `Bash: Reinstall Firefox for Playwright and retest launch`
26. `PowerShell: Diagnose why Windows blocks Firefox exe`
27. `PowerShell: Read SideBySide event log details`
28. `Bash: Check mozglue and core Firefox DLLs present`
29. `Bash: Check installed branded browsers and BiDi support`
30. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\playwright.config.ts`
31. `Bash: Retry smoke on Firefox via moz-firefox channel`
32. `Bash: Serve smoke Firefox HTML report locally`
33. `mcp__Claude_Browser__preview_start: http://localhost:9323`
34. `mcp__Claude_Browser__browser_batch`
35. `mcp__Claude_Browser__preview_stop`
36. `Bash: Stop report server and check git status`
37. `Bash: Restore DB file changed by test runs`
38. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\README.md`
39. `mcp__ccd_turn__wrap_up`

</details>

---

<a id="interaction-6"></a>
## Interaction 6

- **Công cụ AI:** Claude Code
- **Ngày giờ (prompt):** 2026-11-17T10:04:08+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
<task-notification>
<task-id>b0bj8c4jw</task-id>
<tool-use-id>toolu_01WEnXmxDZLo2CqUAdtQHyjm</tool-use-id>
<output-file>C:\Users\MINHTH~1\AppData\Local\Temp\claude\26e342ffe24a6f29\0c967723-8194-408c-bda6-1ff235a5b3bc\tasks\b0bj8c4jw.output</output-file>
<status>failed</status>
<summary>Background command "Serve smoke Firefox HTML report locally" failed with exit code 1</summary>
</task-notification>
```

### Output của AI

_Chưa có output (lượt đang chạy hoặc bị ngắt)._

---

<a id="interaction-7"></a>
## Interaction 7

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T10:05:08+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T10:05:29+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
Commit the working tree changes with a sensible message.
```

### Output của AI

```text
Mình đã commit thành 2 commit trên nhánh `HW4_THMTHANG`, **chưa push**:

1. `2d13d80` **chore(hw04): add assignment brief and AI audit-log skill with hooks**: đề HW04, AI Templates, skill `ai-audit-log` và hook trong `.claude/`, cùng log audit hiện có trong `hw04/ai-audit/`.
2. `d166885` **test(hw04): scaffold Playwright suite for 3 browsers with Run-by reports**: toàn bộ `hw04/automation/`. Commit này có sửa `smoke.spec.ts` nên **được tính** vào mốc ≥8 commit có sửa test script mà đề yêu cầu.

Ngoài 2 commit này:
- **Không commit** `hw04/automation/reports/summary.*`: đó là kết quả chạy thử với `DRYRUN`, không phải MSSV thật. Sẽ tạo lại khi chạy bằng MSSV thật.
- Trước khi commit, mình đã khôi phục `backend/database.sqlite` (bị thay đổi do backend seed lại DB khi chạy test), nên commit không chứa file này.
- Các cảnh báo LF → CRLF của git trên Windows là vô hại.
```

<details><summary>Thao tác công cụ AI đã chạy (3)</summary>

1. `Bash: Preview files that would be staged`
2. `Bash: Create two commits for audit skill and Playwright scaffold`
3. `mcp__ccd_turn__wrap_up`

</details>

---

<a id="interaction-8"></a>
## Interaction 8

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T10:05:38+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T10:06:21+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
MSSV của tui là 23120354
```

### Output của AI

```text
Update README commands too, then run a quick check.

Mình đã lưu MSSV **23120354** để mọi báo cáo HTML tự ghi `Run by: 23120354`. Chạy lại smoke trên Chromium: pass 3/3, dòng setup ghi `23120354 | Smoke — kiểm tra môi trường | chromium | 2026-11-17T03:05:58.014Z`.

- **[student.json](hw04/automation/student.json)** chứa MSSV. [run-context.ts](hw04/automation/run-context.ts) và [run-all.mjs](hw04/automation/scripts/run-all.mjs) đọc MSSV từ file này, nên từ giờ chỉ cần chạy `npm run test:all`. Biến môi trường `STUDENT_ID` vẫn dùng được nếu muốn ghi đè.
- **[README.md](hw04/automation/README.md)**: đã bỏ `STUDENT_ID=<MSSV>` khỏi các lệnh ví dụ.
- Mình cũng ghi nhớ MSSV và phạm vi HW04 (FR-05/07/19) để dùng cho các phiên sau.

Các thay đổi này **chưa commit**. Trong danh sách thay đổi còn có các file trong `hw04/ai-audit/`, vì hook tự cập nhật log mỗi lượt chat. Nên gom log vào cùng lúc commit code.
```

<details><summary>Thao tác công cụ AI đã chạy (9)</summary>

1. `mcp__ccd_turn__update_plan`
2. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\student.json`
3. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\run-context.ts`
4. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\run-context.ts`
5. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\scripts\run-all.mjs`
6. `Bash: Update README, typecheck, run smoke with real ID`
7. `Write: C:\Users\Minh Thang\.claude\projects\D--HCMUS-Nam-4-Testing-HW-HW4-eshop-sut\memory\student-id-and-hw04.md`
8. `Bash: Index memory and check git status`
9. `mcp__ccd_turn__wrap_up`

</details>

---

<a id="interaction-9"></a>
## Interaction 9

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T10:09:35+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T10:11:40+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
Bắt đầu FR-05
```

### Output của AI

```text
Có một kết quả lạ: tìm "phím" trả về 0 sản phẩm, dù DB có "Bàn phím cơ Keychron Q1". Mình kiểm tra lại bằng Python để loại trừ lỗi encoding của shell.

Bước 1 (thiết kế test) của FR-05 đã xong, file để bạn duyệt: [hw04/design/FR-05_test_design.md](hw04/design/FR-05_test_design.md). Theo đúng yêu cầu "dẫn AI từng bước" của đề, mình **chưa viết script**. Bạn duyệt bảng test case trước, rồi mình mới sinh file JSON và spec.

## Cách mình làm
1. **Tách 7 quy tắc (R1–R7)** từ đặc tả FR-05: lưới đủ sản phẩm, alt, giá ₫, tìm theo tên, hiển thị từ khóa an toàn, loading, empty state, một `<h1>`.
2. **Khảo sát SUT**: đọc `Home.jsx` và gọi API tìm kiếm với 15 từ khóa. Những điểm đáng chú ý:
   - `o'` → **HTTP 500**, lộ lỗi SQLite.
   - `%`, `_`, `' OR '1'='1` → trả về **cả 5** sản phẩm (ký tự đại diện / SQL injection).
   - `BÀN PHÍM` → 0 kết quả, dù `bàn phím` có kết quả. Lý do: `LIKE` của SQLite chỉ không phân biệt hoa thường với chữ ASCII.
   - Code: ảnh có `alt=""`, giá ghi "VND", từ khóa được render như HTML, có 2 thẻ `<h1>`, không có loading lẫn empty state.
3. **11 lớp tương đương** cho từ khóa. **BVA theo số kết quả** (0 / 1 / nhiều / tất cả), vì đặc tả không quy định độ dài từ khóa nên mình không tự đặt biên.

## Kết quả: 17 test case
Gồm 5 positive, 4 negative, 8 edge, vượt mức tối thiểu 12. Theo khảo sát, khoảng **10 case sẽ fail do lỗi thật của SUT**, đủ làm nguồn cho bug report và GitHub Issue. Có 4 điểm đặc tả mơ hồ ("alt mô tả", "tỷ lệ chuẩn", câu chữ của empty state, dạng của loading), mình đã ghi rõ trong mục 7 để đưa vào phần "không tự động hóa được hoàn toàn".

## Cần bạn quyết định
Hai nhóm case dựa trên **giả định**, không có chữ nào trong đặc tả nói rõ:
- **FR05-09 / FR05-11**: tìm kiếm không phân biệt hoa thường, kể cả chữ có dấu.
- **FR05-16**: ký tự `%` phải được coi là chữ thường.

Mình đề xuất **giữ cả 17 case**, vì đây là kỳ vọng hợp lý của người dùng và giúp bộ test phát hiện lỗi thật. Nếu bỏ 3 case này thì vẫn còn 14, vẫn đủ mức tối thiểu 12.
```

<details><summary>Thao tác công cụ AI đã chạy (12)</summary>

1. `mcp__ccd_turn__update_plan`
2. `Bash: List web frontend source files`
3. `Read: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\frontend-web\src\pages\Home.jsx`
4. `Bash: Read App routes and HW03 bugs about search`
5. `Bash: Probe search API behavior with sample inputs`
6. `Bash: Probe Vietnamese search via Python with proper encoding`
7. `PowerShell: Stop the probe backend and restore DB file`
8. `mcp__ccd_turn__update_plan`
9. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\design\FR-05_test_design.md`
10. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\design\FR-05_test_design.md`
11. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\design\FR-05_test_design.md`
12. `mcp__ccd_turn__wrap_up`

</details>

---

<a id="interaction-10"></a>
## Interaction 10

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T10:13:58+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T10:14:19+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
Bạn có dựa vào testcase đã làm ở HW2 không hay là tự làm lại
```

### Output của AI

```text
Có một nhánh `origin/HW2_THMTHANG` chưa được merge vào nhánh hiện tại. Mình kiểm tra xem bài HW02 hoàn chỉnh có nằm ở đó không.

Mình **tự làm lại, không dựa vào test case của HW02**. Lý do là trong repo không có test case HW02 nào. Mình đã kiểm tra:

- [hw02/submission/HW02_Main_Report.md](hw02/submission/HW02_Main_Report.md) trên nhánh hiện tại: các bảng test case đều trống, có 22 chỗ ghi "_Chưa điền_" hoặc "_Chưa chạy_".
- Nhánh `origin/HW2_THMTHANG` trên GitHub: cũng chỉ có khung báo cáo (17 chỗ "_Chưa điền_"). Ba commit HW02 chỉ thêm khung báo cáo và 2 skill (`domain-testing`, `ai-audit-log`).
- Không có file test case HW02 nào khác (Excel, CSV…) trong repo.

Vì vậy bộ 17 case FR-05 được dựng từ **đặc tả FR-05**, **code thật** của `Home.jsx`, **kết quả gọi API thật**, cùng các bug liên quan đã ghi ở HW03 (BUG-02, BUG-13, BUG-17). Cách làm theo Domain Testing + BVA giống skill `domain-testing` của HW02, nhưng nội dung là mới.

**Điều này ảnh hưởng tới bài nộp.** Đề HW04 yêu cầu dùng lại 3 tính năng của HW02, và "chuyển test case thành script". Có 2 khả năng:

1. **Bạn đã làm test case HW02 ở chỗ khác** (Excel, Google Sheets, Word, bản nộp Moodle…): gửi mình đường dẫn file. Mình sẽ đối chiếu với bộ 17 case này, giữ đúng mã TC của HW02 và chỉ bổ sung những case còn thiếu. Như vậy sẽ chặt chẽ nhất khi chấm.
2. **HW02 thật sự chưa có test case:** giữ bộ thiết kế mới. Trong báo cáo chính, mình sẽ thêm một mục ghi rõ: *"Test case HW02 không có sẵn (báo cáo HW02 chỉ có khung), nên test case cho HW04 được thiết kế lại từ đặc tả theo Domain Testing/BVA"*. Đề cũng cho phép tự khai báo khi HW02 không có sẵn, miễn nêu rõ lý do.

Bạn thuộc trường hợp nào? Trong lúc chờ, câu hỏi về 2 nhóm case dựa trên giả định (FR05-09/11 và FR05-16) vẫn còn mở.
```

<details><summary>Thao tác công cụ AI đã chạy (2)</summary>

1. `Bash: Search all branches for HW02 test cases`
2. `Bash: Inspect HW02 branch for completed test cases`

</details>

---

<a id="interaction-11"></a>
## Interaction 11

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T10:15:59+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T10:17:23+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
Tui mới khôi phục lại toàn bộ thư mục hw2 bạn đọc lại thử và gitignore cái hw2
```

### Output của AI

```text
HW02 thật ra **có đầy đủ test case**: FR-05 gồm 7 case trong minimum set và 8 case BVA, đã chạy và có GitHub Issues. Mình xem tiếp bảng bug tổng hợp để lấy link issue.

Mình đã đọc lại hw02. Lần trước mình kết luận "HW02 không có test case" là **sai**: lúc đó repo chỉ có khung báo cáo, còn bản đầy đủ là bản bạn vừa khôi phục.

## HW02 có gì (FR-05)
Theo [hw02/Main_Report.md](hw02/Main_Report.md):
- **15 test case**: 7 case minimum set (TC-FR05-01 → 07) và 8 case BVA (BVA-FR05-01 → 08).
- Đã chạy tay: **3 pass, 12 fail**. Có 7 bug, ghi lên GitHub Issues **#1–#5**, ảnh nằm trong `hw02/bug-evidence/`.
- FR-07 có 16 case, FR-19 có 19 case. Hai tính năng này cũng sẽ lấy từ HW02.

## Đã sửa thiết kế FR-05
Mình viết lại [hw04/design/FR-05_test_design.md](hw04/design/FR-05_test_design.md):
- **Giữ nguyên 15 case HW02**: đúng mã, đúng Expected Output, ghi kèm kết quả HW02 và số Issue. Mỗi case có thêm cột **cách dựng dữ liệu khi tự động hóa**:
  - Seed thật cho các case tìm kiếm thông thường.
  - `page.route` làm chậm, chặn hoặc trả dữ liệu giả cho loading, lỗi API và bản ghi thiếu ảnh.
  - Fixture DB tạm thời cho các case BVA cần sản phẩm tên `a` / `ab`, khôi phục lại sau khi chạy.
- **Bổ sung 3 case mới**, những lớp HW02 chưa phủ:
  - Từ khóa chỉ có trong mô tả (`Điện thoại`).
  - Dấu nháy `o'` làm lộ lỗi SQL.
  - Ký tự `%` trả về cả 5 sản phẩm.
- **Bỏ** 2 case hoa/thường mình đề xuất lần trước, để nhất quán với HW02 (HW02 đã chủ động không suy ra quy tắc hoa/thường vì đặc tả không nói). Câu hỏi đang mở ở lượt trước vì vậy không còn cần trả lời.
- Tổng **18 case**. 7 case exploratory sẽ có tag `@exploratory` trong báo cáo, giống cách HW02 phân biệt.

## Về `.gitignore`
Mình đã thêm `hw02/` vào [.gitignore](.gitignore), nên các file mới khôi phục không còn hiện trong git. Tuy nhiên **11 file hw02 cũ** (khung báo cáo, 2 skill) đã được commit từ trước. Git vẫn theo dõi chúng và báo đã sửa/xoá. Muốn git bỏ qua hẳn thì phải gỡ chúng khỏi git bằng `git rm --cached`: file trên máy giữ nguyên, nhưng ở commit tiếp theo chúng sẽ biến mất khỏi nhánh `HW4_THMTHANG`.
```

<details><summary>Thao tác công cụ AI đã chạy (11)</summary>

1. `mcp__ccd_turn__update_plan`
2. `Bash: List restored hw02 files and git status`
3. `Bash: Outline HW02 main report`
4. `Read: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw02\Main_Report.md`
5. `Read: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw02\Main_Report.md`
6. `Bash: Read HW02 FR-05 demo notes and root gitignore`
7. `Bash: Add hw02 to gitignore and check tracked files`
8. `mcp__ccd_turn__update_plan`
9. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\design\FR-05_test_design.md`
10. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\design\FR-05_test_design.md`
11. `mcp__ccd_turn__wrap_up`

</details>

---

<a id="interaction-12"></a>
## Interaction 12

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T10:19:18+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T10:21:10+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
Bạn ghi lại đầy đủ trong test_design không chỉ ghi là từ HW02 ghi vì tui chỉ nộp folder HW4 mà nếu vậy thì làm sao TC có thể biết
```

### Output của AI

```text
Bạn nói đúng: chỉ ghi "lấy từ HW02" thì người chấm không biết test case là gì. Mình đã viết lại [hw04/design/FR-05_test_design.md](hw04/design/FR-05_test_design.md) để **đọc riêng vẫn hiểu**, không cần thư mục hw02.

## Nội dung bây giờ có đủ
1. **Căn cứ đặc tả:** 7 quy tắc FR-05, kèm yêu cầu chung liên quan (FR-21: `₫` và 1 `<h1>`; FR-24: empty state có icon/hình, alt không rỗng; API 3.1) và bảng 5 sản phẩm seed.
2. **Domain Testing của HW02, chép lại đầy đủ:**
   - Bảng biến Input/Output.
   - 10 lớp tương đương EC01–EC10 kèm Expected Output.
   - Giải thích nhóm exploratory và output checkpoint.
   - Bảng test phủ từng EC và bộ tối thiểu 7 test.
3. **BVA của HW02:** bảng biến có biên (LB/UB, điểm biên, lý do), cách dựng fixture có kiểm soát, và 8 case BVA-FR05-01 → 08.
4. **Kết quả chạy tay HW02:** Actual Output của cả 15 case (3 PASS, 12 FAIL) và 7 bug, mỗi bug có **link đầy đủ tới GitHub Issue #1–#5** và ảnh bằng chứng.
5. **Bổ sung HW04:** kết quả khảo sát API và 3 case mới (TC-FR05-08 → 10). Có giải thích vì sao không thêm case hoa/thường.
6. **Cách tự động hóa từng case trong 18 case:** dùng seed thật, `page.route` hay fixture DB; tag `@exploratory`; các kiểu assertion; những điểm không tự động hóa được hoàn toàn.

## Ảnh bằng chứng
Mình đã chép 5 ảnh bug FR-05 của HW02 vào [hw04/design/evidence-hw02/](hw04/design/evidence-hw02/). Đã kiểm tra: mọi link ảnh đều mở được, và tài liệu không còn link nào trỏ ra ngoài thư mục `hw04`.

Khi làm FR-07 và FR-19, mình sẽ viết tài liệu thiết kế theo đúng cách này.
```

<details><summary>Thao tác công cụ AI đã chạy (7)</summary>

1. `mcp__ccd_turn__update_plan`
2. `Bash: Copy FR-05 evidence; read FR-21 and API 3.1`
3. `Bash: Read FR-24 feedback requirements`
4. `mcp__ccd_turn__update_plan`
5. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\design\FR-05_test_design.md`
6. `Bash: Verify no links leave hw04 and images exist`
7. `mcp__ccd_turn__wrap_up`

</details>

---

<a id="interaction-13"></a>
## Interaction 13

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T10:23:20+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T10:34:07+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
Duyệt, sinh script
```

### Output của AI

```text
18 case đã nằm trong file JSON, chia thành 8 nhóm theo kiểu kịch bản. Giờ mình viết Page Object, helper fixture DB và bộ đọc dữ liệu theo nhóm.

Nhật ký review đã viết xong. Bộ FR-05 đang chạy trên 3 trình duyệt (mất khoảng 8 phút); khi chạy xong mình sẽ báo kết quả.
```

<details><summary>Thao tác công cụ AI đã chạy (20)</summary>

1. `mcp__ccd_turn__update_plan`
2. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\data\fr05.json`
3. `mcp__ccd_turn__update_plan`
4. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\utils\data.ts`
5. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\utils\db.ts`
6. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\pages\HomePage.ts`
7. `mcp__ccd_turn__update_plan`
8. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\tests\fr05-product-search.spec.ts`
9. `Bash: Typecheck and list FR-05 tests`
10. `Bash: Snapshot AI draft, run FR-05 on Chromium`
11. `Bash: Summarize each FR-05 test's errors`
12. `mcp__ccd_turn__update_plan`
13. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\tests\fr05-product-search.spec.ts`
14. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\tests\fr05-product-search.spec.ts`
15. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\tests\fr05-product-search.spec.ts`
16. `Bash: Rerun FR-05 on Chromium after script fixes`
17. `Bash: List all TC-FR05-01 error lines`
18. `mcp__ccd_turn__update_plan`
19. `Bash: Run FR-05 on all three browsers`
20. `Write: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\review\FR-05_ai_review.md`

</details>

---

<a id="interaction-14"></a>
## Interaction 14

- **Công cụ AI:** Claude Code (claude-opus-5-5)
- **Ngày giờ (prompt):** 2026-11-17T10:41:08+07:00
- **Ngày giờ (kết thúc):** 2026-11-17T11:01:37+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
Chạy xong rồi báo kết quả cho tui
```

### Output của AI

```text
Đã sửa xong, typecheck pass. Lượt chạy hiện tại (đang ở WebKit) vẫn dùng code cũ. Khi lượt này xong, mình sẽ chạy lại cả 3 trình duyệt bằng code mới để 3 báo cáo nhất quán, rồi báo kết quả cho bạn.

Lượt chạy cũ đã xong. Giờ mình chạy lại cả 3 trình duyệt bằng code đã sửa.

Cả 3 trình duyệt giờ **cho kết quả giống hệt nhau**, và không còn lỗi do harness hay timeout. Mình cập nhật nhật ký review với 2 lỗi vừa phát hiện trên Firefox.

FR-05 đã chạy xong trên cả 3 trình duyệt. **Mỗi trình duyệt 3 pass / 15 fail**, giống nhau hoàn toàn, không còn lỗi do script hay timeout.

| Trình duyệt | Run at (ISO 8601) | Pass | Fail | Thời gian | Báo cáo |
|---|---|---|---|---|---|
| Chromium | 2026-11-17T03:52:17.781Z | 3 | 15 | 156 s | `reports/fr05-chromium/index.html` |
| Firefox | 2026-11-17T03:54:55.461Z | 3 | 15 | 216 s | `reports/fr05-firefox/index.html` |
| WebKit | 2026-11-17T03:58:32.542Z | 3 | 15 | 148 s | `reports/fr05-webkit/index.html` |

**Ba case pass** (TC-FR05-02, BVA-FR05-02, BVA-FR05-03) đúng bằng ba case PASS khi chạy tay ở HW02. **15 case fail đều do lỗi thật của SUT** hoặc do kỳ vọng exploratory chưa được đáp ứng: không có loading/empty state, `alt=""`, giá "VND", 2 thẻ `<h1>`, từ khóa bị render HTML, `%` trả về cả 5 sản phẩm, `o'` gây HTTP 500 lộ lỗi SQLite…

## Đã sinh
- **[data/fr05.json](hw04/automation/data/fr05.json):** 18 case chia thành 8 nhóm kịch bản. Script không chứa dữ liệu viết cứng.
- **[pages/HomePage.ts](hw04/automation/pages/HomePage.ts):** Page Object dùng locator theo vai trò và chữ hiển thị, không phụ thuộc class Tailwind.
- **[utils/db.ts](hw04/automation/utils/db.ts):** fixture DB tạm thời cho các case BVA, luôn khôi phục dữ liệu sau khi chạy.
- **[tests/fr05-product-search.spec.ts](hw04/automation/tests/fr05-product-search.spec.ts):** dùng 6 kiểu assertion (`toHaveCount`, `toHaveText`/`toMatch` regex, `toBeVisible`/`toBeHidden`, kiểm tra status và dữ liệu API, `expect.soft`, `toHaveAttribute`). Mỗi test có tag `@exploratory`/`@hw02`/`@hw04` và link Issue trong báo cáo.

## 5 lỗi của script AI sinh đã được sửa
Chi tiết trong [hw04/review/FR-05_ai_review.md](hw04/review/FR-05_ai_review.md). Bản AI sinh nguyên gốc được lưu ở `hw04/review/ai-draft-fr05/` để so sánh:
1. **Soft assertion có retry** làm TC-FR05-01 chạm timeout 30 s, nên kiểm tra `<h1>` không bao giờ chạy.
2. **Poll `naturalWidth`** để kiểm tra ảnh: chậm và dễ flaky.
3. **Test loading không kiểm tra route làm chậm** có thật sự bắt được request hay không.
4. **Firefox giữ HTTP cache** giữa các test, backend trả 304 không có body, làm fail BVA-FR05-02/03.
5. **`fill()` trên Firefox không kích hoạt React**, nên app luôn tìm với từ khóa rỗng: TC-FR05-09 **pass sai**, TC-FR05-02 pass "ăn may". Lỗi này phát hiện được nhờ so sánh kết quả giữa 3 trình duyệt. Đây là ví dụ rất tốt để kể trong video.

## Còn lại cho FR-05
- **Tạo 2 GitHub Issue mới:** `%` trả về toàn bộ sản phẩm (TC-FR05-10), `o'` lộ lỗi SQL (TC-FR05-09). Mình sẽ soạn nội dung và ảnh; bạn đồng ý thì mình mới tạo.
- **Bạn tự review code** và điền vào bảng "Sinh viên tự review" ở cuối file review. Đề chấm phần này là review của con người.
- Báo cáo HTML cuối cùng nên chạy lại một lần nữa ngay trước khi nộp, cùng FR-07 và FR-19, để có đủ 9 báo cáo.
```

<details><summary>Thao tác công cụ AI đã chạy (14)</summary>

1. `Bash: Check FR-05 three-browser run progress`
2. `Bash: Read Firefox errors for BVA fixture cases`
3. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\fixtures\base.ts`
4. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\tests\fr05-product-search.spec.ts`
5. `Bash: Typecheck fix and check run status`
6. `Bash: Rerun FR-05 on three browsers with fixes`
7. `Bash: Probe how Firefox and Chromium send o' search`
8. `Bash: Probe Firefox o' search with request logging`
9. `Bash: Compare fill vs typing for quotes in Firefox`
10. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\automation\pages\HomePage.ts`
11. `Bash: Rerun FR-05 on all browsers with input fix`
12. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\review\FR-05_ai_review.md`
13. `Edit: D:\HCMUS\Nam_4\Testing\HW\HW4\eshop-sut\hw04\review\FR-05_ai_review.md`
14. `mcp__ccd_turn__wrap_up`

</details>

---

<a id="interaction-15"></a>
## Interaction 15

- **Công cụ AI:** Claude Code
- **Ngày giờ (prompt):** 2026-11-17T10:41:53+07:00
- **Session:** `0c967723-8194-408c-bda6-1ff235a5b3bc`

### Prompt

```text
<task-notification>
<task-id>bddh2itc4</task-id>
<tool-use-id>toolu_016UqgdEc78hBeZfmRxPCB6r</tool-use-id>
<output-file>C:\Users\MINHTH~1\AppData\Local\Temp\claude\26e342ffe24a6f29\0c967723-8194-408c-bda6-1ff235a5b3bc\tasks\bddh2itc4.output</output-file>
<status>completed</status>
<summary>Background command "Run FR-05 on all three browsers" completed (exit code 0)</summary>
</task-notification>
```

### Output của AI

_Chưa có output (lượt đang chạy hoặc bị ngắt)._
