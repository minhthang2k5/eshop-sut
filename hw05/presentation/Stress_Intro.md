# Giới thiệu bài Stress test — WF3 (giỏ hàng + mã giảm giá)

> Tài liệu để **trình bày trước khi chạy**. Sinh viên: Trịnh Hồ Minh Thắng · MSSV 23120354 · nhóm 4 · máy `LAPTOP-M79V9ABJ`
> Test plan: `hw05/test-plans/23120354_Stress_20261201.jmx` · Công cụ: JMeter 5.6.3 (non-GUI) · SUT: backend EShop (Node.js + Express + SQLite, cổng 3000)

## 1. Mục tiêu của Stress test

Theo slide môn học: **Stress test = đẩy hệ thống vượt quá mức bình thường cho tới khi nó hỏng, để biết trần của nó ở đâu và nó hỏng theo cách nào** (slide 12).

| Câu hỏi | Cách trả lời trong bài này |
|---|---|
| **Trần ở đâu?** (điểm "knee": thời gian phản hồi tăng vọt, lỗi bắt đầu xuất hiện, throughput ngừng tăng) | Tăng tải theo bậc 100 → 200 → 400 → 600 → 800 VU và xem số liệu theo từng mức tải |
| **Hỏng thế nào?** (từ chối nhẹ nhàng bằng 429/503 hay timeout, treo, sập hẳn) | Quan sát loại lỗi và `node.exe` có sập không |
| **Có hồi phục không?** | Sau đỉnh, hạ về 100 VU và giữ 2 phút để xem p95 và lỗi có trở lại mức bình thường |

Khác với Load: **Stress không có SLO cứng để "đạt hay không"**; kết quả là các con số về giới hạn (knee, kiểu hỏng, thời gian hồi phục). Một bài Load đạt không nói gì về vùng rìa này (slide 12: "a passing load test says nothing about the edge").

## 2. Luồng của một người dùng (giống bài Load)

Stress dùng **đúng luồng WF3 như Load**, chỉ đổi hình dạng tải (slide 7: *"one engine, many tests"*). Màu: 🟦 Auth-heavy · 🟩 Read-heavy · 🟧 Transactional.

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

Vì sao chọn luồng này để stress: các bước **ghi** (checkout, coupon-usage, đăng nhập sai) cùng tranh một kết nối SQLite duy nhất, nên đây là chỗ dễ nghẽn nhất khi tải tăng. Giỏ hàng lưu trong RAM của process nên Stress cũng làm bộ nhớ phình nhanh hơn Load.

## 3. Hình dạng tải

```mermaid
gantt
    title Stress test — tổng khoảng 13 phút (sau ~30 giây setUp)
    dateFormat  mm:ss
    axisFormat  %M:%S
    section Chuẩn bị
    setUp đăng ký 10.300 tài khoản (không tính vào số liệu) :done, 00:00, 30s
    section Leo thang (không có chặng giữ an toàn)
    Bậc 1 — 0 → 100 VU (mức kỳ vọng)     :active, 00:30, 120s
    Bậc 2 — 100 → 200 VU                  :active, 02:30, 120s
    Bậc 3 — 200 → 400 VU                  :active, 04:30, 120s
    Bậc 4 — 400 → 600 VU                  :crit, 06:30, 120s
    Bậc 5 — 600 → 800 VU (gấp 8 lần)      :crit, 08:30, 120s
    section Hồi phục
    Hạ nhanh 800 → 100 VU                 :active, 10:30, 30s
    Giữ 100 VU để đo hồi phục             :done, 11:00, 120s
    Hạ về 0                               :active, 13:00, 30s
```

| Chặng | Thời gian | Số VU | Mục đích |
|---|---|---|---|
| Leo thang | 5 × 2 phút | 0 → 100 → 200 → 400 → 600 → 800 | Tăng liên tục vượt mức kỳ vọng, không giữ lại để "nghỉ"; tìm knee |
| Hạ nhanh | 30 giây | 800 → 100 | Giảm về mức bình thường |
| **Hồi phục** | **2 phút** | **100** | **Xem hệ thống có trở lại như baseline Load không** |
| Hạ về 0 | 30 giây | 100 → 0 | Kết thúc |

> JMeter không có sẵn đường cong tải kiểu này; mình xấp xỉ bằng **24 nhóm luồng** xuất phát và dừng ở các thời điểm khác nhau. Đỉnh vẫn là đúng **800 VU**.

## 4. Thông số của bài Stress

| Thông số | Giá trị | Lý do |
|---|---|---|
| Đỉnh | **800 VU** (gấp 8 lần mức kỳ vọng 100) | Vượt xa mức bình thường để có cơ hội thấy hỏng. **Là con số tạm thời**: nếu chưa gãy ở 800 thì chạy lại với bậc cao hơn hoặc giảm think-time |
| Mỗi bậc | 2 phút | Đủ lâu để có số liệu ổn định ở mỗi mức |
| Think-time | **1–3 giây** (giữ nguyên như Load) | Giữ nguyên để so sánh công bằng với baseline |
| Đăng nhập sai | 5% số vòng, tài khoản riêng | Giống Load |
| Dữ liệu | 10.000 user mua hàng + 300 tài khoản đăng nhập sai | Stress chạy khoảng 10.000 vòng, nên cần pool lớn để mỗi user dùng mã giảm giá khoảng 1 lần |
| Listener | **Summary Report** | Mỗi kịch bản một loại listener khác nhau (Load: Aggregate Report, Spike: View Results Tree) |
| Bộ nhớ JMeter | **tăng lên 3 GB** (`HEAP`) | JMeter dùng khoảng 900 MB chỉ ở 100 VU; 800 VU với mặc định 1 GB có thể báo `OutOfMemoryError` |

### Tại sao không có SLO cứng
Stress đo **giới hạn**, không đo "đạt hay không". Mình theo dõi các dấu hiệu sau:

| Dấu hiệu | Ý nghĩa |
|---|---|
| p95 tăng vọt (gấp đôi so với mức nền) | Hệ thống bắt đầu quá tải |
| Tỉ lệ lỗi vượt 1% | Bắt đầu từ chối hoặc timeout |
| Throughput ngừng tăng dù thêm VU | Đã chạm trần công suất |
| Mã lỗi: 429/503 (từ chối nhẹ nhàng) hay timeout/treo/sập | **Kiểu hỏng** |

## 5. Ước tính trước khi chạy (chưa đo)

| Đại lượng | Ước tính |
|---|---|
| Throughput nếu không có nghẽn ở 800 VU | khoảng 400 req/giây (mỗi VU ≈ 0,5 req/giây) |
| Số vòng mua hàng cả lần chạy | khoảng 10.000 |
| Tổng số request | khoảng 110.000 – 120.000 |
| Dung lượng `.jtl` | khoảng 13 – 14 MB (sát giới hạn 20 MB của Moodle; nếu vượt thì nén split-zip, **không cắt dòng**) |

Kỳ vọng thật thà: với think-time 1–3 giây, 800 VU chỉ tạo khoảng 400 req/giây, nên **có thể chưa gãy**. Nếu vậy, kết quả vẫn có giá trị ("trần cao hơn 800 VU") và mình sẽ chạy lại với tải mạnh hơn.

## 6. Cách đo và những điều cần quan sát

| Việc | Cách làm |
|---|---|
| Chạy JMeter | **Non-GUI**, backend khởi động lại để DB sạch (như Load) |
| Theo dõi tài nguyên | Task Manager (tab Details) + file CPU/RAM ghi mỗi giây của `node.exe` và `java.exe` |

Khi chạy, nhìn các dòng `summary +` của JMeter (mỗi 30 giây): **`Active`**, **`Avg`**, **`Err`**. Mỗi khi sang bậc mới thì nhận xét:

- **`node.exe` (backend):** CPU có tăng theo tải không? Có chạm trần (gần 1 nhân hoặc hơn) không? Bộ nhớ tăng nhanh ra sao?
- **`java.exe` (JMeter):** bộ sinh tải có đang quá tải không? Nếu JMeter chậm trước backend thì số đo sẽ lệch (JMeter và backend chạy chung một máy).
- **Lỗi:** khi `Err` xuất hiện, ghi lại tại bao nhiêu VU và loại lỗi.
- **Hạ tải:** khi giảm về 100 VU, p95 và lỗi có về mức nền không (hồi phục).

## 7. Sau khi chạy xong

- **Số liệu:** bảng theo bậc tải (response time theo concurrency), điểm knee, thời gian hồi phục, tài nguyên — do script tính từ `.jtl`.
- **Reset khóa tài khoản** (đề yêu cầu cho Stress/Spike): chạy `sut_state.js status` → `reset-lockout` → `status`, chụp ảnh từng bước.
- Mở **Summary Report** trong JMeter GUI và nạp file `.jtl` để chụp ảnh cùng Task Manager. Lưu ý: dòng **TOTAL** trong GUI cộng cả các mẫu setUp, nên khác với bảng phân tích (đã loại setUp).
