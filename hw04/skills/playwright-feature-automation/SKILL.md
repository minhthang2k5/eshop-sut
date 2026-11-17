---
name: playwright-feature-automation
description: Quy trình tự động hóa một tính năng web bằng Playwright theo kiểu data-driven, chạy trên 3 trình duyệt, có báo cáo HTML "Run by <MSSV>", từ test case đã thiết kế (Domain Testing/BVA) tới review script do AI sinh. Dùng khi người dùng muốn tự động hóa, sinh script, chạy hoặc bảo trì test cho một tính năng (ví dụ "bắt đầu FR-19", "automate FR-xx", "sinh script cho tính năng ...", "chạy lại FR-xx trên 3 trình duyệt"), hoặc khi cần review/sửa script Playwright do AI sinh.
---

# Playwright feature automation

Skill này đóng gói quy trình đã dùng cho FR-05 và FR-07 của HW04 (repo eshop-sut), cùng **12 mẫu lỗi** rút ra từ các lỗi AI đã mắc (P1–P10 từ FR-05/FR-07, P11–P12 từ FR-19). Mục tiêu: lần sau AI sinh script đúng ngay từ đầu, và mọi lỗi còn lại được phát hiện bằng bằng chứng (so với kết quả chạy tay, so giữa các trình duyệt) chứ không bằng cảm tính.

## Đầu vào cần có

| Thứ | Ở đâu (repo này) | Nếu thiếu |
|---|---|---|
| Mã tính năng, ví dụ `FR-19` | Lời người dùng | Hỏi |
| Test case đã thiết kế + kết quả chạy tay | `hw02/Main_Report.md` (mục của tính năng), bug ở `hw02/Bug_Report.md`, ảnh ở `hw02/bug-evidence/` | Thiết kế mới bằng Domain Testing/BVA từ đặc tả, nói rõ là thiết kế mới |
| Đặc tả | `README.md` (FR-xx, FR-21…24), `api_specification.md` | Hỏi |
| MSSV | `hw04/automation/student.json` | Hỏi, rồi ghi vào file |
| Bộ khung automation | `hw04/automation/` (config 3 trình duyệt, fixtures, utils, Page Object có sẵn) | Xem `references/conventions.md` để dựng |

## Quy trình (có 2 điểm dừng chờ người dùng)

### Bước 1. Đọc và khảo sát
1. Đọc **toàn bộ** mục của tính năng trong báo cáo HW02: biến I/O, EC, minimum set, BVA, kết quả chạy tay, bug + Issue. Không tự thiết kế lại khi đã có.
2. Đọc đặc tả liên quan (kể cả yêu cầu chung FR-21/23/24, SEC-xx, API).
3. Đọc mã nguồn SUT của tính năng (frontend page, context, route backend) để biết: state nằm ở đâu (React state, localStorage, API), có cần đăng nhập/role nào, dữ liệu seed, điều gì làm test ảnh hưởng nhau (dữ liệu trong RAM, xóa bản ghi seed…).
4. Nếu có thể, dò nhanh SUT (gọi API, script Playwright tạm) để xác nhận hành vi. Ghi rõ điểm nào đã **dò thật**, điểm nào chỉ **đọc code**.

### Bước 2. Viết thiết kế đọc được độc lập → **DỪNG, chờ duyệt**
Tạo `hw04/design/FR-xx_test_design.md` theo `templates/test_design.md`:
- Chép lại **đầy đủ** phần HW02 (người chấm chỉ có thư mục hw04, không được viết "xem HW02").
- Chép ảnh bằng chứng sang `hw04/design/evidence-hw02/`.
- Bổ sung 2–4 case mới **có căn cứ** (đặc tả, lớp EC bị HW02 loại, điểm yếu HW02 tự ghi, kết quả khảo sát). Không thêm kỳ vọng mà đặc tả không nói; nếu thêm thì gắn `exploratory`.
- Ghi cách tự động hóa từng case, các quyết định dễ gây pass sai, và **dự đoán** case nào sẽ pass.
- Tổng ≥ 12 case/tính năng.

Hỏi người dùng duyệt. Không sinh script trước khi được duyệt.

### Bước 3. Sinh dữ liệu và script
Theo `references/conventions.md` và `templates/`:
1. `automation/data/frxx.json`: chia nhóm theo **kịch bản** (mỗi nhóm = một mẫu test), mọi input/expected/fixture nằm ở đây; mỗi case có `hw02Result` (`PASS`/`FAIL`) nếu lấy từ HW02.
2. Page Object trong `automation/pages/`: locator theo role/label/text, không dùng class CSS.
3. `automation/tests/frxx-<tên>.spec.ts`: một `describe` cho mỗi nhóm, lặp qua case, `details(c)` gắn tag + annotation.
4. **Trước khi chạy**, rà bản nháp với `references/pitfalls.md` (bảng "kiểm tra trước khi chạy").
5. `npx tsc --noEmit` phải sạch.
6. Chụp bản nháp: chép spec, Page Object mới, JSON vào `hw04/review/ai-draft-frxx/` **trước lần chạy đầu tiên**. Đây là bằng chứng "AI sinh ra gì" cho phần review.

### Bước 4. Chạy, đối chiếu, sửa (lặp)
1. Chạy Chromium (`references/conventions.md` có lệnh). Sau mỗi lượt: `git restore backend/database.sqlite`.
2. Tóm tắt: `node .claude/skills/playwright-feature-automation/scripts/summarize.mjs frxx`.
   Script đánh dấu: lệch so với HW02, khác giữa trình duyệt, chạy chậm gần timeout, lỗi harness (strict mode, timeout, điều kiện tiên quyết).
3. Đọc mục "Lỗi chính của các case fail" và so **từng lý do** với cột Actual Output của HW02 (script chỉ so kết luận cấp case; lỗi ở assertion con phải bắt bằng cách này, xem P11, P12).
4. Với **mỗi** cờ đỏ và mỗi lý do lệch, điều tra trước khi tin kết quả. Một case pass khi HW02 fail là nghi vấn **pass sai** cho tới khi chứng minh được SUT đã đổi. Dùng script dò tạm (spec `frxx-zz-probe.spec.ts`, xóa sau khi dùng) để xem trạng thái thật.
5. Sửa script, ghi chú `Sửa sau review:` ngay tại chỗ sửa, chạy lại.
6. Khi Chromium ổn, chạy Firefox rồi WebKit. Kết quả phải **giống nhau** giữa 3 trình duyệt; nếu khác, đó là lỗi harness cho tới khi chứng minh ngược lại.

### Bước 5. Review và báo cáo → **DỪNG, chờ người dùng**
1. Viết `hw04/review/FR-xx_ai_review.md` theo `templates/review.md`: mỗi lỗi AI có *bản AI sinh / hậu quả / cách sửa / vì sao AI sai*, bảng kết quả trước–sau theo trình duyệt (kèm timestamp ISO), phân loại case fail → bug/Issue, điểm còn yếu, bảng trống cho sinh viên tự review.
2. Ghi rõ lỗi nào trong `pitfalls.md` **đã được chặn trước** nhờ skill và lỗi nào **mới** (thêm lỗi mới vào `pitfalls.md`).
3. Báo kết quả cho người dùng: bảng 3 trình duyệt, case pass, so với HW02, bug mới cần Issue. Hỏi trước khi commit hoặc tạo Issue (việc ra ngoài cần người dùng đồng ý).

## Quy tắc không được bỏ qua

- **Không chỉnh expected cho khớp SUT.** Expected đến từ đặc tả/HW02; SUT sai thì test fail.
- **Mọi pass phải giải thích được.** Đặc biệt các assertion phủ định (`toHaveCount(0)`, `toBeHidden`, `not.toContainText`, "không có request").
- **Không dữ liệu viết cứng trong spec.** Chuỗi, số, regex, tài khoản đều ở `data/*.json`.
- **Mỗi test độc lập:** tự dựng trạng thái, tự dọn (fixture DB khôi phục trong `finally`/`afterEach`), không phụ thuộc thứ tự.
- **Không sửa SUT** để test pass.
- Commit tách: `docs(hw04): FR-xx test design ...` và `test(hw04): automate FR-xx ...` (đề yêu cầu ≥ 8 commit chạm file `.spec`).

## Tài liệu kèm theo

- `references/pitfalls.md`: 12 mẫu lỗi rút ra từ FR-05/FR-07/FR-19, dấu hiệu nhận biết và cách sửa. **Đọc trước khi sinh script.**
- `references/conventions.md`: cấu trúc thư mục, schema JSON, tag/annotation, lệnh chạy, kiểu assertion.
- `templates/test_design.md`, `templates/data.json`, `templates/spec.ts`, `templates/review.md`: khung để điền.
- `scripts/summarize.mjs`: tóm tắt kết quả 3 trình duyệt và gắn cờ đỏ.
