# Task 3 — Mô hình kiểm thử hiệu năng liên tục (Continuous Performance Testing)

> **Yêu cầu của đề:** đề xuất mô hình theo dõi commit của SUT, **quyết định có chạy test hiệu năng hay không**, và **gắn cờ p95 regression**; có sơ đồ luồng và thảo luận trade-off (chi phí, báo động giả).
>
> **Điểm khác với một bản đề xuất chỉ nói lý thuyết:** mọi ngưỡng trong tài liệu này được hiệu chỉnh bằng số liệu thật của bài (4 file `.jtl`), và phần lõi (quy tắc "có chạy không" + cổng p95) đã được viết thành mã chạy được ([`perf_gate.py`](perf_gate.py)) rồi kiểm tra bằng 3 lần chạy JMeter thật trên SUT ([`demo/`](demo/)). Phần **chưa** chạy được là workflow trên GitHub Actions ([`perf-gate.yml.example`](perf-gate.yml.example)): bài này không có runner riêng, nên đó chỉ là bản phác.

## 1. Ý tưởng chính
Một commit chỉ đáng tốn thời gian chạy test hiệu năng khi nó **có thể làm đổi độ trễ của backend**. Khi đã chạy, kết quả phải được so với một mốc (baseline) **đo trên cùng máy, cùng lúc**, và chỉ báo "regression" khi p95 vượt mức nhiễu đo được, không phải khi con số nhích lên 1 ms. Hai loại kiểm tra bổ sung cho nhau:

| Tầng | Khi nào | Tải | Thời gian | Bắt được gì | Không bắt được |
|---|---|---|---|---|---|
| **PR smoke gate** | mỗi PR/commit đi qua bộ lọc đường dẫn | 50 VU (~25 req/s), ramp 20 s, giữ 90 s | khoảng 2 phút mỗi lượt | endpoint nào chậm đi sau thay đổi (ví dụ thêm xử lý nặng, mất index) | suy giảm chậm theo thời gian, knee ở tải cao |
| **Nightly** | mỗi đêm trên `main` | Stress (2.200 VU) và Soak (1.000 VU × 12 phút) | khoảng 30–60 phút | knee dịch chuyển, p95 trôi dần (Soak: 5 → 20 ms) | chỉ biết "đêm qua", không chỉ ra commit |

## 2. Sơ đồ luồng

```mermaid
flowchart TD
    A["Commit / Pull request vào main"] --> B["Lấy danh sách file thay đổi"]
    B --> C{"Có label perf:skip?"}
    C -- "có" --> S1["SKIP: ghi lý do vào summary"]
    C -- "không" --> D{"Có label perf:run?"}
    D -- "có" --> R
    D -- "không" --> E{"Sửa backend/server.js, database.js, package*.json, test plan hoặc dữ liệu tải?"}
    E -- "có" --> R["RUN: chạy PR smoke gate"]
    E -- "không" --> F{"Sửa file .js khác trong backend/?"}
    F -- "có" --> R
    F -- "không" --> S2["SKIP: chỉ docs, frontend, kết quả, công cụ<br/>không thể đổi p95 của backend"]

    R --> G["Dựng 2 bản backend trên CÙNG máy:<br/>baseline = main, candidate = commit này"]
    G --> H["Chạy xen kẽ 3 lượt: base, cand, base, cand, base, cand<br/>mỗi lượt: backend mới, DB nạp lại, 50 VU, giữ 90 s"]
    H --> I["Chỉ lấy đoạn giữ tải; tính p95 từng endpoint và p95 tổng"]
    I --> J{"Tỉ lệ lỗi candidate > 0,1% ?"}
    J -- "có" --> X["FAIL: chặn merge"]
    J -- "không" --> K{"p95 candidate - p95 baseline<br/>>= max(3 ms, 30% baseline)<br/>trong trung vị VÀ trong ít nhất 2/3 lượt?"}
    K -- "có" --> X
    K -- "chỉ 1 lượt vượt ngưỡng" --> W["WARN: chạy lại 1 lần"]
    W --> K2{"Vẫn vượt?"}
    K2 -- "có" --> X
    K2 -- "không" --> P["PASS"]
    K -- "không" --> P
    X --> Y["Comment lên PR: bảng endpoint, nghi phạm xếp theo mức tăng,<br/>đính kèm .jtl; developer sửa hoặc ghi chú chấp nhận"]
    P --> Z["Cho merge; sau merge main trở thành baseline mới"]

    N["Hằng đêm trên main"] --> N1["Stress + Soak 12 phút"]
    N1 --> N2{"Soak: p95 2 phút cuối > 1,5 × 2 phút đầu<br/>và chênh >= 3 ms?"}
    N2 -- "có" --> N3["Mở issue hiệu năng, kèm .jtl và biểu đồ"]
    N2 -- "không" --> N4["Lưu kết quả làm xu hướng; so knee với đêm trước"]
```

## 3. Bước 1 — Quyết định có chạy test hay không
Quy tắc nằm trong `perf_gate.py should-run` (kiểm tra theo thứ tự, quy tắc đầu khớp thì dừng):

| Ưu tiên | Điều kiện | Quyết định | Lý do (dựa trên SUT) |
|---|---|---|---|
| 1 | label `perf:skip` | SKIP | cho phép người review bỏ qua có chủ đích |
| 2 | label `perf:run` | RUN | cho phép ép chạy |
| 3 | sửa `backend/server.js`, `backend/database.js`, `backend/package*.json`, `hw05/test-plans/*`, `hw05/design/*`, `hw05/data/*` | RUN | đây là mã phục vụ request, schema/index, phiên bản thư viện, hoặc chính mô hình tải |
| 4 | sửa file `.js` khác trong `backend/` | RUN | có thể được `server.js` nạp |
| 5 | chỉ sửa `docs/`, `*.md`, `frontend-*`, `hw01–hw04`, kết quả, AI audit, `.claude/` | SKIP | không thể đổi độ trễ backend |

Kiểm tra thực tế trên mã: `backend/database.js` → RUN; `docs/a.md`, `frontend-web/x.js`, `hw05/results/a.md` → SKIP; `backend/utils/x.js` → RUN; `README.md` kèm `--label perf:run` → RUN.

Lý do cần bộ lọc: một lượt PR smoke tốn khoảng 2 phút tải cộng khoảng 30 giây đăng ký tài khoản và khởi động, nhân 6 lượt (3 baseline + 3 candidate) ≈ 15–20 phút thời gian máy cho mỗi PR. Bỏ qua các PR chỉ đổi tài liệu hay giao diện tiết kiệm phần lớn chi phí này mà không làm mất khả năng phát hiện (xem mục 7).

## 4. Bước 2 — Quy tắc gắn cờ p95 regression
Mỗi PR chạy 3 lượt xen kẽ giữa baseline (nhánh `main`) và candidate (commit đang xét) **trên cùng một máy**. Với mỗi endpoint (nhãn JMeter) và với toàn bộ luồng ("ALL"), tính p95 của đoạn giữ tải (lúc số VU ở mức tối đa, bỏ ramp và bước SETUP), rồi:

| Tham số | Giá trị | Vì sao chọn |
|---|---|---|
| Đoạn đo | chỉ lúc VU ở ≥ 95% mức tối đa | ramp-up/ramp-down trộn nhiều mức tải vào một p95 |
| Ngưỡng tuyệt đối (sàn) | **3 ms** | đồng hồ JMeter làm tròn đến 1 ms, và nhiễu đo giữa hai đoạn không đổi code lớn nhất là **+1 ms** (mục 5); 3 ms gấp 3 lần nhiễu quan sát được |
| Ngưỡng tương đối | **30%** của p95 baseline | với endpoint chậm (100 ms) thì sàn 3 ms quá nhỏ; ngưỡng thực tế là `max(3 ms, 30% × baseline)` |
| Xác nhận | trung vị vượt ngưỡng **và** ít nhất 2/3 lượt vượt | một lượt đơn lẻ có thể là nhiễu (nhiệt độ máy, GC, antivirus) |
| Một lượt vượt | WARN, tự chạy lại một lần; vượt lần nữa thì FAIL | tránh chặn PR vì một lần xui |
| Lỗi cứng | tỉ lệ lỗi candidate > 0,1% → FAIL ngay | 4xx mà kịch bản chủ ý (sai mật khẩu, mã giảm giá sai) được tính là thành công theo assertion của kế hoạch |
| Số mẫu tối thiểu | 30 mẫu mỗi endpoint | p95 của ít hơn 30 mẫu không đáng tin |

Kết quả của cổng: **PASS** (mã thoát 0), **WARN** (1, không chặn, chạy lại), **FAIL** (2, chặn merge). Khi FAIL, kết quả liệt kê các endpoint bị cờ **xếp theo mức tăng giảm dần** vì một handler chặn event loop cũng làm chậm các endpoint khác (xem mục 6).

Kiểm tra nightly (Soak): so p95 của 2 phút cuối với 2 phút đầu của đoạn giữ; FAIL khi lớn hơn 1,5 lần **và** chênh ít nhất 3 ms. Tiêu chí 1,5 lần lấy từ tiêu chí ổn định mà AI đề xuất ở Task 2 (Bước 5, SLO #6); ngưỡng này được thử trên dữ liệu thật ở mục 5.

## 5. Bằng chứng hiệu chỉnh (số liệu thật từ `.jtl` của bài)
Sinh bởi [`calibrate_gate.py`](calibrate_gate.py), kết quả đầy đủ ở [`calibration_output.txt`](calibration_output.txt).

**A. Báo động giả khi KHÔNG đổi gì.** Cắt đoạn giữ 100 VU của Load (300 s) thành các cửa sổ bằng nhau, so từng cặp:

| Cửa sổ | Số cặp | Quy tắc ngây thơ "p95 tổng tăng > 10%" báo nhầm | Cổng này (1 lượt vs 1 lượt) | Cổng này (3 vs 3 lượt) |
|---|---:|---:|---:|---:|
| 20 s | 210 | 44 (21%) | 0 | 0 / 455 |
| 50 s | 30 | 8 (27%) | 0 | 0 / 20 |
| 100 s | 6 | 0 | 0 | không áp dụng |

Nguyên nhân quy tắc ngây thơ sai: p95 chỉ là 4 ms, nên chỉ cần nhích 1 ms (4 → 5) đã là +25%. Đây là lý do cần sàn tuyệt đối. Nhiễu p95 lớn nhất giữa hai cửa sổ 50 s không đổi code: **+1 ms** ở mọi endpoint. Hai phép so sánh giữa các lần chạy khác nhau cũng PASS: Load hold vs đoạn 100 VU cuối Stress (p95 4 → 4 ms), nền Spike vs sau Spike (4 → 4 ms).

**B. Một suy giảm thật: Soak (1.000 VU không đổi).** p95 tổng mỗi phút của đoạn giữ: `5, 5, 5, 5, 6, 8, 8, 8, 12, 13, 19, 20` ms. So 3 phút đầu với 3 phút ở các vị trí sau (3 vs 3): cổng báo FAIL từ cửa sổ phút 4–6 (chỉ Login và Login sai mật khẩu bị cờ), và từ phút 5–7 trở đi tất cả endpoint chính đều bị cờ. Kiểm tra drift của nightly cho Soak: **FAIL** (p95 2 phút đầu 5 ms, 2 phút cuối 19 ms, gấp 3,8 lần); cùng kiểm tra trên Load: **PASS** (4 → 4 ms).

**C. Độ nhạy (nhãn SYNTHETIC: cộng thêm độ trễ vào một endpoint trong dữ liệu Load).** Độ trễ nhỏ nhất mà cổng bắt được (3 vs 3 lượt): **+3 ms** cho Search, Apply coupon, Checkout, My orders (đúng bằng sàn). Dưới 3 ms cổng cố ý bỏ qua, vì nằm trong vùng nhiễu.

## 6. Kiểm tra từ đầu đến cuối trên SUT thật
Kế hoạch CI smoke ([`ci_smoke.json`](ci_smoke.json), 50 VU, 20 s ramp, 90 s giữ, 10 s hạ) chạy 3 lần bằng `run_scenario.ps1`, mỗi lần với backend mới. Kết quả thô và báo cáo: [`demo/results/`](demo/results/), phán quyết của cổng: [`demo/gate_results.txt`](demo/gate_results.txt).

| Lượt | Thay đổi | Mẫu trong đoạn giữ | Lỗi |
|---|---|---:|---:|
| `ci_baseline_main` | không (code `main`) | 2.252 | 0 |
| `ci_candidate_unchanged` | không | 2.243 | 0 |
| `ci_candidate_regressed_apply_coupon_8ms` | **chèn vòng chờ 8 ms vào `POST /api/apply-coupon`** (sửa tạm `server.js`, đã hoàn tác ngay sau lượt chạy, không commit) | 2.253 | 0 |

| So với baseline | Cách so | Phán quyết | Endpoint bị cờ |
|---|---|---|---|
| ứng viên không đổi | 1 lượt vs 1 lượt | **PASS** | không (lệch lớn nhất +1 ms) |
| ứng viên không đổi | 3 cửa sổ 30 s vs 3 cửa sổ 30 s | WARN | `05 Product detail B` (+1 ms; chỉ 1 cửa sổ vượt) |
| ứng viên bị chèn trễ | 1 lượt vs 1 lượt | **WARN** | `09 Apply coupon` (+8 ms), `10 Checkout` (+5), `04 Product detail A` (+4), ALL (+5) |
| ứng viên bị chèn trễ | 3 cửa sổ vs 3 cửa sổ | **FAIL** | `09 Apply coupon` (+8 ms), ALL (+5), `10 Checkout` (+5) |

Ba điều rút ra, kể cả những điều không đẹp:
1. **Bắt đúng thủ phạm:** mức tăng lớn nhất là Apply coupon, +8 ms, bằng đúng độ trễ đã chèn; xếp theo mức tăng giảm dần, nghi phạm số 1 là đúng.
2. **Có lan sang endpoint khác:** vòng chờ chặn event loop của Node nên Checkout (+5 ms) và Product detail A (+4 ms) cũng chậm theo. Cờ ở nhiều endpoint không có nghĩa nhiều endpoint bị sửa; đó là lý do kết quả liệt kê theo mức tăng.
3. **Một lượt WARN trên mã không đổi** (so 3 cửa sổ 30 s của hai lần chạy khác nhau): chỉ lệch +1 ms nhưng một cửa sổ chạm sàn. Cách xử lý theo thiết kế: WARN không chặn, chạy lại một lần. Đây là chi phí của việc bắt được độ nhạy +3 ms.

Giới hạn của kiểm tra này: mỗi bên chỉ có **một** lượt chạy thật (hai bên chia thành 3 cửa sổ để mô phỏng 3 lượt); mô hình đầy đủ chạy 6 lượt xen kẽ.

## 7. Trade-off

### 7.1 Chi phí
| Khoản | Ước lượng cho bài này | Cách giảm |
|---|---|---|
| Thời gian máy mỗi PR | 6 lượt × khoảng 3 phút (27 s đăng ký 10.300 tài khoản, 2 phút tải, khởi động/dọn dẹp) ≈ 15–20 phút | cache baseline theo commit của `main` → chỉ chạy 3 lượt candidate (≈ 9 phút); giảm xuống 2 lượt cho PR nhỏ (mất khả năng xác nhận 2/3) |
| Thời gian developer chờ | cộng thêm vào vòng review | chạy song song với review; chỉ chặn merge khi FAIL; bỏ qua PR không đụng backend |
| Hạ tầng | cần máy ổn định (không dùng runner dùng chung vì nhiễu cao) | runner tự quản gắn nhãn `perf`; JMeter và backend chung máy như trong bài này |
| Nightly | Soak 12 phút + Stress ≈ 30–60 phút | 1 lần mỗi đêm, tách khỏi PR |
| Bảo trì | hiệu chỉnh lại ngưỡng khi đổi máy hoặc luồng | chạy lại `calibrate_gate.py` trên runner mới (vài giây) |

### 7.2 Báo động giả (false positive)
- **Nguồn nhiễu thật:** JMeter và SUT chung CPU của một laptop (CPU đỉnh của JMeter 200% một nhân ở Soak), p95 làm tròn đến 1 ms, các lần chạy khác nhau khởi động lệch nhau.
- **Đã làm:** sàn tuyệt đối 3 ms (gấp 3 nhiễu đo được), ngưỡng tương đối 30%, xác nhận 2/3 lượt, baseline đo cùng máy xen kẽ, chỉ đo đoạn giữ tải. Kết quả: 0 báo nhầm trong 455 cặp thử 3 vs 3 và 0 trong 210 cặp 1 vs 1, so với 21–27% của quy tắc "+10%".
- **Còn lại:** 1 WARN trên mã không đổi ở mục 6. Hạ ngưỡng xuống 2 ms sẽ tăng WARN; nâng lên 5 ms sẽ giảm WARN nhưng bỏ sót các suy giảm 3–4 ms.

### 7.3 Bỏ sót (false negative), phần ít được nhắc tới
- **Smoke 2 phút không thấy suy giảm chậm.** Trong Soak, p95 từng phút giữ nguyên 5 ms suốt 4 phút đầu và chỉ lên 8 ms ở phút 6, rồi 20 ms ở phút 12. Một lượt smoke 2 phút ở 50 VU sẽ PASS. Đó là lý do cần nightly với kiểm tra drift.
- **Tải thấp không lộ knee.** 50 VU chỉ là 5% mức Soak và khoảng 2% mức Stress đỉnh; thay đổi chỉ gây hại ở tải cao (ví dụ truy vấn quét bảng chỉ chậm khi bảng lớn) sẽ lọt. Nightly Stress bù phần này.
- **Thay đổi dưới 3 ms** cố ý bị bỏ qua.

### 7.4 Bảng cân đối
| Muốn | Đánh đổi |
|---|---|
| Bắt thay đổi nhỏ hơn | hạ sàn → tăng báo động giả và WARN |
| Ít báo động giả hơn | nâng sàn hoặc tăng số lượt → bỏ sót hơn hoặc tốn thêm máy |
| PR nhanh hơn | ít lượt / ngắn hơn → mất xác nhận 2/3, nhiễu lớn hơn |
| Thấy suy giảm dài hạn | cần Soak nightly, không thể đặt vào PR |

## 8. Giới hạn trung thực
- Ngưỡng được hiệu chỉnh trên **một** laptop và **một** luồng (WF3); trên runner khác phải chạy lại `calibrate_gate.py`.
- Phần C của mục 5 là dữ liệu tổng hợp (cộng độ trễ vào mẫu có sẵn); mục 6 là chèn trễ thật nhưng chỉ một lượt mỗi bên.
- Workflow GitHub Actions chưa được chạy trên GitHub. Cổng p95 chưa kiểm tra SLO tuyệt đối (`jtl_stats.py` của skill đã làm việc này cho từng kịch bản).
- Cổng hiện chưa tự động hóa việc "chạy lại một lần khi WARN"; trong workflow đó là bước người hoặc job nối tiếp xử lý.

## 9. Liên hệ với Agent Skill
Skill `jmeter-perf-testing` cung cấp phần nặng: `build_jmx.py` dựng kế hoạch từ hồ sơ tải, `run_scenario.ps1` chạy backend mới + đo tài nguyên + JMeter không GUI, `jtl_stats.py` phân tích. Mô hình CI chỉ thêm hai thành phần nhỏ ở trên (bộ lọc "có chạy không" và cổng so sánh p95), nên dùng lại được cho nhóm endpoint khác bằng cách đổi file mô tả luồng.

## 10. Tệp trong thư mục này
| Tệp | Nội dung |
|---|---|
| [`perf_gate.py`](perf_gate.py) | `should-run`, `compare`, `drift` |
| [`calibrate_gate.py`](calibrate_gate.py), [`calibration_output.txt`](calibration_output.txt) | thử nghiệm hiệu chỉnh trên `.jtl` thật |
| [`ci_smoke.json`](ci_smoke.json), `demo/ci_smoke.jmx` | hồ sơ và kế hoạch smoke 2 phút |
| [`run_demo_gate.py`](run_demo_gate.py), [`demo/gate_results.txt`](demo/gate_results.txt), `demo/results/` | 3 lượt chạy thật và phán quyết |
| [`perf-gate.yml.example`](perf-gate.yml.example) | phác workflow GitHub Actions (chưa chạy) |
