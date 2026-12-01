# Giới thiệu bài Load test — WF3 (giỏ hàng + mã giảm giá)

> Tài liệu để **trình bày trước khi chạy**. Sinh viên: Trịnh Hồ Minh Thắng · MSSV 23120354 · nhóm 4 · máy `LAPTOP-M79V9ABJ`
> Test plan: `hw05/test-plans/23120354_Load_20261201.jmx` · Công cụ: JMeter 5.6.3 (chạy non-GUI) · SUT: backend EShop (Node.js + Express + SQLite, cổng 3000)

## 1. Mục tiêu của Load test

Theo slide môn học: **Load test = tăng người dùng tới mức kỳ vọng, giữ ổn định, rồi kiểm tra mục tiêu có đạt không**.

- Câu hỏi bài này trả lời: *"Ở mức 100 người dùng đồng thời mua hàng, hệ thống có đạt mục tiêu p95 < 2 giây và lỗi < 1% không?"*
- Đây là **baseline**: kết quả này được dùng để so với Stress, Spike và Soak.
- Đánh giá bằng **percentile (p95)**, không dùng trung bình, vì trung bình che mất người dùng chậm nhất.

## 2. Luồng của một người dùng (WF3)

Mỗi người dùng ảo (VU) lặp đi lặp lại luồng mua hàng này. Màu: 🟦 Auth-heavy · 🟩 Read-heavy · 🟧 Transactional.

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

### Vì sao luồng này phủ đủ 3 nhóm endpoint

| Nhóm | Các bước | Điểm đáng chú ý của SUT |
|---|---|---|
| 🟦 **Auth-heavy** | 1, 2 | Mỗi lần đăng nhập đều đọc và ghi bảng `users`, rồi ký JWT. Có cơ chế khóa tài khoản; 5% số vòng đăng nhập sai để chạm vào nó |
| 🟩 **Read-heavy** | 3, 4, 5, 12 | Tìm kiếm dùng `LIKE '%…%'` không có index nên SQLite quét toàn bảng |
| 🟧 **Transactional** | 6 – 11 | Giỏ hàng nằm trong RAM của process; checkout và ghi lượt dùng mã là các lệnh INSERT, SQLite chỉ cho một luồng ghi tại một thời điểm |

## 3. Hình dạng tải

```mermaid
gantt
    title Load test — tổng khoảng 9 phút (sau ~30 giây setUp)
    dateFormat  mm:ss
    axisFormat  %M:%S
    section Chuẩn bị
    setUp đăng ký 10.300 tài khoản (không tính vào số liệu) :done, 00:00, 30s
    section Tải chính
    Ramp-up 0 → 100 VU (2 phút)        :active, 00:30, 120s
    Hold 100 VU (5 phút) — chấm SLO ở đây :crit, 02:30, 300s
    Ramp-down 100 → 0 VU (2 phút)      :active, 07:30, 120s
```

| Chặng | Thời gian | Số VU | Mục đích |
|---|---|---|---|
| Ramp-up | 2 phút | 0 → 100 | Khởi động dần, tránh sốc ban đầu (warm-up) |
| **Hold** | **5 phút** | **100** | **Đoạn dùng để đánh giá SLO** (ổn định) |
| Ramp-down | 2 phút | 100 → 0 | Giảm tải dần |

> JMeter không có sẵn ramp-down, nên mình xấp xỉ đường cong bằng **24 nhóm luồng (Thread Group)** xuất phát và dừng ở các thời điểm khác nhau. Đỉnh vẫn là đúng 100 VU.

## 4. Thông số của bài Load

| Thông số | Giá trị | Lý do |
|---|---|---|
| Mức tải kỳ vọng | **100 VU** đồng thời | **Giả định** về giờ cao điểm của một shop nhỏ (EShop là ứng dụng demo, không có lưu lượng thật); vừa với laptop chạy chung SUT và JMeter |
| Mô hình tải | **Closed model**: số VU cố định, mỗi VU lặp luồng | Cách Thread Group của JMeter hoạt động |
| Think-time | Ngẫu nhiên **1 – 3 giây** giữa các bước | Người dùng thật dừng đọc và chọn; không có think-time sẽ làm tải sai thực tế |
| Đăng nhập sai | **5%** số vòng, tài khoản riêng | Chạm vào cơ chế khóa tài khoản mà không khóa người mua |
| Phân bố mã giảm giá | SAVE10 30% · BIGBUY 25% · VIP100 25% · hết hạn 10% · không tồn tại 10% | Phần lớn người mua dùng mã hợp lệ, một phần nhập sai |
| Timeout | Kết nối 5 s · phản hồi 30 s | Tránh một request treo mãi |
| Khi một bước lỗi | Bỏ phần còn lại của vòng, bắt đầu vòng mới | Giống người dùng thật bỏ giỏ hàng |
| Listener | **Aggregate Report** | Mỗi kịch bản một loại listener khác nhau (Stress: Summary Report, Spike: View Results Tree) |

### Dữ liệu CSV (data-driven)

| File | Số dòng | Dùng cho |
|---|---:|---|
| `users.csv` | 10.000 | Tài khoản người mua (mỗi mã giảm giá chỉ dùng được 1 – 2 lần cho mỗi user nên cần nhiều user) |
| `lockout_users.csv` | 300 | Tài khoản chỉ nhận lượt đăng nhập sai |
| `search_terms.csv` | 13 | Từ khóa tìm kiếm (có tiếng Việt và một từ khóa không có kết quả) |
| `cart_items.csv` | 50 | Cặp sản phẩm và số lượng cho giỏ hàng |
| `coupons.csv` | 20 | Mã giảm giá kèm kết quả kỳ vọng (`valid`, `expired`, `not_found`) |
| `addresses.csv` | 30 | Địa chỉ giao hàng |

## 5. Mục tiêu cần đạt (SLO)

| SLI (cái đo) | SLO (mục tiêu) | Đo ở đâu |
|---|---|---|
| p95 thời gian phản hồi của mỗi request | **< 2000 ms** | Chặng hold |
| Tỉ lệ lỗi | **< 1%** | Chặng hold |

Phản hồi nghiệp vụ hợp lệ **không tính là lỗi**: 401/403 khi đăng nhập sai, 400 "đã đạt giới hạn" hoặc mã hết hạn, 404 mã không tồn tại. Lỗi chức năng của SUT (mã `SAVE10` tính sai, `price` kiểu chuỗi) được ghi ở báo cáo bug, không làm sai số liệu hiệu năng.

## 6. Cách đo

| Việc | Cách làm | Vì sao |
|---|---|---|
| Chạy JMeter | **Non-GUI** (dòng lệnh) | GUI tốn CPU/RAM và có thể làm sai lệch số đo, nhất là khi JMeter và SUT chạy chung một máy |
| Database | **Khởi động lại backend** trước mỗi lần chạy | Backend tạo lại database sạch mỗi lần bật |
| Theo dõi tài nguyên | Task Manager (cho video) + file CPU/RAM ghi mỗi giây của `node.exe` và `java.exe` | Tương quan thời gian phản hồi với CPU/RAM; `node.exe` là backend, `java.exe` là JMeter |
| Kết quả | `.jtl` (log thô từng request), báo cáo HTML, bảng p50/p95/p99 tính từ `.jtl` | Mọi con số trong báo cáo đều tính ra từ `.jtl` |

## 7. Ước tính trước khi chạy (chưa đo, để so sánh sau)

| Đại lượng | Ước tính |
|---|---|
| Thời gian một vòng của một VU | khoảng 22 giây (10,85 bước × think-time trung bình 2 giây) |
| Throughput ở chặng hold | khoảng **50 request/giây** |
| Số vòng mua hàng cả lần chạy | khoảng **1.700 – 1.900** |
| Tổng số request | khoảng 20.000 |
| Dung lượng `.jtl` | khoảng 2 – 3 MB |

Kỳ vọng: tải này khá nhẹ nên Load nhiều khả năng **đạt SLO**. Đây là baseline; giới hạn thật của hệ thống sẽ được tìm ở Stress.

## 8. Những điều cần quan sát khi chạy

- **Dòng `summary +` của JMeter** (mỗi 30 giây): số request, thời gian trung bình, `Err`, `Active` (số VU đang chạy).
- **`node.exe` (backend):** CPU thường chỉ khoảng 8% trên máy này vì Node chạy JavaScript trên một luồng (1/12 luồng của CPU). Theo dõi xem **bộ nhớ có tăng dần không**, vì giỏ hàng lưu trong RAM và không bao giờ được xóa.
- **`java.exe` (JMeter):** để biết bộ sinh tải tranh CPU với backend đến mức nào.
