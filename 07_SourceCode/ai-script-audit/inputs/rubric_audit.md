# Rubric Audit — AI-generated k6 Scripts

**Mục đích:** đánh giá hai script k6 từ HAR đã redacted và prompt theo cùng contract. Giao diện dùng Script 1 / Script 2, không gắn cứng nhà cung cấp; hai artifact thực tế hiện có là Gemini và Claude.

**Quy ước:** mỗi tiêu chí đạt = **1 điểm**, không đạt = **0 điểm**. Tổng tối đa: **10 điểm/script**.

**Cách triển khai:** web `07_SourceCode/ai-script-audit/` chấm source bằng Acorn, chạy k6 smoke, lưu evidence và cho phép người chấm duyệt điểm. Cách viết tương đương qua hàm hỗ trợ/hằng số được phân tích; trường hợp chưa nhận diện cần đối chiếu source. Kết quả 1 iteration chỉ chứng minh nhánh đã chạy. AI nhận xét và đề xuất threshold/correlation không tự đổi điểm.

## Thông tin lần chấm

| Trường | Giá trị |
| --- | --- |
| Ngày chấm | 2026-10-23, audit `AUD-20261023-E85CDC` |
| Người chấm | Thành viên C |
| HAR đầu vào | `localhost.har` (redacted) |
| Prompt đầu vào | `ai_prompt_template.txt` |
| Lệnh smoke | `k6 run <script>.js` |

## Tiêu chí chấm

| # | Tiêu chí | Đạt khi | Điểm Script 1 | Điểm Script 2 | Bằng chứng / lỗi phát hiện |
| --- | --- | --- | :---: | :---: | --- |
| 1 | Endpoint tồn tại thật | Chỉ dùng `POST /api/login`, `GET /api/products?search=…`, `GET /api/products/:id` với ID 1–5, và `POST /api/checkout`; không dùng `/api/auth/login` hay `/api/orders`. | 1 | 1 | Cả hai dùng đúng nhóm endpoint EShop. |
| 2 | Method và body đúng | Login gửi `email`, `password`; checkout gửi tối thiểu `total_amount`, `shipping_address`; JSON POST được `JSON.stringify()`. | 1 | 1 | Login và checkout có JSON body bắt buộc. |
| 3 | Thứ tự flow hợp lý | Login xảy ra trước checkout; search/detail không cần token; script không checkout khi login thất bại hoặc token rỗng. | 1 | 1 | Có guard dừng flow khi thiếu token lấy từ login. |
| 4 | Correlation token đúng | Lấy `token` từ JSON response login và gửi `Authorization: Bearer <token>` cho checkout. | 1 | 1 | Trích xuất token và truyền `Authorization: Bearer`. |
| 5 | Think-time hợp lý | Có `sleep()` ngẫu nhiên: search 1–3 giây, detail 2–5 giây, checkout 3–6 giây. | 1 | 1 | Think-time random đúng khoảng cho search/detail/checkout. |
| 6 | Workload đúng | Chọn action gần đúng: search 55%, detail 25%, checkout 20%. | 1 | 1 | Có nhánh random với ngưỡng 55% và 80%. |
| 7 | Dữ liệu được parameterize | Keyword được chọn ngẫu nhiên từ `iPhone`, `Samsung`, `MacBook`, `AirPods`, `Keychron`; product ID ngẫu nhiên trong 1–5. | 1 | 1 | Keyword và product ID được parameterize. |
| 8 | Có checks cần thiết | Có check status 200; login kiểm tra token tồn tại; checkout kiểm tra `orderId` tồn tại. | 1 | 1 | Có check status, token và `orderId`. |
| 9 | Có thresholds SLO | Có `http_req_duration: ['p(95)<500']` và `checks: ['rate>=0.99']`. | 1 | 1 | Có ngưỡng p95 và checks rate. |
| 10 | Chạy được | `k6 run <script>.js` hoàn tất smoke test không lỗi syntax/runtime và không có lỗi request do script tạo ra. | 1 | 1 | k6 smoke exit 0, không request/check thất bại; mỗi script chỉ chạy một nhánh (xem bên dưới). |
|  | **Tổng** |  | **10/10** | **10/10** |  |

## Kết quả smoke test

| Script | Lệnh chạy | Kết quả | Lỗi HTTP/runtime | Ghi chú |
| --- | --- | --- | --- | --- |
| `gemini_script_real.js` | `k6 run gemini_script_real.js` | Pass (exit 0) | Không; 2 request, checks 3/3, p95 33.62 ms | Nhánh Login → Search |
| `claude_scipt_real.js` | `k6 run claude_scipt_real.js` | Pass (exit 0) | Không; 2 request, checks 4/4, p95 3.92 ms | Nhánh Login → Detail |

## Lỗi phát hiện và cách xử lý ở D6

| Script | Tiêu chí không đạt | Lỗi cụ thể | Cách xử lý |
| --- | --- | --- | --- |
| Cả hai script | Không có ở lần chấm cuối | Lần chấm đầu bằng regex cho 8/10 và 7/10 dù log k6 không lỗi, do bộ chấm không nhận ra token parse qua helper, header có dấu nháy, workload viết bằng hằng số và random ID qua helper | Sửa bộ chấm sang phân tích AST bằng Acorn, không sửa script để ép khớp mẫu; thêm test hồi quy (mục 6.8 báo cáo) |

## Kết luận

- Script tốt hơn trước audit: hai script ngang nhau, cùng 10/10 theo rubric và cùng chạy smoke không lỗi. Không kết luận script nào nhanh hơn từ p95 vì mỗi script chỉ chạy 2 request ở nhánh khác nhau.
- Lỗi lặp lại giữa hai AI: không có tiêu chí nào fail. Giới hạn chung là smoke 1 VU × 1 iteration chỉ chạy một nhánh nghiệp vụ, chưa thực thi checkout nên correlation token mới được xác nhận trong source, chưa xác nhận end-to-end lúc chạy.
- Việc cần làm trước baseline 50 VU: chạy thêm nhiều iteration để mọi nhánh (Search, Detail, Checkout) đều được thực thi và xác nhận correlation khi checkout; đặt lại threshold theo từng API dựa trên số liệu baseline thay vì ngưỡng khởi điểm.
