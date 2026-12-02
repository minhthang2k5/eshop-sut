# Kịch bản video demo Agent Skill `jmeter-perf-testing`

> **Đề yêu cầu:** nộp skill kèm video YouTube cho thấy, **từ đầu đến cuối**, bạn dùng skill trên **một nhóm endpoint hoàn chỉnh**.
> **Cách làm đề xuất:** quay trên một nhóm endpoint **khác WF3** để chứng minh skill dùng lại được. Nhóm chọn là **"Hồ sơ cá nhân và vòng đời đơn hàng"** (không trùng WF1/WF2/WF3 của nhóm): login → xem hồ sơ → sửa hồ sơ → kiểm tra → checkout → lịch sử đơn → chi tiết đơn → hủy đơn.
> **Thời lượng:** khoảng 8–10 phút (đề không đặt mức tối thiểu cho video này, nhưng cần thấy đủ vòng Model → Script → Run → Analyze). Giọng của bạn, tiếng Việt. Khung hình: **Claude Code (hoặc terminal) bên trái, Task Manager bên phải** như các video trước.

## 0b. BẢN NHANH (khuyên dùng nếu muốn gọn: 3–5 phút, không phải gõ từng bước)

Luồng rút gọn còn **5 request** (login → xem hồ sơ → sửa hồ sơ → checkout → lịch sử đơn), tải **10 VU, giữ 30 giây**. Đã chạy thử đầu-cuối: khoảng **2 phút**, 0 lỗi, p95 = 10 ms, SLO PASS. Dữ liệu và spec chuẩn bị sẵn ở `hw05/demo-skill-quick/`.

### Cách A — Chỉ một câu lệnh gõ vào Claude Code (skill tự làm hết, không dừng)
```text
/jmeter-perf-testing Demo nhanh, chạy hết một lượt không dừng: nhóm "hồ sơ cá nhân và đơn hàng" của EShop (login, GET/PUT /api/users/me, checkout, GET /api/orders/my-orders), làm trong hw05/demo-skill. Viết scope ngắn, sinh dữ liệu và spec 5 bước, rồi chạy quick_run.ps1, tóm tắt p95 và SLO từ báo cáo.
```
Skill có sẵn "Chế độ demo nhanh" nên AI bỏ các điểm dừng. Thời gian thực tế phụ thuộc AI (vài phút); phần chạy JMeter khoảng 2 phút. Nếu AI sinh spec lỗi, sao chép `hw05/demo-skill-quick/` sang `hw05/demo-skill/` rồi chạy cách B và nói rõ là bản chuẩn bị trước.

### Cách B — Chạy đúng một lệnh PowerShell (không cần AI, ổn định nhất)
```powershell
powershell -ExecutionPolicy Bypass -File .claude/skills/jmeter-perf-testing/scripts/quick_run.ps1 -Spec hw05/demo-skill-quick/design/quick.spec.json
```
Lệnh tự làm: tạo profile smoke và Load, sinh `.jmx` (tên `{MSSV}_{Loại}_{YYYYMMDD}`), chạy smoke (phải pass hết), chạy Load, in bảng p95 từng request và kết quả SLO. Chạy lại dữ liệu nếu cần: `python hw05/demo-skill-quick/gen_data.py`.

### Lời thoại bản nhanh (khoảng 4 phút)
1. **(0:00–0:40)** Giới thiệu: tên, MSSV, skill làm vòng Model → Script → Run → Analyze, hôm nay dùng cho nhóm endpoint mới. Mở `SKILL.md` phần "Chế độ demo nhanh".
2. **(0:40–1:10)** Mở `quick.spec.json`: chỉ ra 5 bước, 3 nhóm (auth, read, transactional), một assertion (lịch sử đơn phải chứa mã đơn vừa tạo) và dữ liệu 150 tài khoản.
3. **(1:10–3:10)** Bấm lệnh (cách A hoặc B), để Task Manager cùng khung: `java.exe` là JMeter, `node.exe` là backend. Nói rõ từng chặng khi banner hiện ra: "profiles", "build", "smoke", "Load", "summary".
4. **(3:10–4:00)** Đọc bảng kết quả trên màn hình (p95 từng request, SLO), mở thư mục `results/` thấy `.jtl`, HTML, monitor. Kết: nhắc đây là bản nhanh, bản đầy đủ có điểm dừng để duyệt và đã dùng cho WF3 (Load, Stress, Spike, Soak).

> Phải nói thật trong video: bản nhanh **bỏ bước người duyệt** và chỉ chạy Load ngắn; quy trình đầy đủ ở các phần dưới và các video Load/Stress/Spike/Soak.

---

## 0. Đã kiểm tra trước (diễn tập)
Mình đã chạy thật nhóm này bằng chính skill, kết quả nằm ở `hw05/demo-skill-rehearsal/` (làm **dự phòng**). Diễn tập cho thấy:

| Bước | Kết quả diễn tập |
|---|---|
| Sinh dữ liệu | 300 tài khoản + 300 dòng hồ sơ (`gen_data.py`) |
| `build_jmx.py --lint-only` | không cảnh báo, Load: 10 nhóm thread, đỉnh 20 VU |
| Smoke 1 VU × 1 vòng | 7 request đều 200, 0 lỗi (bước hủy đơn chỉ chạy 40% vòng nên có thể không xuất hiện) |
| Load 20 VU, giữ 60 s | 750 mẫu, 0 lỗi, p95 = 7 ms, throughput khi giữ ≈ 10 req/s, SLO p95 < 2.000 ms: PASS |
| Thời gian | smoke ≈ 30 s, Load ≈ 2 phút (gồm khởi động backend, đăng ký 300 tài khoản, JMeter, phân tích) |

Số liệu trong video của bạn sẽ gần giống nhưng **không giống hệt**; luôn đọc số từ màn hình, đừng đọc theo bảng này.

## 1. Chuẩn bị trước khi bấm quay
- [ ] Đóng backend đang chạy ở cổng 3000 (skill tự khởi động lại backend sạch). Kiểm tra: `Get-NetTCPConnection -LocalPort 3000` không có kết quả.
- [ ] Xóa thư mục `hw05/demo-skill/` nếu có (để quay từ trạng thái trống). **Không đụng** `hw05/design`, `hw05/results` của WF3.
- [ ] Mở Claude Code ở thư mục `eshop-sut`, kiểm tra skill có trong danh sách (gõ `/` thấy `jmeter-perf-testing`).
- [ ] Mở Task Manager (tab Details, lọc `node.exe` và `java.exe`), đặt cạnh cửa sổ Claude Code, **cùng một khung hình**.
- [ ] Bật ghi âm, nói tên và MSSV một câu đầu video (chống gian lận: giọng thật, thấy hostname nếu được).
- [ ] Chuẩn bị sẵn thư mục dự phòng `hw05/demo-skill-rehearsal/` (nếu AI sinh lỗi quá lâu thì sao chép sang `hw05/demo-skill/` và nói rõ là bản chuẩn bị trước).

## 2. Kịch bản theo cảnh

### Cảnh 1 — Mở đầu (0:00–0:45)
**Màn hình:** Claude Code trống, Task Manager bên cạnh, mở `.claude/skills/jmeter-perf-testing/SKILL.md` lướt qua phần "Các bước".

**Lời thoại gợi ý:**
> "Em là Trịnh Hồ Minh Thắng, MSSV 23120354. Đây là video demo Agent Skill em xây cho bài HW05. Skill này làm theo đúng vòng lặp trong slide: Model, Script, Baseline, Run, Analyze, Tune. Ở các video trước em dùng skill cho workflow WF3 của em. Hôm nay em dùng nó trên một nhóm endpoint hoàn toàn khác là hồ sơ cá nhân và vòng đời đơn hàng, để chứng minh skill dùng lại được. Skill có các điểm dừng để người dùng duyệt, AI chỉ soạn nháp, người quyết định."

### Cảnh 2 — Bước 1 MODEL: đọc code, chọn nhóm endpoint (0:45–2:15)
**Gõ vào Claude Code:**
```text
/jmeter-perf-testing Mình muốn test hiệu năng nhóm "hồ sơ cá nhân và vòng đời đơn hàng" của EShop: login, GET/PUT /api/users/me, checkout, GET /api/orders/my-orders, GET /api/orders/:id, PUT /api/orders/:id/cancel. Làm Bước 1 (MODEL) trong thư mục hw05/demo-skill: đọc code backend, liệt kê đặc tính SUT ảnh hưởng tới test, mô hình workload và đề xuất SLO. Dừng để mình duyệt.
```
**Cần thấy trên màn hình:** AI đọc `backend/server.js`, tạo `hw05/demo-skill/scope.md` với bảng request theo nhóm auth / read / transactional, đặc tính SUT (ví dụ: DB bị xóa và seed lại mỗi lần khởi động, `PUT /api/users/me` nhận cả trường `role`, `GET /api/orders/:id` không cần token) và đề xuất SLO.

**Lời thoại:**
> "Bước 1 là mô hình hóa. Skill bắt AI đọc code backend chứ không chỉ đọc đặc tả, rồi chia các request thành ba nhóm: auth-heavy là login, read-heavy là xem hồ sơ và lịch sử đơn, transactional là sửa hồ sơ, checkout và hủy đơn. Em xem bảng này... em đồng ý SLO p95 dưới 2 giây, tải 20 người dùng ảo cho bản demo."

**Việc của bạn:** đọc `scope.md`, nói một điều bạn **sửa hoặc đồng ý** (ví dụ chỉnh tỉ lệ hủy đơn). Đây là điểm "human review" mà TA muốn thấy. Trả lời "Duyệt, tiếp Bước 2 và 3".

### Cảnh 3 — Bước 2–3 SCRIPT: dữ liệu và spec luồng (2:15–4:15)
**Gõ:**
```text
Duyệt scope. Làm Bước 2 và 3: sinh dữ liệu CSV có seed cố định (300 tài khoản và 300 dòng hồ sơ gồm địa chỉ, số điện thoại, số tiền), rồi viết spec luồng và hai profile smoke và load (Load 20 VU, giữ 60 giây, ghi lý do trong rationale). Lưu bản nháp vào hw05/demo-skill/ai-draft trước khi sửa. Tự lint bằng build_jmx.py --lint-only rồi dừng cho mình duyệt.
```
**Cần thấy:** `data/users.csv`, `data/profiles.csv`, `design/profile_orders.spec.json`, `design/profiles/{smoke,load}.json`, `ai-draft/`, kết quả lint, `review/AI_TestPlan_Review.md` (AI tự ghi nó nháp sai gì).

**Lời thoại:**
> "Hai bước này skill bắt buộc dữ liệu thực tế: 300 tài khoản khác nhau chứ không dùng chung một tài khoản, vì mỗi vòng lặp lấy một dòng CSV. Spec mô tả từng request kèm assertion nghiệp vụ, ví dụ bước kiểm tra hồ sơ phải thấy đúng số điện thoại vừa sửa, và lịch sử đơn phải chứa mã đơn vừa tạo. Bản nháp AI được lưu nguyên văn trước khi em sửa."

**Việc của bạn:** mở spec, chỉ vào **một assertion** và **một chỗ bạn sửa** so với bản nháp AI (nếu AI sinh đúng hết thì nói thẳng là không cần sửa, đừng bịa).

### Cảnh 4 — Bước 4: sinh test plan và smoke (4:15–5:30)
**Gõ:**
```text
Duyệt. Làm Bước 4: sinh test plan Smoke và Load vào hw05/demo-skill/test-plans (tên {MSSV}_{Loại}_{YYYYMMDD}), rồi chạy smoke bằng run_scenario.ps1. Mọi request phải pass.
```
**Cần thấy:** các file `.jmx` tên `23120354_Smoke_20261202.jmx`, `23120354_Load_20261202.jmx` (ngày hôm bạn quay), dòng "Load shape: … peak 20 VU", lệnh `run_scenario.ps1` chạy: khởi động lại backend, JMeter non-GUI, `summary = … Err: 0`.

**Lời thoại:**
> "Test plan được sinh từ spec và profile, không viết tay trong giao diện JMeter, nên cùng một spec ghép với profile khác sẽ ra Load, Stress, Spike. Smoke là một người dùng chạy một vòng để chắc script đúng, trước khi đặt tải. Lỗi thì sửa spec hoặc dữ liệu, không nới assertion cho qua."

> Nếu smoke fail: đọc lỗi trên màn hình, để AI sửa, đó cũng là nội dung demo hợp lệ. Không cắt đoạn này.

### Cảnh 5 — Bước 5 RUN: chạy Load, thấy Task Manager (5:30–7:15)
**Gõ:**
```text
Làm Bước 5: chạy kịch bản Load bằng run_scenario.ps1 với kết quả vào hw05/demo-skill/results.
```
**Cần thấy (cùng một khung):** terminal chạy JMeter, **Task Manager** với `java.exe` tăng CPU và `node.exe` đổi RAM, dòng `summary +` cập nhật mỗi 30 giây, ghi chú các thư mục `results/jtl`, `results/html`, `results/monitor`, `results/analysis`.

**Lời thoại:**
> "Trong lúc chạy, skill tự làm bốn việc: khởi động lại backend để database sạch, ghi CPU và RAM của backend và JMeter mỗi giây, chạy JMeter không giao diện, rồi xuất file jtl và báo cáo HTML. Bên phải là Task Manager: node.exe là backend, java.exe là JMeter. Em nhìn thấy java đang tăng CPU còn node vẫn thấp vì tải nhẹ, 20 người dùng chỉ khoảng 10 request mỗi giây."

### Cảnh 6 — Bước 6 ANALYZE (7:15–9:00)
**Gõ:**
```text
Làm Bước 6: đọc hw05/demo-skill/results/analysis báo cáo của lần Load. Tóm tắt p95 theo từng request, kiểm tra SLO trên đoạn giữ tải, và cho mình biết request nào chậm nhất. Chỉ dùng số liệu trong báo cáo, thiếu thì ghi "chưa đo".
```
**Mở thêm:** `results/html/…/index.html` trong trình duyệt (một cái nhìn dashboard), và bảng per-label trong `analysis/*.md`.

**Cần thấy:** bảng p95 từng request (Update profile và Checkout thường chậm nhất vì là hai thao tác ghi), kết quả SLO PASS/FAIL, bảng CPU/RAM.

**Lời thoại:**
> "Điểm quan trọng nhất của skill là không bịa số. Mọi con số lấy từ file jtl bằng script jtl_stats, không để AI ước lượng. Em thấy hai bước ghi, sửa hồ sơ và checkout, chậm hơn các bước đọc, và p95 đạt SLO. Ở bài chính em còn cho một AI khác đọc file jtl rồi đối chiếu từng con số, tìm ra sáu chỗ nó đọc sai, ví dụ nó báo tự tương quan 0,82 mà tính lại chỉ ra 0,31. Skill ghi lại các lỗi này trong tài liệu `ai-pitfalls` để lần sau kiểm tra trước."

### Cảnh 7 — Bước 7 TUNE và dùng lại (9:00–10:00)
**Màn hình:** mở `references/ai-pitfalls.md` (mục C9–C12, E1–E3), `scripts/perf_gate.py`, và lệnh:
```powershell
python .claude/skills/jmeter-perf-testing/scripts/perf_gate.py should-run backend/server.js
```
**Lời thoại:**
> "Bước cuối là học thêm. Mỗi lỗi mới em gặp đều được ghi vào danh sách pitfall kèm ngày và nguồn. Skill cũng có cổng CI: script perf_gate quyết định một commit có đáng chạy test hiệu năng không, và so p95 giữa hai phiên bản để báo regression. Như vậy cùng bộ công cụ này, em chỉ cần đổi file spec là test được nhóm endpoint khác. Em cảm ơn thầy cô đã xem."

## 3. Điều cần nhớ khi quay
- **Không rút gọn bằng cách dán kết quả có sẵn** mà nói là chạy live. Nếu phải dùng bản dự phòng, nói rõ "đây là bản em chuẩn bị trước".
- Mỗi điểm dừng 🛑 phải có một câu **của bạn** (duyệt / sửa gì). Đó là bằng chứng bạn chịu trách nhiệm.
- Giữ **Task Manager và terminal cùng khung** ở cảnh 4–5.
- Không chạy Stress/Soak trên video (quá lâu). Nếu muốn nhắc, mở kết quả có sẵn của WF3.
- Nếu AI sinh khác kịch bản (tên request, số lượng), **không sao**, miễn đi đủ các bước. Đừng cố ép AI giống bản này.
- Sau khi quay: tải lên YouTube chế độ **Unlisted**, ghi link vào `hw05/Link_video_demo.txt` (kèm link các video Load, Stress, Spike, Soak).

## 4. Nếu phải rút gọn xuống khoảng 6 phút
Gộp cảnh 2 và 3 (chỉ hiển thị `scope.md` và spec trong 1 phút mỗi cái), bỏ cảnh 7 phần mở file, giữ nguyên cảnh 5 và 6.

## 5. Dọn sau khi quay
- Giữ `hw05/demo-skill/` (bằng chứng). `hw05/demo-skill-rehearsal/` là bản chuẩn bị của mình: có thể xóa sau khi quay xong để bài nộp gọn.
- Dừng backend còn chạy ở cổng 3000; `backend/database.sqlite` là file Git theo dõi, chạy xong nên `git checkout -- backend/database.sqlite` trước khi commit.
