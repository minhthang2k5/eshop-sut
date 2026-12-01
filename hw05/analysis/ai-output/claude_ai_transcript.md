# Bản ghi nguyên văn — AI phân tích 4 file `.jtl` (Task 2)

| Mục | Giá trị |
|---|---|
| Công cụ AI | Claude.ai (web, có chạy code: các lượt ghi "Ran 2 commands") — **không phải** Claude Code. Trang chia sẻ không hiển thị tên model. |
| Ngày | 2026-12-02 (trang chia sẻ chỉ hiện giờ tương đối như "13 minutes ago", không có giờ tuyệt đối) |
| Liên kết chia sẻ | https://claude.ai/share/2207f40b-4d7e-4963-9ca4-a686887a2f07 |
| File đã tải lên | 4 file thô `hw05/results/jtl/23120354_{Load,Stress,Spike,Soak}_20261201.jtl` (trang chia sẻ ghi "Files hidden when shared") |
| Prompt | Đúng bộ prompt trong [`../AI_Analysis_Package.md`](../AI_Analysis_Package.md), gửi lần lượt Bước 0 → 6 trong cùng một cuộc trò chuyện, không sửa. AI **không** được xem `ground_truth.md`, báo cáo phân tích hay HTML của JMeter. |
| Cách lấy bản ghi | Bước 0–5: sao nguyên văn từ trang chia sẻ (đọc bằng trình duyệt ngày 2026-12-02). Bước 6: ảnh chụp chia sẻ dừng ngay sau prompt nên câu trả lời do sinh viên dán lại từ cuộc trò chuyện. Phần "Ran N commands" là các lệnh code mà trang chia sẻ không hiển thị nội dung. |

---

## Bước 0 — Bối cảnh

### Prompt
Tôi vừa chạy kiểm thử hiệu năng một ứng dụng thương mại điện tử (backend Node.js + Express + SQLite, chạy trên một laptop Windows 11, 6 nhân / 12 luồng, 16 GB RAM; công cụ tạo tải JMeter chạy cùng máy). Mỗi virtual user lặp lại một luồng mua hàng: đăng nhập, tìm kiếm sản phẩm, xem chi tiết 2 sản phẩm, thêm 2 sản phẩm vào giỏ, xem giỏ, áp mã giảm giá, thanh toán, xem lịch sử đơn (có think-time ngẫu nhiên 1–3 giây giữa các bước).

Tôi đính kèm 4 file .jtl thô (CSV, mỗi dòng là một request) của 4 lần chạy JMeter:
- Load: tăng 0 → 100 VU trong 2 phút, giữ 5 phút, giảm về 0 trong 2 phút.
- Stress: tăng dần 0 → 100 → 400 → 800 → 1200 → 1600 → 2200 VU (mỗi bậc 1 phút), hạ về 100 VU, giữ 1 phút rồi về 0.
- Spike: nền 50 VU trong 1 phút, nhảy lên 2000 VU trong 10 giây, giữ 1 phút, rơi về 50 VU và giữ 2 phút.
- Soak: tăng 0 → 1000 VU trong 1 phút, giữ 12 phút, giảm về 0 trong 1 phút.

Hãy đọc kỹ các file và xác nhận bạn đã đọc được cả 4 (cho biết số dòng và các cột của từng file). Chưa phân tích gì thêm.

### Output của AI
Mình đã đọc được cả 4 file. File nào cũng là CSV hợp lệ, có 15 cột và không có dòng nào bị lệch số cột.

| File | Dung lượng | Số dòng dữ liệu (request) | Tổng dòng kể cả header |
|---|---|---|---|
| Load | 4,0 MB | 31.192 | 31.193 |
| Stress | 28,0 MB | 199.342 | 199.343 |
| Spike | 11,7 MB | 83.772 | 83.773 |
| Soak | 59,7 MB | 430.166 | 430.167 |

Với file Soak, lệnh wc -l đếm ra 430.168 dòng vật lý, nhiều hơn 1 so với số trên. Lý do là có một trường đặt trong ngoặc kép chứa ký tự xuống dòng, nhiều khả năng là failureMessage. Đọc theo chuẩn CSV thì file vẫn đúng 430.166 bản ghi.

Các cột (giống nhau ở cả 4 file, theo đúng thứ tự):
timeStamp, elapsed, label, responseCode, responseMessage, threadName, success, failureMessage, bytes, sentBytes, grpThreads, allThreads, Latency, IdleTime, Connect

Mình để ý thêm vài điểm về cấu trúc, chưa phân tích gì:

- Mỗi file đều có các request SETUP register shopper và SETUP register lockout account. Đây là phần đăng ký tài khoản trước khi chạy, lấy dữ liệu từ các file users*.csv và lockout_users*.csv, với số dòng khác nhau tùy từng lần chạy.
- label của các bước trong luồng mua hàng được đánh số, ví dụ 06 Add to cart A, 09 Apply coupon, 12 My orders.
- threadName cho biết mỗi lần chạy chia VU thành nhiều thread group dạng "WF3 cart + coupon batch NN…", kèm số VU, thời điểm bắt đầu, thời gian ramp và thời điểm dừng.

Bạn muốn mình phân tích tiếp phần nào thì cứ nói.

---

## Bước 1 — Load

### Prompt
Phân tích kết quả kịch bản Load: số mẫu, tỉ lệ lỗi, thời gian phản hồi (trung bình, p50, p90, p95, p99, max), throughput. Nêu từng con số bạn tính được và cách tính. Sau đó đánh giá hệ thống có đáp ứng tốt ở mức tải này không.

### Output của AI
Lưu ý trước khi đọc số liệu: file Load có 31.192 dòng, trong đó 10.300 dòng là SETUP register …. Đây là bước đăng ký sẵn 10.000 tài khoản shopper và 300 tài khoản lockout, chạy dồn trong khoảng 15,6 giây trước khi luồng mua hàng bắt đầu. Các request này không thuộc kịch bản tải, nên mình loại chúng ra và chỉ phân tích 20.892 request của luồng mua hàng. Số liệu gộp cả setup để ở cuối bài cho bạn đối chiếu.

**1. Số mẫu**
- 20.892 request (đếm các dòng có label không bắt đầu bằng SETUP), do 100 thread riêng biệt tạo ra, khớp với 100 VU.
- Số mẫu của từng bước nằm trong khoảng 1.877–1.971. Bước sau ít hơn bước trước một chút vì khi giai đoạn ramp-down kết thúc, một số VU đang dở vòng lặp.
- Có hai bước không chạy ở mọi vòng lặp: 02 Login wrong password (5%) có 99 mẫu, đúng như tên gọi là khoảng 5%; 11 Coupon usage có 1.512 mẫu, chỉ được gọi khi áp mã giảm giá thành công.

**2. Tỉ lệ lỗi**
- Theo cờ success của JMeter: 0 / 20.892 = 0,00%. Cột failureMessage trống ở mọi dòng.
- Tuy vậy, có 475 response không phải 2xx (2,27%), và tất cả đều là case âm có chủ đích nên assertion vẫn tính là đạt:
  - 02 Login wrong password → 401 Unauthorized (99/99 mẫu): đúng như mong đợi.
  - 09 Apply coupon → 400 Bad Request (187) và 404 Not Found (189), tổng 376/1.904 = 19,7%. Nhiều khả năng test plan cố ý dùng một phần mã giảm giá sai hoặc không tồn tại. Bạn nên kiểm tra lại test plan để chắc assertion đang chấp nhận 400/404 có chủ đích, chứ không phải lỗi bị bỏ qua.
- Kết luận: không có lỗi ngoài dự kiến. Không có 5xx, timeout hay lỗi kết nối nào.

**3. Thời gian phản hồi (cột elapsed, đơn vị ms)**

| Chỉ số | Giá trị | Cách tính |
|---|---|---|
| Trung bình | 1,85 ms | tổng elapsed / 20.892 |
| p50 | 2 ms | phân vị 50% của elapsed |
| p90 | 3 ms | phân vị 90% |
| p95 | 4 ms | phân vị 95% |
| p99 | 6 ms | phân vị 99% |
| Max | 125 ms | giá trị lớn nhất (bước 10 Checkout) |
| Min / độ lệch chuẩn | 0 ms / 1,86 ms | |

Mình tính phân vị theo hai cách, nearest-rank (giống cách JMeter báo cáo) và nội suy tuyến tính, và cả hai cho cùng kết quả. Cột Latency có trung bình 1,84 ms, gần bằng elapsed, nghĩa là gần như toàn bộ thời gian là chờ server xử lý chứ không phải truyền dữ liệu. Connect trung bình 0,03 ms do kết nối được dùng lại (keep-alive).

Theo từng bước:

| Bước | n | Mean | p95 | p99 | Max |
|---|---|---|---|---|---|
| 01 Login | 1.971 | 2,1 | 3 | 5 | 113 |
| 03 Search | 1.965 | 1,4 | 2 | 4 | 87 |
| 04/05 Product detail | ~1.950 | 1,4 | 2 | 3–4 | 72 / 12 |
| 06/07 Add to cart | ~1.930 | 1,2 | 2 | 3 | 4–6 |
| 08 Read cart | 1.916 | 1,0 | 2 | 3 | 5 |
| 09 Apply coupon | 1.904 | 1,9 | 3 | 5 | 16 |
| 10 Checkout | 1.897 | 3,8 | 6 | 7 | 125 |
| 11 Coupon usage | 1.512 | 3,6 | 6 | 6,9 | 13 |
| 12 My orders | 1.877 | 1,7 | 3 | 4 | 6 |

Hai bước chậm nhất là Checkout và Coupon usage. Điều này hợp lý vì đây là hai thao tác ghi vào SQLite (tạo đơn, ghi lượt dùng mã), nhưng chúng vẫn chỉ mất vài ms. Các giá trị max 72–125 ms đều rơi vào khoảng giây 60–90, tức lúc đang ramp-up. Đó là hiệu ứng khởi động (JIT của V8, cache của SQLite còn lạnh), không lặp lại khi hệ thống đã ổn định.

**4. Throughput**
- Toàn bài: 20.892 / 531,7 s = 39,3 request/s. Thời lượng tính từ timeStamp nhỏ nhất đến timeStamp + elapsed lớn nhất của luồng chính, khớp với kịch bản 2 + 5 + 2 phút = 540 s. Con số này thấp vì bị kéo xuống bởi hai giai đoạn ramp.
- Giai đoạn giữ 100 VU (giây 120–420): 14.996 / 300 s ≈ 50,0 request/s. Trong giai đoạn này mean là 1,85 ms, p95 4 ms, p99 6 ms và max chỉ 13 ms. Throughput đếm theo khung 30 giây dao động 49,3–50,6 req/s, rất phẳng.
- Đỉnh theo từng giây: 63 req/s.

Con số 50 req/s đúng bằng mức lý thuyết suy ra từ định luật Little: N = X × (R + Z). Ở đây N = 100 VU, R ≈ 0,002 s là thời gian phản hồi, Z ≈ 2 s là think-time trung bình (ngẫu nhiên 1–3 s). Suy ra X ≈ 100 / 2,002 ≈ 50 req/s. Nghĩa là throughput đang bị giới hạn bởi think-time chứ không phải bởi server: server trả lời nhanh tới mức gần như không ảnh hưởng đến nhịp của các VU.

**5. Đánh giá**

Ở mức 100 VU, hệ thống đáp ứng rất tốt:
- Không có lỗi ngoài dự kiến. Mọi response khác 2xx đều là case âm có chủ đích.
- p99 chỉ 6 ms, thấp hơn rất xa các ngưỡng SLA thường dùng cho web (ví dụ p95 dưới 500 ms hay dưới 1 s).
- Thời gian phản hồi và throughput gần như không đổi trong suốt 5 phút giữ tải. Không thấy độ trễ tăng dần theo thời gian, cũng không có dấu hiệu nghẽn hay xếp hàng.
- Throughput bám sát mức lý thuyết theo định luật Little, cho thấy server còn rất nhiều dư địa.

Cần lưu ý khi đưa vào báo cáo:
- 100 VU với think-time 2 s chỉ tạo ra khoảng 50 req/s, một mức tải nhẹ, nên bài Load chưa nói gì về giới hạn chịu tải của hệ thống. Phần đó là việc của Stress và Spike.
- JMeter chạy cùng laptop với server, nên tài nguyên bị chia sẻ. File .jtl cũng không có số liệu CPU/RAM. Ở tải nhẹ như vậy thì ảnh hưởng không đáng kể, nhưng nên ghi rõ thành một giới hạn của môi trường test.
- Cần xác nhận rằng 400/404 ở bước Apply coupon là kịch bản cố ý (mã sai hoặc không tồn tại), không phải lỗi bị assertion che đi.

Số liệu nếu gộp cả 10.300 request SETUP (để đối chiếu): n = 31.192, lỗi 0%, mean 6,04 ms, p50 2, p90 16, p95 18, p99 22, max 125 ms, throughput 56,7 req/s. Các con số này bị méo do đợt đăng ký tài khoản dồn dập ở đầu bài nên không phản ánh tải thật.

---

## Bước 2 — Stress

### Prompt
Phân tích kết quả kịch bản Stress: tìm điểm knee (mức tải mà thời gian phản hồi hoặc lỗi bắt đầu xấu đi), mô tả hệ thống hỏng theo kiểu nào (từ chối bằng lỗi, treo, hay chậm dần), throughput tối đa đạt được và ở khoảng bao nhiêu VU, và hệ thống có hồi phục sau khi giảm tải không. Nêu rõ con số và cách tính.

### Output của AI
Mình đã phân tích file Stress. Kết luận chính: hệ thống không bị hỏng trong lần chạy này. Nó chỉ chậm dần khi vượt khoảng 1.900–2.000 VU và hồi phục gần như ngay lập tức khi tải giảm.

**0. Dữ liệu và cách tính**
File có 199.342 request. Mình loại 33.000 request SETUP (đăng ký 32.000 shopper và 1.000 tài khoản lockout), còn lại 166.342 request của luồng mua hàng, kéo dài 446,8 s.

Mỗi chỉ số được tính theo cửa sổ thời gian 10 s hoặc 30 s, đếm theo timeStamp tương đối so với request đầu tiên:
- Số VU: lấy từ cột allThreads, là số thread JMeter đang chạy tại thời điểm gửi request.
- Throughput: số request trong cửa sổ chia cho độ dài cửa sổ.
- Thời gian phản hồi: các phân vị của cột elapsed trong cửa sổ.

Kịch bản thực tế hơi khác mô tả. Test plan chạy bằng 30 batch thread khởi động so le. Theo allThreads, số VU đạt 108 / 417 / 810 / 1.215 / 1.626 ở các mốc 60 / 120 / 180 / 240 / 300 s, nghĩa là mỗi "bậc" là một đoạn ramp tuyến tính kéo dài 1 phút, không có đoạn giữ phẳng. VU đạt đỉnh 2.181 tại giây 356 (chưa chạm 2.200 vì batch cuối chưa ramp xong), sau đó rơi về 100 VU trong khoảng giây 357–373, giữ 100 VU đến khoảng giây 436, rồi về 0. Vì vậy điểm knee bên dưới được xác định trên một đường tăng tải liên tục.

**1. Diễn biến theo mức tải**

| Thời điểm (s) | VU (trung vị) | Throughput (req/s) | Mean | p50 | p95 | p99 | Max (ms) | Lỗi |
|---|---|---|---|---|---|---|---|---|
| 0–30 | 40 | 13 | 1,9 | 2 | 4 | 5 | 25 | 0 |
| 90–120 | 345 | 164 | 1,6 | 1 | 4 | 5 | 22 | 0 |
| 150–180 | 719 | 354 | 1,8 | 1 | 4 | 7 | 35 | 0 |
| 180–210 | 920 | 450 | 2,4 | 2 | 6 | 11 | 46 | 0 |
| 240–270 | ~1.310 | ~650 | 3,0–3,7 | 2 | 8–11 | 18–22 | 57 | 0 |
| 300–310 | 1.664 | 830 | 4,2 | 3 | 12 | 34 | 74 | 0 |
| 310–330 | ~1.820 | ~900 | 6,0 | 4 | 20–21 | 41–43 | 76 | 0 |
| 330–340 | 1.965 | 969 | 13,0 | 7 | 46 | 69 | 116 | 0 |
| 340–350 | 2.061 | 1.017 | 42,5 | 27 | 142 | 197 | 316 | 0 |
| 350–360 | 2.146 | 1.031 | 62,8 | 43 | 171 | 234 | 337 | 0 |
| 370–380 (vừa giảm tải) | 131 | 84 | 2,3 | 2 | 5 | 7 | 18 | 0 |
| 380–420 (giữ 100 VU) | 100 | ~50 | 2,0–2,1 | 2 | 4 | 6 | 9 | 0 |

Toàn bài (không tính setup): mean 10,0 ms, p50 3, p90 23, p95 49, p99 144, max 337 ms. Throughput trung bình 166.342 / 446,8 s = 372 req/s.

**2. Điểm knee**
- Đến khoảng 800 VU, thời gian phản hồi gần như không đổi so với bài Load: p95 4 ms, p99 5–7 ms.
- Từ khoảng 900 đến 1.800 VU, độ trễ tăng chậm và tuyến tính: p95 tăng từ 6 lên khoảng 20 ms, p99 từ 11 lên khoảng 43 ms. Đây là dấu hiệu bắt đầu có hàng đợi nhẹ, nhưng vẫn rất nhanh.
- Knee rõ rệt ở khoảng 1.900–2.000 VU, tương ứng khoảng 950–970 req/s. Trong 10 giây, khi VU tăng từ 1.868 lên 1.965 (+5%), độ trễ trung bình tăng gấp đôi (6,1 → 13,0 ms) và p95 từ 21 lên 46 ms. Mười giây tiếp theo (+5% VU nữa), mean tăng gấp 3,3 lần lên 42,5 ms và p95 lên 142 ms. Độ trễ tăng gần như theo hàm mũ trong khi tải chỉ tăng tuyến tính. Đây là đặc trưng của hàng đợi khi tài nguyên phục vụ tiến sát 100% công suất.

Về lỗi, không có knee nào: suốt bài có 0 request bị success = false, không có 5xx và không có timeout. Các mã không phải 2xx đều là case âm có chủ đích:
- 02 Login wrong password trả 401 (749 lần) và 403 (59 lần, có thể là cơ chế khóa tài khoản sau nhiều lần nhập sai).
- 09 Apply coupon trả 400 (1.487 lần) và 404 (1.489 lần).

Ở vùng đỉnh, bước chậm nhất là 09 Apply coupon (p95 240 ms, max 337 ms). Các bước Login, Search, Product detail, Checkout và My orders có p95 khoảng 150 ms. Riêng các bước liên quan đến giỏ hàng (Add to cart, Read cart) nhẹ hơn hẳn, p95 khoảng 62 ms.

Giả thuyết về nguyên nhân (chưa kiểm chứng): Node.js xử lý JavaScript trên một luồng (event loop), còn SQLite ghi tuần tự. Ở khoảng 1.000 req/s với vài ms xử lý mỗi request, một luồng CPU đã gần bão hòa, nên request bắt đầu xếp hàng. Muốn xác nhận cần có số liệu CPU của tiến trình node trong lúc chạy, mà file .jtl không có.

**3. Hệ thống hỏng theo kiểu nào**

Chậm dần (graceful degradation), không từ chối bằng lỗi và không treo.
- Không có request nào lỗi hay timeout. Max tuyệt đối chỉ 337 ms.
- Throughput vẫn tăng theo số VU đến tận đỉnh. Tỉ lệ request/s trên mỗi VU giữ ở 0,48–0,50 suốt bài, đúng bằng mức lý thuyết khoảng 1/(think-time 2 s + R) theo định luật Little. Nếu server bão hòa thật, tỉ lệ này phải giảm rõ (throughput đi ngang hoặc giảm trong khi VU vẫn tăng). Ở đây nó chỉ nhích từ 0,50 xuống 0,48 ở 20 giây cuối, vì R tăng từ 2 ms lên khoảng 60 ms.
- Nói cách khác, bài Stress này chưa đẩy được hệ thống tới điểm gãy. Ở 2.181 VU, hệ thống mới vừa qua knee về độ trễ, chưa chạm trần về throughput.

**4. Throughput tối đa**
- Khoảng 1.030 req/s trung bình trong 10 giây (cao nhất 1.037,7 req/s), ở khoảng 2.100–2.180 VU (giây 348–358, ngay trước khi giảm tải).
- Đỉnh 1 giây là 1.092 req/s tại giây 358, khi VU đạt 2.181.
- Tính theo cửa sổ 30 giây (giây 330–360): 1.005,6 req/s.
- Đây là throughput lớn nhất đo được, chưa phải năng lực tối đa của hệ thống, vì throughput vẫn còn tăng khi bài test dừng tăng tải.

**5. Khả năng hồi phục**

Hồi phục gần như tức thì và hoàn toàn.
- VU bắt đầu giảm tại giây 357. Ngay trong cửa sổ giây 370–380, khi VU còn khoảng 130, p95 đã về 5 ms.
- Trong giai đoạn giữ 100 VU (giây 380–420): mean 2,0–2,1 ms, p95 4 ms, p99 6 ms, max 9 ms, throughput khoảng 50 req/s. Các số này trùng khớp với bài Load ở cùng mức 100 VU (mean 1,85, p95 4, p99 6, khoảng 50 req/s).
- Không có lỗi tồn đọng và độ trễ không còn cao sau khi giảm tải, nên không thấy dấu hiệu rò rỉ tài nguyên hay hàng đợi bị kẹt. Tuy nhiên, giai đoạn hồi phục chỉ kéo dài khoảng 1 phút; muốn kết luận chắc về rò rỉ bộ nhớ thì cần xem bài Soak.

**6. Lưu ý khi viết báo cáo**
- Nên ghi là "không tìm thấy điểm gãy trong phạm vi đến 2.200 VU", với knee về độ trễ ở khoảng 1.900–2.000 VU (khoảng 950 req/s). Nếu muốn tìm điểm gãy thật, cần tăng lên khoảng 3.000–4.000 VU, hoặc giảm think-time, và giữ mỗi bậc phẳng ít nhất 1 phút để số liệu ổn định.
- JMeter với 2.200 thread chạy chung laptop với server, nên một phần độ trễ ở đỉnh có thể đến từ phía client tranh giành CPU. Đây là giới hạn của môi trường và nên được nêu rõ.
- Profile thực tế là ramp liên tục chứ không phải "bậc giữ 1 phút". Nên mô tả đúng như vậy trong báo cáo, hoặc sửa test plan nếu đề bài yêu cầu tăng theo bậc.

---

## Bước 3 — Spike

### Prompt
Phân tích kết quả kịch bản Spike: hệ thống phản ứng thế nào với cú tăng đột ngột (lỗi, thời gian phản hồi trong lúc nhảy và lúc giữ tải cao), và mất bao lâu để thời gian phản hồi trở về mức nền sau khi tải rơi xuống. Nêu rõ con số và cách tính.

### Output của AI
Kết luận chính: hệ thống chịu được cú spike từ 50 lên 2.000 VU mà không có lỗi nào. Độ trễ chỉ tăng lên vài chục ms, và trở về mức nền khoảng 5 giây sau khi tải bắt đầu rơi.

**0. Dữ liệu và cách tính**
File có 83.772 request. Mình loại 10.300 request SETUP, còn lại 73.472 request của luồng mua hàng, kéo dài 258,9 s.

Mình chia bài test thành các pha dựa vào cột allThreads (số VU đang chạy) theo từng giây, với mốc 0 là request đầu tiên. Profile thực tế khớp với mô tả:

| Pha | Khoảng thời gian | VU |
|---|---|---|
| Nền | 0–60 s | 50 |
| Nhảy | 60–69 s | 50 → 2.000. Test plan bật thêm một batch 195 VU mỗi giây, không có ramp. |
| Giữ | 69–128 s | 2.000 |
| Rơi | 128–139 s | 2.000 → 50 |
| Sau spike | 139–259 s | 50 |

Với mỗi pha, mình tính số request, throughput (số request / độ dài pha), các phân vị của elapsed, và số request có success = false. Để xem diễn biến chi tiết, mình còn tính lại các chỉ số này theo từng giây và theo cửa sổ trượt 5 giây.

**1. Kết quả theo pha**

| Pha | n | Throughput (req/s) | Mean | p50 | p90 | p95 | p99 | Max (ms) | Lỗi |
|---|---|---|---|---|---|---|---|---|---|
| Nền 50 VU | 1.501 | 25,0 | 1,89 | 1 | 3 | 4 | 6 | 72* | 0 |
| Nhảy (60–70 s) | 4.411 | 441 (tăng dần) | 3,05 | 2 | 6 | 9 | 19 | 47 | 0 |
| Giữ 2.000 VU (70–128 s) | 57.713 | 995 | 8,89 | 3 | 26 | 44 | 81 | 202 | 0 |
| Rơi (128–139 s) | 6.845 | 622 | 12,1 | 4 | 35 | 50 | 75 | 124 | 0 |
| Sau spike 50 VU | 3.002 | 25,0 | 1,72 | 1 | 3 | 4 | 5 | 11 | 0 |
| Toàn bài | 73.472 | 283,7 | 8,40 | 2 | 25 | 42 | 77 | 202 | 0 |

*Giá trị max 72 ms ở pha nền là một request đơn lẻ tại giây 1, khi hệ thống vừa khởi động (warm-up).

**2. Hệ thống phản ứng với cú nhảy thế nào**

Lỗi: không có. Có 0 request bị success = false, không có 5xx và không có timeout. Có 1.667 response không phải 2xx, nhưng tất cả đều là case âm có chủ đích, giống như ở bài Load và Stress:
- 02 Login wrong password trả 401 (334 lần) và 403 (42 lần).
- 09 Apply coupon trả 400 (649 lần) và 404 (642 lần).

Trong 10 giây nhảy tải, hệ thống gần như không bị ảnh hưởng:
- Độ trễ trung bình chỉ tăng từ 1,9 lên 3,1 ms, p95 từ 4 lên 9 ms. Giây tệ nhất trong pha này (giây 68) có p95 19,5 ms và max 43 ms.
- Throughput tăng theo VU, từ 105 lên 845 req/s qua từng giây, và chạm khoảng 1.000 req/s ngay khi đủ 2.000 VU. Server không bị "sốc" khi tải tăng đột ngột.

Trong lúc giữ 2.000 VU, hệ thống vẫn phục vụ tốt nhưng bắt đầu dao động:
- Throughput ổn định ở 995 req/s, đúng bằng mức lý thuyết 2.000 VU × 0,5 req/s. Server vẫn theo kịp tải.
- Độ trễ đi lên theo từng đợt sóng có chu kỳ khoảng 23 giây. Mình tìm ra chu kỳ này bằng cách tính tự tương quan của độ trễ trung bình theo từng giây; nó đạt đỉnh 0,82 ở độ trễ 23 giây. Đỉnh của các đợt sóng rơi vào khoảng giây 83–88, 104–108 và 126–127. Trong các giây xấu nhất, p95 đạt 84–130 ms và max 202 ms.
- Vì sao có sóng: mỗi batch 195 VU khởi động cùng lúc mà không có ramp, nên các VU trong batch đi qua luồng mua hàng gần như đồng bộ. Chu kỳ khoảng 23 giây khớp với độ dài một vòng lặp: khoảng 11–12 request, mỗi request cách nhau khoảng 2 giây think-time. Khi nhiều VU cùng rơi vào các bước nặng, độ trễ tăng vọt. Ở các đỉnh sóng, bước chậm nhất là 09 Apply coupon (p95 163 ms, max 202 ms); Checkout, Coupon usage và Login có p95 khoảng 100 ms. Ngược lại, trong những giây đầu của pha giữ tải, khi phần lớn VU đang ở các bước đọc như Product detail và Add to cart, p95 chỉ khoảng 8 ms.
- Biên độ sóng tăng dần: p95 ở đỉnh tăng từ khoảng 54 ms lên khoảng 84 ms rồi khoảng 130 ms. Pha giữ tải chỉ kéo dài 1 phút nên chưa thể kết luận đây là xu hướng xấu dần. Dù vậy, đây là dấu hiệu đáng ghi nhận, vì nó phù hợp với kết quả bài Stress (knee ở khoảng 1.900–2.000 VU, tương ứng khoảng 950 req/s). Spike 2.000 VU đang đặt hệ thống đúng vào vùng knee.

**3. Thời gian hồi phục**

Mức nền được lấy từ pha 0–60 s: mean 1,89 ms, p95 4 ms. Hồi phục được tính là thời điểm đầu tiên mà p95 trong cửa sổ 5 giây quay về ≤ 4 ms và giữ ở mức đó từ đó trở đi.

| Cửa sổ 5 s bắt đầu tại | VU | Mean | p95 | Max |
|---|---|---|---|---|
| 127 s | 2.000 | 30,4 | 90 | 202 |
| 128 s (bắt đầu rơi) | 1.996 | 17,7 | 57 | 124 |
| 130 s | 1.795 | 7,8 | 31 | 75 |
| 132 s | 1.398 | 1,8 | 5 | 27 |
| 133 s | 1.202 | 1,3 | 4 | 7 |
| 139 s (về 50 VU) | 53 | 1,5 | 4 | 6 |

- Độ trễ trở về mức nền khoảng 5 giây sau khi tải bắt đầu rơi (từ giây 128 đến 133). Lúc đó số VU vẫn còn khoảng 1.200, tức hệ thống hồi phục ngay khi tải xuống dưới vùng knee, không cần đợi tải về hẳn 50 VU.
- Tính từ lúc tải về đủ 50 VU (giây 139), thời gian hồi phục bằng 0: ngay giây đầu tiên đã ở mức nền.
- Trong 2 phút sau spike, các chỉ số gần như trùng khớp với pha nền: mean 1,72 / p95 4 / p99 5 / max 11 ms, so với 1,89 / 4 / 6 ms ở pha nền, và throughput đều là 25 req/s. 30 giây đầu và 90 giây sau đó cũng không khác nhau. Không thấy độ trễ còn đọng lại, lỗi trễ, hay dấu hiệu tài nguyên bị giữ lại sau spike.

**4. Đánh giá**
- Chịu spike tốt: cú tăng gấp 40 lần trong 10 giây không gây ra lỗi nào. Độ trễ xấu nhất vẫn dưới 210 ms, p95 của toàn pha giữ tải là 44 ms, và hệ thống hồi phục trong khoảng 5 giây.
- Điểm cần lưu ý: ở 2.000 VU, hệ thống đang ở vùng knee. Độ trễ dao động theo sóng và đỉnh sóng có xu hướng cao dần. Nếu spike lớn hơn hoặc kéo dài hơn, độ trễ nhiều khả năng sẽ tăng mạnh. Bước Apply coupon là điểm nghẽn rõ nhất cả ở bài này lẫn bài Stress.
- Giới hạn của môi trường: JMeter chạy chung máy với server, và các batch khởi động đồng bộ (không ramp) tạo ra sóng tải nhân tạo, nặng hơn so với người dùng thật vốn đến rải rác. Khi viết báo cáo, nên nêu rõ hai điểm này.

---

## Bước 4 — Soak

### Prompt
Phân tích kết quả kịch bản Soak: trong 12 phút giữ tải, thời gian phản hồi và throughput có ổn định không, có dấu hiệu suy giảm dần hoặc rò rỉ bộ nhớ không? Ngưỡng chịu tải bền vững của hệ thống là bao nhiêu? Nêu rõ con số và cách tính.

### Output của AI
Kết luận chính: ở 1.000 VU, throughput ổn định tuyệt đối nhưng thời gian phản hồi xấu dần đều và nhanh dần theo thời gian. Sau khi giảm tải, độ trễ không về lại mức ban đầu, nên đây là dấu hiệu suy giảm do trạng thái tích lũy bên trong hệ thống, phù hợp với rò rỉ bộ nhớ hoặc dữ liệu phình ra. Dù vậy, file .jtl không có số liệu bộ nhớ nên chưa thể khẳng định là rò rỉ.

**0. Dữ liệu và cách tính**
File có 430.166 request. Mình loại 41.000 request SETUP (40.000 shopper và 1.000 tài khoản lockout), còn lại 389.166 request của luồng mua hàng, kéo dài 836,9 s.

Theo cột allThreads, số VU giữ ở 1.000 từ giây 57 đến giây 778, đúng 12 phút. Mình phân tích pha giữ tải theo từng phút (phút 1 đến 12, tức giây 60–780). Các chỉ số tính giống những bài trước: throughput là số request chia cho 60 s; mean và các phân vị lấy từ cột elapsed; lỗi là số dòng có success = false.

Để đo xu hướng, mình chạy hồi quy tuyến tính của độ trễ trung bình (và p95) theo thời gian, dùng dữ liệu gộp theo cửa sổ 10 giây trong suốt pha giữ tải.

**1. Diễn biến trong 12 phút giữ tải**

| Phút | Throughput (req/s) | Mean | p50 | p90 | p95 | p99 | Max (ms) | Lỗi |
|---|---|---|---|---|---|---|---|---|
| 1 | 499,3 | 1,94 | 1 | 4 | 5 | 9 | 37 | 0 |
| 2 | 498,9 | 2,05 | 1 | 4 | 5 | 10 | 33 | 0 |
| 3 | 500,2 | 1,76 | 1 | 3 | 4 | 7 | 40 | 0 |
| 4 | 500,3 | 1,93 | 2 | 4 | 5 | 8 | 32 | 0 |
| 5 | 499,8 | 2,42 | 2 | 5 | 7 | 11 | 61 | 0 |
| 6 | 499,8 | 2,55 | 2 | 5 | 7 | 12 | 44 | 0 |
| 7 | 500,1 | 2,72 | 2 | 6 | 8 | 14 | 40 | 0 |
| 8 | 499,2 | 3,02 | 2 | 7 | 9 | 16 | 42 | 0 |
| 9 | 499,7 | 3,84 | 3 | 9 | 11 | 19 | 55 | 0 |
| 10 | 498,8 | 4,26 | 3 | 10 | 13 | 21 | 66 | 0 |
| 11 | 499,8 | 6,89 | 4 | 14 | 19 | 48 | 324 | 0 |
| 12 | 498,6 | 6,20 | 4 | 15 | 20 | 31 | 77 | 1 |

Gộp toàn bộ pha giữ tải (giây 57–778): 360.185 request, throughput 499,6 req/s, mean 3,29 ms, p50 2, p90 7, p95 10, p99 20, max 324 ms.

*Throughput: ổn định hoàn toàn*
- Tính theo từng phút, throughput dao động 498,6–500,3 req/s. Tính theo cửa sổ 10 giây, nó nằm trong khoảng 494,6–503,7 req/s, với hệ số biến thiên chỉ 0,41%.
- Con số này đúng bằng mức lý thuyết 1.000 VU × 0,5 req/s. Hệ số góc khi hồi quy throughput theo thời gian là −0,73 req/s mỗi phút, không đáng kể.
- Server luôn theo kịp tải. Phần độ trễ tăng thêm chỉ vài ms, quá nhỏ so với think-time 2 giây nên không làm giảm throughput.

*Thời gian phản hồi: tăng dần và tăng nhanh dần*
- Từ phút 1 đến phút 12, mean tăng 3,2 lần (1,94 → 6,20 ms), p95 tăng 4 lần (5 → 20 ms), p99 tăng 3,4 lần (9 → 31 ms), trong khi tải không đổi.
- Hồi quy tuyến tính cho thấy mean tăng +0,42 ms mỗi phút (r = 0,79) và p95 tăng +1,38 ms mỗi phút (r = 0,85). Hệ số tương quan cao, nghĩa là đây là một xu hướng tăng thật chứ không phải dao động ngẫu nhiên.
- Tốc độ tăng ngày càng nhanh. Trong 6 phút đầu, mean chỉ tăng +0,13 ms mỗi phút; trong 6 phút sau, nó tăng +0,84 ms mỗi phút, tức nhanh hơn khoảng 6,5 lần.
- Mọi bước đều chậm đi, kể cả các bước chỉ đọc dữ liệu không đổi. So sánh mean giữa phút 1 và phút 12:

| Bước | Phút 1 → phút 12 (ms) | Tăng |
|---|---|---|
| 01 Login | 2,28 → 10,34 | ×4,5 |
| 12 My orders | 1,99 → 9,34 | ×4,7 |
| 09 Apply coupon | 2,38 → 9,62 | ×4,0 |
| 03 Search / 04–05 Product detail | ~1,7 → ~6,1 | ×3,6–3,8 |
| 10 Checkout / 11 Coupon usage | ~3,6 → ~7,6 | ×2,1 |
| 06–08 Add to cart / Read cart | ~0,9 → ~1,9 | ×2,0 |

Kích thước response (bytes) gần như không đổi suốt bài. Ví dụ, My orders chỉ tăng từ 436 lên 438 byte. Vậy độ trễ tăng không phải vì server trả về nhiều dữ liệu hơn.

*Các lần "đứng hình" toàn hệ thống*
- Ở giây khoảng 697 và khoảng 702,5 (phút 11), có hàng trăm request thuộc mọi bước cùng bị trễ 100–324 ms trong cùng một khoảnh khắc, rồi lần lượt được trả về. Max 324 ms của cả bài nằm ở đây.
- Kiểu trễ đồng loạt như vậy cho thấy toàn bộ tiến trình bị dừng trong khoảng 0,2–0,3 giây. Hai nguyên nhân hay gặp nhất là V8 garbage collector dọn heap lớn (stop-the-world GC) và SQLite checkpoint file WAL. Trước phút 11 không xảy ra hiện tượng này.

**2. Có suy giảm hoặc rò rỉ bộ nhớ không?**

Có dấu hiệu suy giảm rõ ràng, và có ba bằng chứng cho thấy nó do trạng thái tích lũy bên trong hệ thống chứ không do mức tải:

1. Tải không đổi nhưng độ trễ tăng đơn điệu và tăng nhanh dần, như đã phân tích ở trên.
2. Có hiện tượng trễ pha (hysteresis) khi so sánh cùng mức VU lúc tăng tải và lúc giảm tải:

| Mức VU | Lúc tăng (phút 0): mean / p95 | Lúc giảm (sau 12 phút): mean / p95 |
|---|---|---|
| 100–300 | 1,45 / 3 | 2,83 / 8 |
| 300–500 | 1,66 / 4 | 3,32 / 9 |
| 500–700 | 1,68 / 4 | 4,49 / 14 |
| 700–900 | 1,63 / 4 | 5,20 / 16 |

Cùng số VU nhưng lúc giảm tải chậm hơn 2–3 lần so với lúc tăng tải. Điều này ngược hẳn với bài Stress và Spike, nơi hệ thống về mức nền ngay khi tải giảm. Nếu chỉ do tải thì độ trễ phải về lại như cũ.

3. Các lần đứng hình xuất hiện muộn ở phút 11, đúng kiểu GC phải dọn một heap ngày càng lớn.

Mình không khẳng định được đó là rò rỉ bộ nhớ, vì file .jtl không ghi RAM hay CPU. Có hai giả thuyết đều khớp với dữ liệu, và có thể cả hai cùng xảy ra:

- Heap Node.js phình ra, ví dụ do session hoặc token lưu trong bộ nhớ, cache không giới hạn, hoặc listener không được giải phóng. Bước Login tăng mạnh nhất (×4,5), và sau 12 phút đã có khoảng 36.000 lượt đăng nhập. Ngoài ra, việc bước Search và Product detail, vốn chỉ đọc dữ liệu tĩnh, cũng chậm đi cho thấy toàn bộ tiến trình đang chậm chung, phù hợp với áp lực GC.
- Dữ liệu SQLite tăng lên: khoảng 35.600 đơn hàng mới, hàng chục nghìn lượt ghi cart và coupon, cộng với file WAL lớn dần. Nếu thiếu index, các truy vấn như My orders hay Apply coupon sẽ phải quét nhiều dòng hơn theo thời gian.

Để phân biệt hai giả thuyết, bạn có thể chạy lại Soak và ghi thêm process.memoryUsage().heapUsed của node (hoặc theo dõi RAM của tiến trình trong Task Manager hay perfmon) cùng kích thước file .db và .db-wal mỗi phút. Thử thêm hai cách: khởi động lại server nhưng giữ nguyên database, rồi chạy tiếp xem độ trễ có về mức ban đầu không. Nếu có, nguyên nhân là heap hoặc rò rỉ bộ nhớ. Nếu không, nguyên nhân là dữ liệu hoặc index.

Về lỗi: chỉ có 1 trên 389.166 request bị lỗi (0,00026%), ở bước 06 Add to cart A tại phút 12, với thông báo java.net.BindException: Address already in use: connect. Đây là lỗi phía máy tạo tải: Windows hết cổng tạm (ephemeral port) để JMeter mở kết nối mới. Server không trả lỗi. Đây là một hiện tượng khác của việc chạy lâu, và một lần nữa liên quan đến việc JMeter và server dùng chung máy. Ngoài ra không có 5xx hay timeout. Các mã 401/403/400/404 đều là case âm có chủ đích, như ở các bài trước.

**3. Ngưỡng chịu tải bền vững**

Tổng hợp từ cả 4 bài:

| Bài | Mức tải | Kết quả |
|---|---|---|
| Load | 100 VU, khoảng 50 req/s | p95 4 ms, ổn định |
| Soak | 1.000 VU, khoảng 500 req/s, 12 phút | 0 lỗi phía server, p95 tăng 5 → 20 ms |
| Stress | knee ở khoảng 1.900–2.000 VU, khoảng 950 req/s | độ trễ tăng gần như hàm mũ khi vượt knee |
| Spike | 2.000 VU trong 1 phút | chịu được nhưng ở vùng knee, độ trễ dao động |

Ngưỡng bền vững đã được chứng minh: khoảng 1.000 VU, tương đương khoảng 500 req/s (với luồng mua hàng này và think-time 1–3 s), trong 12 phút. Mức này bằng khoảng 50% knee của bài Stress, tức vẫn còn dư địa gấp đôi cho các đợt tăng ngắn hạn.

Lưu ý quan trọng: "bền vững" ở đây chỉ đúng trong 12 phút. Nếu ngoại suy tuyến tính, với p95 tăng 1,38 ms mỗi phút thì p95 sẽ chạm 100 ms sau khoảng 70 phút giữ tải. Nhưng xu hướng thực tế đang tăng nhanh dần, nên con số thật có thể đến sớm hơn. Các lần đứng hình do GC hoặc checkpoint cũng có thể dày và dài hơn. Vì vậy, chưa thể khẳng định hệ thống chạy ổn định lâu dài, kể cả ở 1.000 VU. Muốn kết luận, cần chạy Soak từ 1 đến 2 giờ kèm theo số liệu bộ nhớ.

Bài Soak chỉ thử một mức tải, nên chưa biết các mức giữa 1.000 và 1.900 VU có bền vững hay không. Nếu cần một con số an toàn cho báo cáo, nên ghi khoảng 1.000 VU / khoảng 500 req/s, đi kèm cảnh báo về xu hướng suy giảm.

---

## Bước 5 — Đề xuất ngưỡng hiệu năng (SLO)

### Prompt
Dựa trên toàn bộ kết quả, hãy đề xuất các ngưỡng hiệu năng (SLO) cho hệ thống này: p95 và p99 tối đa, tỉ lệ lỗi tối đa, throughput tối thiểu, số người dùng đồng thời tối đa nên cho phép trên máy này. Giải thích vì sao chọn từng ngưỡng.

### Output của AI
Mình đề xuất các SLO dưới đây dựa trên số liệu của cả 4 bài test. Mỗi ngưỡng được chọn sao cho hệ thống đạt được khi chạy ở mức tải cho phép, nhưng sẽ bị vi phạm ngay khi hệ thống bước vào vùng knee hoặc bắt đầu suy giảm. Một SLO mà hệ thống lúc nào cũng đạt thì không giúp phát hiện được vấn đề gì.

**Bảng SLO đề xuất**

Các chỉ số được tính theo từng cửa sổ 1 phút, chỉ tính request của luồng mua hàng (không tính SETUP), và lấy thời gian phản hồi từ cột elapsed mà JMeter đo trên chính máy này.

| # | Chỉ số | Ngưỡng | Số liệu thực tế làm căn cứ |
|---|---|---|---|
| 1 | p95 thời gian phản hồi | ≤ 25 ms | Phút tệ nhất của Soak (1.000 VU): 20 ms. Stress ở khoảng 1.965 VU: 46 ms. |
| 2 | p99 thời gian phản hồi | ≤ 50 ms | Phút tệ nhất của Soak: 48 ms. Stress ở đỉnh tải: 197–234 ms. |
| 3 | Tỉ lệ lỗi | ≤ 0,1% và 0 lỗi 5xx/timeout | Thực đo: 1 lỗi trên khoảng 660.000 request (0,00015%), và đó là lỗi phía client. |
| 4 | Throughput tối thiểu | ≥ 475 req/s khi chạy 1.000 VU (≥ 95% của 0,5 req/s × số VU) | Soak: cửa sổ 10 s thấp nhất là 494,6 req/s. |
| 5 | Số VU đồng thời tối đa | 1.000 VU khi chạy liên tục. Cho phép tối đa khoảng 1.800 VU trong các đợt ngắn (≤ 1–2 phút). | Soak 1.000 VU ổn định. Knee ở khoảng 1.900–2.000 VU. |
| 6 | Độ ổn định theo thời gian (đề xuất thêm) | p95 của 10 phút cuối ≤ 1,5 lần p95 của 10 phút đầu khi tải không đổi | Soak hiện tại tăng khoảng 4 lần, tức chưa đạt. |

**Lý do chọn từng ngưỡng**

*1–2. p95 ≤ 25 ms, p99 ≤ 50 ms*
- Ở mọi mức tải đến 1.000 VU, p95 chỉ khoảng 4–6 ms. Sau 12 phút Soak, p95 lên 20 ms và p99 lên 31–48 ms. Ngưỡng 25/50 ms vì vậy bao trùm toàn bộ dải vận hành đã kiểm chứng, cộng thêm một khoảng dư khoảng 25%.
- Ngưỡng này bị vi phạm đúng lúc hệ thống bắt đầu có vấn đề:
  - Trong bài Stress, p95 vượt 25 ms khi lên khoảng 1.965 VU (46 ms), tức đúng điểm knee.
  - Pha giữ 2.000 VU của bài Spike có p95 44 ms và p99 81 ms.
  - Nếu Soak kéo dài thêm vài phút, với p95 tăng khoảng 1,4 ms mỗi phút, ngưỡng cũng sẽ bị vượt. Như vậy SLO đóng vai trò cảnh báo sớm cho cả hai tình huống: quá tải và suy giảm theo thời gian.
- Vì sao không dùng ngưỡng theo trải nghiệm người dùng phổ biến (ví dụ p95 ≤ 500 ms): ở mọi bài test, kể cả 2.200 VU, max chỉ 337 ms. Một ngưỡng như vậy sẽ luôn "đạt", nên không phân biệt được hệ thống đang khỏe hay đang ở sát knee. Nếu báo cáo cần thêm một mốc theo góc nhìn người dùng, bạn có thể ghi thêm giới hạn cứng: max ≤ 500 ms. Tất cả các bài đều đạt mốc này.
- Gợi ý thêm: 09 Apply coupon luôn là bước chậm nhất (ở đỉnh tải, p95 cao hơn các bước khác khoảng 1,6 lần). Nếu muốn SLO theo từng endpoint, có thể nới riêng bước này lên khoảng 1,5 lần ngưỡng chung.

*3. Tỉ lệ lỗi ≤ 0,1% và 0 lỗi 5xx/timeout*
Cả 4 bài đều không có lỗi phía server. Lỗi duy nhất là BindException, do Windows trên máy chạy JMeter hết cổng tạm (ephemeral port). Ngưỡng 0,1% đủ rộng để những lỗi môi trường kiểu này không làm bài test bị đánh trượt oan. Đồng thời, yêu cầu 0 lỗi 5xx/timeout buộc mọi lỗi thật từ server đều phải được xem xét. Đây là một luồng có thanh toán: ở 1.000 VU có khoảng 45 lượt checkout mỗi giây, nên một lỗi 5xx có thể đồng nghĩa với mất một đơn hàng.

Cần định nghĩa rõ: 401/403 ở bước nhập sai mật khẩu và 400/404 ở bước nhập mã giảm giá sai là kết quả mong đợi, không tính là lỗi. Ngược lại, nếu các bước này trả về sai mã (ví dụ 200 hoặc 500) thì phải tính là lỗi.

*4. Throughput ≥ 475 req/s khi chạy 1.000 VU*
- Với think-time 1–3 s, throughput lý thuyết theo định luật Little là X = N / (Z + R), xấp xỉ 0,5 req/s cho mỗi VU. Thực tế đo được khớp với công thức này ở cả 4 bài, cho đến tận 2.181 VU.
- Throughput chỉ tụt dưới 95% mức lý thuyết khi thời gian phản hồi R tăng lên khoảng 100 ms trở lên, hoặc khi request bắt đầu bị lỗi hay xếp hàng, tức là khi hệ thống đã bão hòa. Ngưỡng 95% vì vậy là một tín hiệu bão hòa rõ ràng, và vẫn có dư địa so với mức thấp nhất đo được (494,6 req/s, tức 98,9%).
- Nên ghi SLO này dưới dạng tỉ lệ ≥ 0,475 req/s cho mỗi VU. Cách viết này áp dụng được cho mọi mức tải, không chỉ riêng 1.000 VU.

*5. Số VU đồng thời: 1.000 VU liên tục, tối đa khoảng 1.800 VU trong thời gian ngắn*
- 1.000 VU là mức duy nhất đã được kiểm chứng chạy liên tục (12 phút, 0 lỗi phía server). Mức này bằng khoảng 50% knee. Giữ 50% dư địa là thông lệ khi lập kế hoạch năng lực (capacity planning), để còn chỗ cho các đợt tăng đột ngột và cho việc hệ thống chậm dần theo thời gian.
- Khoảng 1.800 VU là mức cao nhất trong bài Stress mà p95 vẫn dưới 25 ms (khoảng 1.868 VU cho p95 21 ms). Đẩy lên 2.000 VU thì hệ thống đã ở trong vùng knee: bài Spike cho thấy độ trễ dao động theo sóng và biên độ sóng tăng dần. Vì vậy 2.000 VU không nên được coi là mức cho phép, kể cả trong thời gian ngắn.
- Lưu ý về đơn vị: một VU trong bài test gửi khoảng 0,5 req/s. Người dùng thật thường dừng lại lâu hơn giữa các thao tác (vài chục giây), nên số người dùng thật có thể cao hơn số VU nhiều lần. Con số có thể chuyển sang hệ thống khác chính xác hơn là khoảng 500 req/s chạy liên tục và khoảng 900 req/s trong các đợt ngắn.

*6. Độ ổn định theo thời gian*
Đây là tiêu chí mình đề xuất thêm vì bài Soak cho thấy độ trễ tăng dần trong khi tải không đổi (p95 tăng 4 lần), và sau khi giảm tải cũng không về mức cũ. Các ngưỡng 1–5 chỉ kiểm tra từng thời điểm, nên không bắt được hiện tượng này.

Ngưỡng 1,5 lần đủ rộng để chấp nhận dao động bình thường (trong 4 phút đầu Soak, p95 dao động 4–5 ms) nhưng sẽ bắt được xu hướng suy giảm. Ở thời điểm hiện tại, hệ thống chưa đạt tiêu chí này. Bạn nên ghi nó vào báo cáo như một rủi ro cần khắc phục: điều tra bộ nhớ heap của Node.js và dữ liệu hoặc index của SQLite, như đã phân tích ở phần Soak.

**Lưu ý khi đưa vào báo cáo**
- Các ngưỡng trên chỉ đúng cho máy này (laptop 6 nhân, chạy cùng JMeter) và cho đúng luồng mua hàng với think-time 1–3 s. Nếu tách server sang máy riêng, cần đo lại.
- Ngưỡng 1.000 VU liên tục mới được chứng minh trong 12 phút. Muốn khẳng định hệ thống chạy ổn định lâu dài, cần chạy Soak 1–2 giờ và hệ thống phải đạt cả tiêu chí số 6.

---

## Bước 6 — Đề xuất tối ưu hóa

### Prompt
Hãy đề xuất các tối ưu hóa cụ thể cho backend (Node.js + Express + SQLite) để cải thiện kết quả trên. Với mỗi đề xuất, nêu: thay đổi cụ thể là gì, áp dụng ở đâu, vì sao nó giúp được, và hiệu quả kỳ vọng.

### Output của AI
*(do sinh viên dán lại từ cuộc trò chuyện; ảnh chụp chia sẻ dừng ngay sau prompt này)*

Lưu ý trước: mình chưa xem mã nguồn backend, nên các đề xuất dưới đây được suy ra từ triệu chứng trong dữ liệu đo. Mỗi mục có kèm cách kiểm tra xem nó có đúng với code của bạn không. Nếu bạn gửi repo, mình có thể chỉ ra chính xác dòng nào cần sửa.

Có ba triệu chứng chính cần giải quyết, mình sắp xếp theo mức độ ưu tiên:

1. Soak bị suy giảm dần (độ trễ tăng 3–4 lần khi tải không đổi, ở mọi endpoint, không hồi phục sau khi giảm tải, kèm các lần đứng hình 0,2–0,3 s). Đây là lỗi duy nhất làm hệ thống trượt SLO, nên ưu tiên cao nhất.
2. Knee ở khoảng 950 req/s: một event loop duy nhất của Node.js bị bão hòa CPU.
3. `Apply coupon` luôn là bước chậm nhất, còn `Checkout`/`Coupon usage` là các bước ghi nặng nhất.

**Bước 0: Đo trước khi sửa (bắt buộc)**
- Thay đổi: thêm một endpoint `/metrics` nội bộ, hoặc ghi log mỗi 10 giây gồm: `process.memoryUsage().heapUsed`, độ trễ event loop (dùng `perf_hooks.monitorEventLoopDelay()`), kích thước file `.db` và `.db-wal`, và số phần tử của các `Map`/cache trong ứng dụng. Sau đó chạy lại Soak.
- Vì sao: để phân biệt các nguyên nhân gây suy giảm. Nếu heap tăng đều, nguyên nhân là rò rỉ bộ nhớ (xem mục 1). Nếu file `-wal` phình ra, nguyên nhân là WAL (mục 2). Nếu độ trễ tăng chủ yếu ở các bước truy vấn bảng đang lớn dần, nguyên nhân là thiếu index (mục 3).
- Hiệu quả: không tự cải thiện hiệu năng, nhưng giúp xác định đúng mục cần sửa thay vì đoán.

**Nhóm A: Khắc phục suy giảm trong bài Soak (ưu tiên 1)**

**1. Loại bỏ cấu trúc dữ liệu tăng không giới hạn trong RAM**
- Thay đổi:
  - Nếu đang dùng `express-session` với store mặc định (MemoryStore), hãy thay bằng JWT không trạng thái hoặc store session trong SQLite có TTL và định kỳ xóa session hết hạn (ví dụ `better-sqlite3-session-store`, `connect-sqlite3`). Tài liệu của `express-session` có cảnh báo rằng MemoryStore không dành cho production và sẽ rò rỉ bộ nhớ.
  - Với bộ đếm khóa tài khoản sau nhiều lần nhập sai mật khẩu (cơ chế trả về 403), và mọi `Map`/object dùng làm cache hoặc bộ đếm khác: dùng LRU có giới hạn kích thước và TTL (ví dụ `lru-cache` với `max` và `ttl`), hoặc lưu vào bảng có cột `expires_at`.
- Áp dụng ở đâu: route `POST /login`, middleware session/auth, module rate-limit hoặc lockout.
- Vì sao giúp được: `Login` là bước bị suy giảm mạnh nhất trong Soak (×4,5), và sau 12 phút đã có khoảng 36.000 lượt đăng nhập. Nếu mỗi lượt để lại một session trong RAM, heap sẽ phình ra. Heap càng lớn thì GC càng tốn thời gian, và mọi request đều chậm theo, kể cả `Search` và `Product detail`. Điều này khớp với các lần đứng hình đồng loạt ở phút 11.
- Hiệu quả kỳ vọng: nếu đây đúng là nguyên nhân, heap sẽ đi ngang, đường độ trễ trong Soak gần như phẳng (p95 giữ quanh 5 ms thay vì tăng lên 20 ms), hết các lần đứng hình, và hệ thống đạt SLO #6 (p95 cuối bài ≤ 1,5 lần đầu bài).

**2. Cấu hình SQLite và kiểm soát kích thước WAL**
- Thay đổi: khi mở kết nối, đặt các PRAGMA sau:

```js
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');     // ở chế độ WAL vẫn an toàn khi crash, ít fsync hơn nhiều
db.pragma('busy_timeout = 5000');
db.pragma('cache_size = -32000');      // khoảng 32 MB page cache
db.pragma('temp_store = MEMORY');
db.pragma('journal_size_limit = 67108864'); // thu nhỏ file WAL về tối đa 64 MB sau mỗi checkpoint
```

  Ngoài ra, chạy định kỳ `PRAGMA wal_checkpoint(TRUNCATE)` (ví dụ mỗi 30–60 giây bằng `setInterval`) và đảm bảo không giữ transaction đọc mở lâu: mọi statement và iterator phải được đọc hết hoặc đóng ngay.
- Áp dụng ở đâu: module khởi tạo database (`db.js` hoặc tương đương).
- Vì sao giúp được: khi tải đọc diễn ra liên tục, SQLite có thể không kịp checkpoint (hiện tượng checkpoint starvation). File WAL khi đó phình ra, và mọi truy vấn đọc phải tra trong WAL lâu hơn. Hiện tượng này khớp với ba đặc điểm quan sát được: tất cả endpoint cùng chậm đi, độ trễ không hồi phục sau khi giảm tải (vì WAL vẫn còn lớn), và các lần đứng hình 0,2–0,3 s (lúc checkpoint lớn chạy). Nếu hiện tại SQLite đang ở chế độ journal mặc định (`DELETE`), chuyển sang WAL còn cho phép đọc song song với ghi, giảm tranh chấp ở các bước Checkout và Apply coupon.
- Hiệu quả kỳ vọng: độ trễ trong Soak ổn định và hết các đợt đứng hình do checkpoint. Riêng `synchronous=NORMAL` thường giảm thời gian ghi (Checkout, Coupon usage, Add to cart) đáng kể, vì không phải fsync sau mỗi commit.

**3. Thêm index cho các bảng tăng trưởng theo thời gian**
- Thay đổi: chạy `EXPLAIN QUERY PLAN` cho từng truy vấn chính. Truy vấn nào hiện `SCAN <bảng>` thay vì `SEARCH ... USING INDEX` thì cần thêm index. Các index nhiều khả năng cần (tên bảng và cột tùy schema thực tế của bạn):

```sql
CREATE INDEX IF NOT EXISTS idx_orders_user      ON orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_ord  ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_coupon_usage     ON coupon_usages(coupon_id, user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_cart  ON cart_items(cart_id, product_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE UNIQUE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);
```

- Áp dụng ở đâu: script migration hoặc phần khởi tạo schema. Các truy vấn liên quan nằm ở `GET /orders` (My orders), `POST /coupon/apply`, `POST /checkout`, các route giỏ hàng, và `POST /login`.
- Vì sao giúp được: mỗi lần chạy Soak tạo thêm khoảng 35.600 đơn hàng và hàng chục nghìn bản ghi giỏ hàng và mã giảm giá. Không có index, thời gian truy vấn tăng tuyến tính theo số dòng. Điều này khớp với việc `My orders` (×4,7) và `Apply coupon` (×4,0) chậm đi nhiều hơn hẳn `Add to cart` (×2,0).
- Hiệu quả kỳ vọng: thời gian truy vấn gần như không đổi khi dữ liệu lớn dần (độ phức tạp O(log n) thay vì O(n)). Các bước này nên giữ ở mức khoảng 2 ms suốt bài Soak.

**Nhóm B: Giảm chi phí mỗi request để đẩy knee lên (ưu tiên 2)**

**4. Tối ưu `Apply coupon`, bước chậm nhất**
- Thay đổi:
  - Bảng `coupons` nhỏ và hiếm khi thay đổi, nên có thể cache toàn bộ trong RAM bằng một `Map` code → coupon, nạp lại khi admin sửa hoặc mỗi vài phút. Các mã không tồn tại (trường hợp trả 404) sẽ được trả lời ngay mà không cần truy vấn database.
  - Thay vì đếm `SELECT COUNT(*) FROM coupon_usages WHERE coupon_id = ?` mỗi lần áp mã, thêm cột `used_count` vào bảng `coupons` và cập nhật nguyên tử: `UPDATE coupons SET used_count = used_count + 1 WHERE id = ? AND used_count < max_uses`.
- Áp dụng ở đâu: handler áp mã giảm giá và handler `Coupon usage`.
- Vì sao giúp được: ở đỉnh tải của bài Stress, bước này có p95 240 ms, gấp khoảng 1,6 lần các bước khác. Gần 20% request áp mã là mã sai (400/404) nhưng vẫn phải truy vấn database. Ngoài ra, phép `COUNT` sẽ chậm dần khi bảng `coupon_usages` lớn lên.
- Hiệu quả kỳ vọng: độ trễ của `Apply coupon` giảm về mức tương đương các bước đọc khác, và trường hợp mã sai chỉ mất dưới 1 ms.

**5. Gói Checkout trong một transaction và dùng lại prepared statement**
- Thay đổi:

```js
// prepare một lần khi module được nạp, không prepare lại trong mỗi request
const insertOrder = db.prepare('INSERT INTO orders ...');
const insertItem  = db.prepare('INSERT INTO order_items ...');
const clearCart   = db.prepare('DELETE FROM cart_items WHERE cart_id = ?');
const checkout = db.transaction((userId, cart) => {
  const { lastInsertRowid } = insertOrder.run(...);
  for (const it of cart.items) insertItem.run(lastInsertRowid, ...);
  clearCart.run(cart.id);
});
```

  Nếu đang dùng thư viện `sqlite3` (bất đồng bộ), cách làm tương đương là bọc các lệnh giữa `BEGIN IMMEDIATE` và `COMMIT`. Cân nhắc chuyển sang `better-sqlite3`, thư viện thường nhanh hơn rõ rệt với các truy vấn nhỏ như ở đây.
- Áp dụng ở đâu: `POST /checkout`, các route giỏ hàng, và mọi nơi đang gọi `db.prepare()` hoặc `db.run(sql)` bên trong handler.
- Vì sao giúp được: Checkout là bước chậm nhất ở mức nền (3,6 ms). Nếu mỗi lệnh INSERT/UPDATE/DELETE là một transaction riêng, mỗi lệnh sẽ phải commit và fsync riêng. Gộp lại thành một transaction chỉ cần commit một lần, đồng thời giữ khóa ghi ngắn hơn. Việc prepare lại câu lệnh trong mỗi request cũng tốn CPU parse SQL không cần thiết.
- Hiệu quả kỳ vọng: Checkout và Coupon usage nhanh hơn khoảng 2 lần. CPU dùng cho mỗi request giảm, giúp đẩy knee lên.

**6. Cache dữ liệu đọc nhiều: Search và Product detail**
- Thay đổi: dùng cache LRU có giới hạn (ví dụ `new LRUCache({ max: 5000, ttl: 60_000 })`) cho `GET /products/:id` và cho kết quả tìm kiếm theo từ khóa. Xóa mục tương ứng khi sản phẩm được cập nhật. Nếu tìm kiếm đang dùng `LIKE '%từ khóa%'`, cân nhắc chuyển sang bảng ảo FTS5 của SQLite.
- Áp dụng ở đâu: handler tìm kiếm và chi tiết sản phẩm.
- Vì sao giúp được: khoảng 26% request (1 lần Search và 2 lần Product detail trong mỗi vòng khoảng 11,7 request) đọc dữ liệu catalog gần như tĩnh. Cache giúp bỏ qua hoàn toàn truy vấn SQLite và chi phí tạo object từ kết quả. Cache bắt buộc phải có giới hạn, nếu không chính nó sẽ trở thành một nguồn rò rỉ bộ nhớ mới như ở mục 1.
- Hiệu quả kỳ vọng: các endpoint này về dưới 1 ms, tổng CPU giảm khoảng 15–25%. Knee tăng tương ứng, nhiều khả năng từ khoảng 950 lên khoảng 1.100–1.200 req/s.

**7. Giảm chi phí của Express trên mỗi request**
- Thay đổi:
  - Chạy server với `NODE_ENV=production`.
  - Nếu có `express.static`, đặt nó sau các route `/api`, hoặc chỉ mount ở một tiền tố riêng (ví dụ `/static`). Nếu đặt trước, mỗi request API sẽ kích hoạt một lần `fs.stat` lên đĩa, và thao tác này khá chậm trên Windows.
  - Tắt log từng request ra console (ví dụ `morgan` ghi ra `console`). Nếu cần log, dùng `pino` ghi file bất đồng bộ.
  - Không bật `compression` cho API, vì response chỉ khoảng 300–650 byte, nén không có lợi mà chỉ tốn CPU.
  - Thêm `app.disable('x-powered-by')`.
- Áp dụng ở đâu: file khởi tạo app (`app.js`/`server.js`).
- Vì sao giúp được: ở khoảng 1.000 req/s, mỗi phần nghìn giây CPU tiết kiệm được trên một request tương đương 1 giây CPU mỗi giây trên event loop. Riêng việc ghi ra console trên Windows có thể chạy đồng bộ và chặn event loop.
- Hiệu quả kỳ vọng: giảm thêm khoảng 5–15% CPU mỗi request. Con số cụ thể phụ thuộc vào cấu hình middleware hiện tại.

**8. Chạy nhiều tiến trình Node: cluster hoặc PM2**
- Thay đổi: chạy `pm2 start server.js -i 4` hoặc dùng module `node:cluster` để tạo 3–4 worker. Kết hợp với chế độ WAL (mục 2) và `busy_timeout`, để nhiều worker cùng đọc được và các lần ghi đồng thời tự xếp hàng thay vì báo lỗi `SQLITE_BUSY`.
- Áp dụng ở đâu: cách khởi động server. Cần làm thêm hai việc: chuyển session sang JWT hoặc store trong database (mục 1), vì session lưu trong RAM sẽ không dùng chung được giữa các worker; và đưa cache coupon sang dạng có thể làm mới ở mọi worker.
- Vì sao giúp được: knee ở khoảng 950 req/s là dấu hiệu một event loop đã bão hòa, trong khi máy có 12 luồng CPU. Chạy nhiều worker tận dụng thêm các nhân này. SQLite vẫn chỉ cho một tiến trình ghi tại một thời điểm, nhưng các lần ghi ở đây ngắn (dưới 4 ms), nên ghi không phải là nút thắt chính.
- Hiệu quả kỳ vọng: knee có thể tăng khoảng 2–3 lần, lên khoảng 2.000–2.500 req/s, tương đương khoảng 4.000–5.000 VU. Mức tăng không tuyến tính theo số worker vì JMeter dùng chung CPU và SQLite ghi tuần tự. Nên làm mục này sau các mục 1–3: nếu nhân bản một tiến trình đang rò rỉ bộ nhớ thì cũng chỉ nhân bản luôn vấn đề.

**Nhóm C: Chủ động xử lý khi quá tải (ưu tiên 3)**

**9. Từ chối có kiểm soát khi quá tải (admission control)**
- Thay đổi: thêm một middleware đặt ở đầu chuỗi middleware. Nó đo độ trễ event loop (dùng `monitorEventLoopDelay`) hoặc đếm số request đang xử lý. Khi vượt ngưỡng (ví dụ độ trễ event loop > 50 ms hoặc hơn N request đang xử lý), middleware trả ngay `503` kèm header `Retry-After: 1`. Trong một ứng dụng thương mại điện tử, các request như Checkout nên được ưu tiên hơn Search.
- Áp dụng ở đâu: `app.use(...)` ở đầu file khởi tạo app.
- Vì sao giúp được: bài Stress cho thấy khi vượt knee, độ trễ tăng gần như theo hàm mũ và không có giới hạn trên. Với cơ chế này, phần tải vượt mức sẽ bị từ chối nhanh, còn các request được nhận vẫn đạt SLO, thay vì để tất cả người dùng cùng chậm.
- Hiệu quả kỳ vọng: p95/p99 của các request được chấp nhận giữ dưới ngưỡng SLO ngay cả khi tải ở mức 2.000+ VU. Đổi lại, một phần request quá tải sẽ nhận 503.

**10. Tinh chỉnh V8 GC (chỉ để hỗ trợ)**
- Thay đổi: khởi động Node với `node --max-semi-space-size=64 server.js` (tăng vùng nhớ dành cho object mới, nên GC dọn vùng này ít lần hơn). Có thể kèm `--max-old-space-size` phù hợp với RAM của máy.
- Vì sao giúp được: ở khoảng 1.000 req/s, mỗi request tạo nhiều object JSON ngắn hạn. Vùng nhớ cho object mới lớn hơn thì GC chạy ít lần hơn.
- Hiệu quả kỳ vọng: giảm nhẹ p99, có thể cỡ vài chục phần trăm. Cách này không sửa được rò rỉ bộ nhớ, chỉ giúp làm mượt độ trễ sau khi đã xử lý mục 1.

**Ngoài backend: cải thiện môi trường test**
- Lỗi `BindException` là do Windows trên máy chạy JMeter hết cổng tạm. Cách khắc phục: bật "Use KeepAlive" trong HTTP Request của JMeter, và đặt `server.keepAliveTimeout` (ví dụ 65 s) lớn hơn thời gian chờ keep-alive phía JMeter để kết nối được dùng lại. Nếu có thể, chạy JMeter ở chế độ dòng lệnh (`-n`) trên một máy khác để nó không tranh CPU với server.
- Trong bài Spike, nên cho mỗi batch một khoảng ramp ngắn (khoảng 1–2 s) hoặc dùng think-time ngẫu nhiên ở bước đầu tiên, để tránh hiệu ứng sóng đồng bộ không có ở người dùng thật.

**Thứ tự thực hiện và cách kiểm chứng**
1. Bước 0, sau đó mục 1–3 → chạy lại Soak. Tiêu chí: p95 cuối bài ≤ 1,5 lần đầu bài, heap và kích thước file WAL đi ngang, không còn lần đứng hình nào.
2. Mục 4–7 → chạy lại Stress. Tiêu chí: knee tăng lên trên 950 req/s và `Apply coupon` không còn là bước chậm nhất.
3. Mục 8–9 → chạy lại Stress và Spike với mức tải lớn hơn (3.000–5.000 VU) để tìm knee mới, sau đó cập nhật lại ngưỡng SLO (đặc biệt là số VU tối đa).

Mỗi lần chỉ nên thay đổi một nhóm rồi chạy lại test. Như vậy bạn biết chính xác cải thiện nào đến từ thay đổi nào, và có số liệu "trước/sau" rõ ràng để đưa vào báo cáo.
