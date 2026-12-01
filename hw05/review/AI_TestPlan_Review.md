# Review test plan do AI sinh — WF3 cart + coupon (2026-12-01)

- Bản nháp AI (giữ nguyên): [`ai-draft/wf3.spec.ai-draft.json`](../ai-draft/wf3.spec.ai-draft.json), [`ai-draft/profiles/`](../ai-draft/profiles/)
- Bản đã duyệt: [`design/wf3.spec.json`](../design/wf3.spec.json), [`design/profiles/`](../design/profiles/), 4 test plan trong [`test-plans/`](../test-plans/)
- Checklist dùng để review: `.claude/skills/jmeter-perf-testing/references/ai-pitfalls.md`
- Bằng chứng kiểm tra: functional smoke 3 VU × 20 vòng, không think-time — [`results/smoke/`](../results/smoke/) (`wf3_functional_draft` = chạy bản nháp, `wf3_functional_final` = sau sửa)
- **Trạng thái duyệt:** AI đã tự review; Trịnh Hồ Minh Thắng (23120354) **đã xác nhận cả 4 mục** ở phần "Cần người học quyết định" ngày 2026-12-01 (qua chat, lưu trong `ai-audit/`).

## 1. Những gì AI làm sai hoặc bỏ sót

| # | Phần | AI đề xuất (bản nháp) | Vấn đề | Mã | Vì sao AI sai | Đã sửa thành | Bằng chứng |
|---|---|---|---|---|---|---|---|
| 1 | Dữ liệu `users.csv` | 1.000 user (chọn ở GĐ 1) | Quá ít so với số vòng lặp mỗi lần chạy. Mỗi vòng mất ≈ 12 bước × ~2 s think-time ≈ 24 s, nên số vòng ≈ VU·giây ÷ 24: Load ≈ 1.750, Soak ≈ 2.250, Spike ≈ 920, **Stress ≈ 9.600**. Mỗi mã giảm giá chỉ dùng được 1–2 lần/user, nên khi một user quay lại, mã hợp lệ trả 400 "đã đạt giới hạn": nhánh `coupon-usage` (ghi DB) bị bỏ qua dần và cơ cấu tải đọc/ghi **trôi theo thời gian** thay vì ổn định | A2, B1 | Chọn kích thước "vài trăm đến nghìn" theo cảm tính, **không tính số vòng lặp từ think-time và hồ sơ tải**; prompt không yêu cầu phép tính đó (giới hạn của prompt, không phải của model) | **10.000** user. setUp đăng ký ≈ 366 user/s nên mất ≈ 30 s mỗi lần chạy | Smoke: 10.300 mẫu SETUP, 0 lỗi; số vòng tính ở cột "Vấn đề" |
| 2 | Dữ liệu `lockout_users.csv` | 20 tài khoản sai mật khẩu | Do lỗi lockout của SUT (`login_attempts += 2`), mỗi tài khoản chỉ cho **2 lượt 401** (chạm đường UPDATE) rồi khóa 180 s, sau đó chỉ trả 403 (không ghi DB). Stress ≈ 9.600 × 5% ≈ 480 lượt sai, nhưng 20 tài khoản chỉ tạo ≈ 40 lượt 401, còn lại 403 → gần như không đo được đường "đăng nhập sai có ghi DB" | A1 | AI biết có cơ chế khóa nhưng **không đếm số lượt sai mỗi tài khoản được phép** trước khi khóa (đặc tính của endpoint; model dựa vào đặc tả "3 lần" thay vì code `+2`) | **300** tài khoản (≈ 600 lượt 401 khả dụng). Ghi chú: CSV Data Set đọc 1 dòng mỗi vòng dù bước bị bỏ qua, nên tài khoản dùng ở lượt sai là ngẫu nhiên trong 300 tài khoản | `flow_check_2026-12-01.txt`: lần sai 1 và 2 → 401, lần 3 → 403; `server.js:54-58` |
| 3 | Hồ sơ Stress/Spike/Soak | 800 / 300 / 70 VU | Với think-time 1–3 s, 1 VU chỉ gửi ≈ 0,5 req/s → 800 VU ≈ 400 req/s. Backend Node một luồng có thể **không gãy** ở mức đó, và con số 70 VU của Soak chưa dựa trên knee | B8 | Model không biết hiệu năng thật của máy này; con số chọn từ ví dụ trong slide, chưa hiệu chỉnh | Giữ số, nhưng **ghi vào `rationale` của từng profile** là tạm thời + cách xử lý (tăng bậc hoặc giảm think-time, tính lại Soak = 70% knee) | `design/profiles/*.json` trường `rationale` |
| 4 | Ngày trong mô tả spec | "2026-12-02" | Sai ngày (hôm nay 2026-12-01) | – | AI ghi ngày không có nguồn đối chiếu (đoán) | Sửa trong `design/wf3.spec.json`; bản nháp giữ nguyên | so sánh hai file |
| 5 | Quy trình build | (lỗi của chính AI khi kiểm tra) build `.jmx` ra một chỗ rồi chuyển file | Đường dẫn CSV tương đối theo vị trí `.jmx` bị sai → JMeter báo "Test failed", **exit code vẫn 0**, `.jtl` chỉ có dòng tiêu đề. Nếu không nhìn log sẽ tưởng test đã chạy | D3 | Thao tác thủ công ngoài quy trình của skill | Build thẳng vào thư mục đích. Skill: `run_scenario.ps1` báo lỗi và trả exit 2 khi `.jtl` rỗng; thêm mục D3 vào checklist | `results/smoke/logs/wf3_functional_draft_jmeter.log` (lần chạy đầu) |

## 2. Những gì AI làm đúng (giữ lại)

- Trích `token` và `user_id` ở bước login rồi truyền qua header/body (B4); mỗi VU một tài khoản từ CSV (B1).
- Assertion kiểm tra **nội dung nghiệp vụ**, không chỉ HTTP 200 (B3): có token, danh sách tìm kiếm đủ số kết quả tối thiểu, `price` dùng được, giỏ có ≥ 2 món, đơn mới nằm trong lịch sử.
- Mã coupon: `expect_status [200,400,404]` + assertion theo cột `expected` của CSV, nên 400 "đã đạt giới hạn", mã hết hạn và 404 không bị tính là lỗi hệ thống (A2, C6).
- Tổng tiền tính từ **hai món của vòng hiện tại**, không phải cả giỏ (giỏ không bao giờ được xóa, B13).
- `coupon-usage` chỉ chạy khi áp mã thành công (If Controller), đúng như frontend.
- Đăng nhập sai chỉ 5% số vòng, dùng tài khoản riêng; setUp tạo lại dữ liệu vì DB seed lại khi khởi động (A5); nhãn `SETUP…` bị lọc khỏi HTML report (B10, đã kiểm tra `statistics.json` không có nhãn SETUP).
- Think-time ngẫu nhiên 1–3 s (B2); Load có chặng hold, Spike có chặng nền sau burst để đo hồi phục, Stress hạ về mức thường (B5, B6, B7).
- Mỗi kịch bản một loại listener khác nhau: Load = Aggregate Report, Stress = Summary Report, Spike = View Results Tree (chỉ ghi lỗi).

## 3. Cần người học quyết định (🛑)

| # | Câu hỏi | Gợi ý của AI |
|---|---|---|
| 1 | Mức tải kỳ vọng **100 VU** và SLO **p95 < 2000 ms, lỗi < 1%** (`scope.md` mục 5) có chấp nhận không? | Chấp nhận; chỉnh lại sau baseline nếu SUT dư/thiếu quá nhiều |
| 2 | Bug chức năng (`SAVE10` tính sai, `price` kiểu chuỗi) **không** tính vào error rate, chỉ ghi ở báo cáo bug | Đồng ý, nếu không 30% lần áp mã sẽ làm sai số liệu hiệu năng |
| 3 | Plan Soak dùng listener thứ tư (Response Time Graph) vì đề chỉ bắt buộc 3 listener khác nhau cho Load/Stress/Spike | Chấp nhận |
| 4 | Dung lượng `.jtl` Stress ước tính ≈ 13–14 MB (≈ 120.000 mẫu × ~110 byte), sát giới hạn 20 MB/file của Moodle | Nếu vượt, nén split-zip; **không** cắt dòng |

## 4. Kết luận

Bản nháp đúng cấu trúc và có assertion nghiệp vụ tốt, nhưng thiếu phép tính **quy mô dữ liệu theo số vòng lặp** và **số lượt khóa mỗi tài khoản**; hai thiếu sót này sẽ làm số liệu transactional và auth sai lệch dù test plan chạy "xanh". Đã sửa cả hai, rồi chạy lại functional smoke (60 vòng, 0 lỗi) trước khi sang GĐ 4.
