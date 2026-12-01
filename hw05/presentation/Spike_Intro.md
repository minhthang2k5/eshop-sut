# Giới thiệu bài Spike test — WF3 (giỏ hàng + mã giảm giá)

> Tài liệu để **trình bày trước khi chạy**. Sinh viên: Trịnh Hồ Minh Thắng · MSSV 23120354 · nhóm 4 · máy `LAPTOP-M79V9ABJ`
> Test plan: `hw05/test-plans/23120354_Spike_20261201.jmx` (50 → **2.000 VU** trong 10 giây) · Công cụ: JMeter 5.6.3 (non-GUI) · SUT: backend EShop (Node.js + Express + SQLite, cổng 3000)

## 1. Mục tiêu của Spike test

Theo slide môn học (slide 13): **Spike = cú tăng đột ngột từ rất thấp lên rất cao**, mô phỏng một đợt bán hàng chớp nhoáng, một sự kiện lan truyền, hoặc một công việc định kỳ ập đến cùng lúc. Điều cần kiểm tra:

| Câu hỏi | Cách trả lời trong bài này |
|---|---|
| Hệ thống có **sống sót** khi tải tăng vọt không? | Nhảy từ 50 lên 2.000 VU trong **10 giây**, giữ 1 phút; xem có lỗi hay request bị rớt không |
| Thời gian phản hồi **tệ đến mức nào** lúc đầu cú sốc? | Xem p95 trong chặng nhảy và chặng bùng nổ |
| Hệ thống **hồi phục nhanh không**? | Hạ về 50 VU, giữ 2 phút, đo thời gian p95 trở về mức nền (slide 7: "recovery time") |

Khác với Stress (tăng dần để tìm trần), Spike hỏi: *"nếu tải ập đến bất ngờ thì sao?"* Hệ thống không có thời gian để làm nóng hay tăng tài nguyên.

## 2. Luồng của một người dùng (giống Load và Stress)

Vẫn **đúng luồng WF3**, chỉ đổi hình dạng tải. Màu: 🟦 Auth-heavy · 🟩 Read-heavy · 🟧 Transactional.

```mermaid
flowchart TD
    S([Bắt đầu một vòng]) --> A1["1. POST /api/login<br/>lấy token và user_id"]
    A1 --> Q1{"5% số vòng?"}
    Q1 -- có --> A2["2. POST /api/login sai mật khẩu<br/>kỳ vọng 401 hoặc 403"]
    Q1 -- không --> R1
    A2 --> R1["3. GET /api/products?search=...<br/>tìm kiếm"]
    R1 --> R2["4. GET /api/products/A<br/>xem chi tiết món A"]
    R2 --> R3["5. GET /api/products/B<br/>xem chi tiết món B"]
    R3 --> T1["6. POST /api/cart<br/>thêm món A"]
    T1 --> T2["7. POST /api/cart<br/>thêm món B"]
    T2 --> T3["8. GET /api/cart<br/>xem giỏ, phải có từ 2 món"]
    T3 --> T4["9. POST /api/apply-coupon<br/>áp mã giảm giá"]
    T4 --> T5["10. POST /api/checkout<br/>tạo đơn, lấy orderId"]
    T5 --> Q2{"Áp mã<br/>thành công?"}
    Q2 -- có --> T6["11. POST /api/coupon-usage<br/>ghi nhận lượt dùng mã"]
    Q2 -- không --> R4
    T6 --> R4["12. GET /api/orders/my-orders<br/>đơn vừa tạo phải có trong lịch sử"]
    R4 --> E([Quay lại bước 1])

    classDef auth fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef read fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef tx fill:#ffedd5,stroke:#ea580c,color:#7c2d12
    class A1,A2 auth
    class R1,R2,R3,R4 read
    class T1,T2,T3,T4,T5,T6 tx
```

## 3. Hình dạng tải

```mermaid
gantt
    title Spike test — tổng khoảng 4,5 phút (sau ~20 giây setUp)
    dateFormat  mm:ss
    axisFormat  %M:%S
    section Chuẩn bị
    setUp đăng ký 10.300 tài khoản (không tính vào số liệu) :done, 00:00, 20s
    section Cú sốc
    Nền 50 VU (đo mức bình thường)         :active, 00:20, 60s
    NHẢY 50 → 2.000 VU trong 10 giây        :crit, 01:20, 10s
    Bùng nổ giữ 2.000 VU                    :crit, 01:30, 60s
    Rơi về 50 VU                            :active, 02:30, 10s
    section Hồi phục
    Nền 50 VU (đo thời gian hồi phục)       :done, 02:40, 120s
```

| Chặng | Thời gian | Số VU | Mục đích |
|---|---|---|---|
| **Nền** | 1 phút | 50 | Đo mức bình thường trước cú sốc |
| **Nhảy** | **10 giây** | **50 → 2.000** (gấp 40 lần) | Cú tăng đột ngột, gần như tức thì (slide: khoảng 10 giây) |
| **Bùng nổ** | 1 phút | 2.000 | Giữ tải cao ngắn |
| Rơi | 10 giây | 2.000 → 50 | Tải biến mất |
| **Hồi phục** | **2 phút** | 50 | **Đo thời gian p95 trở về mức nền** |

> JMeter không có sẵn đường nhảy tức thì; mình dùng **11 nhóm luồng** xuất phát từng giây (khoảng 195 VU mỗi giây trong 10 giây). Đỉnh vẫn là đúng **2.000 VU**.

## 4. Thông số của bài Spike

| Thông số | Giá trị | Lý do |
|---|---|---|
| Nền | **50 VU** | Một mức thấp, dưới mức bình thường 100 VU của bài Load |
| Đỉnh | **2.000 VU** (gấp 40 lần nền, 20 lần mức kỳ vọng) | Từ kết quả Stress: throughput cao nhất đo được khoảng 1.000 req/giây ở khoảng 2.000 VU (chưa phải trần). Cú nhảy này đưa gần 1.000 req/giây vào chỉ trong 10 giây, ngay sát công suất đo được |
| Thời gian nhảy | 10 giây | Theo slide: "instant jump" |
| Think-time | 1–3 giây | Giữ như Load và Stress |
| Dữ liệu | Bộ Load: 10.000 user + 300 tài khoản đăng nhập sai | Spike chạy khoảng 7.000 vòng nên 10.000 user là đủ |
| Listener | **View Results Tree** (chỉ ghi lỗi) | Mỗi kịch bản một loại listener khác nhau (Load: Aggregate Report, Stress: Summary Report) |
| Bộ nhớ JMeter | **4 GB** (`HEAP`) | 2.000 luồng cần khoảng 1,4 GB |

**Vì sao không giữ bản nháp ban đầu (10 → 300 VU):** 300 VU chỉ tạo khoảng 150 req/giây, thấp hơn nhiều so với điểm knee. Cú nhảy đó không thể cho thấy điều gì. Con số được chỉnh sau khi có kết quả Stress.

## 5. Điều cần quan sát

| Quan sát | Ý nghĩa |
|---|---|
| **`Err`** trong chặng nhảy và bùng nổ | Có request bị rớt hoặc lỗi không? (slide: "no dropped requests") |
| **`Avg`** và p95 lúc bùng nổ | Cú sốc làm thời gian phản hồi tăng bao nhiêu so với nền |
| **`node.exe`** | CPU có vọt lên không; bộ nhớ có phình nhanh không |
| **`java.exe`** | Bộ sinh tải có chịu nổi 2.000 luồng không (RAM khoảng 1,4 GB) |
| **Hồi phục** | Sau khi rơi về 50 VU, p95 có trở lại mức nền (khoảng 4–7 ms) ngay không |

## 6. Ước tính và thử nhanh

| Đại lượng | Ước tính |
|---|---|
| Số vòng mua hàng | khoảng 7.000 |
| Tổng số request | khoảng 75.000 |
| Dung lượng `.jtl` | khoảng 10 – 14 MB (dưới 20 MB, nhưng vẫn nên nén khi nộp) |
| Thời gian chạy | khoảng 4,5 phút + 20 giây setUp |

**Thử nhanh trước khi quay (bản rút ngắn 85 giây, không tính là kết quả):** JMeter dựng đủ 2.000 luồng trong 10 giây, **không lỗi**; trong lúc bùng nổ throughput khoảng 970 req/giây với p95 khoảng 215 ms (so với 7 ms ở nền); sau khi rơi về 50 VU, p95 trở về khoảng 5 ms ngay. Nghĩa là hệ thống **chịu được cú sốc**, chỉ chậm đi tạm thời. Số trong lần chạy chính thức có thể khác vì chặng bùng nổ dài hơn (1 phút).

## 7. Sau khi chạy xong

- **Reset khóa tài khoản:** một lệnh `sut_state.js reset-lockout` đã in cả `Before` và `After`; chụp một ảnh.
- **View Results Tree trong JMeter GUI:** **tick ô "Errors" trước**, rồi mới bấm Browse nạp `.jtl`; nếu không, JMeter nạp cả ~85.000 mẫu và có thể treo. Nếu không có lỗi, cây sẽ **trống**: đó là kết quả tốt, hãy nói rõ "không có request lỗi nào". Nếu muốn có hình, trong GUI thêm một listener **Response Time Graph** (Add → Listener) và nạp cùng file `.jtl` để thấy đường cong p95 vọt lên lúc nhảy rồi rơi xuống (không cần lưu plan).
- Số liệu chính thức lấy từ bảng phân tích: p95 theo từng chặng (nền, nhảy, bùng nổ, hồi phục) và thời gian hồi phục.
