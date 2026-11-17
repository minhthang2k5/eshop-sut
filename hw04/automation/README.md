# HW04 – Playwright automation (EShop)

Bộ test tự động data-driven cho FR-05 (tìm kiếm sản phẩm), FR-07 (giỏ hàng), FR-19 (quản lý người dùng),
chạy trên Chromium, Firefox, WebKit.

## Cài đặt (một lần)

```bash
cd backend && npm ci && cd ../frontend-web && npm ci && cd ../frontend-admin && npm ci
cd ../hw04/automation && npm ci && npx playwright install chromium webkit
```

Firefox: mặc định dùng Firefox stable đã cài trên máy (channel `moz-firefox`, qua WebDriver BiDi), vì bản
Firefox Playwright tải về không khởi động được trên máy phát triển (lỗi side-by-side `mozglue`).
Trên máy khác có thể dùng bản của Playwright: `npx playwright install firefox` rồi đặt `FIREFOX_CHANNEL=bundled`.

## Chạy

MSSV lấy từ `student.json` (23120354), có thể ghi đè bằng biến môi trường `STUDENT_ID`.

Không cần tự bật server: Playwright tự bật backend (3000), web (5173), admin (5174). Backend seed lại DB mỗi lần
khởi động nên mỗi lượt chạy đều bắt đầu từ dữ liệu sạch.

```bash
npm run test:all                                       # 3 tính năng × 3 trình duyệt = 9 lượt, 9 báo cáo HTML
node scripts/run-all.mjs fr05 webkit                    # một phần ma trận
npm run test:smoke -- --project=chromium
npx playwright show-report reports/fr05-chromium        # mở một báo cáo
```

Khi đang viết test, đặt `REUSE_SERVERS=1` để dùng server đang chạy sẵn (DB không được seed lại).

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `playwright.config.ts` | 3 project trình duyệt, 3 webServer, reporter HTML/JSON có "Run by" |
| `run-context.ts` | MSSV, timestamp ISO, tính năng, trình duyệt của lượt chạy |
| `global-setup.ts` | Kiểm tra DB ở trạng thái seed trước khi chạy |
| `fixtures/base.ts` | `test` mở rộng: gắn annotation Run by / Run at vào từng test |
| `utils/data.ts` | Đọc và kiểm tra test case từ `data/*.json` |
| `data/` | Dữ liệu test (JSON), không viết cứng trong script |
| `tests/` | Các file `*.spec.ts` |
| `scripts/run-all.mjs` | Chạy ma trận và ghi `reports/summary.md` |
| `reports/<feature>-<browser>/` | Báo cáo HTML (`index.html`) và `results.json` của từng lượt |

## "Run by" trong báo cáo

Mỗi báo cáo hiện `Run by: <MSSV> | <tính năng> | <trình duyệt> | <ISO 8601>` ở tiêu đề, trong phần
Metadata (thêm Host và OS user), và trong annotation của từng test.

Sau khi chạy, `backend/database.sqlite` (file được git theo dõi) bị thay đổi do backend seed lại.
Khôi phục bằng `git restore backend/database.sqlite` trước khi commit.
