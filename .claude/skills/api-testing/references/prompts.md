# Prompt mẫu cho từng bước

Mỗi prompt là một lượt riêng (bằng chứng "step by step, not a single generic prompt"). Thay `<...>` bằng giá trị thật; **tự viết lại bằng lời của mình** — đề cấm chép prompt giữa các sinh viên.

| Bước | Prompt mẫu |
|---|---|
| 0 | "Dùng skill api-testing, chạy Bước 0 cho `<METHOD path>` (FR `<FR-xx>`), workdir `<thư mục>`. Cho tôi xem model và những chỗ script đoán." |
| 1 | "Bước 1: liệt kê Input/Output cho `<endpoint>` theo anatomy (status, body, schema, header, latency, side-effect). Ghi nguồn spec cho từng ràng buộc; chỗ spec không nói thì ghi chưa xác định." |
| 2 | "Bước 2: chia Equivalence Class Valid/Invalid cho từng tham số (kể cả header Authorization và trạng thái dữ liệu) theo S04, lập bảng coverage, minimum set và BVA. Mỗi Invalid test chỉ sai một điều kiện." |
| 3 | "Bước 3: lập state model cho `<tài nguyên>`, bảng chuyển hợp lệ/không hợp lệ và các test nhiều bước có đọc lại side-effect." |
| 4 | "Bước 4: đi hết security-checklist (auth matrix, OWASP API1–10, SEC-01…07) cho `<endpoint>`. Mỗi case gắn ref; case nào không áp dụng thì ghi lý do." |
| 5 | "Bước 5: viết JSON Schema cho response thành công và response lỗi theo spec, và các case kiểm contract trên mọi phần tử." |
| 6 | "Bước 6: chọn NFR kiểm được bằng Postman (error handling, reliability, performance nhẹ, rate limit) và ghi Không áp dụng cho phần còn lại." |
| 7 | "Bước 7: ghép thành cases.json theo case-format, chạy coverage_check và sửa đến khi hết ERROR. Mục tiêu ≥ `<N>` case, không thêm case trùng." |
| 8 | "Đề xuất nhãn VALID/INVALID/INCOMPLETE cho từng case kèm lý do; tôi sẽ duyệt. Gợi ý những hướng case AI có thể đã bỏ sót." |
| 9 | "Build collection với MSSV `<MSSV>`, xuất Excel, rồi chạy Newman và tóm tắt các case FAIL theo nhóm: bug thật / case sai / môi trường." |

## Câu hỏi triage sau khi chạy (slide 34 — failure triage)
"Đây là request, response và assertion thất bại của `<ID>`. Liệt kê các giả thuyết theo thứ tự khả năng (bug SUT / case sai / dữ liệu / môi trường) và bước kiểm tra tiếp theo cho từng giả thuyết."
