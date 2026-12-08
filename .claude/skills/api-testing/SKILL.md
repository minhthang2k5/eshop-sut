---
name: api-testing
description: Thiết kế, sinh, audit và chạy test case API từ đặc tả (API specification + FR/SEC) theo slide "API Testing — Requirements, Techniques & Examples" và kỹ thuật Domain Testing (EP/BVA) của môn CSC13003 — đi từng bước Input/Output → Domain partitions + BVA → State transitions → Security (auth matrix, BOLA/BFLA, SEC-01…07, OWASP API Top 10) → Schema/contract → NFR áp dụng được → ghép test case → kiểm tra độ phủ → xuất Postman collection (có header X-Student-Id), Excel và chạy Newman. Dùng khi người dùng muốn sinh test case cho một API/endpoint, audit test case API do AI sinh (VALID/INVALID/INCOMPLETE), bổ sung case AI bỏ sót, tạo Postman collection/Newman report, hoặc demo AI test generator (ví dụ "sinh test cho GET /api/products", "audit test case API 2", "build collection cho API cart", "chạy newman").
---

# API Testing — AI-first, đi từng bước, có điểm dừng cho người duyệt

Skill này biến đặc tả API thành bộ test case chạy được, theo đúng trình tự kỹ thuật đã học. **AI soạn nháp từng bước; người học duyệt, sửa và chịu trách nhiệm kết quả.** Không bao giờ sinh tất cả bằng một lượt — mỗi bước tạo một file riêng rồi **dừng lại** chờ người dùng xác nhận (trừ khi họ nói rõ "chạy liền các bước").

Bảng đối chiếu slide ↔ skill: [references/theory-map.md](references/theory-map.md).

## Đầu vào cần có

| Đầu vào | Ví dụ trong EShop | Bắt buộc |
|---|---|---|
| Đặc tả endpoint | `api_specification.md` | Có |
| Yêu cầu chức năng / bảo mật | `README.md` (FR-xx, bảng SEC-01…SEC-07) | Có |
| Endpoint mục tiêu + FR liên quan | `GET /api/products?search=` — FR-05 | Có |
| Thư mục làm việc cho API | `hw06/ai-draft/api1-products/` | Có (hỏi nếu chưa có) |
| MSSV cho header `X-Student-Id` | `23120354` | Có khi build collection |
| Mục tiêu số case | mặc định ≥ 35 | Không |

## Nguyên tắc oracle (đọc trước khi làm)

1. **Đặc tả quyết định đúng/sai, không phải code.** Không đọc `server.js` để suy ra Expected Output. Code chỉ được dùng ở bước Extend/triage để giải thích *vì sao* fail, và phải ghi rõ.
2. Mỗi case ghi `type`: **Spec** (trích được FR/SEC/spec), **Baseline** (chuẩn chung của API: mã HTTP đúng ngữ nghĩa, không lộ stack trace, JSON hợp lệ…, xem [api-techniques.md §2](references/api-techniques.md)), **Exploratory** (giả thuyết rủi ro chưa có tài liệu). Chỉ FAIL của case Spec mới gọi là bug vi phạm requirement; FAIL Baseline/Exploratory là *candidate bug* kèm lý do.
3. Spec không nêu mã lỗi cụ thể → ghi kỳ vọng theo ngữ nghĩa HTTP (slide 24: 400/401/403/404) và đánh dấu `Baseline`, không bịa thông báo lỗi.
4. Không tuyên bố PASS/FAIL hay bug khi chưa chạy. Kết quả chạy lấy từ Newman, không tự viết.
5. Dữ liệu đăng nhập chỉ lấy từ seed/fixture của dự án (`backend/database.js`) hoặc tài khoản test tự tạo; không dùng mật khẩu thật.

## Quy trình 9 bước (mỗi bước = 1 file + 1 điểm dừng)

Lưu file theo mẫu `<workdir>/0N-<ten-buoc>.md`. Prompt mẫu cho từng bước: [references/prompts.md](references/prompts.md).

### Bước 0 — Trích model endpoint
`python .claude/skills/api-testing/scripts/spec_to_model.py api_specification.md --requirements README.md --filter "<path>" --out <workdir>/model.json`
Kiểm tra lại model (method, path, auth, body fields, response mẫu). Model chỉ là gợi ý cú pháp: chỗ nào script đoán (`auth`, kiểu dữ liệu) phải được người dùng xác nhận.

### Bước 1 — Input & Output (anatomy, slide 6)
Liệt kê **mọi** input: path param, query, header (`Authorization`, `Content-Type`), từng field body, *trạng thái hệ thống* (dữ liệu đang có, vai trò user). Liệt kê output: status, body, schema, header, latency, **side-effect** (trạng thái thay đổi, đọc lại được). Ghi nguồn spec cho từng ràng buộc; chỗ spec im lặng ghi `chưa xác định`.
→ `01-input-output.md`

### Bước 2 — Domain partitions + BVA (S04)
Làm đúng quy trình [domain-testing-procedure.md](references/domain-testing/domain-testing-procedure.md) cho từng tham số: EC Valid/Invalid (đánh số EC1…), bảng coverage, minimum set (mỗi Invalid test chỉ sai **một** điều kiện), BVA chín điểm cho miền có thứ tự. Với API, thêm các trục riêng ở [api-techniques.md §3](references/api-techniques.md): thiếu field, sai kiểu JSON, `null`, body rỗng/không phải JSON, field thừa, chuỗi rỗng/whitespace, Unicode, độ dài cực trị. Header `Authorization` cũng là một tham số có partition.
→ `02-partitions.md`

### Bước 3 — State transitions
Vẽ state model của tài nguyên/phiên (ví dụ giỏ rỗng → có hàng; user tồn tại → bị xóa; đơn `pending → confirmed → shipping → delivered`, nhánh `canceled`). Lập bảng chuyển hợp lệ + **chuyển không hợp lệ** (0-switch), test nhiều bước có `save` biến giữa các bước, và **đọc lại side-effect** sau mỗi lệnh ghi. Xem [api-techniques.md §4](references/api-techniques.md).
→ `03-state.md`

### Bước 4 — Security
Đi hết [security-checklist.md](references/security-checklist.md): auth matrix (không token / token sai / token giả mạo khóa / sai role → 401/403), BOLA (user A đụng tài nguyên user B), BFLA (user thường gọi API admin), BOPLA (mass assignment `role`, lộ field nhạy cảm như `password`, `reset_token`), injection (SQLi, XSS lưu trữ), lộ lỗi nội bộ, tiêu thụ tài nguyên không giới hạn. Mỗi case gắn `SEC-0x` và/hoặc `OWASP-APIx`.
→ `04-security.md`

### Bước 5 — Schema / contract (slide 10–13)
Viết JSON Schema cho từng response thành công **từ spec** (tên field, kiểu, required, `additionalProperties` khi spec quy định field không được có). Thêm case khẳng định response lỗi cũng là JSON có field lỗi (error contract, slide 22). Kiểm schema trên **mọi phần tử** của mảng, không chỉ phần tử đầu.
→ `05-schema.md` (+ khối `schemas` trong cases.json)

### Bước 6 — NFR áp dụng được (slide 14–23)
Chọn NFR kiểm được bằng black-box qua Postman: Error handling (đúng mã cho từng lỗi, không stack trace), Reliability (gọi lặp không tạo bản ghi trùng; xóa hai lần), Performance nhẹ (`max_ms`, mặc định 2000 ms theo slide 15), Rate limiting (burst → 429, Exploratory nếu spec không yêu cầu). NFR không kiểm được (Availability, Logging…) ghi `Không áp dụng` kèm lý do. Xem [api-techniques.md §6](references/api-techniques.md).
→ `06-nfr.md`

### Bước 7 — Ghép test case
Gộp kết quả Bước 2–6 vào `cases.json` theo [case-format.md](references/case-format.md). Mỗi case: id, title, technique, type, source (`AI`/`Student`), refs, partitions, oracle, steps (request + expect + save). Rồi kiểm tra:
`python .claude/skills/api-testing/scripts/coverage_check.py <workdir>/cases.json --model <workdir>/model.json --out <workdir>/07-coverage.md`
Sửa đến khi không còn **ERROR**; WARNING phải được giải thích hoặc xử lý. Nếu thiếu số lượng, quay lại bước còn hổng — **không** thêm case trùng cho đủ số.

### Bước 8 — Audit + Extend (người học làm, AI hỗ trợ)
Theo [audit-guide.md](references/audit-guide.md): gắn `audit.verdict` = VALID / INVALID / INCOMPLETE cho từng case AI sinh, có lý do và bản sửa; thêm ≥ 5 case `source: "Student"` mà AI bỏ sót (ưu tiên security + state) kèm giải thích vì sao AI bỏ sót. Khi hỗ trợ audit, AI chỉ **đề xuất** nhãn; nhãn cuối cùng do người dùng quyết định.
→ `08-audit.md`

### Bước 9 — Build & chạy
```
python .claude/skills/api-testing/scripts/build_collection.py <workdir>/cases.json --student-id <MSSV> --out postman/<API>.postman_collection.json --env-out postman/<API>.postman_environment.json
python .claude/skills/api-testing/scripts/cases_to_xlsx.py <workdir>/cases.json [cases khác...] --out testcases/TestCases.xlsx
npx newman run postman/<API>.postman_collection.json -e postman/<API>.postman_environment.json -r cli,htmlextra,json --reporter-htmlextra-export reports/newman/<API>.html --reporter-json-export reports/newman/<API>.json
```
Gộp nhiều API vào một collection: truyền nhiều file `cases.json`. Lọc case: `--include "API1-*"`, `--exclude "API2-TC1?"`, `--exclude-invalid` (bỏ case đã gắn INVALID ở Bước 8; case `manual: true` luôn bị bỏ vì cần thao tác tay), `--exclude-known-bugs` (bộ xanh cho lần chạy CI "all pass"), `--allow-known-bug "API3-TC04"` (giữ lại đúng một case known bug → lần chạy CI có một case fail). Sau khi chạy Newman với `-r json`, truyền `--newman <report>.json` cho `cases_to_xlsx.py` để điền cột Result và bảng Executed/Passed/Failed.
Chạy script từ **Git Bash** trên Windows: đặt `MSYS_NO_PATHCONV=1` trước lệnh, nếu không Git Bash đổi `/api/...` thành đường dẫn Windows. PowerShell không bị.
Collection có pre-request script cấp collection gắn `X-Student-Id` và `console.log` giá trị (bằng chứng chống gian lận). Reset DB về seed trước mỗi lần chạy để kết quả lặp lại được (EShop: khởi động lại `node backend/server.js` — `initDatabase()` xóa và seed lại bảng). Newman cài cục bộ trong `hw06/` (`npm ci` rồi `npx newman ...`). Sau khi chạy: đọc báo cáo, phân loại FAIL (bug thật / case sai / môi trường), cập nhật audit — **không** sửa Expected Output cho khớp bug.

## Đầu ra cuối cùng của một API

| File | Nội dung |
|---|---|
| `01…06-*.md` | Phân tích từng bước (bằng chứng làm từng bước, không một prompt) |
| `model.json`, `cases.json` | Model endpoint và bộ test case máy đọc được |
| `07-coverage.md` | Báo cáo độ phủ do script sinh |
| `08-audit.md` | Audit + case bổ sung + lý do AI bỏ sót |
| `*.postman_collection.json`, `*.postman_environment.json` | Chạy được bằng Postman/Newman |
| `TestCases.xlsx` | Test case + summary cho bài nộp |

## Giới hạn
- Script chỉ đọc spec dạng Markdown như `api_specification.md` (heading + dòng `METHOD /path` + khối JSON). Spec OpenAPI thì đọc tay vào model.
- Assertion được hỗ trợ: xem [case-format.md §4](references/case-format.md). Kiểm tra phức tạp hơn viết bằng `script` thô trong step.
- Skill không thay thế phán đoán: bộ case AI sinh là **bản nháp để review, không phải kết luận** (slide 31).
