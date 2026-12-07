# Đối chiếu lý thuyết ↔ skill

Nguồn: `EN.API Testing (Redesigned) — Requirements, Techniques, Examples.pdf` (35 slide, CS423/CSC15003) và `S04_Domain Testing` (qua skill `domain-testing` của HW02, bản sao ở `domain-testing/`).

| Slide | Nội dung lý thuyết | Áp dụng trong skill |
|---|---|---|
| 2–4 | API, API testing kiểm business-logic layer, nhanh & ổn định hơn UI | Phạm vi: chỉ backend, gọi trực tiếp bằng Postman/Newman |
| 5 | FR (làm đúng việc) vs NFR (sẵn sàng production) | Bước 2–5 cho FR + contract; Bước 6 cho NFR |
| 6 | Anatomy: assert status, body, schema, headers, latency, side-effects | Bước 1 liệt kê đủ 6 loại output; `expect` hỗ trợ cả 6 |
| 7, 27 | Pyramid, test strategy theo lớp | Collection tách folder theo kỹ thuật; CI chạy lớp functional/contract |
| 8 | Môi trường: DB + server, seed fixture, base URL/token theo env, smoke-call | Folder `00 Setup` (login lấy token), environment file, reset DB trước khi chạy |
| 9 | Positive & negative, EP & BVA trên input, assert status + schema + value, verify side-effects | Bước 2 (domain testing đầy đủ), Bước 3 (đọc lại side-effect) |
| 10–13 | Contract testing: schema là requirement, consumer-driven, phát hiện rename/type change | Bước 5: JSON Schema từ spec, kiểm trên mọi phần tử |
| 15 | Performance — p95 < 2 s | Bước 6: `max_ms` 2000 (Baseline); tải thật thuộc HW05 |
| 16 | Scalability — stress/soak/spike | Không áp dụng trong HW06 (đã làm HW05) |
| 17 | Security — auth matrix 401/403, BOLA, TLS, fuzz | Bước 4 + `security-checklist.md` |
| 18 | Availability — /health | Không áp dụng (EShop không có health endpoint) — ghi rõ |
| 19 | Reliability — idempotency, không tạo bản ghi trùng | Bước 6: gọi lặp, xóa lặp, đọc lại số bản ghi |
| 20 | Rate limiting — burst → 429 + Retry-After | Bước 6: Exploratory (spec EShop không yêu cầu) |
| 21 | Logging & auditability | Không kiểm được bằng black-box — ghi `Không áp dụng` |
| 22 | Error handling — đúng mã từng lỗi, error body chuẩn, không lộ stack trace | Bước 4/6: case lộ lỗi DB, error contract |
| 23 | Maintainability — contract vs OpenAPI trong CI | Bước 5 + CI chạy Newman |
| 24 | Bảng mã HTTP 200/400/401/403/404/429/500 | Oracle Baseline khi spec không nêu mã |
| 25 | NFR phải đo được, kiểm được | Mọi kỳ vọng NFR ghi bằng con số |
| 26 | OWASP API Security Top 10 (2023) | `security-checklist.md` ánh xạ API1…API10 |
| 31, 34 | AI sinh test là bản nháp cần review; AI generate từ spec, fuzz, triage | Điểm dừng mỗi bước; Bước 8 audit; triage FAIL sau khi chạy |
| 33 | CI/CD: Newman là cổng chặn merge | Build collection chạy được bằng Newman CLI trong GitHub Actions |

| S04 Domain Testing | Áp dụng |
|---|---|
| Bốn bước I/O → EC → chọn test → BVA | Bước 1–2 |
| Mỗi Invalid test chỉ sai một điều kiện | Kiểm tra trong audit (`audit-guide.md`) |
| Output EC riêng (kết quả / lỗi) | Status 2xx và nhánh 4xx là các EC output |
| Baseline tests + nguồn oracle | Trường `type` và `oracle` của mỗi case |
| Errata slide 24, 26, 27 | Dùng `domain-testing/slide-errata.md` |
