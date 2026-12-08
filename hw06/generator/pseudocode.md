# HW06 — AI-driven API Test Generator: Pseudocode

> Thiết kế của generator đã dùng cho cả 3 API trong HW06. Bản cài đặt chạy được là Agent Skill `api-testing` (`.claude/skills/api-testing/`): `SKILL.md` (quy trình cho AI), `references/` (kỹ thuật, prompt mẫu, định dạng case) và `scripts/` (phần tất định, viết bằng Python).
> Pseudocode do AI (Claude Code) soạn từ skill, sinh viên duyệt. Sơ đồ đi kèm do sinh viên tự vẽ (đề §7, §11).

## 1. Ý tưởng thiết kế

| Nguyên tắc | Hệ quả trong thiết kế |
|---|---|
| **Đi từng kỹ thuật, không một prompt** (đề §2) | Mỗi kỹ thuật là một bước riêng, sinh một file, có **điểm dừng cho người duyệt** trước bước sau |
| **Đặc tả quyết định đúng/sai, không phải code** | Expected Output chỉ lấy từ spec/FR/SEC; mỗi case ghi `type` = Spec / Baseline / Exploratory |
| **AI làm phần sáng tạo, script làm phần tất định** | LLM: phân tích, phân hoạch, nghĩ kịch bản tấn công. Script: đọc spec, kiểm độ phủ, sinh Postman, Excel |
| **Một nguồn sự thật** | `cases.json` là bản duy nhất; collection Postman, Excel, bộ CI đều **sinh lại** từ nó, không sửa tay |
| **Kết quả lặp lại được** | Mỗi case có dữ liệu riêng (user/sản phẩm riêng), so snapshot trong case, case phá dữ liệu chạy cuối |

## 2. Đầu vào và đầu ra

```
INPUT
  spec_md        : api_specification.md     — endpoint, body mẫu, response mẫu
  req_md         : README.md                — FR-xx, bảng SEC-01..07
  endpoint       : ví dụ "/api/admin/users"  — API mục tiêu + FR liên quan
  workdir        : thư mục làm việc của API
  student_id     : "23120354"               — header X-Student-Id
  target_cases   : mặc định 35

OUTPUT (trong workdir)
  model.json, 01-input-output.md … 06-nfr.md   — phân tích từng bước
  cases.json, 07-coverage.md                   — bộ case + báo cáo độ phủ
  08-audit.md                                  — audit + case bổ sung (người làm)
  <API>.postman_collection.json / _environment.json
  TestCases_<API>.xlsx, Newman HTML/JSON report, 09-run*.md
```

## 3. Cấu trúc dữ liệu

```
TestCase {
  id          : "API3-TC04"
  title       : "[G04] User thường không xem được danh sách"
  technique   : EP | BVA | STATE | SEC | SCHEMA | NFR
  type        : Spec | Baseline | Exploratory          # mức độ chắc chắn của oracle
  source      : AI | Student
  refs        : ["FR-12", "SEC-03", "OWASP-API5"]
  partitions  : ["EC4", "EC9"]                         # lớp tương đương được phủ
  oracle, preconditions : text
  steps       : [Step]                                 # ≥ 1, chạy tuần tự
  audit       : { verdict: VALID|INVALID|INCOMPLETE|"", reason, fix }
  missed_reason, known_bug, run_last (bool|int), manual (bool)   # tùy chọn
}

Step {
  name
  request : { method, path, auth, query?, body? | raw_body?, headers?, repeat?, assert_each? }
  expect  : { status, schema?, max_ms?, assert: [ {op, path, value} ], script? }
  save    : { tên_biến: json_path }                    # truyền dữ liệu sang step sau
}

auth    : "none" | <profile> | "invalid" | "malformed" | "forged:<role>" | "alg_none:<role>" | "raw:<text>" | "{{biến}}"
Profile : { register?: body, login: body }             # Setup tạo user riêng, lưu token_<p>, userId_<p>
```

## 4. Thuật toán chính

```
function GENERATE_API_TESTS(spec_md, req_md, endpoint, workdir, student_id):
    # Bước 0 — script
    model ← SPEC_TO_MODEL(spec_md, req_md, filter = endpoint)
    HUMAN_CONFIRM(model.guessed)                       # auth, kiểu dữ liệu do script đoán

    # Bước 1–6 — LLM soạn, người duyệt từng bước
    io      ← STEP(1, "input-output",  ANALYSE_IO,         [model])
    parts   ← STEP(2, "partitions",    PARTITION_AND_BVA,  [model, io])
    states  ← STEP(3, "state",         STATE_TRANSITIONS,  [model, io, parts])
    sec     ← STEP(4, "security",      SECURITY_CASES,     [model, io, parts, states])
    schemas ← STEP(5, "schema",        SCHEMA_CONTRACT,    [model, io, all_cases_so_far])
    nfr     ← STEP(6, "nfr",           NFR_CASES,          [model, all_cases_so_far])

    # Bước 7 — ghép + kiểm độ phủ (script) cho tới khi sạch ERROR
    cases ← MERGE_AND_NUMBER(parts.tests, states.tests, sec.tests, schemas.tests, nfr.tests)
    cases.schemas ← schemas.definitions                # khối "schemas" nằm trong cases.json
    loop:
        report ← COVERAGE_CHECK(cases, model)
        if report.errors = ∅ and every warning is fixed or explained: break
        cases ← LLM_FIX(cases, report)                 # quay lại bước còn hổng, không thêm case trùng
    HUMAN_APPROVE(cases, report)

    # Bước 8 — người làm, AI chỉ chép
    SAVE(workdir/"cases.ai-original.json", cases)      # giữ bản AI gốc để đối chiếu
    template ← AUDIT_TEMPLATE(cases)                   # bảng trống, AI không đề xuất nhãn
    audit ← HUMAN_FILLS(template)                      # verdict + lý do + bản sửa, ≥ 5 case Student
    cases ← APPLY_AUDIT(cases, audit)                  # chép nguyên văn, cài đặt bản sửa

    # Bước 9 — script + Newman
    return BUILD_AND_RUN(cases, student_id, filters = {})


function STEP(n, name, generator, inputs):
    prompt ← PROMPT_TEMPLATE[n] + references(technique n) + inputs
    draft  ← LLM(prompt)                               # trả Markdown + danh sách test của bước
    WRITE(workdir/f"0{n}-{name}.md", draft)
    WAIT_FOR_HUMAN(draft)                              # "Duyệt" → tiếp; sửa → LLM sửa lại
    return draft
```

## 5. Các bước sinh case (phần LLM)

```
function ANALYSE_IO(model):                            # Bước 1
    for each input in path params ∪ query ∪ headers ∪ body fields ∪ system state:
        record (name, type, constraint, spec_source or "chưa xác định")
    for each output in status, body, schema, headers, latency, side-effects:
        record (expected, spec_source)
    list open questions Q1..Qn where spec is silent   # người trả lời ở điểm dừng

function PARTITION_AND_BVA(model, io):                 # Bước 2 — Domain Testing (S04)
    for each parameter p (kể cả Authorization):
        EC[p] ← valid classes ∪ invalid classes
                ∪ API axes {thiếu, null, sai kiểu, rỗng/whitespace, không phải JSON, field thừa, Unicode, cực trị}
    coverage_table ← every EC ↦ ≥ 1 test
    minimum_set   ← tests where each INVALID test breaks exactly ONE condition
    for each ordered domain d: add BVA 9 points (LB-1, LB, LB+1, nominal, UB-1, UB, UB+1, extreme, 9*)
    return tests with type = Spec if constraint quoted from spec else Baseline

function STATE_TRANSITIONS(model, io, parts):          # Bước 3
    S ← states of the resource (vd. user: chưa tồn tại → hoạt động → đã xóa)
    E ← events (API calls) that change or read S
    for each (s, e) in S × E:
        if transition valid:   test "s --e--> s'" and READ BACK side effect
        else:                  test "s --e--> rejected, state unchanged"   # 0-switch không hợp lệ
    add invariants (cô lập giữa user, không lộ dữ liệu, vòng đời quay về trạng thái đầu)
    each test uses its OWN data (profile riêng) and snapshot-compare INSIDE the test

function SECURITY_CASES(model, …):                     # Bước 4 — security-checklist.md
    auth_matrix ← for each endpoint needing auth:
        {none, malformed, junk, forged:admin, alg_none:admin, tampered-payload, user, admin}
            ↦ expected 401 / 403 / 2xx
    add BOLA  (user A đụng tài nguyên user B), BFLA (user thường gọi API admin)
    add BOPLA (mass assignment `role`, lộ password / reset_token)
    add injection (SQLi, XSS lưu trữ), lỗi lộ nội bộ, method lạ, tài nguyên không giới hạn
    mark destructive tests run_last; tag each with SEC-0x / OWASP-APIx

function SCHEMA_CONTRACT(model, io, cases):            # Bước 5
    for each success response: JSON Schema from spec (field, type, required, forbidden fields)
    Error schema: JSON object with error|message
    attach schema to EVERY step returning that response; arrays checked on ALL items
    add contract-only tests (không trùng id/email, nhất quán giữa hai endpoint)

function NFR_CASES(model, cases):                      # Bước 6
    performance: max_ms 2000 on every step; repeat N with assert_each
    reliability: server still correct after a burst of bad requests
    rate limit (Exploratory): burst 100 → 200|429, no 5xx
    mark untestable NFR (availability, logging) "Không áp dụng" + lý do
```

## 6. Kiểm độ phủ

```
function COVERAGE_CHECK(cases, model):
    ERROR   ← case sai cấu trúc: thiếu trường, trùng ID, giá trị nhãn không hợp lệ,
              tham chiếu tới EC / schema / profile chưa định nghĩa
    WARNING ← độ phủ còn hổng:
              chưa đủ số case (AI ≥ target, Student ≥ 5), thiếu một kỹ thuật,
              EC hoặc requirement chưa có case, tham số thiếu lớp Valid hay Invalid,
              auth matrix chưa đủ (kể cả user thường gọi API admin),
              case trùng nhau, case trạng thái dùng chung dữ liệu,
              case chỉ kiểm "200" mà không kiểm body / schema
    return report(ERROR, WARNING)        # ERROR phải sửa; WARNING phải sửa hoặc giải thích
```

## 7. Build và chạy

```
function BUILD_AND_RUN(cases, student_id, filters):
    selected ← cases bỏ đi: case cần thao tác tay, case INVALID,
               case đang dính bug đã báo (khi cần bộ xanh), theo filters
    collection ← SETUP (tạo user/token riêng cho từng case)
                 + một folder cho mỗi kỹ thuật
                 + folder "chạy cuối" cho case có thể phá dữ liệu
    every request ← header X-Student-Id = student_id (pre-request cấp collection)
    every step    ← request (auth theo ma trận: không token, token rác, JWT giả, alg:none, user, admin)
                    + test: status, thời gian, JSON Schema, assertion, lưu biến cho step sau

    reset SUT về dữ liệu seed
    result ← NEWMAN_RUN(collection)       # báo cáo CLI + HTML + JSON
    restore dữ liệu
    EXPORT_EXCEL(cases, result)          # kết quả từng case + bảng tổng kết
    DESCRIBE_FAILS(result)               # chỉ ghi dữ kiện quan sát được; kết luận bug do người làm
    return result
```

## 8. Sau khi chạy: báo bug và CI

```
function REPORT_AND_CI(cases_of_all_apis, runs):
    bugs ← GROUP_FAILS_BY_ROOT_CAUSE(runs, audit)       # bỏ case INVALID và fail giả/dây chuyền
    for each bug b: link existing GitHub Issue or draft a new one (người đăng, kèm ảnh)
    for each failing case c: c.known_bug ← "Bxx (#issue)"

    # CI (GitHub Actions): checkout → npm ci backend → start SUT → build → newman → upload report
    green ← BUILD_AND_RUN(all cases, filters = {exclude_invalid, exclude_known_bugs})          # mẫu 1: xanh
    red   ← BUILD_AND_RUN(all cases, filters = {…, allow_known_bug = ["API3-TC04"]})          # mẫu 2: đúng 1 fail
```

## 9. Phân công AI — script — người

| Phần | AI (LLM) | Script | Người (sinh viên) |
|---|---|---|---|
| Bước 0 model | | `spec_to_model.py` | xác nhận chỗ script đoán |
| Bước 1–6 | soạn nháp từng bước | | duyệt / sửa ở mỗi điểm dừng, trả lời câu hỏi mở |
| Bước 7 | ghép, sửa theo báo cáo | `coverage_check.py` | duyệt WARNING |
| Bước 8 audit + extend | chỉ tạo khung, chép nhãn, cài đặt bản sửa | | **gắn nhãn**, viết lý do, thêm ≥ 5 case |
| Bước 9 | mô tả dữ kiện fail | `build_collection.py`, Newman, `cases_to_xlsx.py` | kết luận bug, đăng Issue |
| CI | | GitHub Actions | duyệt push |

## 10. Ánh xạ pseudocode ↔ bản cài đặt

| Hàm | Ở đâu |
|---|---|
| `SPEC_TO_MODEL` | `scripts/spec_to_model.py` |
| `STEP` + prompt từng bước | `SKILL.md` (Bước 1–6), `references/prompts.md` |
| `PARTITION_AND_BVA` | `references/domain-testing/domain-testing-procedure.md`, `references/api-techniques.md §3` |
| `STATE_TRANSITIONS`, `NFR_CASES` | `references/api-techniques.md §4, §6` |
| `SECURITY_CASES` | `references/security-checklist.md` |
| `TestCase`, `Step`, assertion `op` | `references/case-format.md` |
| `COVERAGE_CHECK` | `scripts/coverage_check.py` |
| `AUDIT_TEMPLATE`, nhãn | `references/audit-guide.md` |
| `BUILD_AND_RUN` | `scripts/build_collection.py`, Newman |
| `EXPORT_EXCEL` | `scripts/cases_to_xlsx.py` |
| CI | `.github/workflows/hw06-api-tests.yml` |
