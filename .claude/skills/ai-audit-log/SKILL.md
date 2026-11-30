---
name: ai-audit-log
description: Ghi và xuất AI Audit Log (tên công cụ AI, ngày giờ, prompt nguyên văn, output của AI) cho bài tập môn Kiểm thử. Dùng khi người dùng hỏi về AI Audit Report / AI Audit Log, muốn xem, làm mới, backfill hoặc xuất lịch sử chat với AI, hoặc khi hook ghi log báo lỗi.
---

# AI Audit Log

Hai hook trong `.claude/settings.json` tự ghi log, không cần gọi skill ở mỗi lượt:

| Hook | Lệnh | Việc làm |
|---|---|---|
| `UserPromptSubmit` | `audit_hook.py prompt` | Lưu **nguyên văn** prompt và giờ gửi vào `prompts.jsonl` ngay khi người dùng bấm gửi |
| `Stop` | `audit_hook.py stop` | Đọc transcript của session, ghép prompt với **output của AI**, model và danh sách thao tác công cụ, lưu `sessions/<id>.json` và dựng lại `AI_Audit_Log.md` |

Thư mục đầu ra mặc định: `<thư mục hwNN có số lớn nhất>/ai-audit/` (tự dò, không cần sửa số bài; đổi bằng biến môi trường `AUDIT_LOG_DIR`, tương đối với gốc repo). Gốc repo lấy theo vị trí script, nên hook vẫn chạy khi mở Claude Code ở thư mục cha của repo. Giờ ghi theo UTC+07:00.

## Khi được gọi

1. **Xem / làm mới báo cáo:** chạy
   `python .claude/skills/ai-audit-log/scripts/audit_hook.py render`
   rồi mở `hwNN/ai-audit/AI_Audit_Log.md`.
2. **Backfill** các phiên chat cũ (ví dụ các lượt trước khi bật hook, hoặc phiên khác):
   transcript nằm ở `~/.claude/projects/<tên-thư-mục-dự-án>/<session-id>.jsonl`.
   `python .claude/skills/ai-audit-log/scripts/audit_hook.py backfill <file1.jsonl> [file2.jsonl ...]`
   Backfill dựng lại toàn bộ session từ transcript nên chạy lại nhiều lần cũng không bị trùng.
3. **Kiểm tra hook có chạy không:** xem `hwNN/ai-audit/audit_errors.log` (chỉ xuất hiện khi có lỗi). Lượt ghi "Chưa có output" là lượt chưa kết thúc hoặc bị ngắt.
4. **Xuất phụ lục để nộp:** báo cáo đã có câu khai báo *"I use AI tools for the following tasks."* và đủ 4 trường đề yêu cầu. Khi cần PDF, chuyển `AI_Audit_Log.md` sang PDF cùng các file báo cáo khác.

## Quy tắc trung thực

- Không sửa tay nội dung prompt/output trong log; muốn ghi chú review thì viết ở báo cáo chính hoặc AI Critique.
- Không bịa lượt chat, giờ, hay output. Lượt nào không có transcript thì ghi rõ là thiếu.
- Log chỉ ghi phần văn bản người dùng gõ; `<system-reminder>` và các tin nhắn hệ thống tự chèn bị loại bỏ. Phần suy nghĩ ẩn của model không được ghi.
- Nếu prompt có thông tin cá nhân hoặc bí mật (mật khẩu thật, token), che chúng trong bản nộp và nói rõ đã che.

## Giới hạn

- Chỉ ghi được phiên **Claude Code** trong dự án này. Công cụ AI khác (ChatGPT, Gemini…) phải ghi tay theo cùng mẫu.
- Hook `Stop` đọc transcript ngay khi lượt kết thúc. Nếu output lượt cuối thiếu, chạy `render`/`backfill` lại sau.
