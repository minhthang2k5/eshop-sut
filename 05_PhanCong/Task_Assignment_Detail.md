 # Phân Chia Công Việc Chi Tiết — T05 Performance Testing (EShop)

> **3 thành viên · 3 tuần · 8 demo items (D1–D8)**

> **Kế hoạch phân công ban đầu** do Trịnh Hồ Minh Thắng lập để chia việc cho nhóm. Một số profile tải và tên file dự kiến ở đây khác với bản thực hiện cuối (ví dụ spike 800 VUs, stress 200–2000 VUs). Phân công thực tế theo Jira, công việc sau sprint và minh chứng của từng người xem chương 8 của [báo cáo chính](../02_BaoCao/Bao_cao_seminar_Performance_Testing.md).

> **Cập nhật phạm vi thành viên C ngày 23/10/2026:** phần C được triển khai thành web automation `07_SourceCode/ai-script-audit/`: HAR và prompt, hai script thực tế Gemini/Claude, audit rubric bằng Acorn + k6 smoke, duyệt điểm, nhận xét AI, Luna đề xuất threshold/correlation và xuất scorecard. Báo cáo chính nằm trong `02_BaoCao/`, evidence nằm trong `06_MinhChung/`. Các nhiệm vụ A/B giữ theo phân công của nhóm.

---

## Kiến Trúc SUT (Ngữ cảnh để phân công)

```mermaid
graph TB
    subgraph SUT["EShop SUT"]
        FW["frontend-web\n:5173\nReact + Vite"]
        FA["frontend-admin\n:5174\nReact + Vite"]
        BE["backend/server.js\nNode.js Express\n:3000"]
        DB["backend/database.sqlite\nSQLite\n(1 writer-lock)"]
    end

    FW -->|HTTP/JSON| BE
    FA -->|HTTP/JSON| BE
    BE -->|SQL INSERT orders| DB
    BE -->|SQL SELECT products/users| DB

    style DB fill:#ff6b6b,color:#fff
    style BE fill:#339af0,color:#fff
```

> [!IMPORTANT]
> **Điểm nghẽn chính:** `POST /api/checkout` → INSERT vào SQLite (single writer-lock). `GET /api/products?search=` → LIKE full-table scan, không có index trên cột `name`.

---

## 🗂️ WBS — Work Breakdown Structure

### Nhóm công việc theo chức năng

```mermaid
mindmap
  root((T05 Perf Testing))
    A[Thành viên A\nk6 + Stress/Spike]
      A1[D2 - k6 Baseline Script]
      A2[D4 - Spike & Stress Runs]
      A3[D8a - SQLite Tuning Run]
      A4[Screencast hỗ trợ]
    B[Thành viên B\nJMeter + Data + SUT]
      B1[Setup SUT & Reset DB]
      B2[D3 - JMeter .jmx]
      B3[Tạo Test Data CSV]
      B4[D8b - Verify tái lập]
      B5[1-page Performance Report]
    C[Thành viên C\nAI + HAR + Báo cáo]
      C1[D1 - Capture HAR]
      C2[D5 - Script Gemini và Claude]
      C3[D6 - Web audit và duyệt điểm]
      C4[D7 - Luna threshold và correlation]
      C5[Kiểm thử bộ chấm tự động]
      C6[Báo cáo và evidence]
```

---

## 📅 Gantt — Tiến Độ 3 Tuần

```mermaid
gantt
    title T05 Performance Testing — Kế hoạch 3 tuần
    dateFormat  YYYY-MM-DD
    axisFormat  %d/%m

    section 🔵 Thành viên A (k6)
    Cài k6 & dựng SUT local          :a1, 2026-10-05, 2d
    Smoke script 4 luồng (D2-prep)   :a2, after a1, 2d
    D2 — Baseline 50VU 5min          :a3, 2026-10-12, 2d
    D4 — Spike 50→500VU & Stress     :a4, after a3, 3d
    D8a — Tạo index + WAL + chạy lại :a5, 2026-10-19, 2d
    Chạy chính thức lấy số liệu cuối :a6, after a5, 2d
    Hỗ trợ quay screencast            :a7, 2026-10-23, 2d

    section 🟢 Thành viên B (JMeter)
    Dựng SUT local & xác nhận API    :b1, 2026-10-05, 2d
    Tạo test data CSV + reset script  :b2, after b1, 2d
    Hoàn thiện proposal               :b3, 2026-10-09, 1d
    D3 — JMeter .jmx + HTML report    :b4, 2026-10-12, 4d
    Đối chiếu số liệu D2 vs D3        :b5, after b4, 2d
    D8b — Verify tái lập kết quả      :b6, 2026-10-19, 3d
    Viết 1-page Performance Report    :b7, after b6, 2d
    Chuẩn bị slides đối chiếu         :b8, 2026-10-23, 2d

    section 🟠 Thành viên C (AI/HAR)
    D1 — Capture HAR Chrome DevTools  :c1, 2026-10-05, 2d
    Soạn prompt chuẩn cho AI          :c2, after c1, 1d
    Xây dựng Rubric 10 tiêu chí       :c3, 2026-10-08, 2d
    Hoàn thiện proposal phần AI        :c4, 2026-10-09, 1d
    D5 — Script Gemini và Claude      :c5, 2026-10-12, 3d
    D6 — Web audit Acorn và k6         :c6, after c5, 3d
    D7 — Luna threshold và correlation :c7, 2026-10-19, 2d
    Kiểm thử hồi quy bộ chấm           :c8, after c7, 2d
    Báo cáo và evidence               :c9, 2026-10-23, 2d

    section 🔁 Chéo vai trò (cả 3)
    Cross-run: chạy script của nhau   :cr, 2026-10-24, 1d
```

---

## 🔗 Sơ Đồ Phụ Thuộc Giữa Các Demo Item

```mermaid
flowchart LR
    SUT([🖥️ SUT Running\nport 3000/5173/5174])

    D1["📁 D1\nCapture HAR\n👤 C"]
    D2["📊 D2\nk6 Baseline\n👤 A"]
    D3["📊 D3\nJMeter .jmx\n👤 B"]
    D4["⚡ D4\nSpike & Stress\n👤 A"]
    D5["🤖 D5\nAI Script Gen\n👤 C"]
    D6["✏️ D6\nAudit & Fix\n👤 C+B"]
    D7["☁️ D7\nLuna threshold/correlation\n👤 C"]
    D8["🔧 D8\nSQLite Tuning\n👤 A+B"]

    DATA["📦 Test Data\nCSV + SharedArray\n👤 B"]

    SUT --> D1
    SUT --> D2
    SUT --> D3
    DATA --> D2
    DATA --> D3
    D1 --> D5
    D2 --> D4
    D2 --> D8
    D4 --> D8
    D5 --> D6
    D2 -.->|"đối chiếu\nkết quả"| D3
    D6 --> D7
    D4 -.->|"số liệu\ntrước khi tune"| D8

    style D1 fill:#fab005,color:#000
    style D2 fill:#339af0,color:#fff
    style D3 fill:#51cf66,color:#fff
    style D4 fill:#339af0,color:#fff
    style D5 fill:#f06595,color:#fff
    style D6 fill:#f06595,color:#fff
    style D7 fill:#f06595,color:#fff
    style D8 fill:#9775fa,color:#fff
    style SUT fill:#212529,color:#fff
    style DATA fill:#51cf66,color:#fff
```

---

## 👥 Bảng Phân Công Chi Tiết Theo Tuần

### Tuần 1 — Setup & Preparation (5–11 tháng 10)

| Task | Thành viên | Deliverable | Ghi chú kỹ thuật |
|------|-----------|-------------|-----------------|
| Cài k6, dựng SUT local | **A** | SUT chạy ổn định :3000/:5173 | `cd backend && node database.js` → seed; `node server.js` |
| Viết smoke script 4 luồng | **A** | `smoke.js` chạy 1VU không lỗi | Kiểm tra correlation token: `POST /api/login` → extract `token` → dùng cho `POST /api/checkout` |
| Xác nhận correlation token | **A** | k6 output: 0 lỗi 401/403 | Nếu AI sinh sai endpoint (VD `/api/auth/login`) → 404 toàn bộ; đây là baseline để so sánh D6 |
| Dựng SUT local + Postman test | **B** | Tất cả 5 endpoint trả đúng response | Xác nhận `admin@eshop.com`/`Admin123!` (ưu tiên giá trị trong `database.js` seed) |
| Tạo test data CSV | **B** | `test_accounts.csv` (50 tài khoản) + danh sách keywords | Keywords: `["iPhone","Samsung","MacBook","AirPods","Keychron"]`; ID sản phẩm: 1–5 |
| Reset script | **B** | `reset_db.sh` hoặc npm script | `node backend/database.js` seed lại; `node backend/server.js` restart |
| Hoàn thiện proposal | **B** | Proposal finalized | Xác nhận mật khẩu admin bằng curl |
| Capture HAR (D1) | **C** | `07_SourceCode/ai-script-audit/inputs/localhost.har` | F12 → Network → thực hiện login/search/detail/checkout trên :5173 |
| Soạn prompt chuẩn AI | **C** | `ai_prompt_template.txt` | Ẩn password thật, thay token bằng `<REDACTED>` |
| Xây dựng rubric 10 tiêu chí | **C** | `rubric_audit.md` | 10 tiêu chí 0/1 điểm theo mục 6 proposal |

---

### Tuần 2 — Core Testing (12–18 tháng 10)

> **Tổng kết D2–D4:** xem chương 4–5 của [báo cáo chính](../02_BaoCao/Bao_cao_seminar_Performance_Testing.md) để mở artifacts, bảng đối chiếu và kết quả thực đo ngày 21–22/10. Dùng profile stress/spike hiện có theo lựa chọn của người dùng; khác biệt với kế hoạch và phần native dashboard chưa lưu được ghi rõ trong tổng kết.

| Task | Thành viên | Deliverable | Ghi chú kỹ thuật |
|------|-----------|-------------|-----------------|
| **D2** — k6 baseline 50VU 5min | **A** | `baseline_report.html` (web-dashboard) | `k6 run --vus 50 --duration 5m --out web-dashboard script.js`; ghi p50/p95/p99, error rate; SLO: p95<500ms, error<1% |
| **D4** — Spike 50→500VU | **A** | Biểu đồ VU + latency; ảnh Task Manager | Theo dõi CPU/RAM `node server.js`; ghi bậc VU nào p95 vượt 500ms |
| **D4** — Stress 50→400VU từng bậc 2min | **A** | Stress report; bậc gãy xác định | Dự đoán `POST /api/checkout` gãy trước (SQLite writer-lock) |
| **D3** — JMeter .jmx | **B** | `eshop_workload.jmx` | Thread Group 50 users, ramp-up 10s; Throughput Controller theo % mục 3 |
| **D3** — Regular Expression Extractor | **B** | Token extraction hoạt động | Lấy field `token` từ response body `POST /api/login`; HTTP Header Manager set `Authorization: Bearer ${token}` |
| **D3** — Chạy CLI + HTML report | **B** | `./jmeter-report/` | `jmeter -n -t eshop_workload.jmx -e -o ./jmeter-report` |
| Bảng đối chiếu D2 vs D3 | **B** | Bảng p95/error k6 vs JMeter | Giải thích chênh lệch (VD: think-time khác nhau, connection pooling khác) |
| **D5** — Script thực tế Gemini | **C** | `07_SourceCode/ai-script-audit/samples/gemini_script_real.js` | Script đầu vào cho web, được giữ nguyên source |
| **D5** — Script thực tế Claude | **C** | `07_SourceCode/ai-script-audit/samples/claude_scipt_real.js` | Tên file được giữ theo artifact đã cung cấp |
| **D6** — Web audit rubric | **C** | React + Express, điểm và evidence 10 tiêu chí | Phân tích source bằng Acorn và chạy k6 smoke 1 VU × 1 iteration |

---

### Tuần 3 — Finalization & Delivery (19–25 tháng 10)

| Task | Thành viên | Deliverable | Ghi chú kỹ thuật |
|------|-----------|-------------|-----------------|
| **D8a** — Tạo index + WAL (bản sao SUT) | **A** | `database_tuned.sqlite` | `CREATE INDEX idx_products_name ON products(name);` + `PRAGMA journal_mode=WAL;` |
| **D8a** — Chạy lại baseline + spike sau tune | **A** | Report trước/sau; giải thích WAL | LIKE '%keyword%' vẫn full-scan ngay cả có index; WAL chủ yếu giúp đọc song song |
| Chạy số liệu chính thức cuối | **A** | Final metrics set | Screencast-ready numbers |
| **D8b** — Verify tái lập kết quả | **B** | Confirmation run logs | Chạy lại script A trên môi trường B để xác nhận kết quả không phụ thuộc máy |
| Viết 1-page Performance Report | **B** | `performance_report.pdf/md` | p50/p95/p99, error rate, bottleneck analysis, khuyến nghị |
| Chuẩn bị slides đối chiếu D2/D3 | **B** | `slides_comparison.pptx` | Bảng k6 vs JMeter side-by-side |
| **D6** — Hoàn thiện bộ chấm web | **C** | Rule phân tích cấu trúc và parser summary k6 | Xử lý hàm hỗ trợ, hằng số và hai dạng summary; giữ quyền duyệt điểm |
| **D7** — Luna phân tích trên web | **C** | JSON threshold/correlation chuyển thành bảng | Prompt giữ cấu trúc; giá trị do Luna đề xuất từ source và evidence |
| Kiểm thử bộ đánh giá | **C** | `server/src/evaluation.test.js` và log test | Kiểm tra mẫu đúng, mẫu lỗi, metric thiếu và request/check thất bại |
| Báo cáo và minh chứng | **C** | `02_BaoCao/Bao_cao_seminar_Performance_Testing.md` và `06_MinhChung/` | Điền phần C; A/B tự bổ sung các phần tương ứng |
| **Cross-run**: chạy script của nhau | **A+B+C** | Sign-off logs | Brief yêu cầu cả 3 đều làm được k6 lẫn JMeter |

---

## 🔄 Sơ Đồ Luồng Phụ Trách Theo Demo Item

```mermaid
sequenceDiagram
    participant A as 👤 A (k6/Stress)
    participant B as 👤 B (JMeter/Data)
    participant C as 👤 C (AI/HAR)
    participant SUT as 🖥️ SUT EShop

    Note over A,SUT: TUẦN 1 — Setup
    B->>SUT: Dựng SUT local, test endpoints
    B->>B: Tạo CSV test data
    C->>SUT: Capture HAR (D1)
    A->>SUT: Smoke test 4 luồng

    Note over A,SUT: TUẦN 2 — Core Testing
    A->>SUT: D2: k6 baseline 50VU
    A->>A: D4: Spike + Stress profiles
    B->>SUT: D3: JMeter .jmx run
    B->>A: Đối chiếu D2 vs D3
    C->>C: D5: HAR và script Gemini + Claude
    C->>SUT: D5: Smoke test 2 scripts AI
    C->>C: D6: Bắt đầu chấm rubric

    Note over A,SUT: TUẦN 3 — Finalization
    A->>SUT: D8: SQLite tuning (bản sao)
    A->>SUT: D8: Chạy lại baseline + spike
    B->>SUT: D8: Verify tái lập
    C->>B: D6: Bàn giao scripts để B verify
    B->>C: D6: Xác nhận kết quả audit
    C->>C: D7: Luna threshold/correlation
    C->>C: Báo cáo Markdown và evidence
    A->>B: Cross-run: A chạy .jmx của B
    B->>A: Cross-run: B chạy k6 script của A
```

---

## ⚠️ Ma Trận Rủi Ro Theo Thành Viên

| Rủi ro | Ảnh hưởng đến | Xác suất | Phương án dự phòng |
|--------|--------------|---------|-------------------|
| Hết quota Luna threshold/correlation | C (D7) | Trung bình | Screenshot + bản ghi sẵn; hoặc phân tích JSON output k6 thủ công |
| Backend sập khi spike 500VU | A (D4) | Cao | `node backend/database.js` seed lại; giảm đỉnh xuống 200–300VU |
| AI sinh sai endpoint `/api/auth/login` | C (D5/D6) | Cao | Ghi nhận vào rubric tiêu chí 1; sửa tay → có diff để demo D6 |
| Token AI gửi sai vị trí (body thay header) | C (D5/D6) | Trung bình | Minh họa: middleware `authenticateToken` L100–L110 `server.js` kiểm tra `Authorization` header |
| `har-to-k6` không cài được | C (D1) | Trung bình | Bỏ mốc phi-AI; chỉ so sánh với script viết tay D2 |
| Máy test quá tải khi chạy k6 + SUT cùng lúc | A (D4) | Cao | Ghi CPU Task Manager; nếu được chạy k6 trên máy khác qua LAN |
| Mật khẩu admin mâu thuẫn (`admin123` vs `Admin123!`) | B | Thấp | **Xác nhận ngay**: `curl -X POST localhost:3000/api/login -d '{"email":"admin@eshop.com","password":"Admin123!"}' -H 'Content-Type: application/json'` |

---

## 📦 Deliverables Checklist

### Thành viên A
- [x] `smoke.js` — smoke script (1 VU, không lỗi) → `07_SourceCode/performance/k6/smoke.js`
- [x] Baseline script với `SharedArray`, thresholds, checks → `07_SourceCode/performance/k6/baseline.js`
- [x] Spike script → `07_SourceCode/performance/k6/spike.js` (bản cuối: 50 → 800 → 50 VUs)
- [x] Stress script bậc thang → `07_SourceCode/performance/k6/stress.js` (bản cuối: 200–2000 VUs)
- [x] HTML report web-dashboard → `07_SourceCode/performance/k6/output/*/` (baseline, spike, soak, stress)
- [x] Theo dõi tài nguyên khi spike → telemetry CPU/RAM tiến trình backend thay cho ảnh Task Manager (`07_SourceCode/performance/k6/telemetry/`)
- [x] Bản tuned (WAL + index) và report sau D8 → `07_SourceCode/tuned-backend/`, `reports/06-tuned-stress-test-report.md`

### Thành viên B
- [x] `test_accounts.csv` — 50 tài khoản test → `07_SourceCode/backend/test-data/test_accounts.csv`
- [x] Reset + reseed → `npm run reset-db` trong `07_SourceCode/backend/package.json`
- [x] `eshop_workload.jmx` — JMeter test plan → `07_SourceCode/performance/jmeter/eshop_workload.jmx`
- [x] `jmeter-report/` — HTML report từ JMeter CLI → `07_SourceCode/performance/jmeter/results/jmeter-report/`
- [x] `comparison_d2_vs_d3.md` — bảng đối chiếu → `07_SourceCode/performance/jmeter/comparison_d2_vs_d3.md`
- [x] Báo cáo một trang và slide đối chiếu → nội dung đã gộp vào chương 3, mục 5.3–5.4 của báo cáo và phần JMeter của slide
- [x] D8 verification logs → `06_MinhChung/assignee-b/`, `07_SourceCode/performance/verification/verification_report.md`

### Thành viên C
- [x] `07_SourceCode/ai-script-audit/inputs/localhost.har` — HAR đầu vào; chỉ chia sẻ bản đã che dữ liệu nhạy cảm
- [x] `inputs/ai_prompt_template.txt` và `inputs/d7_luna_prompt.md` (trong `07_SourceCode/ai-script-audit/`)
- [x] `inputs/rubric_audit.md` — chuẩn 10 tiêu chí cho hai script
- [x] Hai script thực tế Gemini và Claude trong `07_SourceCode/ai-script-audit/samples/`
- [x] Web React + Express chạy rule, k6 smoke, duyệt điểm và xuất scorecard
- [x] Đăng nhập/đăng xuất ChatGPT để dùng nhận xét AI và gợi ý Luna
- [x] Bộ kiểm thử hồi quy 15 test
- [x] Báo cáo Markdown trong `02_BaoCao/` và evidence trong `06_MinhChung/`
- [x] Website bài tập Performance Lab (<https://group4-performance-lab.onrender.com/>), ảnh chụp trong `04_BaiTap/website_exercise/`

---

## 🎬 Thứ Tự Screencast (Stage S4)

```mermaid
gantt
    title Cấu trúc Screencast 5–8 phút
    dateFormat  mm:ss
    axisFormat  %M:%S

    section Screencast
    D1 - HAR capture highlights   :s1, 00:00, 30s
    D2 - k6 baseline live run     :s2, after s1, 120s
    D4 - Spike VU chart + bottleneck :s3, after s2, 90s
    D5+D6 - Web audit hai script :s4, after s3, 120s
    D7 - Luna threshold/correlation suggestion  :s5, after s4, 60s
```

> [!TIP]
> D3 và D8 đưa vào **User Guide** và **Slides** thay vì screencast để tiết kiệm thời gian.

---

## 🔑 Thông Tin Kỹ Thuật Quan Trọng 

### Endpoints đã xác minh trong [`server.js`]

| Endpoint | Method | Auth | Bottleneck |
|----------|--------|------|-----------|
| `/api/login` | POST | ❌ | Đơn giản, không lock |
| `/api/products?search=` | GET | ❌ | ⚠️ LIKE full-scan, SQL Injection |
| `/api/products/:id` | GET | ❌ | PK lookup, nhanh |
| `/api/checkout` | POST | ✅ Bearer | ⚠️ INSERT `orders` → writer-lock |
| `/api/admin/orders` | GET | ✅ Bearer | JOIN query, đọc song song checkout |

### Token Flow 

```javascript
// Middleware kiểm tra token
const authHeader = req.headers["authorization"];
const token = authHeader && authHeader.split(" ")[1];
// → Script PHẢI gửi: Authorization: Bearer <token>
// → Không được gửi token trong body hoặc query string
```

### SQLite Bottleneck 

```javascript
// Lỗ hổng SQL Injection + Full-table scan
const query = `SELECT * FROM products WHERE name LIKE '%${searchQuery}%'`;
// Không có index trên cột `name` → D8 sẽ tạo: CREATE INDEX idx_products_name ON products(name)
```
