# Checklist lỗi AI hay mắc khi thiết kế và phân tích performance test

Dùng ở Bước 3 (review test plan) và Bước 6 (review phân tích). Mỗi mục có mã để trích dẫn trong báo cáo review. Thêm mục mới ở cuối, ghi ngày và nguồn.

## A. Đặc tính SUT mà AI thường không biết (phải đọc code)

| Mã | Lỗi | Cách kiểm tra / sửa |
|---|---|---|
| A1 | Bỏ qua cơ chế **khóa tài khoản**; hoặc tin đặc tả "khóa sau 3 lần sai" mà không đọc code | Đọc đoạn xử lý login; thử sai mật khẩu nhiều lần với một tài khoản riêng. Tách tài khoản nhận lượt sai khỏi tài khoản người mua; reset giữa các lần chạy |
| A2 | Không biết **giới hạn theo user** (lượt dùng coupon, số đơn, rate limit) → lỗi 4xx hàng loạt bị tính là lỗi hệ thống | Pool user lớn; chấp nhận phản hồi nghiệp vụ hợp lệ (ví dụ "đã đạt giới hạn") bằng `expect_status` + `assert` |
| A3 | Giả định **kiểu dữ liệu** đúng như spec (ví dụ `price` là số) | Gọi thật từng endpoint; ép kiểu trước khi tính toán |
| A4 | Không biết **trạng thái giữ trong RAM** (giỏ hàng, cache) → không theo dõi bộ nhớ ở soak | Đọc code; bật `monitor_process.ps1`; xem độ dốc RAM |
| A5 | Không biết **DB seed lại khi khởi động** → user đăng ký ở lần trước không còn | setUp Thread Group tạo lại dữ liệu mỗi lần chạy |
| A6 | Dùng endpoint **không tồn tại** (ví dụ sửa/xóa món trong giỏ khi API chỉ có GET/POST) | Đối chiếu từng request với route trong code |
| A7 | Từ khóa có ký tự đặc biệt làm vỡ câu SQL ghép chuỗi → lỗi 500 trả HTML | Assertion yêu cầu JSON; dữ liệu không chứa dấu nháy (ghi nhận bug riêng) |

## B. Lỗi thiết kế test plan

| Mã | Lỗi | Sửa |
|---|---|---|
| B1 | Mọi VU dùng **chung một tài khoản** | CSV nhiều user |
| B2 | **Không có think-time** hoặc think-time cố định | Uniform random 1–3 s (slide 18) |
| B3 | **Assertion chỉ kiểm tra HTTP 200** | Kiểm tra nội dung nghiệp vụ (token có, danh sách không rỗng, tổng tiền hợp lý…) |
| B4 | **Không truyền token** giữa các bước (thiếu correlation) | JSON Extractor + header `Authorization` |
| B5 | Ramp-up tức thì cho Load, **không có chặng hold**, không warm-up | Ramp → hold → ramp-down; SLO đo trên chặng hold |
| B6 | Stress hạ về 0 VU → **không đo được hồi phục** | Hạ về mức tải thường và giữ ≥ 2 m |
| B7 | Spike tăng chậm (vài phút) → thực chất là load test | Nhảy trong ≤ 10 s |
| B8 | Con số VU chép từ ví dụ (500, 3000…) **không hợp với phần cứng** | Chọn theo máy + ghi giả định |
| B9 | **View Results Tree** bật đầy đủ trong lần chạy tải | Chỉ ghi lỗi, chạy non-GUI; mở `.jtl` bằng GUI sau khi chạy |
| B10 | Mẫu của **setUp** lẫn vào số liệu | Label `SETUP…`, lọc khỏi HTML report và `jtl_stats.py` |
| B11 | Chạy JMeter **chung máy** với SUT mà không ghi nhận | Theo dõi cả process JMeter; ghi rõ trong báo cáo |
| B12 | CSV có dấu phẩy trong giá trị nhưng không bật quoted data | `"quoted": true` |
| B13 | Tính tổng tiền từ **toàn bộ giỏ** khi giỏ không bao giờ được xóa | Tính từ các món của vòng lặp hiện tại |

## C. Lỗi khi AI đọc kết quả

| Mã | Lỗi | Cách bắt |
|---|---|---|
| C1 | Lấy **Average** thay cho p95/p99, hoặc nhầm cột | So với bảng per-label của `jtl_stats.py` |
| C2 | Lấy throughput **cả lần chạy** (gồm ramp) làm throughput ổn định | Dùng bảng theo chặng (hold) |
| C3 | Cộng/trung bình **error % của các label** thay vì tính trên tổng mẫu | Tính lại: tổng lỗi / tổng mẫu |
| C4 | Nhầm **ms và s**, hoặc % và tỉ lệ | Kiểm tra đơn vị trong header `.jtl` (elapsed = ms) |
| C5 | Gán nguyên nhân (DB, network) **không có bằng chứng** tài nguyên | Đối chiếu file monitor và code |
| C6 | Coi phản hồi nghiệp vụ hợp lệ (4xx đúng kỳ vọng) là lỗi, hoặc ngược lại | Xem cột `success` và `failureMessage`, không chỉ `responseCode` |
| C7 | Percentile khác giữa Aggregate Report và HTML dashboard → kết luận số "sai" | Hai cách tính khác nhau; `jtl_stats.py --method nearest` để so với Aggregate Report |
| C8 | Đề xuất tối ưu **không áp dụng được** cho SUT (connection pool cho SQLite một kết nối, thêm Redis cho bảng 5 dòng…) | Kiểm tra code/kiến trúc; ghi feasible / hallucinated kèm lý do |
| C9 | Nêu một **thống kê không tái hiện được** (ví dụ "tự tương quan 0,82 ở lag 23 s" nhưng tính lại ra 0,31; các lag 20–22 chỉ 0,33–0,36) (thêm 2026-12-02, Task 2 HW05) | Tính lại bằng script riêng trên `.jtl` thô, ghi cả phương pháp; số không khớp thì ghi "không tái hiện được" |
| C10 | Giải thích triệu chứng bằng **cơ chế không có trong SUT** (WAL checkpoint khi SUT dùng journal mặc định; session lưu trong RAM khi SUT dùng JWT không trạng thái) khi AI chưa thấy mã nguồn | Đọc code: `grep -i pragma`, danh sách thư viện trong `package.json`, tìm biến trạng thái ở cấp module |
| C11 | Gợi ý cách kiểm tra **không làm được** với SUT ("khởi động lại server nhưng giữ DB" khi `initDatabase()` DROP mọi bảng lúc khởi động) | Kiểm tra vòng đời dữ liệu của SUT trước khi tin quy trình AI đưa |
| C12 | Coi **knee là hằng số** của hệ thống dù nó phụ thuộc độ dốc ramp (SUT này: ≈ 1.990 VU với ramp 1 phút/bậc, ≈ 1.450 VU với 2 phút/bậc) | Ghi kèm hình dạng ramp; nếu cần so sánh, dùng cùng profile |
| C13 | Tự tính cửa sổ **hold** từ mẫu đầu tiên làm mốc 0 → lệch 1 s so với công cụ (501 mẫu / 16,70 req/s, không phải 494 / 16,47) vì `jtl_stats.py` lấy mốc = mẫu đầu trừ delay của nhóm VU đầu (thêm 2026-12-02, Load nhóm hồ sơ và đơn hàng) | Dùng số của công cụ làm chính thức; nếu AI tự tính, tính lại với cùng mốc (`jtl_stats.py:151-155`) trước khi so |

## D. Lỗi môi trường chạy (thêm 2026-12-01, từ lần tự kiểm tra skill)

| Mã | Lỗi | Sửa |
|---|---|---|
| D1 | Chạy JMeter 5.6.x trên Java 22+ → mọi JSR223/Groovy lỗi "Unsupported class file major version" (mẫu fail hàng loạt dù SUT đúng) | Dùng Java 8–21 cho JMeter (`run_scenario.ps1` tự chọn) |
| D2 | Sửa file UTF-8 bằng `Get-Content`/`Set-Content` của Windows PowerShell 5.1 → chữ tiếng Việt trong assertion bị hỏng, assertion fail sai | Sửa bằng editor hoặc Python; luôn ghi UTF-8 |
| D3 | **Di chuyển file `.jmx` sau khi build** → đường dẫn CSV tương đối bị sai → JMeter báo "Test failed" nhưng vẫn exit 0, `.jtl` chỉ có dòng tiêu đề (thêm 2026-12-01, lúc chạy functional smoke WF3) | Luôn build thẳng vào thư mục cuối (`--out`); `run_scenario.ps1` báo lỗi khi `.jtl` rỗng |
| D4 | Đặt `jmeter.save.saveservice.timestamp_format=ms` trong file properties → HTML dashboard hiện Start/End Time sai (`4019`, kiểu mmss) dù số liệu đúng (thêm 2026-12-02, phát hiện khi chụp ảnh dashboard lần Load thử) | Bỏ dòng đó: `ms` đã là mặc định của `.jtl` |
| D5 | Lưu test plan từ JMeter GUI (hỏi Save khi đóng) → file `.jmx` bị viết lại, khác bản sinh từ spec | Chọn No khi đóng; nếu lỡ lưu thì sinh lại bằng `build_jmx.py` |
| D6 | Xuất bảng trạng thái bằng `console.table` rồi `Out-File` trong Windows PowerShell 5.1 → ký tự khung bảng bị lỗi mã hóa trong log | `sut_state.js status --plain` in `key=value` ASCII cho log |

## E. Lỗi của chính công cụ phân tích (thêm 2026-12-02, phát hiện khi đối chiếu với AI ở Task 2)

| Mã | Lỗi | Sửa |
|---|---|---|
| E1 | Dò knee bằng "throughput không tăng giữa hai nhóm VU kề nhau" trên ramp liên tục → knee giả (các nhóm là trung bình theo thời gian, nhiễu) | `jtl_stats.py` chỉ coi là plateau khi **throughput mỗi VU** giảm dưới 85% so với nền |
| E2 | Báo throughput đỉnh bằng **trung bình của nhóm VU** (940 req/s) trong khi cửa sổ 10 s thật là 1.037,7 req/s | Báo thêm đỉnh theo cửa sổ 10 s và 1 s; số theo nhóm VU chỉ để so mức tải |
| E3 | Báo động giả của cổng CI khi dùng "p95 tăng > 10%" (p95 = 4 ms nên +1 ms = +25%) | Sàn tuyệt đối (3 ms) cộng ngưỡng tương đối; xem `perf_gate.py` |
| E4 | Công cụ chỉ có SLO **toàn cục** (`slo.p95_ms`, `error_rate`), không có SLO theo từng request; SLO riêng của một request (ví dụ checkout < 1000 ms) không được gate tự động (thêm 2026-12-02, Load nhóm hồ sơ và đơn hàng) | Kiểm thủ công từ bảng per-label của `jtl_stats.py` và ghi rõ trong báo cáo; nếu cần tự động thì mở rộng `jtl_stats.py` |
