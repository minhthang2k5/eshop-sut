# Kế hoạch hoàn thành HW05 — mục tiêu 100/100

> Kế hoạch làm việc nội bộ, cập nhật trạng thái sau mỗi giai đoạn.
> **Ai làm:** 🤖 = AI (Claude Code) làm, bạn duyệt · 🙋 = chỉ bạn làm được (đề cấm AI làm hoặc TA sẽ kiểm tra).

## 1. Điểm số → sản phẩm phải nộp

| # | Tiêu chí | Điểm | Sản phẩm để lấy trọn điểm |
|---|---|---:|---|
| 1 | Load | 30 | `23120354_Load_<ngày>.jmx` + CSV + **Aggregate Report** + `.jtl` + HTML report + ảnh JMeter cùng Task Manager + **soak 10–15 phút có số liệu** (RPS ổn định tối đa, RAM đỉnh) |
| 2 | Stress | 20 | `23120354_Stress_<ngày>.jmx` + **Summary Report** + `.jtl` + HTML + ảnh + điểm gãy + các bước reset lockout |
| 3 | Spike | 20 | `23120354_Spike_<ngày>.jmx` + **View Results Tree** (chỉ ghi lỗi) + `.jtl` + HTML + ảnh + thời gian hồi phục sau spike |
| 4 | Task 2 | 10 | AI phân tích `.jtl` → bảng "AI nói / `.jtl` nói" (số tính lại bằng script) + bảng đề xuất tối ưu: feasible hay hallucinated |
| 5 | Task 3 | 10 | Mô hình CI hiệu năng: flow chart Mermaid, quy tắc phát hiện p95 regression, trade-off chi phí và báo động giả |
| 6 | Agent Skill | 10 | Skill `jmeter-perf-testing` + video demo chạy skill trọn một nhóm endpoint |

Phần chung bắt buộc (thiếu là 0 điểm): Main Report (MD + PDF), AI Critique 200–300 từ (MD + PDF), AI Audit Report (MD + PDF), `GIT_COMMIT_LOG.txt`, Bug Report + ảnh GitHub Issues, README có bảng tự đánh giá và test summary, link YouTube ≥ 6 phút có giọng bạn, link repo public.

## 2. Ràng buộc phải nhớ

- Tên test plan đúng `23120354_{Load|Stress|Spike}_YYYYMMDD.jmx`, ngày là ngày tạo plan cuối.
- `.jtl` nộp **đầy đủ** (không cắt dòng); mỗi file ≤ 20 MB; tối đa 20 file trên Moodle → zip, nếu lớn thì split-zip.
- Không dựa vào link online: mọi bằng chứng phải có trong zip.
- Hostname `LAPTOP-M79V9ABJ` phải thấy trong ảnh dxdiag.
- Video: JMeter và Task Manager **cùng khung hình**, thuyết minh tiếng Việt bằng giọng bạn, unlisted.
- Mỗi bước một commit; cuối bài xuất `GIT_COMMIT_LOG.txt`.
- Không trùng workflow với nhóm: bạn làm **WF3 (giỏ hàng + coupon)**.
- Peer review chéo với thành viên nhóm (yêu cầu chung của môn).

## 3. Các giai đoạn

### GĐ 0 — Chuẩn bị ✅ (2026-11-30)
- [x] Cài JMeter 5.6.3 (SHA-512 khớp), cấu hình `.jtl` gọn, smoke test đạt.
- [x] Khung thư mục `hw05/`, README, bảng phần cứng, hook AI log ghi vào `hw05/ai-audit/`.
- [ ] 🙋 Chụp `dxdiag` (tab System + Display) → `evidence/hardware/`.

### GĐ 1 — Chốt phạm vi và dữ liệu ✅ (2026-12-01)
- [x] `scope.md`: WF3, 10 request, nhóm endpoint, FR, lý do mỗi bước thuộc nhóm nào, 9 đặc tính SUT ảnh hưởng tới test.
- [x] Dữ liệu CSV trong `data/` (sinh bằng `scripts/gen_data.py`, mô tả ở `data/README.md`):
  - `users.csv` 1000 user (dùng lại giữa các vòng; hết lượt coupon là phản hồi nghiệp vụ hợp lệ).
  - `lockout_users.csv` 20 tài khoản chỉ nhận lượt sai mật khẩu.
  - `search_terms.csv`, `cart_items.csv`, `coupons.csv` (mã + `expected`), `addresses.csv`.
  - Bỏ trường hợp "chưa đủ giá trị tối thiểu" vì mọi sản phẩm đều ≥ 4.000.000đ.
- [x] `scripts/sut_state.js status|reset-lockout`; reset sạch hoàn toàn = khởi động lại backend.
- [x] `scripts/flow_check.js`: chạy thử cả luồng với dữ liệu CSV, kết quả ở `evidence/flow_check_2026-12-01.txt`.
- Commit: `docs(hw05): scope and test data design`

### GĐ 2 — AI thiết kế test plan từng bước 🤖
Dẫn AI theo đúng trình tự đã học, **mỗi bước một prompt**, lưu nguyên bản nháp vào `ai-draft/`:
1. Mô tả SUT + workflow → AI đề xuất cấu trúc plan (setUp, Thread Group, controller, extractor, assertion).
2. AI đề xuất tham số từng kịch bản và lý do:
   - Load: tải bình thường, giữ ổn định (dự kiến ~50 VU, ramp-up 60 s, think-time 1–3 s).
   - Stress: tăng bậc thang cho đến khi gãy (dự kiến 50 → 100 → 200 → 300 → 400 VU, mỗi bậc 2 phút).
   - Spike: nền thấp → tăng vọt trong vài giây → về nền (dự kiến 20 → 300 VU trong 5 s, giữ 1 phút, về 20).
3. AI sinh `.jmx` cho từng kịch bản.
- Con số trên chỉ là dự kiến; số cuối cùng lấy theo kết quả review và smoke run.
- Commit riêng cho bản nháp của mỗi kịch bản.

### GĐ 3 — Human review và sửa 🤖 viết nháp · 🙋 duyệt
- [ ] `review/AI_TestPlan_Review.md`: bảng "AI làm gì → sai ở đâu → vì sao AI sai (prompt / giới hạn model / đặc tính endpoint) → đã sửa thế nào".
- Những điểm cần soi kỹ: lockout tăng 2 mỗi lần sai, giới hạn lượt dùng coupon, `price` trả dạng chuỗi, token phải trích ra rồi truyền tiếp, assertion chỉ kiểm tra mã 200, think-time và ramp-up thiếu thực tế, dùng chung một tài khoản, listener nặng khi chạy non-GUI.
- [ ] Chốt 3 file `.jmx` đặt tên đúng quy tắc trong `test-plans/`.
- Commit: mỗi plan đã sửa một commit + `docs(hw05): AI test plan review`.

### GĐ 4 — Chạy Load, Stress, Spike 🤖 chạy · 🙋 quay video và chụp ảnh
Mỗi lần chạy:
1. Khởi động lại backend (DB sạch), mở Task Manager lọc process `node`.
2. 🙋 Bật quay màn hình: JMeter và Task Manager cùng khung, thuyết minh tiếng Việt.
3. Chạy non-GUI: `jmeter -n -t <plan> -q tools/jmeter/user.properties -l results/jtl/<tên>.jtl -e -o results/html/<tên>/`.
4. Mở `.jtl` bằng listener đã chọn trong GUI và chụp ảnh cùng Task Manager → `evidence/runs/`.
5. Stress/Spike: ghi lại trạng thái lockout, các bước reset kèm ảnh → `evidence/lockout-reset/`.
- Commit riêng cho kết quả của từng kịch bản.

### GĐ 5 — Soak và ngưỡng chịu tải 🤖 · 🙋 quay
- [ ] Chạy 12 phút ở khoảng 70% điểm gãy tìm được từ Stress.
- [ ] Ghi lại bằng số: RPS ổn định tối đa, p95, error %, RAM process `node` lúc đầu và lúc đỉnh (giỏ hàng lưu trong RAM không bao giờ được xóa → dự kiến RAM tăng dần).
- Commit: `test(hw05): soak run and endurance threshold`

### GĐ 6 — Bug và performance issue 🤖 soạn · 🙋 duyệt trước khi đăng
- [ ] Đối chiếu với Issue cũ để không trùng, rồi đăng Issue mới có ảnh.
- Ứng viên: giảm giá % tính sai (SAVE10 làm giá tăng gấp 10), điều kiện tối thiểu dùng `>` thay `>=`, bỏ `user_id` để vượt giới hạn coupon, `/api/coupon-usage` không kiểm tra, checkout tin `total_amount` của client, `price` dạng chuỗi, lockout +2, giỏ hàng rò rỉ bộ nhớ, và các vấn đề latency/lỗi phát hiện khi chạy tải.
- [ ] `Bug_Report.md` + ảnh trong `bug-evidence/`.
- Commit: `docs(hw05): bug report`

### GĐ 7 — Task 2: AI phân tích và săn lỗi đọc sai 🤖
- [ ] `scripts/jtl-stats`: tự tính p50/p90/p95/p99, error %, throughput theo từng label và theo từng giây từ `.jtl`.
- [ ] Đưa `.jtl` cho AI phân tích và đề xuất ngưỡng; lưu nguyên output.
- [ ] Bảng đối chiếu từng chỗ AI đọc sai, trích giá trị đúng từ `.jtl`.
- [ ] Bảng đề xuất tối ưu: feasible hay hallucinated, kèm lý do dựa trên code (ví dụ bật WAL của SQLite là khả thi; connection pool không áp dụng được vì `sqlite3` chỉ có một kết nối).
- Commit: `docs(hw05): AI analysis and misinterpretation hunt`

### GĐ 8 — Task 3: Continuous Performance Testing 🤖
- [ ] `ci-proposal/Continuous_Perf_Testing.md`: theo dõi commit → lọc theo đường dẫn thay đổi → smoke perf ngắn → so p95 với baseline (ngưỡng % + chạy lại khi nghi ngờ) → gắn cờ regression.
- [ ] Flow chart Mermaid, bảng trade-off (chi phí máy chạy, thời gian chờ, báo động giả và báo động sót).
- [ ] Bonus nếu kịp: file workflow GitHub Actions mẫu.
- Commit: `docs(hw05): continuous performance testing proposal`

### GĐ 9 — Agent Skill 🤖 viết · 🙋 quay video demo
- [ ] Skill `jmeter-perf-testing`: nhận nhóm endpoint → sinh CSV và `.jmx` → chạy → tính số liệu từ `.jtl` → xuất bảng và kiểm tra các lỗi AI hay mắc.
- [ ] Demo trên một nhóm endpoint không trùng với nhóm (ví dụ category hoặc product admin), chạy trọn từ đầu tới cuối.
- Commit: `feat(hw05): jmeter-perf-testing agent skill`

### GĐ 10 — Bonus k6 (nếu còn thời gian) 🤖
- [ ] Viết lại kịch bản Load bằng k6, so p95 và error % với JMeter, giải thích chênh lệch.

### GĐ 11 — Peer review 🙋 (🤖 soạn checklist)
- [ ] Review test plan hoặc kết quả của 1–2 bạn trong nhóm, góp ý có tính xây dựng → `peer-review/`.

### GĐ 12 — Báo cáo và đóng gói 🤖 · 🙋 viết lại phần cá nhân
- [ ] `Main_Report.md`: phạm vi, thiết kế, tham số, kết quả 3 kịch bản + soak, ngưỡng chịu tải, bug, Task 2, Task 3.
- [ ] 🙋 `AI_Critique.md` 200–300 từ, viết bằng giọng của bạn.
- [ ] `AI_Audit_Report.md` từ `ai-audit/`, che thông tin nhạy cảm nếu có.
- [ ] README: test summary + bảng tự đánh giá + link video.
- [ ] Xuất PDF, `GIT_COMMIT_LOG.txt`, push nhánh, kiểm tra kích thước file, zip `23120354_HW05_AI_Performance_<điểm>.zip`.

## 4. Việc chỉ bạn làm được

| Việc | Khi nào |
|---|---|
| Chụp dxdiag | GĐ 0 |
| Duyệt bản sửa test plan | GĐ 3 |
| Quay video chạy Load, Stress, Spike, Soak (tổng ≥ 6 phút) | GĐ 4–5 |
| Duyệt và đăng GitHub Issues | GĐ 6 |
| Quay video demo Agent Skill | GĐ 9 |
| Peer review bạn trong nhóm | GĐ 11 |
| Viết lại AI Critique, tự chấm điểm, nộp Moodle | GĐ 12 |
| Chuẩn bị oral defense (giải thích được mọi con số và tham số) | Sau khi nộp |

## 5. Rủi ro và cách xử lý

| Rủi ro | Cách xử lý |
|---|---|
| JMeter và SUT chạy chung máy nên tranh CPU | Ghi rõ trong báo cáo; theo dõi CPU của cả `java` và `node` |
| Coupon hết lượt làm lỗi hàng loạt | Pool user lớn + cột `expected_status` trong CSV |
| `.jtl` của soak hoặc stress quá 20 MB | CSV gọn (~110 byte/mẫu); nếu vẫn lớn thì split-zip, không cắt dòng |
| Lockout làm hỏng các lần chạy sau | Khởi động lại backend hoặc chạy script reset giữa các lần, chụp ảnh từng bước |
| Database thay đổi sau khi chạy | `git restore backend/database.sqlite` sau mỗi buổi |
