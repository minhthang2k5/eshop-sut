# AI Audit Report — HW05 Performance Testing

> Theo mẫu **[AI-02] AI Audit Report** (5 phần). Nhật ký đầy đủ từng lượt (tên công cụ, ngày giờ, prompt nguyên văn, output nguyên văn) nằm ở [`ai-audit/AI_Audit_Log.md`](ai-audit/AI_Audit_Log.md) và được các mục dưới đây tham chiếu theo ngày giờ của lượt.

## 1. Thông tin sinh viên

| Trường | Giá trị |
|---|---|
| Họ tên | Trịnh Hồ Minh Thắng |
| MSSV | 23120354 |
| Lớp / khóa | _(sinh viên điền)_ |
| Mã bài | HW#05 — Performance Testing |
| Ngày làm bài | 2026-11-29 đến 2026-12-02 |
| Có dùng AI không | [x] Có  [ ] Không |

**I use AI tools for the following tasks.**

| Công cụ AI | Dùng cho |
|---|---|
| **Claude Code** (Anthropic), các model `claude-opus-5-5` và `claude-sonnet-5-5`, trong ứng dụng Claude desktop | đọc đề và lập kế hoạch; đề xuất cách chia workflow; xây Agent Skill `jmeter-perf-testing`; sinh dữ liệu CSV, spec luồng, test plan JMeter (4 kịch bản); chạy kịch bản bằng script và tính số liệu từ `.jtl`; soạn tài liệu giới thiệu từng kịch bản (Mermaid); soạn Bug Report và đăng 16 Issue (qua trình duyệt, sau khi sinh viên duyệt và đăng nhập); bộ prompt và đối chiếu cho Task 2; đề xuất CI hiệu năng (Task 3) kèm mã `perf_gate.py`; kịch bản video demo skill; Main_Report, README và các tài liệu AI |
| **Claude.ai** (Anthropic, giao diện web có chạy code), cuộc trò chuyện chia sẻ https://claude.ai/share/2207f40b-4d7e-4963-9ca4-a686887a2f07 | chỉ dùng cho **Task 2**: phân tích 4 file `.jtl` thô và đề xuất ngưỡng, đề xuất tối ưu (bản ghi nguyên văn: [`analysis/ai-output/claude_ai_transcript.md`](analysis/ai-output/claude_ai_transcript.md)). Không chép vào log tự động của Claude Code nên ghi riêng ở đây |

Công cụ không phải AI: JMeter 5.6.3, Task Manager, dxdiag, Node.js, SQLite, GitHub, Microsoft Edge (xuất PDF).

**Những thứ KHÔNG do AI tạo** (theo mục "Anti-AI-Cheat" của đề): video demo (giọng và màn hình của sinh viên), ảnh chụp Task Manager/JMeter/dxdiag, việc bấm chạy các kịch bản và reset lockout, file `.jtl` (do JMeter sinh ra), quyết định duyệt ở các điểm dừng, AI Critique (sinh viên viết lại bằng lời của mình).

**Cách ghi log:** hook của Claude Code (skill `ai-audit-log`, các hook `UserPromptSubmit` và `Stop`) ghi tự động prompt và output nguyên văn kèm giờ UTC+07:00. Phạm vi nhật ký HW05: **161 lượt** trong 3 phiên chat (một phiên chính và hai phiên chạy thử skill), từ 2026-11-29 09:33 đến 2026-12-02. Phân bố theo model ghi trong log: `claude-sonnet-5-5` 117 lượt, `claude-opus-5-5` 19 lượt, 21 lượt không ghi model, 4 lượt `<synthetic>` (hệ thống); trong đó có thông báo tự động của Claude Code (lệnh chạy nền kết thúc), **không phải prompt của sinh viên**. Phần suy nghĩ ẩn của model không được ghi. Nhật ký các bài trước (HW03, HW04) đã được **gỡ khỏi bài này**, nhật ký chỉ chứa HW05.

## 2. Hướng dẫn đã áp dụng
- Mỗi hàng là **một artifact do AI tạo** (kế hoạch, spec, kịch bản, script, tài liệu, phân tích).
- Prompt được dán nguyên văn khi ngắn; với prompt dài, ghi ngày giờ để tra trong log (nguyên văn ở đó).
- Phán quyết: **VALID** (đúng, nhận nguyên), **INVALID** (sai, bị loại), **INCOMPLETE** (dùng được sau khi sửa).
- Lập luận dẫn chiếu slide môn học *Performance & Stress Testing — AI-First*, tài liệu JMeter, hoặc mã nguồn SUT; bản sửa của sinh viên kèm bằng chứng trong repo.
- Mọi artifact liên quan hiệu năng đều được chạy thật và đối chiếu số liệu từ `.jtl`.

## 3. Bảng kiểm tra — một hàng mỗi artifact

### Artifact #1 — Kế hoạch thực hiện HW05
| Mục | Nội dung |
|---|---|
| (1) Prompt + công cụ | **Claude Code** (`claude-opus-5-5`), 2026-11-29 09:33:29: *"Bạn đọc đề ở file 2026.HW05.Performance Testing_En.docx và phân tích những gì tui cần làm và lên kế hoạch thực hiện để tui đạt 100/100 cho tui"* |
| (2) Output của AI | Bảng thang điểm, danh sách bằng chứng bắt buộc, kế hoạch theo giai đoạn (log: 2026-11-29 09:33:29) |
| (3) Phán quyết | **INCOMPLETE** |
| (4) Lập luận | Đúng cấu trúc đề nhưng ban đầu bỏ lỡ ràng buộc "không trùng workflow giữa các thành viên" cho tới khi sinh viên đưa thêm tài liệu quy định và ảnh các workflow đề xuất của nhóm |
| (5) Sửa của sinh viên | Cung cấp `Homework_Policies` và ảnh WF1/WF2/WF3; chọn WF3 (2026-11-30 21:23:30: *"Tui chọn cái WF3 á"*); kế hoạch cập nhật ở [`PLAN.md`](PLAN.md) |

### Artifact #2 — Agent Skill `jmeter-perf-testing`
| Mục | Nội dung |
|---|---|
| (1) Prompt + công cụ | **Claude Code** (`claude-opus-5-5`), 2026-12-01 18:45:37: *"Giờ tui muốn đổi kế hoạch tui muốn bạn tạo skill trước rồi dùng skill đó để hoàn thành được không, ban nghĩ sao và tui nên tạo skill ở mục nào và làm gì á"*; 18:50:36: *"Bạn có thể dựa vào slide EN.Performance & Stress Testing AI-First (Redesigned).pdf để sinh cho đúng với lý thuyết tui học hơn"* |
| (2) Output của AI | `SKILL.md`, `build_jmx.py`, `run_scenario.ps1`, `monitor_process.ps1`, `jtl_stats.py`, `sut_state.js`, `references/*` |
| (3) Phán quyết | **INCOMPLETE** |
| (4) Lập luận | Bám đúng vòng Model → Script → Baseline → Run → Analyze → Tune của slide, nhưng có lỗi môi trường và lỗi tính toán: JMeter 5.6 lỗi Groovy trên Java 22+; build `.jmx` rồi di chuyển làm sai đường dẫn CSV nhưng vẫn exit 0 (`.jtl` rỗng); `timestamp_format=ms` làm HTML dashboard sai giờ; script phân tích báo throughput đỉnh 940 req/s (trung bình nhóm VU) trong khi cửa sổ 10 s thật là 1.037,7 req/s và dò knee giả |
| (5) Sửa của sinh viên | Chạy thật, phát hiện và sửa: chọn Java 8–21 tự động, kiểm tra `.jtl` rỗng, bỏ `timestamp_format`, sửa `jtl_stats.py` (plateau theo throughput mỗi VU, đỉnh theo cửa sổ 10 s); ghi bài học vào [`references/ai-pitfalls.md`](../.claude/skills/jmeter-perf-testing/references/ai-pitfalls.md) (D1–D6, E1–E3) |

### Artifact #3 — Spec luồng WF3 và hồ sơ tải (bản nháp AI)
| Mục | Nội dung |
|---|---|
| (1) Prompt + công cụ | **Claude Code**, `claude-opus-5-5`/`claude-sonnet-5-5`, 2026-12-01 (các lượt "Sang GĐ 3", "Duyệt cả 4" tại 19:30:14) |
| (2) Output của AI | [`ai-draft/wf3.spec.ai-draft.json`](ai-draft/wf3.spec.ai-draft.json), [`ai-draft/profiles/`](ai-draft/profiles/) |
| (3) Phán quyết | **INCOMPLETE** |
| (4) Lập luận | Có assertion nghiệp vụ và dữ liệu theo VU tốt, nhưng: Stress 800 VU, Spike 300 VU, Soak 70 VU thấp hơn nhiều so với trần backend (1 VU chỉ gửi ≈ 0,5 req/s với think-time 1–3 s, slide: tính tải bằng định luật Little); chưa tính quy mô dữ liệu theo số vòng lặp; bỏ sót lỗi lockout `login_attempts += 2` (`server.js:54`) |
| (5) Sửa của sinh viên | Nâng Stress lên 2.200 VU, Spike lên 2.000 VU, Soak lên 1.000 VU sau khi có Load baseline; users 10.000 / 32.000 / 40.000 tài khoản; lockout 300–1.000 tài khoản; chi tiết 5 lỗi ở [`review/AI_TestPlan_Review.md`](review/AI_TestPlan_Review.md) |

### Artifact #4 — Test plan JMeter sinh từ spec (4 file `.jmx`)
| Mục | Nội dung |
|---|---|
| (1) Prompt + công cụ | **Claude Code**, 2026-12-01 đến 2026-12-02 (các lượt chuẩn bị Load, Stress, Spike, Soak) |
| (2) Output của AI | [`test-plans/23120354_{Load,Stress,Spike,Soak}_20261201.jmx`](test-plans/) |
| (3) Phán quyết | **VALID** (sau smoke và chạy thật) |
| (4) Lập luận | Sinh bằng `build_jmx.py` từ spec và profile nên cùng một luồng cho cả bốn kịch bản; mỗi kịch bản một loại listener khác nhau; kiểm tra bằng functional smoke 3 VU × 20 vòng và các lần chạy thật (0 lỗi ngoài dự kiến) |
| (5) Sửa của sinh viên | Không sửa tay file `.jmx` (lưu từ GUI sẽ viết lại, nên chọn "No" khi đóng); chỉ sinh lại từ spec |

### Artifact #5 — Tài liệu giới thiệu từng kịch bản (Mermaid)
| Mục | Nội dung |
|---|---|
| (1) Prompt + công cụ | **Claude Code**, `claude-sonnet-5-5`, 2026-12-01/02: yêu cầu vẽ luồng bằng Mermaid trong Markdown kèm thông số (sinh viên từ chối ảnh PNG) |
| (2) Output của AI | [`presentation/{Load,Stress,Spike,Soak}_Intro.md`](presentation/) |
| (3) Phán quyết | **INCOMPLETE** |
| (4) Lập luận | Sai số liệu "trần 940 req/s" (xem Artifact #2), mâu thuẫn với throughput 995 req/s đo được ở Spike |
| (5) Sửa của sinh viên | Sửa thành "throughput cao nhất đo được ≈ 1.000 req/s (chưa phải trần)" ở Spike_Intro và Soak_Intro |

### Artifact #6 — Bug Report và 16 Issue
| Mục | Nội dung |
|---|---|
| (1) Prompt + công cụ | **Claude Code**, `claude-sonnet-5-5`, 2026-12-02 04:16:33: *"Làm Bug report trước đi"*; sau đó sinh viên duyệt và đăng nhập GitHub để AI đăng qua trình duyệt |
| (2) Output của AI | [`Bug_Report.md`](Bug_Report.md), [`scripts/bug_repro.js`](scripts/bug_repro.js), 16 Issue #49–#64 |
| (3) Phán quyết | **VALID** |
| (4) Lập luận | Mỗi bug tái hiện bằng một lệnh và đã được xác nhận trên SUT (`bug_repro.js`, "BUG CONFIRMED"); đã loại các Issue trùng với #1–#48 của các HW trước; mô tả bám dòng code thật |
| (5) Sửa của sinh viên | Duyệt từng bug trước khi đăng; ảnh terminal gắn vào Issue do sinh viên chụp; số throughput ở Issue P2 (940 req/s) được đính chính bằng comment trên #64 (1.037,7 req/s) |

### Artifact #7 — Phân tích `.jtl` của AI độc lập (Claude.ai, Task 2)
| Mục | Nội dung |
|---|---|
| (1) Prompt + công cụ | **Claude.ai** (web, có chạy code), 7 prompt Bước 0–6 trong [`analysis/AI_Analysis_Package.md`](analysis/AI_Analysis_Package.md), không sửa sau khi gửi |
| (2) Output của AI | [`analysis/ai-output/claude_ai_transcript.md`](analysis/ai-output/claude_ai_transcript.md) |
| (3) Phán quyết | **INCOMPLETE** |
| (4) Lập luận | Số liệu đúng ở hầu hết chỗ (số mẫu, mã trạng thái, VU đỉnh 2.181, 1.037,7 req/s, p99 từng phút), nhưng 6 lỗi thật: tự tương quan 0,82 (đúng 0,31); WAL checkpoint (SUT không bật WAL); session trong RAM (SUT dùng JWT); gợi ý "giữ DB khi khởi động lại" (DB bị `DROP` lúc khởi động); "660.000 request" (đúng 649.872); knee như hằng số (phụ thuộc ramp). Tham chiếu: slide về percentile và cách đọc số đo |
| (5) Sửa của sinh viên | Bảng đối chiếu với giá trị từ `.jtl`: [`analysis/AI_Analysis_Review.md`](analysis/AI_Analysis_Review.md), tính bằng [`scripts/verify_ai_claims.py`](scripts/verify_ai_claims.py) |

### Artifact #8 — Đề xuất tối ưu của AI (Bước 6) — nhóm có thể áp dụng
| Mục | Nội dung |
|---|---|
| (1) Prompt + công cụ | **Claude.ai**, Bước 6 (prompt: *"Hãy đề xuất các tối ưu hóa cụ thể cho backend (Node.js + Express + SQLite)…"*) |
| (2) Output của AI | Thêm index; bật WAL và `synchronous=NORMAL`; admission control; cache coupon/sản phẩm; cờ GC |
| (3) Phán quyết | **VALID** (index, admission control) / **INCOMPLETE** (WAL, cache, GC) |
| (4) Lập luận | Index: 3 truy vấn thật `SCAN` (`server.js:35,313,388`); micro-benchmark: login 4,62 → 0,26 ms, my-orders 1,46 → 0,27 ms, đếm coupon 1,92 → 0,24 ms. WAL: insert 2,49 → 0,20 ms nhưng code AI dùng `db.pragma()` của `better-sqlite3` trong khi SUT dùng `sqlite3`; `used_count` không có trong schema; FTS5 không hợp với `LIKE '%…%'` |
| (5) Sửa của sinh viên | Phân loại và bằng chứng ở [`analysis/Optimization_Verdicts.md`](analysis/Optimization_Verdicts.md); chạy bằng [`scripts/idx_bench.js`](scripts/idx_bench.js) |

### Artifact #9 — Đề xuất tối ưu của AI (Bước 6) — nhóm không áp dụng được
| Mục | Nội dung |
|---|---|
| (1) Prompt + công cụ | **Claude.ai**, cùng lượt Bước 6 |
| (2) Output của AI | Session store/LRU cho bộ đếm khóa; transaction + prepared statement cho Checkout; chỉnh `express.static`/`morgan`/`compression`; cluster/PM2 3–4 worker; bật KeepAlive |
| (3) Phán quyết | **INVALID** |
| (4) Lập luận | Không có session (JWT, `server.js:51`), bộ đếm khóa nằm trong DB; checkout chỉ một `INSERT` (`server.js:301`), không có `order_items`/`cart_items`; không có `static`/`morgan`/`compression`; cluster làm hỏng giỏ hàng trong RAM (`userCarts`) và mỗi worker khởi động sẽ `DROP` DB (`database.js:15-20`); JMeter đã bật KeepAlive (`build_jmx.py:199`) |
| (5) Sửa của sinh viên | Ghi là hallucinated kèm bằng chứng trong `Optimization_Verdicts.md` |

### Artifact #10 — Đề xuất CI hiệu năng (Task 3) và mã cổng p95
| Mục | Nội dung |
|---|---|
| (1) Prompt + công cụ | **Claude Code**, `claude-sonnet-5-5`, 2026-12-02 05:30:29: *"Làm Task 3 tiếp đi"* |
| (2) Output của AI | [`ci-proposal/Continuous_Perf_Testing.md`](ci-proposal/Continuous_Perf_Testing.md), [`perf_gate.py`](ci-proposal/perf_gate.py), [`perf-gate.yml.example`](ci-proposal/perf-gate.yml.example) |
| (3) Phán quyết | **INCOMPLETE** |
| (4) Lập luận | Ngưỡng được hiệu chỉnh bằng `.jtl` thật (nhiễu +1 ms, quy tắc "+10%" báo nhầm 21–27%) và kiểm tra bằng 3 lượt smoke thật; nhưng workflow GitHub Actions chưa được chạy, và mỗi bên chỉ có một lượt chạy thật. Slide: SLO/CI gate, percentile thay vì trung bình |
| (5) Sửa của sinh viên | Ghi rõ giới hạn trong báo cáo; một lượt WARN trên mã không đổi được nêu thẳng ở mục 6 của tài liệu |

### Artifact #11 — Kịch bản demo skill và `quick_run.ps1`
| Mục | Nội dung |
|---|---|
| (1) Prompt + công cụ | **Claude Code**, `claude-sonnet-5-5`, 2026-12-02 09:30:22: *"Giờ bạn lên kịch bản demo phần skill cho tui"* và yêu cầu rút gọn |
| (2) Output của AI | [`presentation/Skill_Demo_Script.md`](presentation/Skill_Demo_Script.md), `quick_run.ps1`, [`demo-skill-quick/`](demo-skill-quick/) |
| (3) Phán quyết | **VALID** (phần script đã chạy thật: 488 mẫu, 0 lỗi); lời thoại là gợi ý |
| (4) Lập luận | Mọi lệnh trong kịch bản được diễn tập bằng chính skill trước khi đưa cho sinh viên; prompt demo nhanh một câu chưa chạy thử trọn vẹn nên được ghi rõ |
| (5) Sửa của sinh viên | Sinh viên tự quay video bằng giọng của mình và tự duyệt tại các điểm dừng |

### Artifact #12 — Main_Report và README
| Mục | Nội dung |
|---|---|
| (1) Prompt + công cụ | **Claude Code**, `claude-sonnet-5-5`, 2026-12-02 09:50:53: *"Làm Main_Report và README đi"* |
| (2) Output của AI | [`Main_Report.md`](Main_Report.md), [`README.md`](README.md) |
| (3) Phán quyết | **INCOMPLETE** |
| (4) Lập luận | Số liệu được đối chiếu với báo cáo phân tích và `.jtl`; mục AI Critique cố ý để trống cho sinh viên; điểm tự chấm chỉ là tạm tính |
| (5) Sửa của sinh viên | Sinh viên viết AI Critique, xác nhận điểm tự chấm và rà soát toàn bộ trước khi nộp |

## 4. Tổng kết độ chính xác của AI
| Chỉ số | Số lượng | Tỉ lệ |
|---|---:|---:|
| Tổng số artifact đã kiểm tra | 12 | 100% |
| VALID (đúng, nhận nguyên) | 3 (#4, #6, #11) | 25% |
| INVALID (sai, bị loại) | 1 (#9) | 8% |
| INCOMPLETE (dùng được sau khi sửa) | 8 (#1, #2, #3, #5, #7, #10, #12 và một phần #8) | 67% |

(Artifact #8 được tính là INCOMPLETE vì có cả đề xuất đúng và sai; các đề xuất đúng được tách riêng ở `Optimization_Verdicts.md`.)

## 5. Kết luận — khi nào nên (không nên) dùng AI
AI rất nhanh ở việc **soạn nháp và tự động hóa**: sinh test plan từ spec, script chạy và phân tích, bộ tài liệu. Nhưng lỗi tập trung ở **những điều cần đọc mã nguồn hoặc đối chiếu số đo**: số VU không tính tới think-time, bỏ sót lockout `+2`, giải thích nguyên nhân bằng cơ chế không có trong SUT (WAL, session), thống kê không tái hiện được, và đề xuất cluster có thể làm hỏng hệ thống. Ngay cả công cụ do AI viết cũng sai (940 so với 1.037,7 req/s) và chỉ lộ ra khi đối chiếu với AI khác. Khuyến nghị: dùng AI để soạn nháp và chạy việc lặp; **luôn cho AI đọc code trước khi giải thích nguyên nhân, tính lại mọi con số từ dữ liệu thô, và chạy thử mọi artifact** trước khi tin.

---
_Báo cáo này do AI soạn từ nhật ký và kết quả trong repo; sinh viên chịu trách nhiệm cuối cùng, cần đọc lại và xác nhận các phán quyết trước khi nộp. Cột "Lớp / khóa" và chữ ký do sinh viên điền._
