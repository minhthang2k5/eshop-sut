# API 1 — Bước 6: NFR áp dụng được

> Skill `api-testing` → `references/api-techniques.md §6`, slide 14–23. Công cụ AI: Claude Code. Bản nháp do AI soạn — **sinh viên duyệt**.
> Đầu vào: `01`–`05` (đã duyệt). Chưa chạy test — không có PASS/FAIL.
> `README.md` **không có** mục yêu cầu phi chức năng cho API (chỉ có SEC-01…07 và yêu cầu UI như loading, định dạng giá). Vì vậy mọi case NFR dưới đây là **Baseline** (chuẩn chung theo slide) hoặc **Exploratory**, không phải Spec.

## 1. Chọn NFR

| NFR (slide) | Áp dụng cho API 1? | Cách kiểm | Ở đâu |
|---|---|---|---|
| Performance (15) | **Có** | `max_ms: 2000` trên mọi case; thêm case gọi lặp để thấy độ ổn định | Mọi case + N01–N03 |
| Error handling (22) | **Có** | Mỗi kiểu lỗi một case, response JSON, không lộ nội bộ | Đã có: SH07–SH09, SC16. Thêm N04, N05 |
| Reliability (19) | **Có** | GET lặp không đổi dữ liệu; xóa hai lần | Đã có: ST07, ST12 — không thêm case trùng |
| Rate limiting (20) | Có, **Exploratory** | Burst request liên tiếp | N06 |
| Security (17) | Có | Bước 4 | SC01–SC20 |
| Maintainability / contract (23) | Có | Schema khớp spec | Bước 5 |
| Scalability (16) | **Không áp dụng** | Cần nhiều request đồng thời và đo tải; Newman chạy tuần tự — thuộc kiểm thử hiệu năng (JMeter), ngoài phạm vi HW06 | — |
| Availability (18) | **Không áp dụng** | Cần theo dõi uptime theo thời gian; SUT chạy local, khởi động lại mỗi lần test | — |
| Logging / monitoring (21) | **Không áp dụng** | Log nằm phía server, black-box không đọc được | — |
| Trạng thái loading, định dạng giá `30.000.000 ₫` (FR-05) | **Không áp dụng** | Là yêu cầu UI; API chỉ cần trả `price` dạng số (đã kiểm ở Bước 5) | — |

## 2. Test case

| #TC | Loại / Nguồn | Ref | Request / các step | Expected Output |
|---|---|---|---|---|
| N01 | Baseline | slide 15 | `GET /api/products` lặp 20 lần (`repeat: 20`) | Mọi lần `200`, mỗi lần `< 2000 ms` |
| N02 | Baseline | slide 15 | `GET /api/products/1` lặp 20 lần | Mọi lần `200`, `< 2000 ms` |
| N03 | Baseline | slide 15, OWASP-API4 | Truy vấn nặng nhất trong phạm vi spec: `?search=a` (khớp nhiều sản phẩm) lặp 10 lần | Mọi lần `200`, `< 2000 ms` |
| N04 | Baseline | slide 22, 24 | Route sai: `GET /api/product` (thiếu `s`) | `404`; `Content-Type` JSON; schema `Error`. Response HTML mặc định của framework (`Cannot GET …`) là vi phạm error contract |
| N05 | Baseline | slide 22, 24 | Method không hỗ trợ trên endpoint đọc: `POST /api/products/1` không token | `401`/`404`/`405` + JSON; không `5xx`, không HTML |
| N06 | Exploratory | slide 20, OWASP-API4 | Burst 100 request `GET /api/products?search=a` liên tiếp | Không `5xx`; mọi response là `200` hoặc `429`. Nếu có `429` thì có header `Retry-After`. Spec không yêu cầu rate limit → không có `429` chỉ là **quan sát** ghi vào báo cáo, không phải bug |

## 3. Cách `max_ms` áp dụng trên toàn bộ case

- Mọi step của case Bước 2–5 đều có `max_ms: 2000` (giá trị mặc định slide 15).
- Ngoại lệ: B02 (10 000 ký tự) và SC18 (100 000 ký tự) vẫn giữ 2000 ms — chuỗi lớn **không** được làm chậm server quá ngưỡng (đó chính là điểm cần kiểm của OWASP-API4).
- Thời gian đo trên máy local nên chỉ dùng làm ngưỡng thô, không so sánh tuyệt đối; ghi cấu hình máy trong báo cáo chạy.

## 4. Giả định và điểm cần duyệt

- **Ngưỡng 2000 ms** là Baseline của slide, không phải yêu cầu của EShop. FAIL chỉ là *candidate bug* về hiệu năng.
- **N01–N03** dùng `repeat` trong một case (không nhân thành 20 case) để không làm phồng số case.
- **N05** có thể trả `401` (vì `POST` không token bị middleware auth chặn trước) — chấp nhận vì cả ba mã đều đúng ngữ nghĩa HTTP.
- **N06** gửi 100 request — chỉ chạy trên SUT local của mình (quy tắc đạo đức, security-checklist §5). Nếu muốn CI chạy nhanh có thể loại bằng `--exclude`.
- Reliability không thêm case mới vì ST07 (GET lặp không đổi dữ liệu) và ST12 (xóa hai lần) đã phủ.
- Bước 6 thêm **6 case**; tổng sau Bước 2–6 khoảng **83 case** (dự kiến gộp/loại trùng ở Bước 7).
