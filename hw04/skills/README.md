# Agent Skills của HW04

Hai skill cho Claude Code, viết trong quá trình làm HW04. Bản đang dùng nằm ở `.claude/skills/` của repo; thư mục này là bản chép để nộp cùng `hw04/`.

| Skill | Dùng để | Kích hoạt |
|---|---|---|
| [`playwright-feature-automation/`](playwright-feature-automation/SKILL.md) | Tự động hóa một tính năng web: từ test case Domain Testing/BVA đã có → thiết kế đọc được độc lập → dữ liệu JSON + Page Object + spec data-driven → chạy 3 trình duyệt có "Run by <MSSV>" → đối chiếu với kết quả chạy tay → review lỗi AI | Khi yêu cầu kiểu "Bắt đầu FR-19", "automate FR-xx", "chạy lại FR-xx trên 3 trình duyệt", "review script AI sinh" |
| [`ai-audit-log/`](ai-audit-log/SKILL.md) | Ghi AI Audit Log tự động (công cụ, thời gian, prompt nguyên văn, output) qua hook `UserPromptSubmit` và `Stop` | Hook chạy mỗi lượt chat; gọi skill để render/backfill |

## Cài vào một dự án khác

1. Chép thư mục skill vào `<dự án>/.claude/skills/`.
2. Với `ai-audit-log`: thêm hai hook trong `.claude/settings.json` (xem `ai-audit-log/SKILL.md`).
3. Với `playwright-feature-automation`: cần bộ khung `hw04/automation/` (config 3 trình duyệt, fixtures, utils). `references/conventions.md` mô tả đủ để dựng lại.

## `playwright-feature-automation` gồm

- `SKILL.md`: quy trình 5 bước, 2 điểm dừng chờ sinh viên duyệt (thiết kế; kết quả/commit), quy tắc bắt buộc.
- `references/pitfalls.md`: 12 mẫu lỗi rút ra từ FR-05, FR-07, FR-19 (dấu hiệu, cách sửa, gốc rễ) và bảng rà soát trước khi chạy.
- `references/conventions.md`: cấu trúc thư mục, schema JSON, lệnh chạy, quy tắc Page Object và assertion.
- `templates/`: khung thiết kế, dữ liệu, spec, review.
- `scripts/summarize.mjs`: tóm tắt kết quả 3 trình duyệt và gắn cờ đỏ **LỆCH-HW02**, **KHÁC-TRÌNH-DUYỆT**, **CHẬM**, **HARNESS**.

```bash
node .claude/skills/playwright-feature-automation/scripts/summarize.mjs fr07
```

## Skill đã giúp gì (bằng chứng)

- **Ngay lần chạy đầu tiên của `summarize.mjs`** (17/11/2026) trên báo cáo FR-05 đã có, script gắn cờ CHẬM cho TC-FR05-03 (22 s trên cả 3 trình duyệt). Đó là lỗi P1 còn sót lại từ lần sửa trước; xem dòng 6 trong `review/FR-05_ai_review.md`.
- **FR-19 là tính năng đầu tiên làm với skill:** bản AI sinh chỉ có 2 lỗi, cả hai ở assertion con, không lỗi nào làm sai kết luận pass/fail của case. FR-05 (không có skill) có 6 lỗi, FR-07 có 4 lỗi, mỗi tính năng 3 lỗi làm sai kết luận (pass sai, timeout, lỗi riêng một trình duyệt). 7 mẫu lỗi đã biết được chặn ngay từ bản nháp. Chi tiết: `review/FR-19_ai_review.md`.
- Hai lỗi mới ở FR-19 được bổ sung vào `pitfalls.md` (P11, P12), tức skill tiếp tục học sau mỗi tính năng.

## Đồng bộ trước khi nộp

```bash
cp -r .claude/skills/playwright-feature-automation .claude/skills/ai-audit-log hw04/skills/
```

## Video demo

Demo skill `playwright-feature-automation` trên một tính năng trọn vẹn: https://youtu.be/aMrJyrehb7M
