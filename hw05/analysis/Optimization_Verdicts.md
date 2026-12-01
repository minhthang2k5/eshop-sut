# Task 2 — Đánh giá các đề xuất tối ưu hóa của AI (feasible hay hallucinated)

- **Nguồn đề xuất:** Bước 6 của cuộc trò chuyện với Claude.ai ([`ai-output/claude_ai_transcript.md`](ai-output/claude_ai_transcript.md)). AI **chưa xem mã nguồn** (tự nói ở đầu câu trả lời), nên mọi đề xuất suy ra từ triệu chứng trong `.jtl`.
- **Cách đánh giá:** đối chiếu từng đề xuất với mã nguồn SUT (`backend/server.js`, `backend/database.js`, `backend/package.json`) và, nơi đo được, với micro-benchmark [`scripts/idx_bench.js`](../scripts/idx_bench.js) (kết quả: [`idx_bench_output.txt`](idx_bench_output.txt)).
- **Thang đánh giá:**
  - **Feasible:** áp dụng được vào SUT này đúng như mô tả (hoặc chỉ cần sửa nhỏ).
  - **Feasible một phần:** ý tưởng đúng nhưng chi tiết sai hoặc áp lên chỗ không có thật.
  - **Hallucinated:** dựa trên thành phần, bảng, cột hoặc cơ chế **không tồn tại** trong SUT, hoặc làm hỏng SUT.
- **Lưu ý:** micro-benchmark chạy trên bản sao schema trong file tạm với kích thước như Soak (users 41.000, orders 35.600, coupon_usage 35.600), không chạm `backend/database.sqlite`, và **chưa phải** chạy lại Soak sau khi sửa. Các con số "hiệu quả kỳ vọng" của AI (2×, 2–3×, 15–25% CPU, 4.000–5.000 VU) đều **chưa được kiểm chứng**, ghi rõ ở từng dòng.

## Bảng tóm tắt

| # | Đề xuất của AI | Kết luận | Lý do ngắn |
|---|---|---|---|
| 0 | Đo heap, event-loop delay, `.db`/`.db-wal` trước khi sửa | Feasible một phần | Cần đo, nhưng SUT không có `.db-wal` |
| 1 | Thay MemoryStore session / LRU cho bộ đếm khóa tài khoản | **Hallucinated** | Không có session, bộ đếm khóa nằm trong DB |
| 2 | PRAGMA WAL, `synchronous=NORMAL`, checkpoint định kỳ | Feasible một phần | Ý tưởng WAL đúng và đo được lợi; cú pháp sai API; "WAL phình" không xảy ra |
| 3 | Thêm index cho các bảng tăng trưởng | **Feasible** (mạnh nhất) | `SCAN` thật ở 3 truy vấn, đo giảm 6–18× |
| 4 | Cache coupon trong RAM, cột `used_count` | Feasible một phần | Cache được; cột `used_count`/`max_uses` không có |
| 5 | Gói checkout trong transaction, prepared statement | **Hallucinated** | Checkout chỉ có 1 câu `INSERT`, không có `order_items`/`cart_items` |
| 6 | LRU cache Search/Product, FTS5 | Feasible một phần | Cache được; FTS5 không hợp với `LIKE '%…%'` |
| 7 | Tinh chỉnh Express (static, morgan, compression…) | Phần lớn hallucinated | Không có static, morgan, compression, log từng request |
| 8 | Cluster/PM2 3–4 worker | **Không dùng được** | Làm hỏng giỏ hàng trong RAM và xóa DB mỗi lần worker khởi động |
| 9 | Admission control, trả 503 khi quá tải | **Feasible** | Chưa có cơ chế nào, đánh đổi: từ chối thay vì chậm |
| 10 | `--max-semi-space-size` | Feasible, giá trị thấp | Hợp lệ nhưng không có bằng chứng GC là nút thắt |
| E | Bật KeepAlive trong JMeter | Hallucinated | JMeter đã bật; `Connect` ≈ 0,03 ms |

## Chi tiết từng đề xuất

### 0. Đo trước khi sửa — Feasible một phần
- AI đề nghị ghi heap, event-loop delay, kích thước `.db`/`.db-wal`. Phần đo heap/CPU/RAM đã có trong skill (`monitor_process.ps1`: backend RAM 96,8 → 110,8 MB trong pha giữ Soak, đỉnh 193 MB).
- Không có `.db-wal` để đo: SUT không bật WAL (không có `PRAGMA` nào trong `database.js`, `server.js`).

### 1. Loại bỏ cấu trúc tăng không giới hạn (session, bộ đếm khóa) — Hallucinated
- **Bằng chứng:** `backend/package.json` chỉ có `express`, `cors`, `body-parser`, `jsonwebtoken`, `sqlite3`. Không có `express-session`. `/api/login` ký JWT không trạng thái (`server.js:51`). Bộ đếm khóa tài khoản là hai cột `login_attempts`, `locked_until` trong bảng `users` (`server.js:54-62`, `database.js:56-57`), không phải `Map`.
- Chỗ giữ trạng thái RAM thật là `const userCarts = {}` (`server.js:14`), không bị xóa khi checkout (`server.js:297-309`) và không giới hạn kích thước. AI **không nhắc đến nó** vì không thấy code. Đây là mục thật sự đáng sửa nếu muốn chặn rò rỉ, và tăng RAM backend 2,77 MB/phút trong Soak chưa loại trừ điều này.
- Hiệu quả AI nêu ("p95 giữ quanh 5 ms") không có cơ sở: RAM chỉ tăng 14 MB trong 12 phút.

### 2. PRAGMA WAL và kiểm soát WAL — Feasible một phần
- **Đúng:** SUT đang ở journal mặc định (`DELETE`), nên chuyển WAL và `synchronous=NORMAL` giúp các câu ghi (Checkout, Coupon usage, cập nhật `login_attempts`). Micro-benchmark, 300 `INSERT` autocommit vào `orders`: **2,49 ms/insert (DELETE, FULL) → 0,20 ms/insert (WAL, NORMAL)**, khoảng 12 lần.
- **Sai chi tiết:** `db.pragma('...')` là API của `better-sqlite3`. SUT dùng gói `sqlite3` (`database.js:1`), không có hàm `pragma`, gọi sẽ ném `TypeError`. Cách đúng: `db.run("PRAGMA journal_mode = WAL")`.
- **Sai cơ chế:** lập luận "WAL phình do checkpoint starvation khiến mọi truy vấn chậm dần, và đứng hình do checkpoint lớn" là về một chế độ SUT **chưa dùng**. `wal_checkpoint(TRUNCATE)` bằng `setInterval` và `journal_size_limit` chỉ có ý nghĩa sau khi đã bật WAL. `busy_timeout` ít tác dụng vì chỉ có một kết nối.
- Hiệu quả "hết đứng hình": không có cơ sở (nguyên nhân đứng hình chưa xác định).

### 3. Thêm index — Feasible (đề xuất mạnh nhất)
- **Bằng chứng trong SUT:** không có `CREATE INDEX` nào trong `database.js`. Chỉ có `coupons.code UNIQUE` (`database.js:31`). Ba truy vấn nóng đều `SCAN`:
  - Login: `SELECT * FROM users WHERE email = ?` (`server.js:35`)
  - My orders: `SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC` (`server.js:313`)
  - Apply coupon: `SELECT COUNT(*) … FROM coupon_usage WHERE coupon_id = ? AND user_id = ?` (`server.js:388`)
- **Đo được** (bản sao schema, kích thước Soak):

| Truy vấn | Kế hoạch trước | ms/truy vấn trước | Kế hoạch sau khi thêm index | ms/truy vấn sau |
|---|---|---:|---|---:|
| Login theo `email` | `SCAN users` | 4,62 | `SEARCH … idx_users_email` | 0,26 |
| My orders theo `user_id` | `SCAN orders` | 1,46 | `SEARCH … idx_orders_user` | 0,27 |
| Đếm `coupon_usage` | `SCAN coupon_usage` | 1,92 | `SEARCH … COVERING INDEX idx_cu` | 0,24 |

- Vì SUT chỉ có **một kết nối `sqlite3`**, các truy vấn `SCAN` nối đuôi nhau; truy vấn quét bảng đang lớn dần làm các request khác phải đợi. Điều này giải thích hợp lý vì sao mọi bước chậm đi trong Soak (cả Search/Product), và vì sao `Add to cart` chỉ chậm ×2 (bước này chỉ dùng RAM `userCarts`, không đụng DB). Đây vẫn là **giả thuyết phù hợp với dữ liệu**, chưa phải kết quả đo trên SUT thật; cần chạy lại Soak sau khi sửa để xác nhận.
- **Sai chi tiết trong danh sách của AI:** `order_items`, `cart_items`, `coupon_usages` **không tồn tại** (giỏ hàng nằm trong RAM; bảng tên `coupon_usage`). `idx_coupons_code` thừa vì `code` đã `UNIQUE`. `UNIQUE INDEX` trên `users.email` có thể làm `/api/register` trả 500 với email trùng (hiện đang cho trùng), nên dùng index thường nếu không muốn đổi hành vi.
- Vì `initDatabase()` `DROP` và tạo lại bảng mỗi lần khởi động, index phải thêm ngay sau `CREATE TABLE` trong `database.js`.

### 4. Tối ưu Apply coupon — Feasible một phần
- **Cache `coupons` trong RAM:** làm được (bảng chỉ 4 dòng seed, `database.js:106-110`), cần xóa cache khi admin sửa/xóa mã (`server.js:457-490`). Tiết kiệm một lượt qua hàng đợi của kết nối SQLite duy nhất, nhất là với mã sai (404). Lợi ích thật nhưng chưa đo.
- **`used_count` / `max_uses`:** schema không có cột này. SUT chỉ có giới hạn **theo user** `max_uses_per_user` (`database.js:37`), đếm bằng `COUNT(*) … WHERE coupon_id = ? AND user_id = ?` (không phải chỉ `coupon_id`). Với index ở mục 3, phép đếm đã rẻ; đề xuất này là bịa theo mô hình phổ biến.

### 5. Transaction và prepared statement cho Checkout — Hallucinated
- **Bằng chứng:** checkout chỉ chạy một câu `INSERT INTO orders (...)` (`server.js:301-308`). Không có `order_items`, `cart_items`; giỏ hàng nằm ở `userCarts` (RAM). Bọc một câu lệnh đơn vào transaction không đổi gì (đã atomic).
- Phần đúng duy nhất là "mỗi commit một lần fsync": giải pháp thật là WAL + `synchronous=NORMAL` (mục 2), đo được ~12×, không phải transaction.
- Chuyển sang `better-sqlite3`: khả thi nhưng phải viết lại mọi handler theo callback sang đồng bộ, và lời gọi đồng bộ chặn event loop; chưa có số đo nên không thể khẳng định "nhanh hơn rõ rệt".

### 6. Cache Search và Product detail — Feasible một phần
- Cache LRU có giới hạn: làm được, cần xóa cache khi CRUD sản phẩm (`server.js:167-197`). Nhưng bảng `products` chỉ 5 dòng seed (`database.js:97-102`), mỗi truy vấn vốn rẻ; lợi ích chủ yếu là bớt hàng đợi trên kết nối duy nhất. "Giảm 15–25% CPU, knee lên 1.100–1.200 req/s" **không có cơ sở**.
- **FTS5 không hợp:** tìm kiếm là `name LIKE '%${searchQuery}%'` (`server.js:144`, tìm chuỗi con ở giữa). FTS5 khớp theo token/tiền tố, đổi hành vi tìm kiếm. Câu lệnh còn nội suy chuỗi trực tiếp (SQL injection), chuyện cần sửa riêng, AI không nhận ra vì không thấy code.

### 7. Giảm chi phí Express — Phần lớn hallucinated
- **Bằng chứng:** `server.js` chỉ dùng `cors()` và `bodyParser.json()` (`server.js:11-12`). Không có `express.static`, `morgan`, `compression`; không có log theo request (`console.log` duy nhất ở dòng khởi động và trong `database.js`). Ba trong năm gạch đầu dòng nói về thứ không có.
- Còn lại: `NODE_ENV=production` và `app.disable('x-powered-by')` làm được, tác dụng không đáng kể (con số 5–15% là phỏng đoán).

### 8. Cluster/PM2 3–4 worker — Không dùng được nếu không đổi kiến trúc
- **Giỏ hàng trong RAM:** `userCarts` (`server.js:14, 284-295`) là riêng cho từng tiến trình. Với nhiều worker, `POST /api/cart` vào worker A, `GET /api/cart` vào worker B trả giỏ rỗng: hỏng chức năng và luồng WF3.
- **Xóa DB khi khởi động:** `server.js` nạp `database.js`, mà `initDatabase()` chạy `DROP TABLE IF EXISTS` cho 6 bảng (`database.js:15-20, 117`). Mỗi worker khởi động sẽ xóa và tạo lại file DB dùng chung, kể cả khi worker khác đang chạy.
- AI nói "chuyển session sang JWT": SUT đã dùng JWT (không có session). Điều kiện thật cần làm là chuyển giỏ hàng vào DB và bỏ `DROP` lúc khởi động.
- Nguyên nhân knee cũng chưa chắc là "một event loop bão hòa": CPU backend đỉnh 124–152% của một nhân (Soak, Stress), tức hơn một nhân vì `sqlite3` dùng thread pool; nút thắt có thể là kết nối SQLite duy nhất xử lý tuần tự. Con số "knee 2–3×, 4.000–5.000 VU" **không có cơ sở**.

### 9. Admission control (503 khi quá tải) — Feasible
- SUT chưa có giới hạn nào (không có rate limit, không đếm request đang xử lý). Thêm middleware ở đầu chuỗi (`app.use` sau `server.js:11-12`) đếm request đang xử lý hoặc đo `monitorEventLoopDelay` là làm được.
- **Đánh đổi:** hiện SUT hỏng **mềm** (0 lỗi, chậm dần trong Stress); thêm 503 biến một phần request chậm thành lỗi có chủ đích, nên phải đổi SLO lỗi tương ứng. Hiệu quả "giữ p95 dưới SLO ở 2.000+ VU" chưa kiểm chứng.

### 10. `--max-semi-space-size=64` — Feasible, giá trị thấp
- Cờ V8 hợp lệ. Nhưng số đo RAM (96,8 → 110,8 MB) không cho thấy GC là nút thắt; chỉ nên thử sau khi sửa mục 3 và đo lại.

### Ngoài backend
- **"Bật KeepAlive trong JMeter" — Hallucinated:** `build_jmx.py:199` đã đặt `HTTPSampler.use_keepalive = true`, và chính AI ở Bước 1 nhận xét `Connect` trung bình 0,03 ms vì kết nối được dùng lại. `BindException` (1 mẫu trên 389.166) là cạn cổng tạm của máy chạy JMeter, đã ghi nhận ở `ground_truth.md`.
- **Thêm ramp vào các batch của Spike — Feasible nhưng trái mục đích:** spike thì cố ý tăng đột ngột (đề bài yêu cầu spike). Chỉ nên dùng nếu muốn mô phỏng đám đông đến rải rác, ghi nhận như một kịch bản khác.

## Kết luận
- **Đáng làm, có bằng chứng:** mục 3 (index), phần WAL + `synchronous=NORMAL` của mục 2 (sửa cú pháp), mục 9 (admission control, chấp nhận đánh đổi).
- **Làm được nhưng lợi ích chưa rõ:** cache coupon, cache sản phẩm, cờ GC, `NODE_ENV`.
- **Không áp dụng được hoặc dựa trên thứ không tồn tại:** mục 1, 5, phần lớn mục 7, mục 8 (làm hỏng giỏ hàng và DB), `used_count`, FTS5, KeepAlive.
- **AI bỏ sót:** `userCarts` không được dọn, `LIKE` nội suy chuỗi, `DROP TABLE` mỗi lần khởi động. Chúng chỉ thấy được khi đọc mã, đúng như AI cảnh báo ở đầu câu trả lời.
