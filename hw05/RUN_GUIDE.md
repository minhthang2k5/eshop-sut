# Hướng dẫn chạy và quay video — GĐ 4–5

> **Bạn tự chạy các lệnh dưới đây trong lúc quay.** Đề cấm AI làm hoặc bịa các bằng chứng này: video phải có giọng bạn, và JMeter cùng Task Manager phải ở trong **một khung hình**. Mỗi lần chạy xong, gửi mình kết quả để mình phân tích và commit.

Tất cả lệnh chạy trong PowerShell, tại thư mục `D:\HCMUS\Nam_4\Testing\HW\HW5\eshop-sut`.

## 0. Chuẩn bị một lần

- [ ] Cắm sạc, bật chế độ nguồn **Best performance**, đóng trình duyệt nhiều tab, Teams/Zalo, tắt tạm Windows Update.
- [ ] Chụp **dxdiag** (Win+R → `dxdiag`): tab *System* thấy dòng `Computer name: LAPTOP-M79V9ABJ` và tab *Display* → lưu `hw05/evidence/hardware/dxdiag_system.png`, `dxdiag_display.png`.
- [ ] Mở **Task Manager → tab Details**, bấm vào cột *Name* để dễ tìm `node.exe` và `java.exe`; bật thêm cột **CPU**, **Memory (active private working set)**, **Threads**. Đặt cạnh cửa sổ PowerShell để cả hai nằm trong khung quay.
- [ ] Kiểm tra nhanh luồng chạy được: `node hw05/scripts/flow_check.js` (cần backend đang chạy; nếu chưa, bỏ qua vì `run_scenario.ps1` tự khởi động lại backend).
- [ ] Phần mềm quay màn hình: bật mic, quay **toàn màn hình** có PowerShell (log JMeter `summary +` mỗi 30 s, có cột *Active*) và Task Manager. Nói tiếng Việt: đang chạy kịch bản gì, mục tiêu, mức tải, quan sát CPU/RAM của `node.exe` và `java.exe`.

## 1. Thứ tự chạy

| # | Kịch bản | Thời lượng | Mục đích | Cần làm trước khi chạy |
|---|---|---|---|---|
| 1 | **Load** | ≈ 9 phút + 30 s setUp | Baseline: kiểm tra SLO ở 100 VU | – |
| 2 | **Stress** | ≈ 8,5 phút + 50 s setUp | Tìm knee và cách hệ thống hỏng | Xem kết quả Load: nếu SUT còn rất dư (p95 vài ms) thì không sao, Stress sẽ cho biết giới hạn |
| 3 | **Spike** | ≈ 4,5 phút + 20 s setUp | Chịu cú tăng đột ngột, đo hồi phục | Nếu Stress cho thấy knee thấp hơn 300 VU, báo mình để chỉnh biên độ |
| 4 | **Soak** | ≈ 14 phút + 40 s setUp | Ngưỡng bền vững, rò rỉ bộ nhớ | **Bắt buộc** chỉnh số VU = 70% knee từ Stress (mình làm cùng bạn) |

Mỗi lần chạy **tự khởi động lại backend** (DB sạch) và tạo lại 10.300 tài khoản trong setUp (≈ 30 s đầu, chưa tính vào số liệu).

## 2. Lệnh chạy

Load:
```powershell
powershell -ExecutionPolicy Bypass -File .claude/skills/jmeter-perf-testing/scripts/run_scenario.ps1 -Plan hw05/test-plans/23120354_Load_20261201.jmx -Profile hw05/design/profiles/load.json -Spec hw05/design/wf3.spec.json -ResultsDir hw05/results
```

Stress (đỉnh 2.200 VU; **tăng bộ nhớ JMeter lên 4 GB trước**, chạy cả hai dòng trong cùng cửa sổ PowerShell; dùng spec và dữ liệu riêng của Stress):
```powershell
$env:HEAP = "-Xms1g -Xmx4g -XX:MaxMetaspaceSize=256m"
powershell -ExecutionPolicy Bypass -File .claude/skills/jmeter-perf-testing/scripts/run_scenario.ps1 -Plan hw05/test-plans/23120354_Stress_20261201.jmx -Profile hw05/design/profiles/stress.json -Spec hw05/design/wf3.stress.spec.json -ResultsDir hw05/results
```

Spike (đỉnh 2.000 VU; đặt bộ nhớ JMeter 4 GB trước, trong cùng cửa sổ PowerShell):
```powershell
$env:HEAP = "-Xms1g -Xmx4g -XX:MaxMetaspaceSize=256m"
powershell -ExecutionPolicy Bypass -File .claude/skills/jmeter-perf-testing/scripts/run_scenario.ps1 -Plan hw05/test-plans/23120354_Spike_20261201.jmx -Profile hw05/design/profiles/spike.json -Spec hw05/design/wf3.spec.json -ResultsDir hw05/results
```

Soak (1.000 VU giữ 12 phút; đặt bộ nhớ JMeter 4 GB trước, trong cùng cửa sổ PowerShell; dùng spec và dữ liệu riêng của Soak):
```powershell
$env:HEAP = "-Xms1g -Xmx4g -XX:MaxMetaspaceSize=256m"
powershell -ExecutionPolicy Bypass -File .claude/skills/jmeter-perf-testing/scripts/run_scenario.ps1 -Plan hw05/test-plans/23120354_Soak_20261201.jmx -Profile hw05/design/profiles/soak.json -Spec hw05/design/wf3.soak.spec.json -ResultsDir hw05/results
```

Kết quả tự ghi vào `hw05/results/`: `jtl/` (log thô), `html/` (dashboard), `monitor/` (CPU/RAM mỗi giây), `analysis/` (bảng số liệu + biểu đồ), `logs/` (log JMeter, trạng thái SUT trước/sau). Nếu chạy lại cùng tên thì thêm `-Force`.

## 3. Sau mỗi lần chạy (vẫn đang quay hoặc quay thêm)

1. **Chụp ảnh JMeter cùng Task Manager:**
   ```powershell
   $env:PATH = "C:\Program Files\Java\jre1.8.0_441\bin;$env:PATH"; & "$HOME\tools\apache-jmeter-5.6.3\bin\jmeter.bat" -t hw05/test-plans/23120354_Load_20261201.jmx
   ```
   Trong JMeter GUI **không bấm Start**. Khi đóng, nếu JMeter hỏi *Save?* thì chọn **No** (lưu sẽ làm JMeter viết lại file `.jmx`; nếu lỡ lưu, sinh lại bằng `build_jmx.py`). Chọn listener của kịch bản (Load = *Aggregate Report*, Stress = *Summary Report*, Spike = *View Results Tree*), ô *Filename* chọn **Browse…** → mở file `.jtl` tương ứng trong `hw05/results/jtl/` để nạp kết quả. Chụp màn hình có cả bảng listener và Task Manager (nhìn thấy hostname/tên máy nếu được) → lưu `hw05/evidence/runs/<Load|Stress|Spike|Soak>_jmeter_taskmgr.png`.
2. **Ảnh tài nguyên** (Task Manager lúc đang chạy ở đỉnh tải, tab Details có `node.exe` và `java.exe`) → `hw05/evidence/resource-monitor/<kịch bản>_taskmgr_peak.png`.
3. **Stress và Spike — reset lockout** (backend vẫn đang chạy sau lệnh chạy; chụp màn hình từng bước):
   ```powershell
   node .claude/skills/jmeter-perf-testing/scripts/sut_state.js status
   node .claude/skills/jmeter-perf-testing/scripts/sut_state.js reset-lockout
   node .claude/skills/jmeter-perf-testing/scripts/sut_state.js status
   ```
   Ảnh lưu vào `hw05/evidence/lockout-reset/<kịch bản>_status_before.png`, `..._reset.png`, `..._status_after.png`. Cột `locked_now` phải về 0 sau khi reset.
4. Mở `hw05/results/html/<tên>/index.html` trong trình duyệt, chụp trang *Dashboard* (APDEX, Statistics) khi quay.
5. Gửi mình thông báo "xong Load" (hoặc Stress, Spike, Soak) để mình đọc `results/analysis/<tên>.md`, kiểm tra số liệu, rồi commit.

## 4. Sau khi chạy xong cả bốn

- [ ] Kích thước `.jtl`: `Get-ChildItem hw05/results/jtl | Select-Object Name, @{n='MB';e={[math]::Round($_.Length/1MB,1)}}` (mỗi file phải ≤ 20 MB; **`.jtl` của Stress dự kiến 25–40 MB nên phải nén zip hoặc split-zip, không cắt dòng**).
- [ ] Upload video lên YouTube chế độ **Unlisted**; tổng ≥ 6 phút, có giọng bạn; dán link vào `hw05/Link_video_demo.txt`.
- [ ] `git restore backend/database.sqlite` (backend ghi vào file DB trong repo khi chạy).
- [ ] Dừng backend nếu còn chạy: `Get-NetTCPConnection -LocalPort 3000 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`.

## 5. Gặp sự cố

| Hiện tượng | Xử lý |
|---|---|
| Báo "no samples" / `.jtl` rỗng | Xem `results/logs/<tên>_jmeter.log`; thường do đường dẫn CSV (không chuyển file `.jmx`) hoặc backend chưa lên cổng 3000 |
| JMeter báo `OutOfMemoryError` ở Stress | Đặt `$env:HEAP = "-Xms1g -Xmx3g"` trước khi chạy rồi chạy lại với `-Force` |
| Stress đến 800 VU mà không có lỗi, p95 vẫn thấp | Báo mình: sẽ nâng bậc hoặc giảm think-time (đã ghi trong `rationale` của profile) và chạy lại |
| Cửa sổ Windows tự thu nhỏ/khóa màn hình | Tắt ngủ màn hình trong lúc quay |
