# FR-xx: Review script do AI sinh

- **Bản AI sinh nguyên gốc:** [`ai-draft-frxx/`](ai-draft-frxx/), chép lại ngay sau khi sinh, trước khi chạy.
- **Bản sau review:** `automation/tests/frxx-<tên>.spec.ts` và các Page Object liên quan.
- **Công cụ AI:** <công cụ> (<model>), dùng skill `playwright-feature-automation`. Prompt/output trong `ai-audit/AI_Audit_Log.md`.

## 1. Lỗi trong bản AI sinh và cách sửa

| # | Nhóm lỗi (theo đề) | Bản AI sinh | Hậu quả khi chạy | Cách sửa | Vì sao AI sinh sai |
|---|---|---|---|---|---|

**Lỗi đã được skill chặn trước** (có trong `references/pitfalls.md`, bản nháp không mắc): <P1, P2, ...>
**Lỗi mới** (đã thêm vào `pitfalls.md`): <...>

**Kết quả (ngày, Run by <MSSV>):**

| Lượt | Bản AI sinh | Sau sửa |
|---|---|---|
| Chromium | | |
| Firefox | | |
| WebKit | | |

So với HW02: <khớp / lệch ở case nào, vì sao>.

## 2. Phân loại các case fail sau khi sửa

| Test ID | Lỗi báo cáo | Kết luận (Lỗi SUT / kỳ vọng exploratory / môi trường) | Bug / Issue |
|---|---|---|---|

## 3. Điểm còn yếu, chưa sửa

## 4. Sinh viên tự review (điền thêm)

| # | Phát hiện | Đã sửa? | Ghi chú |
|---|---|---|---|
| | | | |
