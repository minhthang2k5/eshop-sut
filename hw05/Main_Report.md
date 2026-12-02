# HW05 — Báo cáo kiểm thử hiệu năng EShop (AI-first)

| | |
|---|---|
| **Sinh viên** | Trịnh Hồ Minh Thắng — MSSV **23120354** — nhóm 4 |
| **Workflow được giao** | **WF3** — Cart Management & Coupon Purchase |
| **SUT** | EShop backend (Node.js + Express + SQLite), `http://localhost:3000`, nhánh `HW5_THMTHANG` |
| **Công cụ tải** | Apache JMeter 5.6.3 (non-GUI) |
| **Máy** | `LAPTOP-M79V9ABJ` (Acer Nitro AN515-57, i5-11400H 6 nhân / 12 luồng, 16 GB RAM, Windows 11) |
| **Repository** | https://github.com/minhthang2k5/eshop-sut (nhánh `HW5_THMTHANG`, thư mục `hw05/`) |
| **Video** | [`Link_video_demo.txt`](Link_video_demo.txt) |

> Mọi con số trong báo cáo được tính lại **trực tiếp từ file `.jtl` thô** (`scripts/ground_truth.py`, `.claude/skills/jmeter-perf-testing/scripts/jtl_stats.py`) hoặc lấy từ file theo dõi tài nguyên; không lấy từ ước lượng của AI. Phần đo CPU/RAM là của process `node` (backend) và `java` (JMeter), theo dõi mỗi giây bằng `monitor_process.ps1`.

## Mục lục
1. [Tóm tắt](#1-tóm-tắt)
2. [Phạm vi, SUT và môi trường](#2-phạm-vi-sut-và-môi-trường)
3. [Thiết kế kiểm thử](#3-thiết-kế-kiểm-thử)
4. [Quy trình AI-first và review test plan](#4-quy-trình-ai-first-và-review-test-plan)
5. [Thực thi và bằng chứng](#5-thực-thi-và-bằng-chứng)
6. [Kết quả bốn kịch bản](#6-kết-quả-bốn-kịch-bản)
7. [Ngưỡng chịu tải bền vững (endurance)](#7-ngưỡng-chịu-tải-bền-vững-endurance)
8. [Bug và vấn đề hiệu năng](#8-bug-và-vấn-đề-hiệu-năng)
9. [Task 2 — AI phân tích và săn lỗi diễn giải](#9-task-2--ai-phân-tích-và-săn-lỗi-diễn-giải)
10. [AI Critique](#10-ai-critique)
11. [Kết luận và Task 3 — Continuous Performance Testing](#11-kết-luận-và-task-3--continuous-performance-testing)
12. [Agent Skill](#12-agent-skill)
13. [Hạn chế](#13-hạn-chế)
14. [Phụ lục](#14-phụ-lục)

---

## 1. Tóm tắt

Đã thiết kế một luồng mua hàng duy nhất (WF3) phủ đủ ba nhóm endpoint (auth-heavy, read-heavy, transactional), dùng dữ liệu CSV, rồi sinh bốn test plan Load, Stress, Spike, Soak và chạy cả bốn với đầy đủ bằng chứng.

| Kịch bản | Hình dạng tải | Mẫu (không tính setUp) | Lỗi | p95 (ms) | Điểm chính |
|---|---|---:|---:|---:|---|
| **Load** | 0 → 100 VU / 2 phút, giữ 5 phút, về 0 / 2 phút | 20.892 | 0 | **4** (hold: 4) | ≈ 50 req/s ở 100 VU; SLO p95 < 2.000 ms đạt với biên rất lớn |
| **Stress** | 100 → 400 → 800 → 1.200 → 1.600 → 2.200 VU (1 phút mỗi bậc), hạ về 100 | 166.342 | 0 | 49 | knee ≈ **1.990 VU**; throughput cao nhất **1.037,7 req/s** (cửa sổ 10 s); hỏng **mềm** (chậm dần, không lỗi) |
| **Spike** | 50 VU → **2.000 VU trong 10 s**, giữ 1 phút, về 50 | 73.472 | 0 | 42 | không rớt request; p95 chặng burst 46 ms; về mức nền ngay khi tải rơi |
| **Soak** | 0 → 1.000 VU / 1 phút, giữ **12 phút**, về 0 | 389.166 | 1 (phía JMeter) | 10 | **≈ 500 req/s ổn định**, nhưng p95 trôi dần từ 5 lên 20 ms |

**Ngưỡng chịu tải bền vững đo được:** 1.000 VU ≈ **499,6 req/s** trong 12 phút, 0 lỗi phía server, p95 hold 10 ms (từ 5 ms phút đầu lên 20 ms phút cuối, độ dốc +1,37 ms/phút), RAM backend 96,8 → 110,8 MB (đỉnh 193 MB). Chi tiết ở [mục 7](#7-ngưỡng-chịu-tải-bền-vững-endurance).

**Bug:** 16 Issue trên GitHub (#49–#64): 14 bug chức năng/bảo mật (4 Critical) và 2 vấn đề hiệu năng.

**Phát hiện đáng chú ý:** hệ thống không bao giờ trả lỗi dưới tải (0 lỗi tới 2.200 VU) mà chỉ chậm dần; vấn đề thật nằm ở **suy giảm theo thời gian** ở Soak, không phải ở trần tải.

---

## 2. Phạm vi, SUT và môi trường

**SUT:** backend REST của EShop: Node.js v25 + Express, SQLite một kết nối (`sqlite3`), JWT không có hạn dùng, giỏ hàng lưu trong RAM (`userCarts`), database bị xóa và nạp lại mỗi lần backend khởi động. Phân tích đặc tính SUT ảnh hưởng tới test nằm ở [`scope.md`](scope.md) mục 4 (ví dụ: lockout sau **2** lần sai thay vì 3, `price` kiểu chuỗi với id chẵn, `SAVE10` tính sai).

**Phần cứng và phần mềm** ([`evidence/hardware/Hardware_Spec.md`](evidence/hardware/Hardware_Spec.md), ảnh `dxdiag_system.png`):

| Thành phần | Giá trị |
|---|---|
| Hostname | `LAPTOP-M79V9ABJ` (trùng các HW trước) |
| CPU / RAM | Intel Core i5-11400H, 6 nhân / 12 luồng, 15,8 GB RAM |
| Ổ đĩa | NVMe SSD 477 GB |
| Hệ điều hành | Windows 11 Home Single Language, build 26300 |
| Node.js / JMeter / Java chạy JMeter | v25.2.1 / 5.6.3 / Java 8 (JMeter 5.6.x không chạy được Groovy trên Java 22+) |
| Công cụ giám sát | Task Manager + `monitor_process.ps1` (CPU/RAM backend và JMeter mỗi giây) |

**Giới hạn môi trường quan trọng:** JMeter và SUT chạy **chung một máy**, nên ngưỡng đo được là ngưỡng của "SUT cộng bộ sinh tải" trên laptop này. JMeter dùng tới 1,4 GB RAM ở 2.200 VU (bảng ở mục 6).

**Công cụ AI đã dùng** (khai đầy đủ trong AI Audit Report): Claude Code (thiết kế, sinh test plan, phân tích, soạn tài liệu) và Claude.ai (một AI độc lập chỉ để phân tích `.jtl` ở Task 2).

---

## 3. Thiết kế kiểm thử

### 3.1 Workflow WF3 và độ phủ ba nhóm endpoint
Cùng **một luồng** cho cả bốn kịch bản (chi tiết, lý do, đặc tính SUT: [`scope.md`](scope.md), spec: [`design/wf3.spec.json`](design/wf3.spec.json)):

| # | Request | Nhóm | Ghi chú |
|---|---|---|---|
| 0 | `POST /api/register` (setUp, một lần) | chuẩn bị | tạo tài khoản từ CSV |
| 1 | `POST /api/login` | **Auth-heavy** | trích `token`; truy vấn và ghi `login_attempts` |
| 1b | `POST /api/login` sai mật khẩu (≈ 5% vòng) | **Auth-heavy** | tài khoản riêng, chạm cơ chế khóa |
| 2 | `GET /api/products?search=` | **Read-heavy** | `LIKE '%…%'` không có index |
| 3 | `GET /api/products/{id}` (2 sản phẩm) | **Read-heavy** | |
| 4 | `POST /api/cart` (2 sản phẩm) | **Transactional** | ghi vào RAM |
| 5 | `GET /api/cart` | **Transactional** | |
| 6 | `POST /api/apply-coupon` | **Transactional** | đọc `coupons`, đếm `coupon_usage` |
| 7 | `POST /api/checkout` | **Transactional** | `INSERT` vào `orders` |
| 8 | `POST /api/coupon-usage` (khi bước 6 thành công) | **Transactional** | `INSERT` |
| 9 | `GET /api/orders/my-orders` | Read | kiểm tra đơn vừa tạo có trong lịch sử |

Mỗi vòng ≈ 11–12 request (1 đăng nhập, 5 đọc, 5 ghi), think-time ngẫu nhiên đều 1–3 s (≈ 0,5 req/s mỗi VU theo định luật Little).

### 3.2 Dữ liệu CSV (data-driven)
Sinh bằng [`scripts/gen_data.py`](scripts/gen_data.py) (seed cố định), mô tả ở [`data/README.md`](data/README.md): `users*.csv` (10.000 / 32.000 / 40.000 tài khoản cho Load / Stress / Soak), `lockout_users*.csv`, `search_terms.csv`, `cart_items.csv`, `coupons.csv` (SAVE10 30%, BIGBUY 25%, VIP100 25%, hết hạn 10%, không tồn tại 10%), `addresses.csv`. Số tài khoản được tính từ **số vòng lặp mỗi lần chạy**, vì mỗi vòng đọc một dòng CSV và mã giảm giá giới hạn lượt dùng theo user.

### 3.3 Tham số từng kịch bản và lý do
| Kịch bản | Test plan | Listener | Tham số | Lý do |
|---|---|---|---|---|
| Load | `test-plans/23120354_Load_20261201.jmx` | Aggregate Report | 0 → 100 VU / 2 phút, giữ 5 phút, về 0 / 2 phút | 100 VU là mức kỳ vọng giả định của một shop nhỏ ([`scope.md`](scope.md) mục 5); giữ 5 phút để có cửa sổ hold đủ dài sau khi loại warm-up |
| Stress | `23120354_Stress_20261201.jmx` | Summary Report | 100 → 400 → 800 → 1.200 → 1.600 → 2.200 VU, mỗi bậc 1 phút, hạ về 100 giữ 1 phút | bản nháp AI chỉ lên 800 VU (≈ 400 req/s), không đủ để tìm knee; nâng tới 2.200 sau khi thấy Load rất dư |
| Spike | `23120354_Spike_20261201.jmx` | View Results Tree (chỉ ghi lỗi) | nền 50 VU / 1 phút → **2.000 VU trong 10 s**, giữ 1 phút, về 50 giữ 2 phút | gấp 40 lần, đưa gần 1.000 req/s vào trong 10 s, gần mức cao nhất đo được ở Stress; chặng nền sau burst để đo hồi phục |
| Soak | `23120354_Soak_20261201.jmx` | Response Time Graph | 1.000 VU, giữ **12 phút** | ≈ 70% knee thận trọng (≈ 1.450 VU) và khoảng một nửa trần throughput; đề yêu cầu 10–15 phút |

Mỗi test plan dùng một loại listener khác nhau cho Load / Stress / Spike (Aggregate, Summary, View Results Tree). Soak dùng loại thứ tư. Tên file theo mẫu `{StudentID}_{ScenarioType}_{YYYYMMDD}`.

### 3.4 Hình dạng tải
JMeter không có đường cong tải sẵn như k6 `stages`, nên [`build_jmx.py`](../.claude/skills/jmeter-perf-testing/scripts/build_jmx.py) xấp xỉ bằng nhiều Thread Group khởi động so le (VU thứ k bắt đầu khi đường tải chạm k, dừng khi đường rơi xuống dưới k). Hệ quả đã kiểm chứng: số VU thực đạt 108 / 417 / 810 / 1.215 / 1.626 ở các giây 60 / 120 / 180 / 240 / 300 của Stress, nghĩa là **mỗi "bậc" là một đoạn ramp tuyến tính 1 phút**, không phải bậc giữ phẳng.

---

## 4. Quy trình AI-first và review test plan

Test plan được AI (Claude Code với skill [`jmeter-perf-testing`](../.claude/skills/jmeter-perf-testing/SKILL.md)) soạn **theo từng bước có điểm dừng để duyệt**, không phải một prompt chung chung: Model → Script (dữ liệu, spec, profile) → Build + smoke → Run → Analyze. Bản nháp AI được giữ nguyên ở [`ai-draft/`](ai-draft/); phần review ở [`review/AI_TestPlan_Review.md`](review/AI_TestPlan_Review.md).

**AI làm sai hoặc bỏ sót (đã sửa):**

| # | Vấn đề | Vì sao AI sai |
|---|---|---|
| 1 | `users.csv` 1.000 dòng, quá ít so với số vòng lặp (Load ≈ 1.750, Soak ≈ 2.250 vòng trở lên) | không tính quy mô dữ liệu theo số vòng lặp |
| 2 | 20 tài khoản đăng nhập sai nhưng SUT khóa sau **2** lần sai (`login_attempts += 2`), mỗi tài khoản chỉ cho 2 lượt 401 | không đọc code lockout; đặc tả nói 3 lần |
| 3 | Stress 800 VU, Spike 300 VU, Soak 70 VU: với 0,5 req/s mỗi VU thì chưa tới trần của backend | không nhớ rằng think-time làm 1 VU chỉ gửi 0,5 req/s; con số chưa dựa trên knee |
| 4 | Ghi sai ngày trong mô tả spec | đoán ngày khi không có nguồn |
| 5 | Build `.jmx` ra một chỗ rồi chuyển đi làm đường dẫn CSV sai; JMeter báo "Test failed" nhưng **exit code 0**, `.jtl` rỗng | lỗi quy trình của chính AI; đã thêm kiểm tra `.jtl` rỗng vào `run_scenario.ps1` |

**Điểm AI làm đúng (giữ lại):** assertion theo nghiệp vụ (có token, đủ kết quả tìm kiếm, đơn mới nằm trong lịch sử), 400/404 hợp lệ của mã giảm giá không tính là lỗi hệ thống, tổng tiền tính theo hai món của vòng hiện tại, `coupon-usage` chỉ chạy khi áp mã thành công, setUp tạo lại tài khoản vì DB bị nạp lại khi khởi động.

---

## 5. Thực thi và bằng chứng

Mỗi kịch bản chạy bằng [`run_scenario.ps1`](../.claude/skills/jmeter-perf-testing/scripts/run_scenario.ps1): khởi động lại backend (DB sạch), ghi trạng thái SUT trước/sau, theo dõi CPU/RAM mỗi giây, chạy JMeter non-GUI, xuất `.jtl` và HTML, rồi tính số liệu bằng `jtl_stats.py`. Lệnh chạy và quy trình quay video: [`RUN_GUIDE.md`](RUN_GUIDE.md).

| Bằng chứng | Vị trí |
|---|---|
| Raw `.jtl` (đủ, không cắt) | [`results/jtl/`](results/jtl/) — 4 file (Soak 59,7 MB cần nén khi nộp) |
| HTML report | [`results/html/`](results/html/) — 4 thư mục |
| Phân tích, biểu đồ | [`results/analysis/`](results/analysis/) |
| Theo dõi tài nguyên | [`results/monitor/`](results/monitor/) |
| Ảnh công cụ và Task Manager | [`evidence/runs/`](evidence/runs/) (JMeter listener, terminal + Task Manager, HTML dashboard) và [`evidence/resource-monitor/`](evidence/resource-monitor/) |
| Phần cứng | [`evidence/hardware/`](evidence/hardware/) |
| Reset lockout giữa các lần chạy | [`evidence/lockout-reset/`](evidence/lockout-reset/) (Stress, Spike, Soak) |
| Video (4 clip, mỗi clip một kịch bản) | [`Link_video_demo.txt`](Link_video_demo.txt) |

**Reset lockout:** sau Stress/Spike/Soak, chạy `node .claude/skills/jmeter-perf-testing/scripts/sut_state.js status` → `reset-lockout` → `status` và chụp từng bước. Ngoài ra backend tự nạp lại DB khi khởi động, nên mỗi lần chạy bắt đầu sạch.

---

## 6. Kết quả bốn kịch bản

Thời gian đo bằng ms. "Hold" là chặng giữ tải ổn định. Percentile tính theo cột `elapsed` của `.jtl`, **không tính các mẫu `SETUP`** (đăng ký tài khoản). Số liệu chuẩn: [`analysis/ground_truth.md`](analysis/ground_truth.md).

### 6.1 Load — 100 VU (baseline)
| Chặng | Mẫu | Lỗi | p50 | p95 | p99 | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|
| ramp-up 0→100 (120 s) | 2.964 | 0 | 1 | 4 | 5 | 24,70 |
| **hold 100 VU (300 s)** | 15.007 | 0 | 2 | **4** | 6 | **50,02** |
| ramp-down (120 s) | 2.921 | 0 | 1 | 4 | 6 | 24,34 |

Toàn bài: 20.892 mẫu, mean 1,85 ms, p99 6 ms, max 125 ms (Checkout, lúc ramp-up). **SLO đạt:** p95 4 ms < 2.000 ms, lỗi 0% < 1%. 475 phản hồi không phải 2xx (401 đăng nhập sai, 400/404 mã giảm giá) đều là kịch bản có chủ đích, không tính là lỗi. Backend: CPU đỉnh 107,9% một nhân, RAM 60,7 → 119,1 MB. Throughput bám đúng định luật Little (100 VU ÷ ≈ 2 s = 50 req/s): tải bị giới hạn bởi think-time, không phải bởi server.

### 6.2 Stress — tới 2.200 VU
| Chặng (1 phút mỗi chặng) | Mẫu | Lỗi | p50 | p95 | p99 | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|
| 0→100 | 1.471 | 0 | 1 | 4 | 5 | 24,5 |
| 100→400 | 7.484 | 0 | 1 | 4 | 5 | 124,7 |
| 400→800 | 18.086 | 0 | 1 | 4 | 6 | 301,4 |
| 800→1.200 | 29.855 | 0 | 2 | 6 | 11 | 497,6 |
| 1.200→1.600 | 42.007 | 0 | 2 | 9 | 21 | 700,1 |
| 1.600→2.200 | 56.338 | 0 | 7 | 111 | 180 | 939,0 |
| hạ 2.200→100 (15 s) | 7.781 | 0 | 5 | 65 | 99 | 518,7 |
| **hồi phục 100 VU (60 s)** | 3.009 | 0 | 2 | **4** | 6 | 50,2 |

- **Knee:** khoảng **1.990 VU** (p95 vượt 2× mức nền 4 ms; p95 nhóm này 158 ms). Một lần thử trước với bậc 2 phút (không dùng làm kết quả chính) cho knee thấp hơn, ≈ 1.450 VU: **knee phụ thuộc độ dốc ramp**.
- **Throughput cao nhất:** **1.037,7 req/s** (trung bình cửa sổ 10 s, giây 350–360, ≈ 2.180 VU; đỉnh 1 giây 1.092 req/s). Throughput vẫn tăng tới khi dừng tăng tải, nên đây là mức cao nhất đo được, **chưa phải trần** của hệ thống. Throughput mỗi VU giữ ở 0,47–0,50 req/s suốt bài.
- **Kiểu hỏng:** **chậm dần (graceful degradation)**, không từ chối bằng lỗi, không treo: 0 lỗi, max 337 ms. Độ trễ tăng rất nhanh khi vượt knee: p95 của chặng 1.200→1.600 VU là 9 ms, của chặng 1.600→2.200 VU là 111 ms.
- **Hồi phục:** gần như tức thì và hoàn toàn: chặng 100 VU sau stress có p95 4 ms, bằng Load.
- Tài nguyên: backend CPU đỉnh 151,6% một nhân, RAM đỉnh 196,4 MB; JMeter RAM đỉnh 1.400,6 MB. Điều này cho thấy tải sinh ra cũng nặng: một phần độ trễ ở đỉnh có thể do JMeter tranh CPU với server.

### 6.3 Spike — 50 → 2.000 VU trong 10 giây
| Chặng | Mẫu | Lỗi | p50 | p95 | p99 | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|
| nền 50 VU (60 s) | 1.501 | 0 | 1 | 4 | 6 | 25,0 |
| nhảy 50→2.000 (10 s) | 4.411 | 0 | 2 | 9 | 19 | 441,1 |
| **burst 2.000 VU (60 s)** | 59.654 | 0 | 3 | **46** | 82 | **994,2** |
| rơi 2.000→50 (10 s) | 4.932 | 0 | 2 | 29 | 44 | 493,2 |
| hồi phục 50 VU (120 s) | 2.974 | 0 | 1 | 4 | 5 | 24,8 |

0 lỗi, không rớt request; SLO đạt (p95 toàn bài 42 ms). Độ trễ **đã về mức nền khoảng 5 giây sau khi tải bắt đầu rơi** (khi số VU còn khoảng 1.200, tức dưới vùng knee), và tính từ lúc tải về 50 VU thì thời gian hồi phục bằng 0. 2.000 VU nằm đúng vùng knee của Stress: trong chặng burst độ trễ đi theo từng đợt (các batch bật cùng lúc nên hoạt động đồng bộ), đỉnh p95 theo giây tới 130 ms.

### 6.4 Soak — 1.000 VU trong 12 phút
| Chặng | Mẫu | Lỗi | p50 | p95 | p99 | Throughput (req/s) |
|---|---:|---:|---:|---:|---:|---:|
| ramp-up (60 s) | 14.730 | 0 | 1 | 4 | 6 | 245,5 |
| **hold 1.000 VU (720 s)** | 359.723 | 0 | 2 | **10** | 20 | **499,6** |
| ramp-down (60 s) | 14.713 | 0 | 3 | 13 | 23 | 245,2 |

p95 theo từng phút của chặng hold: **5, 5, 4, 5, 7, 7, 8, 9, 11, 13, 19, 20 ms** (độ dốc +1,37 ms/phút). Throughput phẳng (473–527 req/s theo từng giây, p5–p95). Một lỗi duy nhất: `java.net.BindException: Address already in use: connect` ở bước Add to cart A, phút 12, là lỗi cạn cổng tạm của máy chạy JMeter, **không phải lỗi của backend**.

**Hysteresis:** cùng mức VU, lúc hạ tải p95 là 13 ms so với 4 ms lúc tăng tải (cùng số VU, sau 12 phút), tức hệ thống **không trở lại trạng thái ban đầu**, khác hẳn Stress và Spike. Đây là dấu hiệu của trạng thái tích lũy bên trong SUT (dữ liệu tăng lên), được xử lý ở [mục 8](#8-bug-và-vấn-đề-hiệu-năng) (P1).

### 6.5 Tài nguyên theo kịch bản
| Kịch bản | Backend CPU đỉnh (% một nhân) | Backend RAM đầu → đỉnh → cuối (MB) | JMeter RAM đỉnh (MB) |
|---|---:|---|---:|
| Load | 107,9 | 60,7 → 120,5 → 119,1 | 894 |
| Stress | 151,6 | 60,2 → 196,4 → 82,8 | 1.401 |
| Spike | 144,4 | 59,4 → 194,7 → 191,1 | 1.362 |
| Soak | 124,3 | 59,6 → 193,0 → 143,8 | 1.289 |

Backend Node vượt 100% một nhân vì SQLite dùng luồng nền; CPU tổng của máy luôn còn trống (CPU trung bình ≤ 5,2%), nên nút thắt không phải CPU toàn máy.

---

## 7. Ngưỡng chịu tải bền vững (endurance)

Soak 1.000 VU, 12 phút ([`results/analysis/23120354_Soak_20261201.md`](results/analysis/23120354_Soak_20261201.md)):

| Chỉ số | Giá trị đo được |
|---|---|
| **Throughput bền vững tối đa đã chứng minh** | **499,6 req/s** (1.000 VU × ≈ 0,5 req/s), dao động 473–527 req/s theo từng giây |
| Lỗi phía server | **0** trên 389.166 mẫu (1 lỗi `BindException` phía JMeter) |
| p95 / p99 của chặng hold | 10 ms / 20 ms (phút cuối: 20 ms / 31 ms theo từng phút) |
| Độ trôi p95 | 5 → 20 ms trong 12 phút, **+1,37 ms/phút**, vẫn rất thấp so với SLO 2.000 ms |
| **Trần bộ nhớ backend** | RAM tiến trình `node`: 96,8 → 110,8 MB trong hold (**+14 MB**, độ dốc 2,77 MB/phút), **đỉnh 193 MB** (toàn bộ các lần chạy: 196,4 MB) |
| Bộ nhớ JMeter | 1.150 → 1.284 MB trong hold, đỉnh 1.289 MB (bộ sinh tải tốn nhiều RAM hơn SUT) |
| Vị trí so với knee | 1.000 VU ≈ **50%** knee của Stress (≈ 1.990 VU, ramp 1 phút) và ≈ **70%** knee thận trọng (≈ 1.450 VU, ramp 2 phút) |

**Kết luận:** trên laptop này, với luồng WF3 và think-time 1–3 s, mức **≈ 1.000 VU ≈ 500 req/s** là ngưỡng bền vững đã chứng minh trong 12 phút. Throughput cao nhất từng đạt là 1.037,7 req/s nhưng chỉ trong vài chục giây (Stress), không phải bền vững. Cảnh báo: độ trễ trôi dần và không trở lại mức đầu sau khi hạ tải, nên **chưa thể khẳng định ổn định lâu dài hơn 12 phút**; cần Soak dài hơn kèm theo dõi bộ nhớ và dữ liệu.

---

## 8. Bug và vấn đề hiệu năng

Danh sách đầy đủ, dòng code và cách tái hiện một lệnh: [`Bug_Report.md`](Bug_Report.md). **16 Issue đã đăng** trên https://github.com/minhthang2k5/eshop-sut/issues (#49–#64), ảnh danh sách: [`bug-evidence/github-issues/Issues_list_HW05_16_issues.jpg`](bug-evidence/github-issues/Issues_list_HW05_16_issues.jpg). Mỗi bug tái hiện bằng `node hw05/scripts/bug_repro.js http://localhost:3000 Bxx` ([kết quả](bug-evidence/bug_repro_output.txt)).

| Mức | Số | Mã (Issue) |
|---|---:|---|
| Critical | 4 | B01 mã giảm % tính sai, số tiền phải trả gấp 10 lần ([#49](https://github.com/minhthang2k5/eshop-sut/issues/49)); B09 phản hồi đăng nhập trả mật khẩu thô ([#57](https://github.com/minhthang2k5/eshop-sut/issues/57)); B10 `GET /api/orders/:id` không cần token ([#58](https://github.com/minhthang2k5/eshop-sut/issues/58)); B11 tạo/sửa/xóa sản phẩm không cần đăng nhập ([#59](https://github.com/minhthang2k5/eshop-sut/issues/59)) |
| Major | 5 + 1 hiệu năng | B02–B05, B07 ([#50](https://github.com/minhthang2k5/eshop-sut/issues/50), [#51](https://github.com/minhthang2k5/eshop-sut/issues/51), [#52](https://github.com/minhthang2k5/eshop-sut/issues/52), [#53](https://github.com/minhthang2k5/eshop-sut/issues/53), [#55](https://github.com/minhthang2k5/eshop-sut/issues/55)); **P1** p95 trôi dần khi giữ tải 12 phút ([#63](https://github.com/minhthang2k5/eshop-sut/issues/63)) |
| Minor | 5 + 1 hiệu năng | B06, B08, B12, B13, B14 ([#54](https://github.com/minhthang2k5/eshop-sut/issues/54), [#56](https://github.com/minhthang2k5/eshop-sut/issues/56), [#60](https://github.com/minhthang2k5/eshop-sut/issues/60), [#61](https://github.com/minhthang2k5/eshop-sut/issues/61), [#62](https://github.com/minhthang2k5/eshop-sut/issues/62)); **P2** backend đơn luồng bão hòa ở khoảng 760–1.000 req/s ([#64](https://github.com/minhthang2k5/eshop-sut/issues/64)) |

Các Issue cũ trùng (#13, #22, #47, #7, #48, #21 từ HW02–HW04) không đăng lại. Issue #64 có một comment đính chính số throughput đỉnh (940 → 1.037,7 req/s, xem mục 9 và `Bug_Report.md`).

---

## 9. Task 2 — AI phân tích và săn lỗi diễn giải

**Cách làm:** tải 4 file `.jtl` thô lên một AI độc lập với Claude Code (Claude.ai, có chạy code) và gửi lần lượt 7 prompt (đọc file, Load, Stress, Spike, Soak, đề xuất SLO, đề xuất tối ưu) trong một cuộc trò chuyện, không cho AI xem đáp án. Nguyên văn: [`analysis/ai-output/claude_ai_transcript.md`](analysis/ai-output/claude_ai_transcript.md). Bộ prompt: [`analysis/AI_Analysis_Package.md`](analysis/AI_Analysis_Package.md).

### 9.1 AI đọc số thế nào
Phần lớn số liệu AI đưa ra **đúng** (số mẫu, loại bỏ 10.300 / 33.000 / 10.300 / 41.000 mẫu SETUP, các mã 401/403/400/404, VU đỉnh 2.181, throughput đỉnh 1.037,7 req/s, p99 từng phút của Soak, số lượt login/checkout). Bảng đối chiếu đầy đủ: [`analysis/AI_Analysis_Review.md`](analysis/AI_Analysis_Review.md).

### 9.2 Những chỗ AI sai (giá trị đúng lấy từ `.jtl` thô)
| # | AI nói | Giá trị đúng (từ `.jtl` và mã nguồn) | Vì sao sai |
|---|---|---|---|
| E1 | Spike: "tự tương quan đạt **0,82** ở lag 23 s" | lag 23 = **0,31**; lag 20–22 = 0,35 / 0,36 / 0,33; mạnh nhất lag 1 = 0,48 | thống kê không tái hiện được bằng cách tính nào đã thử |
| E2 | Soak: đứng hình do "checkpoint file **WAL**", file WAL lớn dần | SUT **không bật WAL** (không có `PRAGMA`, chỉ có `database.sqlite`, không có `-wal`) | chọn cơ chế không tồn tại trong SUT vì chưa thấy code |
| E3 | Soak: heap phình do "**session/token** lưu trong RAM" | SUT dùng JWT không trạng thái (`server.js:51`); RAM backend chỉ +14 MB trong hold (96,8 → 110,8 MB) | giả định kiến trúc chung của ứng dụng Node |
| E4 | Gợi ý "khởi động lại server **giữ nguyên database**" để kiểm tra | `initDatabase()` `DROP` cả 6 bảng mỗi lần khởi động (`database.js:15-20`) | quy trình kiểm tra không làm được với SUT này |
| E5 | "khoảng **660.000** request" | **649.872** mẫu (không tính setUp) | làm tròn tùy ý |
| E6 | Knee ≈ 1.900–2.000 VU như một hằng số | phụ thuộc độ dốc ramp (≈ 1.990 VU ramp 1 phút; ≈ 1.450 VU ramp 2 phút) | không nêu điều kiện của số đo |

### 9.3 Đề xuất tối ưu của AI: feasible hay hallucinated
Phân loại từng đề xuất bằng bằng chứng trong code SUT và một micro-benchmark ([`scripts/idx_bench.js`](scripts/idx_bench.js)): [`analysis/Optimization_Verdicts.md`](analysis/Optimization_Verdicts.md).

| Đề xuất | Kết luận | Lý do |
|---|---|---|
| Thêm index (`users.email`, `orders.user_id`, `coupon_usage(coupon_id,user_id)`) | **Feasible** (mạnh nhất) | cả 3 truy vấn `SCAN` thật; sau khi thêm index: login 4,62 → 0,26 ms, my-orders 1,46 → 0,27 ms, đếm coupon 1,92 → 0,24 ms |
| WAL + `synchronous=NORMAL` | **Feasible một phần** | insert 2,49 → 0,20 ms (≈ 12 lần), nhưng code AI dùng `db.pragma()` của `better-sqlite3`, SUT dùng `sqlite3` nên báo lỗi |
| Admission control (503 khi quá tải) | **Feasible** | chưa có cơ chế nào; đánh đổi: biến chậm dần thành từ chối |
| Cache coupon / sản phẩm | Feasible một phần | cột `used_count`/`max_uses` không có trong schema; FTS5 không hợp với `LIKE '%…%'` |
| Session store, LRU bộ đếm khóa | **Hallucinated** | không có session; bộ đếm khóa nằm trong DB |
| Transaction + prepared statement cho Checkout | **Hallucinated** | checkout chỉ một câu `INSERT`; không có `order_items`/`cart_items` |
| Express: `static`, `morgan`, `compression` | Phần lớn hallucinated | `server.js` chỉ dùng `cors()` và `bodyParser.json()` |
| Cluster/PM2 3–4 worker | **Không dùng được** | giỏ hàng trong RAM (`userCarts`) sẽ khác nhau giữa worker; mỗi worker khởi động sẽ `DROP` DB |
| Bật KeepAlive trong JMeter | Hallucinated | đã bật; `Connect` ≈ 0,03 ms |

AI cũng **bỏ sót** (vì chưa đọc code): `userCarts` không bao giờ được dọn, `LIKE` nội suy chuỗi (SQL injection), `DROP TABLE` mỗi lần khởi động.

### 9.4 Đối chiếu ngược: công cụ của chính mình cũng sai
Khi đối chiếu, script phân tích của skill báo throughput đỉnh **940 req/s** (trung bình theo nhóm VU) trong khi cửa sổ 10 s thật là **1.037,7 req/s**, và dò knee giả khi ramp liên tục. Đã sửa `jtl_stats.py` (plateau tính theo throughput **mỗi VU**; báo thêm đỉnh theo cửa sổ 10 s và 1 s) và cập nhật các tài liệu, kể cả comment trên Issue #64.

---

## 10. AI Critique

> **[CẦN SINH VIÊN TỰ VIẾT — 200–300 từ, giọng của bạn. Bản nháp: [`AI_Critique.md`](AI_Critique.md).]** Đề yêu cầu một đoạn 200–300 từ trả lời: AI sai, thiên lệch hoặc thiếu chỗ nào; vì sao AI không phát hiện; bạn rút ra nguyên tắc gì khi cộng tác với AI. Chèn đoạn đã viết vào đây (và vào `AI_Critique.md` / PDF theo yêu cầu nộp bài).
>
> *Gợi ý các ý có bằng chứng thật trong bài này (chọn và viết lại bằng lời của bạn, không chép nguyên):*
> - AI đọc số đúng nhưng **giải thích nguyên nhân bằng cơ chế không có trong SUT** (WAL, session) vì chưa thấy code (mục 9.2, E2/E3).
> - AI báo **thống kê không tái hiện được** (tự tương quan 0,82, thực tế 0,31) và con số làm tròn không khớp (660.000 so với 649.872).
> - AI đề xuất **cluster làm hỏng SUT** (giỏ hàng trong RAM, `DROP` DB mỗi lần khởi động) và `used_count` không có trong schema.
> - Bản nháp test plan của AI: thiếu tính **quy mô dữ liệu theo số vòng lặp**, bỏ sót lỗi lockout `+2` (mục 4).
> - **Công cụ của mình cũng sai** (940 so với 1.037,7 req/s) và chỉ lộ ra khi đối chiếu với AI khác.
> - Nguyên tắc: *đối chiếu mọi con số với dữ liệu thô; cho AI đọc code trước khi để nó giải thích nguyên nhân; số đo luôn kèm điều kiện đo.*

---

## 11. Kết luận và Task 3 — Continuous Performance Testing

### 11.1 Kết luận
- EShop trên máy này chịu **500 req/s bền vững (1.000 VU) trong 12 phút** và có mức đỉnh ngắn **≈ 1.000 req/s** mà không có lỗi nào phía server; hệ thống **hỏng mềm** (chậm dần) chứ không từ chối.
- Điểm yếu thật là **suy giảm theo thời gian** (p95 ×4 trong 12 phút ở tải không đổi, không hồi phục sau khi hạ tải), nhiều khả năng liên quan đến truy vấn quét bảng đang lớn dần trên một kết nối SQLite duy nhất. Giả thuyết này phù hợp với dữ liệu và với benchmark (mục 9.3) nhưng **chưa được kiểm chứng bằng cách chạy lại Soak sau khi thêm index**.
- 16 vấn đề đã báo cáo, trong đó 4 Critical.
- Một lần chạy thủ công không đủ: suy giảm kiểu này cần được phát hiện tự động trong CI.

### 11.2 Mô hình kiểm thử hiệu năng liên tục (đề xuất)
Bản đầy đủ, kèm bằng chứng hiệu chỉnh trên số liệu thật: [`ci-proposal/Continuous_Perf_Testing.md`](ci-proposal/Continuous_Perf_Testing.md). Mô hình **theo dõi commit, quyết định có chạy test hay không, và gắn cờ p95 regression**:

```mermaid
flowchart TD
    A["Commit / Pull request vào main"] --> B["Lấy danh sách file thay đổi"]
    B --> C{"Có label perf:skip?"}
    C -- "có" --> S1["SKIP: ghi lý do"]
    C -- "không" --> D{"Có label perf:run?"}
    D -- "có" --> R
    D -- "không" --> E{"Sửa server.js, database.js, package*.json, test plan hoặc dữ liệu tải?"}
    E -- "có" --> R["RUN: PR smoke gate"]
    E -- "không" --> F{"Sửa file .js khác trong backend/?"}
    F -- "có" --> R
    F -- "không" --> S2["SKIP: chỉ docs, frontend, kết quả, công cụ"]
    R --> G["Dựng baseline (main) và candidate trên CÙNG máy"]
    G --> H["3 lượt xen kẽ base, cand: 50 VU, giữ 90 s"]
    H --> I["p95 từng endpoint, chỉ đoạn giữ tải"]
    I --> J{"Lỗi candidate > 0,1% ?"}
    J -- "có" --> X["FAIL: chặn merge"]
    J -- "không" --> K{"p95 tăng >= max(3 ms, 30%) trong trung vị và ít nhất 2/3 lượt?"}
    K -- "có" --> X
    K -- "chỉ 1 lượt" --> W["WARN: chạy lại 1 lần"]
    W --> K2{"Vẫn vượt?"}
    K2 -- "có" --> X
    K2 -- "không" --> P["PASS"]
    K -- "không" --> P
    X --> Y["Comment PR: nghi phạm xếp theo mức tăng + đính kèm .jtl"]
    P --> Z["Merge; main thành baseline mới"]
    N["Hằng đêm trên main"] --> N1["Stress + Soak 12 phút"]
    N1 --> N2{"p95 2 phút cuối > 1,5 × 2 phút đầu và chênh >= 3 ms?"}
    N2 -- "có" --> N3["Mở issue hiệu năng"]
    N2 -- "không" --> N4["Lưu xu hướng, so knee với đêm trước"]
```

**Quy tắc p95:** so sánh baseline (nhánh `main`) và candidate **đo trên cùng máy, xen kẽ**; chỉ lấy đoạn giữ tải; cờ khi p95 của một endpoint tăng ít nhất `max(3 ms, 30% p95 baseline)` trong trung vị **và** trong ít nhất 2/3 lượt; một lượt vượt thì WARN và chạy lại; lỗi > 0,1% thì FAIL ngay.

**Bằng chứng (số liệu thật của bài; mã chạy được ở [`ci-proposal/perf_gate.py`](ci-proposal/perf_gate.py)):**
- Nhiễu p95 lớn nhất giữa hai đoạn **không đổi code** chỉ **+1 ms** (do đó sàn 3 ms). Quy tắc ngây thơ "p95 tăng > 10%" báo nhầm **21–27%** số cặp (p95 chỉ 4 ms nên +1 ms = +25%); cổng này báo nhầm 0 trong 210 cặp (1 vs 1) và 0 trong 455 cặp (3 vs 3).
- Ba lượt smoke thật trên SUT: code không đổi thì **PASS**; chèn vòng chờ 8 ms vào `apply-coupon` thì cổng **bắt đúng endpoint** (+8 ms), WARN ở chế độ 1 vs 1 và FAIL ở chế độ 3 vs 3. Chèn trễ làm cả Checkout (+5 ms) và Product detail (+4 ms) chậm theo (chặn event loop), nên kết quả xếp nghi phạm theo mức tăng.
- Suy giảm Soak thật được bắt bởi kiểm tra nightly: p95 2 phút đầu 5 ms, 2 phút cuối 19 ms (×3,8) → FAIL; trên Load cùng kiểm tra → PASS.

### 11.3 Trade-off
| Khía cạnh | Thảo luận |
|---|---|
| **Chi phí** | Mỗi PR chạy 6 lượt × ≈ 3 phút (≈ 15–20 phút máy); giảm bằng bộ lọc đường dẫn (bỏ PR chỉ đổi docs/frontend), cache baseline theo commit `main` (còn 3 lượt ≈ 9 phút), nightly tách riêng. Cần runner ổn định (runner dùng chung nhiễu hơn). |
| **Báo động giả** | Nhiễu thật: JMeter và SUT chung CPU, p95 làm tròn 1 ms. Giảm bằng sàn tuyệt đối 3 ms, ngưỡng tương đối 30%, xác nhận 2/3 lượt, đo cùng máy xen kẽ. Vẫn còn một WARN trên mã không đổi khi chia 3 cửa sổ 30 s: chi phí của việc bắt được +3 ms. |
| **Bỏ sót** | Smoke 2 phút **không thấy** suy giảm chậm: p95 Soak phẳng 5 ms trong 4 phút đầu rồi mới tăng; 50 VU không lộ knee. Nightly (Stress, Soak) bù phần này nhưng chỉ biết "đêm qua", không chỉ ra commit. |
| **Cân đối** | Muốn bắt thay đổi nhỏ hơn thì hạ sàn và chịu thêm báo động giả; muốn PR nhanh hơn thì ít lượt hơn và mất xác nhận; muốn thấy suy giảm dài hạn thì phải có Soak ngoài PR. |

Giới hạn: ngưỡng hiệu chỉnh trên một laptop và một luồng; workflow GitHub Actions ([`ci-proposal/perf-gate.yml.example`](ci-proposal/perf-gate.yml.example)) **chưa được chạy** trên GitHub, mỗi bên chỉ có một lượt chạy thật nên chế độ 3 vs 3 dùng 3 cửa sổ của một lượt.

---

## 12. Agent Skill

Skill **`jmeter-perf-testing`** ([`skills/jmeter-perf-testing/`](skills/jmeter-perf-testing/), bản dùng thật ở `.claude/skills/jmeter-perf-testing/`) làm theo vòng lặp trong slide: **Model → Script → Baseline → Run → Analyze → Tune**, có điểm dừng 🛑 để người duyệt và quy tắc cứng (không bịa số liệu, không cắt `.jtl`, percentile thay vì trung bình, lưu nguyên bản nháp AI).

| Thành phần | Việc làm |
|---|---|
| `build_jmx.py` | spec luồng + hồ sơ tải → `.jmx` (setUp, CSV, extractor, assertion, think-time, listener); lint |
| `run_scenario.ps1` | chạy một kịch bản trọn vẹn và giữ bằng chứng; `quick_run.ps1` chạy nhanh một lệnh |
| `monitor_process.ps1`, `sut_state.js` | CPU/RAM mỗi giây; xem/reset khóa tài khoản |
| `jtl_stats.py` | p50/p95/p99, knee, hồi phục, độ trôi, throughput đỉnh, SLO gate, biểu đồ |
| `perf_gate.py` | cổng CI của Task 3 |
| `references/ai-pitfalls.md` | danh sách lỗi AI hay gặp (A: dữ liệu SUT, B: test plan, C: đọc kết quả, D: môi trường, E: lỗi công cụ), được bổ sung từ chính bài này |

**Dùng lại cho nhóm endpoint khác:** chỉ cần một file spec mới. Đã thử trên nhóm "hồ sơ cá nhân và vòng đời đơn hàng" ([`demo-skill-quick/`](demo-skill-quick/): smoke + Load 10 VU, 488 mẫu, 0 lỗi, p95 10 ms) và ví dụ tự kiểm tra ([`skills/jmeter-perf-testing/examples/SELFTEST.md`](skills/jmeter-perf-testing/examples/SELFTEST.md)). Video demo skill: https://youtu.be/bjos-kH4aaw (kịch bản: [`presentation/Skill_Demo_Script.md`](presentation/Skill_Demo_Script.md)).

---

## 13. Hạn chế

1. **JMeter và SUT chung một máy:** ngưỡng là của "SUT cộng bộ sinh tải"; JMeter dùng tới 1,4 GB RAM ở 2.200 VU. Một phần độ trễ ở đỉnh Stress có thể do JMeter.
2. **Stress chưa tới điểm gãy thật:** 0 lỗi và throughput còn tăng ở 2.200 VU; knee chỉ là knee về độ trễ, và phụ thuộc độ dốc ramp (1 phút/bậc cho ≈ 1.990 VU; một lần thử bậc 2 phút cho ≈ 1.450 VU).
3. **Soak chỉ 12 phút:** xu hướng p95 trôi dần đang tăng nhanh dần, chưa có dữ liệu cho 1–2 giờ.
4. **Nguyên nhân của suy giảm chưa được xác nhận:** giả thuyết (truy vấn `SCAN` trên bảng lớn dần, một kết nối SQLite) dựa trên đọc code và micro-benchmark, chưa chạy lại Soak sau khi sửa. `.jtl` không chứa CPU/RAM; số đo tài nguyên đến từ `monitor_process.ps1`.
5. **Mô hình tải giả định:** 100 VU và think-time 1–3 s là giả định của người làm bài (EShop là ứng dụng demo), không đo từ production.
6. **Bug chức năng không tính vào error rate** (ví dụ `SAVE10` tính sai), để số liệu hiệu năng không bị lẫn.
7. **Task 3:** workflow GitHub Actions chỉ là bản phác; kiểm tra thực tế mỗi bên một lượt chạy.

---

## 14. Phụ lục

### 14.1 Bản đồ tệp
| Mục | Vị trí |
|---|---|
| README, tự chấm điểm | [`README.md`](README.md) |
| Phạm vi, thiết kế | [`scope.md`](scope.md), [`design/`](design/) |
| Dữ liệu | [`data/`](data/) |
| Test plan (4) | [`test-plans/`](test-plans/) |
| Giới thiệu từng kịch bản (Mermaid + tham số) | [`presentation/`](presentation/) |
| Review test plan AI | [`review/AI_TestPlan_Review.md`](review/AI_TestPlan_Review.md), [`ai-draft/`](ai-draft/) |
| Kết quả thô và phân tích | [`results/`](results/) |
| Bằng chứng ảnh | [`evidence/`](evidence/) |
| Task 2 | [`analysis/`](analysis/) |
| Task 3 | [`ci-proposal/`](ci-proposal/) |
| Skill | [`skills/jmeter-perf-testing/`](skills/jmeter-perf-testing/) |
| Bug report | [`Bug_Report.md`](Bug_Report.md), [`bug-evidence/`](bug-evidence/) |
| AI Audit | [`ai-audit/`](ai-audit/) (nhật ký tự động; AI Audit Report nộp riêng) |
| Video | [`Link_video_demo.txt`](Link_video_demo.txt) |

### 14.2 Tái tạo kết quả
```powershell
# số liệu chuẩn từ .jtl
python hw05/scripts/ground_truth.py
# các số đã kiểm tra của Task 2
python hw05/scripts/verify_ai_claims.py
# chạy lại một kịch bản (ví dụ Load)
powershell -ExecutionPolicy Bypass -File .claude/skills/jmeter-perf-testing/scripts/run_scenario.ps1 -Plan hw05/test-plans/23120354_Load_20261201.jmx -Profile hw05/design/profiles/load.json -Spec hw05/design/wf3.spec.json -ResultsDir hw05/results
```

### 14.3 Chống gian lận
Tên test plan theo mẫu, raw `.jtl` đầy đủ, video có giọng và có Task Manager cùng khung, hostname `LAPTOP-M79V9ABJ` khớp các bài trước. Các tệp đó do sinh viên tạo/quay/ghi; AI chỉ soạn nháp, chạy script và tài liệu hóa.

### 14.4 Khai báo sử dụng AI (Mandatory Disclosure)

**I use AI tools for the following tasks.** Tôi dùng Claude Code (các model `claude-opus-5-5`, `claude-sonnet-5-5`) và Claude.ai (chỉ cho Task 2) để: lập kế hoạch, xây Agent Skill, sinh dữ liệu, spec và test plan JMeter, chạy script và tính số liệu từ `.jtl`, soạn Bug Report và đăng Issue sau khi tôi duyệt, đối chiếu và phân loại đề xuất tối ưu (Task 2), đề xuất CI hiệu năng (Task 3), soạn kịch bản demo, báo cáo và các tài liệu AI. Tôi không dùng AI cho: video demo, ảnh chụp Task Manager/JMeter/dxdiag, việc chạy kịch bản và reset lockout, file `.jtl` thô, và quyết định duyệt ở các điểm dừng. Chi tiết: [`AI_Audit_Report.md`](AI_Audit_Report.md), [`ai-audit/AI_Audit_Log.md`](ai-audit/AI_Audit_Log.md), [`AI_Use_Disclosure_Form.md`](AI_Use_Disclosure_Form.md), [`AI_Privacy_Checklist.md`](AI_Privacy_Checklist.md).
