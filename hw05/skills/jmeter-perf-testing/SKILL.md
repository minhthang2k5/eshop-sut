---
name: jmeter-perf-testing
description: Quy trình kiểm thử hiệu năng API bằng JMeter theo vòng lặp Model → Script → Baseline → Run → Analyze → Tune của môn học - mô hình hóa workload và SLO, sinh dữ liệu CSV, viết spec luồng, sinh test plan Load/Stress/Spike/Soak (.jmx) không cần plugin, chạy non-GUI có ghi CPU/RAM, tính p50/p95/p99, knee, thời gian hồi phục, độ trôi từ .jtl và đối chiếu phân tích của AI. Dùng khi người dùng muốn thiết kế, sinh, chạy, phân tích hoặc review performance/load/stress/spike/soak test cho một nhóm endpoint (ví dụ "perf test nhóm coupon", "sinh test plan Load", "phân tích file .jtl", "chạy stress cho WF3").
---

# JMeter performance testing (AI-first, có điểm dừng để người duyệt)

Skill này làm theo đúng vòng lặp trong slide *Performance & Stress Testing — AI-First*:
**Model → Script → Baseline → Run → Analyze → Tune**. AI soạn nháp, giải thích và tính toán;
**người học đặt mục tiêu (SLO), duyệt mô hình tải và dữ liệu, và quyết định kết luận**.
Bảng đối chiếu slide ↔ skill: [`references/theory-map.md`](references/theory-map.md).

## Quy tắc cứng

1. **Mỗi bước một lượt làm việc, dừng ở các điểm 🛑** để người dùng duyệt. Không gộp cả quy trình vào một lần.
2. **Bản nháp AI được lưu nguyên văn** vào `<hw>/ai-draft/` *trước khi* sửa. Mọi chỉnh sửa ghi vào `<hw>/review/`.
3. **Không bịa số liệu.** Mọi con số trong báo cáo phải lấy từ `jtl_stats.py`, `statistics.json` của HTML dashboard, hoặc file monitor. Thiếu dữ liệu thì ghi "chưa đo".
4. **Không cắt `.jtl`.** Nộp đầy đủ; nếu lớn thì split-zip.
5. **Percentile, không phải trung bình**; đánh giá SLO trên cửa sổ *hold* (đã loại warm-up), không trên cả lần chạy.
6. JMeter 5.6.x chạy bằng **Java 8–21** (Groovy 3 không biên dịch được trên Java 22+). `run_scenario.ps1` tự chọn.

## Cấu trúc thư mục (trong thư mục bài, ví dụ `hw05/`)

| Thư mục | Nội dung |
|---|---|
| `scope.md` | Bước 1 — mô hình workload, nhóm endpoint, đặc tính SUT, SLO |
| `data/` | CSV + `README.md` (Bước 2) |
| `design/` | `*.spec.json` (luồng) + `profiles/*.json` (hình dạng tải) đã duyệt (Bước 3) |
| `ai-draft/` | Bản nháp AI nguyên văn của spec, profile, phân tích |
| `review/` | Bảng review: AI sai gì, vì sao, đã sửa thế nào |
| `test-plans/` | `.jmx` sinh ra, tên `{MSSV}_{Load|Stress|Spike|Soak}_{YYYYMMDD}.jmx` |
| `results/` | `jtl/`, `html/`, `monitor/`, `analysis/` (md, json, png), `logs/` |
| `evidence/` | Ảnh chụp tool + Task Manager, các bước reset lockout, phần cứng |

## Các bước

### Bước 1 — MODEL: phạm vi, workload, SLO 🛑
- Đọc API spec và **code backend** của nhóm endpoint. Liệt kê mỗi request: nhóm (auth-heavy / read-heavy / transactional), dữ liệu vào, giá trị cần trích cho bước sau.
- Liệt kê **đặc tính SUT ảnh hưởng tới test** (đối chiếu checklist [`references/ai-pitfalls.md`](references/ai-pitfalls.md) mục A): khóa tài khoản, giới hạn theo user, trạng thái giữ trong RAM, DB seed lại khi khởi động, kiểu dữ liệu lạ…
- Mô hình workload: tỉ lệ các bước trong một vòng (đọc nhiều hơn mua), think-time, tỉ lệ đăng nhập sai…
- Đề xuất **SLI/SLO** (ví dụ p95 < 2000 ms, error rate < 1% cho Load ở mức tải kỳ vọng) và lý do.
- Ghi vào `scope.md`. **Dừng để người dùng duyệt.**

### Bước 2 — SCRIPT (dữ liệu)
- Viết script sinh CSV có seed cố định (xem `hw05/scripts/gen_data.py` làm mẫu), mô tả từng file trong `data/README.md`.
- Dữ liệu phải *thực tế*: nhiều user (tránh dùng chung 1 tài khoản), có dữ liệu biên/không kết quả, có cột kết quả kỳ vọng khi một request có nhiều phản hồi nghiệp vụ hợp lệ.
- Chạy thử luồng một lần với dữ liệu thật (script nhỏ hoặc smoke ở Bước 4) để chắc dữ liệu khớp SUT.

### Bước 3 — SCRIPT (spec luồng + hồ sơ tải) 🛑
- Soạn `design/<flow>.spec.json` theo [`references/spec-format.md`](references/spec-format.md): request, extractor, assertion theo nghiệp vụ, think-time, `slo`.
- Soạn `design/profiles/{load,stress,spike,soak}.json` từ mẫu trong `profiles/`, chỉnh con số cho SUT và **ghi lý do** trong trường `rationale`. Hình dạng phải đúng lý thuyết: xem [`references/scenario-profiles.md`](references/scenario-profiles.md).
- Lưu bản nháp AI vào `ai-draft/` trước khi sửa.
- Tự kiểm tra bằng `build_jmx.py --lint-only` và checklist [`references/ai-pitfalls.md`](references/ai-pitfalls.md).
- Viết `review/AI_TestPlan_Review.md` theo [`templates/review_template.md`](templates/review_template.md). **Dừng để người dùng duyệt.**

### Bước 4 — Sinh test plan + smoke
```bash
python .claude/skills/jmeter-perf-testing/scripts/build_jmx.py --spec <hw>/design/<flow>.spec.json \
  --profile <hw>/design/profiles/load.json --out <hw>/test-plans/<MSSV>_Load_<YYYYMMDD>.jmx
```
- Mỗi kịch bản dùng **một loại listener khác nhau** (trường `listener` trong profile: `aggregate`, `summary`, `tree`, …).
- Chạy profile `smoke` (1 VU × 1 vòng): mọi request phải pass. Lỗi → sửa spec/dữ liệu, không "nới" assertion cho qua.

### Bước 5 — BASELINE + RUN
```powershell
powershell -ExecutionPolicy Bypass -File .claude/skills/jmeter-perf-testing/scripts/run_scenario.ps1 `
  -Plan <hw>/test-plans/<plan>.jmx -Profile <hw>/design/profiles/<type>.json -Spec <hw>/design/<flow>.spec.json `
  -ResultsDir <hw>/results
```
- Thứ tự gợi ý: smoke → **Load (baseline)** → Stress (tìm knee) → Spike → Soak (≈ 70% knee).
- Script tự: khởi động lại backend (DB sạch), ghi trạng thái SUT trước/sau (`sut_state.js`), ghi CPU/RAM mỗi giây (`monitor_process.ps1`), chạy JMeter non-GUI, xuất `.jtl` + HTML, chạy `jtl_stats.py`.
- Người dùng: quay màn hình **JMeter + Task Manager cùng khung**, mở `.jtl` bằng listener của kịch bản trong JMeter GUI và chụp ảnh.
- Sau Stress/Spike: `node .claude/skills/jmeter-perf-testing/scripts/sut_state.js status` → `reset-lockout` → `status`, chụp lại từng bước.

### Bước 6 — ANALYZE (kèm săn lỗi AI) 🛑
- Số liệu gốc: `results/analysis/<run>.md|json` (per-label, per-phase, SLO, knee, recovery, drift, tài nguyên).
- Khi cho AI phân tích `.jtl` (prompt mẫu: [`references/prompts.md`](references/prompts.md)), **đối chiếu từng con số AI nêu** với `jtl_stats.py`; ghi bảng theo [`templates/analysis_review_template.md`](templates/analysis_review_template.md). Những lỗi đọc số hay gặp ở mục C của `ai-pitfalls.md`.
- Đề xuất tối ưu của AI: phân loại **feasible / hallucinated** bằng bằng chứng trong code SUT. **Dừng để người dùng duyệt.**

### Bước 7 — TUNE và học thêm
- Không tự sửa SUT trừ khi được yêu cầu; nếu sửa thì chạy lại và so với baseline.
- Thêm bài học mới vào `references/ai-pitfalls.md` (ghi ngày, nguồn), commit riêng.
- **Gắn vào CI (tùy chọn):** `scripts/perf_gate.py should-run <file đổi>` quyết định có chạy test hay không; `compare --baseline … --candidate …` gắn cờ p95 regression (sàn 3 ms, 30%, xác nhận 2/3 lượt, đo cùng máy); `drift` kiểm tra Soak. Ngưỡng phải hiệu chỉnh lại trên máy mới (xem `hw05/ci-proposal/calibrate_gate.py` làm mẫu).

## Chế độ demo nhanh (khi người dùng nói "demo nhanh", "chạy hết một lượt", "không cần dừng")

Dùng để trình diễn skill trong vài phút. **Bỏ các điểm dừng 🛑**, vẫn làm đủ Bước 1–6 trong **một lượt**, theo thứ tự, không hỏi lại:

1. `scope.md` ngắn (bảng request theo nhóm, 3-5 đặc tính SUT lấy từ code, workload, SLO).
2. Sinh CSV (seed cố định) + `design/<flow>.spec.json` gọn (5 bước, think-time 0,5-1 s) + `build_jmx.py --lint-only`.
3. Chạy trọn bằng **một lệnh**: `powershell -ExecutionPolicy Bypass -File .claude/skills/jmeter-perf-testing/scripts/quick_run.ps1 -Spec <spec>` (profile smoke + Load 10 VU/30 s, test plan, smoke, Load, tóm tắt).
4. Đọc `results/analysis/*.md`, tóm tắt p95 từng request + SLO, **chỉ dùng số trong báo cáo**.
5. Cuối cùng nói rõ những gì đã bỏ so với quy trình đầy đủ (không có người duyệt, tải ngắn, chưa Stress/Spike/Soak). Quy tắc cứng 3-6 vẫn giữ nguyên.

## Script

| Script | Việc làm |
|---|---|
| `scripts/build_jmx.py` | spec + profile → `.jmx` (setUp, CSV, extractor, assertion Groovy, think-time, If/Throughput controller, listener); in hình dạng tải và cảnh báo lint |
| `scripts/run_scenario.ps1` | chạy trọn một kịch bản và giữ mọi bằng chứng |
| `scripts/monitor_process.ps1` | CPU/RAM của backend và JMeter mỗi giây → CSV |
| `scripts/jtl_stats.py` | số liệu gốc từ `.jtl` + biểu đồ; `--gate` trả mã lỗi khi vi phạm SLO (dùng cho CI) |
| `scripts/quick_run.ps1` | demo nhanh một lệnh: profile → plan → smoke → Load → tóm tắt (từ spec đã có) |
| `scripts/perf_gate.py` | cổng CI: `should-run` (bộ lọc đường dẫn), `compare` (p95 từng endpoint, baseline vs candidate), `drift` (Soak). Mã thoát 0 PASS / 1 WARN / 2 FAIL |
| `scripts/sut_state.js` | xem / reset khóa tài khoản của EShop |
| `templates/jmeter-user.properties` | `.jtl` dạng CSV gọn (~110 byte/mẫu), không lưu body; `run_scenario.ps1` dùng mặc định |
| `examples/catalog_cart.spec.json` | spec ví dụ nhỏ để tự kiểm tra skill; kết quả ở `examples/SELFTEST.md` |
