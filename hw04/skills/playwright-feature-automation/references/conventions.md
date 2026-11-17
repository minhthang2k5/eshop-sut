# Quy ước của bộ automation (hw04/automation)

## Cấu trúc
```
hw04/
├── design/FR-xx_test_design.md       thiết kế đọc được độc lập (+ evidence-hw02/)
├── review/FR-xx_ai_review.md         review script AI sinh (+ ai-draft-frxx/)
└── automation/
    ├── playwright.config.ts          3 project: chromium, firefox (channel moz-firefox), webkit
    ├── run-context.ts                MSSV, timestamp ISO, FEATURE → testMatch, RUN_BROWSER
    ├── global-setup.ts               kiểm tra DB đang ở trạng thái seed
    ├── student.json                  {"studentId": "..."}
    ├── fixtures/base.ts              test/expect dùng chung: runInfo (Run by), freshApi (bỏ cache)
    ├── utils/data.ts                 loadSuite, loadJson, tagsOf, annotationsOf
    ├── utils/db.ts                   replaceProducts (fixture DB có khôi phục)
    ├── pages/*.ts                    Page Object
    ├── data/frxx.json                dữ liệu test
    ├── tests/frxx-<tên>.spec.ts      spec
    ├── scripts/run-all.mjs           ma trận tính năng × trình duyệt, ghi reports/summary.md
    └── reports/<feature>-<browser>/  báo cáo HTML + results.json
```
Thêm tính năng mới: thêm khóa vào `FEATURES` trong `run-context.ts` và `testMatch` tương ứng trong `playwright.config.ts` (FR-05/07/19 đã có sẵn).

## Lệnh (chạy trong `hw04/automation`)
```bash
npx cross-env FEATURE=frxx RUN_BROWSER=chromium playwright test --project=chromium
npx cross-env FEATURE=frxx RUN_BROWSER=firefox  playwright test --project=firefox
npx cross-env FEATURE=frxx RUN_BROWSER=webkit   playwright test --project=webkit
npm run test:all -- frxx          # cả 3 trình duyệt, ghi reports/summary.md
npx playwright show-report reports/frxx-chromium
git restore ../../backend/database.sqlite   # sau mỗi lượt chạy
```
- Chạy thử một case mà không đè báo cáo chính: `RUN_BROWSER=try ... --grep "TC-FRxx-01"`.
- Không thêm `--reporter=list` khi cần `results.json` (cờ này thay toàn bộ reporter trong config).
- Webserver (backend 3000, web 5173, admin 5174) do Playwright tự bật; backend seed lại DB mỗi lần khởi động.

## Schema dữ liệu `data/frxx.json`
```jsonc
{
  "_doc": "Mô tả + đường dẫn thiết kế",
  "patterns": { "tênRegex": "..." },          // regex dùng trong assertion (câu chữ không cố định)
  "<fixture dùng chung>": { ... },             // sản phẩm/tài khoản fixture, ảnh SVG data URI
  "<nhómKịchBản>": [
    {
      "id": "TC-FRxx-01",                      // duy nhất trong cả file (loadSuite kiểm tra)
      "type": "positive | negative | edge",
      "source": "HW02 | HW04",
      "exploratory": true,                     // chỉ khi kỳ vọng không có trong đặc tả
      "title": "Câu mô tả ngắn",
      "partitions": "EC01, EC03",              // hiện thành annotation
      "hw02Result": "PASS | FAIL",             // kết quả chạy tay; summarize.mjs dùng để gắn cờ lệch
      "knownBug": "https://github.com/<owner>/<repo>/issues/N",
      "...": "input và expected của kịch bản"
    }
  ]
}
```

## Mẫu spec
- `loadSuite<Suite>('frxx.json', [danh sách nhóm])` ở đầu file; `const P = data.patterns`.
- Mỗi nhóm: `test.describe('<tên kịch bản>', () => { for (const c of data.nhóm) test(\`${c.id}: ${c.title}\`, details(c), async (...) => {...}) })`.
- `details(c) = { tag: tagsOf('FR-xx', c), annotation: annotationsOf(c) }`.
- Import `test, expect` từ `../fixtures/base` (không từ `@playwright/test`) để có "Run by" và `freshApi`.
- Chú thích `Sửa sau review: ...` ngay tại dòng đã sửa so với bản AI sinh.

## Page Object
- Locator ưu tiên: `getByRole` (kèm `name`, `exact`) → `getByLabel`/`getByPlaceholder` → `getByText`. Không dùng class Tailwind/CSS.
- Mọi hàm điều hướng (`open()`, `openDetail()`) phải chờ trang đích render xong (pitfalls P3).
- Hàm nhập liệu phải chắc chắn React nhận giá trị (P4).
- Locator cho phần tử mà đặc tả không quy định cấu trúc (empty state, toast, dialog, breadcrumb): gộp nhiều dạng bằng `.or()` (role, aria, regex chữ) và ghi rõ trong mục "Điểm không tự động hóa được hoàn toàn" của thiết kế.

## Kiểu assertion (đề yêu cầu ≥ 3, nên dùng ≥ 5)
`toHaveCount`, `toHaveText`/`toContainText` + regex, `toBeVisible`/`toBeHidden`, `toHaveAttribute`, `toHaveURL`, kiểm tra API (`status()`, JSON `toEqual`/`toHaveLength`), `expect.soft` (đọc một lần), bắt `dialog`.

## Tài khoản và dữ liệu
- Tài khoản seed ở `data/env.json` (`loadJson('env.json')`). Lấy token qua `request.post('/api/login')`; đặt vào `localStorage` bằng `page.addInitScript` trước khi mở trang.
- Không tạo user mới hay xóa user seed mà không khôi phục (global-setup kiểm tra số user/sản phẩm seed).
