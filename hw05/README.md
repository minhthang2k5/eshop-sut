# HW05 — Performance Testing trên EShop

> Báo cáo chính: [`Main_Report.md`](Main_Report.md) (và bản PDF). Mọi số liệu dưới đây lấy từ file `.jtl` thô và file theo dõi tài nguyên trong `results/`.

## Thông tin sinh viên

- **Họ tên:** Trịnh Hồ Minh Thắng
- **MSSV:** 23120354
- **Nhóm:** 4
- **Repository (public):** [minhthang2k5/eshop-sut](https://github.com/minhthang2k5/eshop-sut)
- **Nhánh làm bài:** `HW5_THMTHANG`
- **Tên file ZIP khi nộp:** `23120354_HW05_AI_Performance_<điểm>.zip`

## Workflow được giao (WF3 — Cart Management & Coupon Purchase)

| # | Request | Nhóm endpoint | FR |
|---|---|---|---|
| 0 | *(setUp)* `POST /api/register` | chuẩn bị dữ liệu | FR-01 |
| 1 | `POST /api/login` | Auth-heavy | FR-02 |
| 2 | `GET /api/products?search={kw}` | Read-heavy | FR-05 |
| 3 | `GET /api/products/{id}` | Read-heavy | FR-06 |
| 4 | `POST /api/cart` (nhiều sản phẩm) | Transactional | FR-07 |
| 5 | `GET /api/cart` | Transactional | FR-07 |
| 6 | `POST /api/apply-coupon` | Transactional | FR-09 |
| 7 | `POST /api/checkout` | Transactional | FR-08 |
| 8 | `POST /api/coupon-usage` | Transactional | FR-09 |
| 9 | `GET /api/orders/my-orders` | Read | FR-11 |

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `test-plans/` | 3 test plan `23120354_{Load,Stress,Spike}_YYYYMMDD.jmx` |
| `data/` | File CSV cho data-driven |
| `ai-draft/` | Bản nháp test plan do AI sinh (giữ nguyên để đối chiếu) |
| `review/` | Review và sửa test plan của AI |
| `results/jtl/`, `results/html/` | Raw `.jtl` và HTML report của từng lần chạy |
| `evidence/` | Ảnh hardware, resource monitor, ảnh từng lần chạy, các bước reset lockout |
| `analysis/` | Task 2 — AI phân tích `.jtl` và phần review |
| `ci-proposal/` | Task 3 — mô hình Continuous Performance Testing |
| `skills/` | Agent Skill cho performance testing |
| `scripts/` | Script hỗ trợ (reset DB/lockout, tính số liệu từ `.jtl`) |
| `bug-evidence/` | Ảnh GitHub Issues |
| `ai-audit/` | AI Audit Log tự ghi bởi hook |
| `tools/jmeter/` | `user.properties` cấu hình định dạng `.jtl` |

## Test summary

**Scenarios run:** 4 (Load, Stress, Spike, Soak), cùng một workflow WF3, JMeter 5.6.3 non-GUI, máy `LAPTOP-M79V9ABJ` (i5-11400H 6 nhân / 12 luồng, 16 GB RAM).

| Scenario | Test plan | Load shape | Samples (no setUp) | Errors | p95 (ms) | Highlights |
|---|---|---|---:|---:|---:|---|
| Load | `23120354_Load_20261201.jmx` | 0→100 VU / 2 min, hold 5 min, down 2 min | 20,892 | 0 | 4 | ≈ 50 req/s; SLO p95 < 2,000 ms met |
| Stress | `23120354_Stress_20261201.jmx` | 100→400→800→1,200→1,600→2,200 VU (1 min each), back to 100 | 166,342 | 0 | 49 | knee ≈ 1,990 VU; peak 1,037.7 req/s (10 s window); graceful degradation, recovers immediately |
| Spike | `23120354_Spike_20261201.jmx` | 50→2,000 VU in 10 s, hold 1 min, back to 50 | 73,472 | 0 | 42 | no dropped requests; back to baseline ≈ 5 s after the drop starts |
| Soak | `23120354_Soak_20261201.jmx` | 1,000 VU for 12 min | 389,166 | 1 (JMeter-side `BindException`) | 10 | ≈ 500 req/s sustained; p95 drifts 5→20 ms |

**Endpoint groups covered (one end-to-end workflow, WF3):** Auth-heavy (`POST /api/login`, wrong-password path with lockout), Read-heavy (`GET /api/products?search=`, `GET /api/products/{id}`, `GET /api/orders/my-orders`), Transactional (`POST /api/cart`, `GET /api/cart`, `POST /api/apply-coupon`, `POST /api/checkout`, `POST /api/coupon-usage`). Data-driven with CSV (users, lockout users, search terms, cart items, coupons, addresses).

**Endurance threshold (Soak, 12 min, own hardware):**

| Metric | Value |
|---|---|
| Maximum stable throughput | **499.6 req/s** at **1,000 VU** (per-second p5–p95: 473–527 req/s) |
| Server-side errors | 0 of 389,166 samples |
| p95 / p99 in hold | 10 ms / 20 ms (p95 per minute: 5 → 20 ms, +1.37 ms/min) |
| Backend memory ceiling (`node`) | 96.8 → 110.8 MB in hold (+14 MB), peak 193 MB (peak over all runs 196.4 MB) |
| JMeter memory peak | 1,289 MB |
| Highest short-lived throughput | 1,037.7 req/s (Stress, 10 s window, not sustainable evidence) |

**Bugs / performance issues:** **16** GitHub Issues ([#49–#64](https://github.com/minhthang2k5/eshop-sut/issues)): 14 functional/security bugs (4 Critical, 5 Major, 5 Minor) and 2 performance issues (P1 p95 drift during Soak, P2 single-threaded backend saturation). Details: [`Bug_Report.md`](Bug_Report.md).

**Task 2:** an independent AI (Claude.ai) analysed the raw `.jtl`; 6 real misreadings found and corrected with values from the raw logs, 10 optimisation suggestions classified feasible/hallucinated with code evidence ([`analysis/`](analysis/)).

**Task 3:** continuous performance-testing model with flow chart, p95 regression gate (working code, calibrated on the real logs, tested on 3 real runs) and trade-offs ([`ci-proposal/`](ci-proposal/), summary in Main_Report section 11).

**Agent Skill:** `jmeter-perf-testing` ([`skills/`](skills/jmeter-perf-testing/)), reused on a second endpoint group ([`demo-skill-quick/`](demo-skill-quick/)).

**Demo videos (YouTube, unlisted):** see [`Link_video_demo.txt`](Link_video_demo.txt)

- Load: https://youtu.be/YwkoqrhTJUE
- Stress: https://youtu.be/yr_QoH2H6ec
- Spike: https://youtu.be/dZhZgUCkFFY
- Soak: https://youtu.be/tnAacr8e6nY
- Agent Skill demo: *(to be added after recording)*

## Self-assessment

> **Provisional.** The grades below are the author's estimate and must be confirmed by the student before submission; the zip file name uses the 3-digit total (for example `23120354_HW05_AI_Performance_089.zip`).

| No. | Criteria | Grade | Self-Assessed Grade |
|---|---|---:|---:|
| 1 | Task 1 — Load testing | 30 | 28 |
| 2 | Task 1 — Stress testing | 20 | 18 |
| 3 | Task 1 — Spike testing | 20 | 18 |
| 4 | Task 2 — AI analysis + misinterpretation hunt | 10 | 8 |
| 5 | Task 3 — Continuous Performance Testing proposal | 10 | 9 |
| 6 | Agent Skills | 10 | 8 |
| | **Total** | **100** | **89** |

Known gaps behind the deductions: Stress did not reach a real breaking point (knee only, 0 errors up to 2,200 VU); the Soak degradation was not re-run after a fix; Task 2's AI was mostly numerically correct so the misreadings are mainly about explanations; the CI workflow was not executed on GitHub.
