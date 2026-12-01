# Giới thiệu bài Soak (Endurance) test — WF3 (giỏ hàng + mã giảm giá)

> Tài liệu để **trình bày trước khi chạy**. Sinh viên: Trịnh Hồ Minh Thắng · MSSV 23120354 · nhóm 4 · máy `LAPTOP-M79V9ABJ`
> Test plan: `hw05/test-plans/23120354_Soak_20261201.jmx` (**1.000 VU giữ 12 phút**) · Công cụ: JMeter 5.6.3 (non-GUI) · SUT: backend EShop (Node.js + Express + SQLite, cổng 3000)

## 1. Mục tiêu của Soak test

Theo slide môn học (slide 13): **Soak = tải vừa phải giữ lâu**, để bắt những lỗi mà một bài test ngắn không thấy:

| Điều Soak bắt được | Ví dụ |
|---|---|
| **Rò rỉ bộ nhớ** | Bộ nhớ tăng đều theo thời gian rồi hết RAM (slide 39: "OOM every few hours/days") |
| **Suy giảm dần (drift)** | Thời gian phản hồi chậm dần dù tải không đổi |
| Cạn tài nguyên chậm | Kết nối, luồng, dung lượng dữ liệu |

Tiêu chí của slide: **"metrics flat over time, no creep"**, tức các chỉ số phải đi ngang, không trôi.

Đề bài yêu cầu thêm: chạy khoảng **10–15 phút ở tải bền vững** để tìm **ngưỡng chịu đựng của máy bằng số cụ thể** (RPS ổn định tối đa, mức RAM đỉnh). Slide ví dụ chạy hàng giờ; bài này rút xuống 12 phút.

## 2. Luồng của một người dùng (giống các bài trước)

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

Vì sao luồng này hợp với Soak: giỏ hàng của SUT lưu trong **RAM của process và không bao giờ bị xóa** (kể cả sau checkout), còn đơn hàng và lượt dùng mã mỗi vòng thêm một dòng vào SQLite. Cả hai đều **tích lũy theo thời gian**, nên đây là chỗ nghi ngờ rò rỉ hoặc chậm dần.

## 3. Hình dạng tải

```mermaid
gantt
    title Soak test — tổng khoảng 15 phút (sau ~40 giây setUp)
    dateFormat  mm:ss
    axisFormat  %M:%S
    section Chuẩn bị
    setUp đăng ký 41.000 tài khoản (không tính vào số liệu) :done, 00:00, 40s
    section Tải bền vững
    Tăng 0 → 1.000 VU (1 phút)              :active, 00:40, 60s
    GIỮ 1.000 VU (12 phút) — đo độ trôi ở đây :crit, 01:40, 720s
    Giảm 1.000 → 0 VU (1 phút)              :active, 13:40, 60s
```

| Chặng | Thời gian | Số VU | Mục đích |
|---|---|---|---|
| Tăng | 1 phút | 0 → 1.000 | Khởi động dần |
| **Giữ** | **12 phút** | **1.000** | **Đo độ trôi của p95, throughput và bộ nhớ** |
| Giảm | 1 phút | 1.000 → 0 | Kết thúc |

## 4. Thông số của bài Soak

| Thông số | Giá trị | Lý do |
|---|---|---|
| Mức tải | **1.000 VU** (khoảng 500 req/giây) | Khoảng **70% của điểm knee thận trọng** (≈ 1.450 VU ở lần Stress bậc 2 phút) và khoảng một nửa throughput cao nhất đo được ở Stress (≈ 1.000 req/giây). "Vừa phải" nghĩa là đủ nặng để lộ vấn đề nhưng không đẩy hệ thống tới sát trần |
| Thời gian giữ | **12 phút** | Đề yêu cầu 10–15 phút |
| Think-time | 1–3 giây | Giữ như các bài trước |
| Dữ liệu | **40.000** user mua hàng + **1.000** tài khoản đăng nhập sai (bộ riêng của Soak) | Soak chạy khoảng 35.000 vòng, mỗi vòng cần một user mới vì mỗi mã giảm giá chỉ dùng được 1–2 lần/user |
| Listener | **Response Time Graph** | Listener thứ tư, ngoài ba loại bắt buộc khác nhau của Load, Stress, Spike |
| Bộ nhớ JMeter | **4 GB** (`HEAP`) | JMeter dùng khoảng 1,2–1,5 GB |

**Điều đo và kết luận cuối cùng** (khác với Load/Stress/Spike):

| Chỉ số | Cách đo | Cho biết gì |
|---|---|---|
| **Throughput ổn định tối đa** | Trung bình req/giây trong chặng giữ, và dải từng giây | RPS bền vững mà máy chịu được |
| **p95 theo từng phút** và **độ dốc p95** | Bảng "Độ trôi theo thời gian" | Gần 0 = ổn định; dương rõ rệt = chậm dần |
| **RAM của `node.exe`** đầu và cuối chặng giữ, và độ dốc (MB/phút) | Bảng "Tài nguyên trong chặng giữ" | Có rò rỉ bộ nhớ không; **mức RAM trần** |
| Lỗi | Tỉ lệ lỗi trong chặng giữ | Có suy giảm đến mức lỗi không |

## 5. Ước tính và thử nhanh

| Đại lượng | Ước tính |
|---|---|
| Số vòng mua hàng | khoảng 35.000 |
| Tổng số request | khoảng 380.000 |
| Dung lượng `.jtl` | khoảng **55 – 60 MB** (vượt 20 MB, **phải nén zip**; nén còn khoảng 5 MB) |
| Thời gian chạy | khoảng 14 phút + 40 giây setUp |

**Thử nhanh trước khi quay (bản rút ngắn 3 phút, không tính là kết quả):** 1.000 VU giữ ổn định khoảng **500 req/giây**, p95 khoảng 5 ms, **không lỗi**. Bộ nhớ backend đã **tăng khoảng 17 MB mỗi phút** trong 2,5 phút đó (từ khoảng 100 lên 128 MB). Chưa đủ để kết luận rò rỉ, nên đây là điều lần 12 phút cần xác nhận: bộ nhớ tiếp tục tăng đều, hay chững lại?

## 6. Những điều cần quan sát khi chạy

| Quan sát | Ý nghĩa |
|---|---|
| **`Avg`** và **`Err`** trong các dòng `summary +` | Có đi ngang không (kỳ vọng `Avg` khoảng 2 ms, `Err` 0) |
| **Throughput** (`xx/s`) | Có giữ ổn định khoảng 500 req/giây không |
| **Bộ nhớ `node.exe`** trong Task Manager | Nhìn vào lúc đầu, giữa, cuối và **so sánh**: tăng đều hay chững lại |
| **`java.exe`** | RAM của JMeter có tăng không (bộ sinh tải cũng phải bền) |

Vì Soak dài và ít biến động, trong video bạn **chỉ cần nhận xét 4–5 lần**: đầu chặng giữ, khoảng 1/3, khoảng 2/3, cuối. Mỗi lần đọc RAM của `node.exe` để người xem thấy **xu hướng**.

## 7. Sau khi chạy xong

- **Reset khóa tài khoản:** một lệnh `sut_state.js reset-lockout` in cả `Before` và `After`; chụp một ảnh.
- **Response Time Graph trong JMeter GUI:** mở GUI với bộ nhớ lớn, chọn listener, bấm Browse nạp `.jtl` (khoảng 400.000 mẫu, chờ 1–2 phút), vào tab **Settings** đặt **Interval = 10000 ms** để đồ thị gọn, rồi bấm **Display Graph**. Đường thời gian phản hồi phải gần như **phẳng** suốt 12 phút.
- Số liệu chính thức lấy từ bảng phân tích: mục **Chặng giữ**, **Độ trôi theo thời gian** và **Tài nguyên trong chặng giữ**.
