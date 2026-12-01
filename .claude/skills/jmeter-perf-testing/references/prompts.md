# Prompt mẫu — dẫn AI từng bước (không dùng một prompt chung chung)

Mỗi prompt là một lượt riêng; lưu câu trả lời nguyên văn vào `ai-draft/` trước khi sửa. Hook AI audit tự ghi prompt và output.

## P1 — Mô hình workload và SLO (Bước 1)
> Đây là backend EShop (Node/Express/SQLite). Luồng của tôi gồm các request sau: <liệt kê>. Hãy đọc `backend/server.js` và `backend/database.js`, rồi:
> 1) xếp mỗi request vào nhóm auth-heavy / read-heavy / transactional và giải thích;
> 2) liệt kê đặc tính của code có thể làm sai lệch test hiệu năng (khóa tài khoản, giới hạn theo user, trạng thái trong RAM, seed DB, kiểu dữ liệu);
> 3) đề xuất tỉ lệ các bước trong một vòng, think-time, và SLI/SLO cho Load kèm lý do. Chưa viết test plan.

## P2 — Dữ liệu (Bước 2)
> Dựa trên mô hình đã duyệt, thiết kế các file CSV: tên file, cột, số dòng, lý do. Mỗi request có nhiều phản hồi nghiệp vụ hợp lệ thì thêm cột kết quả kỳ vọng.

## P3 — Spec luồng (Bước 3)
> Viết `*.spec.json` theo `references/spec-format.md` cho luồng đã duyệt: extractor cho token/id, assertion kiểm tra nội dung nghiệp vụ (không chỉ HTTP 200), think-time, setUp tạo dữ liệu.

## P4 — Hồ sơ tải (Bước 3)
> Đề xuất profile Load, Stress, Spike, Soak theo `references/scenario-profiles.md` cho máy: <bảng phần cứng>. Giải thích từng con số (VU, ramp, hold, biên độ spike). Mỗi kịch bản dùng một listener khác nhau.

## P5 — Phân tích kết quả (Bước 6)
> Đây là file `.jtl` (CSV) của lần chạy <loại> với profile <json>. Hãy phân tích: p50/p95/p99 và error rate theo từng request và theo chặng, throughput ổn định, knee (stress) / thời gian hồi phục (spike) / drift (soak), và đề xuất ngưỡng hiệu năng. Nêu rõ con số nào lấy từ đâu.
*(Sau đó đối chiếu từng con số với `jtl_stats.py`.)*

## P6 — Đề xuất tối ưu (Bước 6)
> Dựa trên kết quả, đề xuất các tối ưu cho backend (index, connection pool, SQLite WAL, cache…). Với mỗi đề xuất, chỉ ra dòng code liên quan.
*(Sau đó tự phân loại feasible / hallucinated bằng code thật.)*
