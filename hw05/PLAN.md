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

> **Đổi kế hoạch (2026-12-01):** xây Agent Skill `jmeter-perf-testing` trước, rồi dùng chính skill đó để làm WF3. Skill có điểm dừng để bạn duyệt ở từng bước, nên vẫn đúng yêu cầu "dẫn AI từng bước" và "human review". Sau mỗi lần dùng, lỗi mới phát hiện được thêm vào checklist của skill.

### GĐ 2 — Xây Agent Skill `jmeter-perf-testing` ✅ (2026-12-01) · 🙋 duyệt
Vị trí dùng thật: `.claude/skills/jmeter-perf-testing/` (Claude Code tự nhận). Cuối bài chép sang `hw05/skills/` để nộp.
- [x] `SKILL.md`: quy trình 6 bước (phạm vi → dữ liệu → thiết kế spec → **dừng duyệt** → sinh `.jmx` + smoke → chạy → **dừng duyệt** → phân tích), quy tắc đặt tên, chỗ lưu bản nháp AI.
- [x] `scripts/build_jmx.py`: sinh `.jmx` từ file mô tả luồng (JSON) + hồ sơ tải (Load/Stress/Spike/Soak/Smoke), không cần plugin JMeter.
- [x] `scripts/run_scenario.ps1`: khởi động lại backend, chạy JMeter non-GUI, ghi CPU/RAM của process backend mỗi giây, xuất `.jtl` + HTML đúng tên.
- [x] `scripts/monitor_process.ps1`, `scripts/jtl_stats.py` (p50/p90/p95/p99, error %, RPS theo label và theo giây, RAM đỉnh), `scripts/sut_state.js`.
- [x] `references/ai-pitfalls.md` (checklist lỗi AI hay mắc), `references/scenario-profiles.md`, `references/spec-format.md`, `templates/`.
- [x] Chạy thử skill bằng spec ví dụ (smoke) để chắc builder và script chạy được.
- [x] Bám theo slide môn học (vòng lặp Model → Script → Baseline → Run → Analyze → Tune, SLO, hình dạng stages kiểu k6): `references/theory-map.md`.
- Kết quả tự kiểm tra: `.claude/skills/jmeter-perf-testing/examples/SELFTEST.md`.
- Commit: `feat(hw05): jmeter-perf-testing agent skill`

### GĐ 3 — Dùng skill thiết kế test plan cho WF3 ✅ (2026-12-01, bạn đã duyệt cả 4 mục) · 🙋 duyệt
Theo các bước của skill, **mỗi bước một prompt**, lưu nguyên bản nháp AI vào `ai-draft/`:
1. AI đề xuất spec luồng WF3 (request, extractor, assertion, think-time, tỉ lệ đăng nhập sai) → lưu `ai-draft/`.
2. AI đề xuất hồ sơ tải cho từng kịch bản và lý do (dự kiến: Load ~50 VU; Stress bậc thang 50 → 400 VU; Spike 20 → 300 VU trong 5 s) → lưu `ai-draft/`.
3. 🙋 Duyệt theo `references/ai-pitfalls.md` → `review/AI_TestPlan_Review.md`: AI sai ở đâu, vì sao (prompt / giới hạn model / đặc tính endpoint), đã sửa thế nào.
4. Sinh 3 file `test-plans/23120354_{Load,Stress,Spike}_<ngày>.jmx` + smoke 1 user để xác nhận.
- Kết quả: `ai-draft/`, `design/`, `review/AI_TestPlan_Review.md` (5 phát hiện, 4 câu hỏi chờ bạn quyết), `test-plans/` (Load, Stress, Spike, Soak), smoke ở `results/smoke/`.
- Commit: bản nháp AI, bản review, từng plan đã chốt.

### GĐ 4 — Dùng skill chạy Load, Stress, Spike 🙋 bạn chạy và quay · 🤖 phân tích (hướng dẫn: `RUN_GUIDE.md`)
Mỗi lần chạy bằng `run_scenario.ps1` (DB sạch, có file CPU/RAM theo giây):
1. 🙋 Mở Task Manager (lọc `node`) và cửa sổ JMeter cùng khung, bật quay, thuyết minh tiếng Việt.
2. Chạy kịch bản → `results/jtl/`, `results/html/`, `evidence/resource-monitor/`.
3. Mở `.jtl` bằng listener của kịch bản (Load: Aggregate Report, Stress: Summary Report, Spike: View Results Tree chỉ lỗi) và chụp ảnh cùng Task Manager → `evidence/runs/`.
4. Stress/Spike: `sut_state.js status` trước và sau, reset lockout, chụp từng bước → `evidence/lockout-reset/`.
- Commit riêng cho kết quả từng kịch bản.

### GĐ 5 — Soak và ngưỡng chịu tải 🤖 · 🙋 quay
- [ ] Dùng hồ sơ Soak của skill: 12 phút ở khoảng 70% điểm gãy tìm được từ Stress.
- [ ] Ghi bằng số: RPS ổn định tối đa, p95, error %, RAM process backend lúc đầu và lúc đỉnh (giỏ hàng trong RAM không bao giờ được xóa → dự kiến RAM tăng dần).
- Commit: `test(hw05): soak run and endurance threshold`

### GĐ 6 — Bug và performance issue 🤖 soạn · 🙋 duyệt trước khi đăng
- [ ] Đối chiếu với Issue cũ để không trùng, rồi đăng Issue mới có ảnh.
- Ứng viên: giảm giá % tính sai (SAVE10 làm giá tăng gấp 10), điều kiện tối thiểu dùng `>` thay `>=`, bỏ `user_id` để vượt giới hạn coupon, `/api/coupon-usage` không kiểm tra, checkout tin `total_amount` của client, `price` dạng chuỗi, lockout khóa sớm, giỏ hàng rò rỉ bộ nhớ, và các vấn đề latency/lỗi phát hiện khi chạy tải.
- [ ] `Bug_Report.md` + ảnh trong `bug-evidence/`.
- Commit: `docs(hw05): bug report`

### GĐ 7 — Task 2: AI phân tích và săn lỗi đọc sai 🤖
- [ ] Đưa `.jtl` cho AI phân tích và đề xuất ngưỡng; lưu nguyên output.
- [ ] Dùng `jtl_stats.py` của skill tính lại số liệu; bảng đối chiếu từng chỗ AI đọc sai, trích giá trị đúng từ `.jtl`.
- [ ] Bảng đề xuất tối ưu: feasible hay hallucinated, kèm lý do dựa trên code (ví dụ bật WAL của SQLite là khả thi; connection pool không áp dụng được vì `sqlite3` chỉ có một kết nối).
- Commit: `docs(hw05): AI analysis and misinterpretation hunt`

### GĐ 8 — Task 3: Continuous Performance Testing 🤖
- [x] `ci-proposal/Continuous_Perf_Testing.md` (xong): theo dõi commit → lọc theo đường dẫn thay đổi → smoke perf ngắn (dùng hồ sơ Smoke của skill) → so p95 với baseline (ngưỡng % + chạy lại khi nghi ngờ) → gắn cờ regression.
- [x] Flow chart Mermaid, bảng trade-off (chi phí máy chạy, thời gian chờ, báo động giả và báo động sót).
- [x] Bonus: `perf-gate.yml.example` (phác, chưa chạy trên GitHub). Thêm `perf_gate.py` (should-run, compare, drift), hiệu chỉnh trên `.jtl` thật và 3 lượt smoke thật trên SUT (PASS khi không đổi code; chèn trễ 8 ms vào Apply coupon bị cờ đúng endpoint, FAIL ở chế độ 3 vs 3).
- Commit: `docs(hw05): continuous performance testing proposal`

### GĐ 9 — Demo skill trên nhóm endpoint khác 🤖 · 🙋 quay video
- [ ] 🙋 Hỏi nhóm để chọn một nhóm endpoint không trùng (ví dụ category hoặc product admin).
- [ ] Chạy skill trọn từ bước 1 tới bước 6 cho nhóm endpoint đó, quay video có thuyết minh, đưa link vào README.
- [x] Cập nhật skill (pitfall C9–C12, E1–E3, `perf_gate.py`) và chép sang `hw05/skills/` (2026-12-02). Còn lại: 🙋 quay video demo.
- Commit: `feat(hw05): skill lessons from WF3` + `docs(hw05): skill demo`

### GĐ 10 — Bonus k6 (nếu còn thời gian) 🤖
- [ ] Viết lại kịch bản Load bằng k6, so p95 và error % với JMeter, giải thích chênh lệch.

### GĐ 11 — Peer review 🙋 (🤖 soạn checklist)
- [ ] Review test plan hoặc kết quả của 1–2 bạn trong nhóm, góp ý có tính xây dựng → `peer-review/`.

### GĐ 12 — Báo cáo và đóng gói 🤖 · 🙋 viết lại phần cá nhân
- [ ] `Main_Report.md`: phạm vi, thiết kế, tham số, kết quả 3 kịch bản + soak, ngưỡng chịu tải, bug, Task 2, Task 3, Agent Skill.
- [ ] 🙋 `AI_Critique.md` 200–300 từ, viết bằng giọng của bạn.
- [ ] `AI_Audit_Report.md` từ `ai-audit/`, che thông tin nhạy cảm nếu có.
- [ ] README: test summary + bảng tự đánh giá + link video.
- [ ] Xuất PDF, `GIT_COMMIT_LOG.txt`, push nhánh, kiểm tra kích thước file, zip `23120354_HW05_AI_Performance_<điểm>.zip`.

## 4. Việc chỉ bạn làm được

| Việc | Khi nào |
|---|---|
| Chụp dxdiag | GĐ 0 |
| Duyệt skill và bản sửa test plan | GĐ 2–3 |
| Quay video chạy Load, Stress, Spike, Soak (tổng ≥ 6 phút) | GĐ 4–5 |
| Duyệt và đăng GitHub Issues | GĐ 6 |
| Chọn nhóm endpoint cho demo skill, quay video demo | GĐ 9 |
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

## Cập nhật 2026-12-02 — Load xong, Stress đổi thành 2.200 VU

- **Load:** đã chạy và quay chính thức (commit `d88a821`): p95 4 ms, 0 lỗi, 50,02 req/s ở chặng hold.
- **Stress:** nâng đỉnh từ 800 lên **2.200 VU** (800 VU chỉ ≈ 400 req/s, backend nhiều khả năng chưa gãy). Dữ liệu riêng `users_stress.csv` (32.000) và `lockout_users_stress.csv` (1.000), spec riêng `design/wf3.stress.spec.json`, JMeter cần `-Xmx4g`. Thử nhanh 80 s ở 2.200 VU: JMeter dựng đủ luồng, 0 lỗi, ≈ 1.080 req/s, p95 ≈ 76 ms.
- **Lưu ý nộp bài:** `.jtl` của Stress dự kiến 50–80 MB, phải nén zip/split-zip (không cắt dòng).
- **Stress rút gọn (2026-12-02):** lần chạy thử bậc 2 phút (commit `8beccb0`, đã xóa ở `b81ce3e`) cho hình dạng: knee ≈ 1.450 VU, trần ≈ 760 req/s, 0 lỗi, hồi phục ≈ 15 s. Lần chạy chính thức dùng mỗi bậc 1 phút (≈ 8,5 phút thay vì 15); độ dốc gấp đôi nên knee có thể đọc hơi cao hơn — ghi vào báo cáo.
- **Stress đã chạy và quay (commit `3372239`):** 0 lỗi, throughput cao nhất 1.037,7 req/s (cửa sổ 10 s, ≈ 2.180 VU; 940 req/s là trung bình theo nhóm VU nên thấp hơn), p95 ≤ 158 ms theo mức tải; knee (p95 vượt 2× nền) ≈ 1.990 VU với ramp 1 phút/bậc so với ≈ 1.450 VU ở lần thử ramp 2 phút/bậc. Task 2 đã chỉ ra con số 940 và knee 1.810 do script báo là kém chính xác; đã sửa `jtl_stats.py`. Dòng Total của HTML report cho percentile sai (p95 149 so với 49 ms tính từ .jtl).
- **Spike (2026-12-02):** hồ sơ đổi từ 10 → 300 VU (≈ 150 req/s, dưới knee nên vô nghĩa) thành **50 → 2.000 VU trong 10 giây**, giữ 1 phút, hồi phục 2 phút. Thử nhanh 85 s: 0 lỗi, p95 ≈ 215 ms lúc bùng nổ, hồi phục ngay.
- **Spike đã chạy và quay (commit `627da87`):** 0 lỗi, burst ≈ 994 req/s, p95 46 ms, hồi phục ngay. HTML Total p95 56 so với 42 ms tính từ .jtl.
- **Soak (2026-12-02):** hồ sơ đổi từ 70 VU (quá nhẹ) thành **1.000 VU giữ 12 phút** (≈ 70% knee thận trọng 1.450 VU; ≈ 500 req/s). Dữ liệu riêng `users_soak.csv` (40.000), spec `design/wf3.soak.spec.json`. Phân tích Soak mới: chặng giữ (throughput ổn định, p95/p99), RAM đầu/cuối chặng giữ và độ dốc. Thử nhanh 3 phút: 500 req/s, p95 5 ms, 0 lỗi, RAM backend +17 MB/phút (cần xác nhận ở lần 12 phút).
- **Soak đã chạy và quay (commit `ccd0fc8`):** 1.000 VU, 499,6 req/s, 1 lỗi phía JMeter (BindException) trong 389.166 mẫu, p95 trôi 5 → 20 ms, RAM backend +14 MB (chưa thấy rò rỉ rõ). Task 1 đủ bằng chứng; còn upload video.
- **Bug report (2026-12-02):** `hw05/Bug_Report.md` + `scripts/bug_repro.js` (14/14 bug chức năng/bảo mật tái hiện được) + 2 vấn đề hiệu năng (P1 chậm dần, P2 trần công suất). Chờ bạn duyệt rồi tự đăng GitHub Issues và chụp ảnh.
