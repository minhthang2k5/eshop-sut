# Báo cáo seminar Performance Testing trên hệ thống EShop

**FIT – Trường Đại học Khoa học Tự nhiên, ĐHQG TP.HCM**  
**Học phần:** Software Testing  
**Chủ đề:** Performance Testing và ứng dụng AI trong đánh giá script kiểm thử  
**Ngày cập nhật:** 10/12/2026  
**Nhóm:** Nhóm 4  
**Mã nguồn:** [minhthang2k5/eshop-sut](https://github.com/minhthang2k5/eshop-sut)

> Đường dẫn mã nguồn và lệnh trong báo cáo (ví dụ `backend/`, `performance/k6/run-smoke.sh`) tính từ thư mục [`07_SourceCode/`](../07_SourceCode/) của bộ nộp, trừ khi ghi rõ thư mục khác.

| Thành viên | Họ tên | MSSV | Nội dung phụ trách trong báo cáo |
| --- | --- | --- | --- |
| A | Lê Nguyễn Quốc Thái | 23120352 | k6, smoke, baseline, spike, soak, stress, telemetry và đánh giá tuning |
| B | Võ Hữu Thắng | 23120355 | JMeter, dữ liệu kiểm thử, đối chiếu công cụ và xác minh kết quả |
| C | Trịnh Hồ Minh Thắng | 23120354 | HAR, script AI, web audit, bộ chấm, Luna và evidence |

## Tóm tắt

Nhóm khảo sát kiểm thử hiệu năng trên EShop, một hệ thống thương mại điện tử phục vụ học tập. Nội dung kết hợp công cụ tạo tải với quy trình kiểm chứng script được sinh bằng AI. Chương 3 so sánh k6 và JMeter theo 12 khía cạnh, gồm record/playback, data driven và checkpoints. Lê Nguyễn Quốc Thái trình bày thực nghiệm k6 (đợt đo chính thức 06/11/2026) kèm telemetry tiến trình backend: trên SUT gốc, baseline 50 VUs, spike 800 VUs và soak 400 VUs/15 phút đều đạt 100% SLO; với stress 200–2000 VUs, tuning SQLite (`WAL` + index) chuyển toàn bộ dải 1000–1600 VUs từ FAIL sang PASS và giảm vi phạm từ 76 xuống 15/275 thresholds, nhưng vẫn fail độ trễ `p95` tại 600, 1800 và 2000 VUs. Võ Hữu Thắng dựng lại workload baseline bằng JMeter: 50 threads, p95 các thao tác nghiệp vụ 16 ms, không lỗi, đạt SLO. Khi chạy lại script k6 trên máy Windows, baseline tái lập được nhưng kết quả PASS của spike sau tune chưa tái lập.

Trịnh Hồ Minh Thắng xây dựng web automation bằng React và Node.js/Express. Người dùng cung cấp một HAR đã che dữ liệu nhạy cảm cùng hai script k6; server phân tích source bằng Acorn, chạy k6 smoke, hiển thị rubric 10 tiêu chí và cho phép người chấm duyệt kết quả. Sau khi kết nối ChatGPT, người dùng có thể yêu cầu Luna nhận xét source hoặc đề xuất threshold và correlation. Các đề xuất được trả dưới dạng JSON và chuyển thành bảng trên giao diện.

Lần chạy dùng để lập báo cáo có mã `AUD-20261023-E85CDC`. Hai file thực tế Gemini và Claude cùng được chấm 10/10; mỗi file hoàn tất một iteration với hai HTTP request, không có request/check thất bại. Đây là kết quả kiểm tra khả năng chạy của các nhánh được thực thi, không phải kết luận về sức chịu tải hay chất lượng của mô hình AI nói chung. Evidence gồm ảnh web, source, summary JSON, log k6 và log kiểm thử bộ đánh giá.

Phần bài tập áp dụng (chương 7) là website [Performance Lab](https://group4-performance-lab.onrender.com/) do nhóm xây dựng: người học làm lần lượt 4 bài Smoke, Baseline, Stress, Spike dựa trên số liệu k6 thật của nhóm và trả lời 16 câu trắc nghiệm.

## Mục lục

1. [Mục tiêu và case study](#1-mục-tiêu-và-case-study)
2. [Cơ sở lý thuyết](#2-cơ-sở-lý-thuyết)
3. [Khảo sát và lựa chọn công cụ](#3-khảo-sát-và-lựa-chọn-công-cụ)
4. [Thực nghiệm k6 của Lê Nguyễn Quốc Thái](#4-thực-nghiệm-k6-của-lê-nguyễn-quốc-thái)
5. [Thực nghiệm JMeter của Võ Hữu Thắng](#5-thực-nghiệm-jmeter-của-võ-hữu-thắng)
6. [Web automation và ứng dụng AI của Trịnh Hồ Minh Thắng](#6-web-automation-và-ứng-dụng-ai-của-trịnh-hồ-minh-thắng)
7. [Bài tập áp dụng](#7-bài-tập-áp-dụng)
8. [Kết luận và phân công](#8-kết-luận-và-phân-công)
9. [Tài liệu tham khảo và chỉ mục evidence](#9-tài-liệu-tham-khảo-và-chỉ-mục-evidence)

## 1 Mục tiêu và case study

### 1.1 Mục tiêu

Seminar giúp người học hiểu cách thiết kế workload, thu metric, đặt điều kiện chấp nhận và kiểm tra tính đúng đắn của script trước khi dùng nó để tạo tải. Báo cáo trình bày cả thao tác thực hiện và evidence của kết quả, phù hợp định hướng trong yêu cầu seminar của học phần.

Trong phần ứng dụng AI, câu hỏi thực nghiệm là: một script do LLM sinh ra có đáp ứng contract API, mô hình workload và điều kiện chạy cơ bản hay không? Việc đánh giá dùng cùng rubric cho hai file, không dựa vào tên nhà cung cấp hoặc lời tự nhận của LLM.

### 1.2 Hệ thống được kiểm thử

EShop có backend Express và SQLite, frontend khách hàng, frontend quản trị và ứng dụng mobile. Case study ở đây tập trung vào API đăng nhập, tìm kiếm, chi tiết sản phẩm và checkout. Backend SUT chạy ở cổng 3000; web audit là ứng dụng riêng, frontend ở cổng 5175 và server điều phối ở cổng 4000.

| Thành phần | Vai trò | Vị trí mã nguồn |
| --- | --- | --- |
| Backend SUT | Xử lý API nghiệp vụ, đọc/ghi SQLite | `backend/` |
| Frontend EShop | Giao diện thực hiện phiên thao tác để capture HAR | `frontend-web/` |
| Frontend audit | Upload, so sánh điểm, xem log, duyệt điểm và dùng AI | `ai-script-audit/frontend/` |
| Server audit | Nhận file, phân tích source, gọi k6 và lưu audit | `ai-script-audit/server/` |

Contract thực hành được đối chiếu với [API specification](../07_SourceCode/api_specification.md) và backend. Truy vấn checkout tạo bản ghi đơn hàng nên chạy trên dữ liệu test local. Frontend audit không tự khởi động hoặc thay thế SUT.

| Luồng | Request | Dữ liệu và checkpoint |
| --- | --- | --- |
| Login | `POST /api/login` | JSON email/password; status 200 và token tồn tại |
| Search | `GET /api/products?search=...` | Keyword được encode; status 200 |
| Detail | `GET /api/products/:id` | Product ID trong tập dữ liệu test 1–5; status 200 |
| Checkout | `POST /api/checkout` | Bearer token; JSON total_amount/shipping_address; status 200 và orderId |

### 1.3 Mô hình workload

Hai script thực tế đăng nhập trong mỗi iteration rồi chọn một trong ba hành động. Search có xác suất 55%, detail 25%, checkout 20%. Các khoảng think-time lần lượt là 1–3, 2–5 và 3–6 giây. Những xác suất này là mô hình đặt ra cho case study; cần nhiều iteration mới có thể quan sát phân phối thực nghiệm gần với mô hình.

## 2 Cơ sở lý thuyết

### 2.1 Kiểm thử hiệu năng và kiểm thử chức năng

**Kiểm thử chức năng** trả lời câu hỏi hệ thống có xử lý đúng yêu cầu nghiệp vụ hay không. Ví dụ trên EShop: thông tin đăng nhập hợp lệ có trả token không, checkout có tạo đơn và trả `orderId` không? Một response nhanh nhưng thiếu token vẫn không đáp ứng yêu cầu chức năng.

**Kiểm thử hiệu năng** xem xét tốc độ, lượng công việc xử lý được, tỷ lệ lỗi và sự ổn định trong một điều kiện tải xác định. Câu hỏi không chỉ là “API chạy được không?” mà còn là “API có tiếp tục trả đúng và đủ nhanh khi nhiều người dùng cùng hoạt động không?”. Vì thế, số đo cần đi kèm workload, môi trường và thời gian quan sát.

Trong bài này, checks xác nhận một phần tính đúng đắn của response; metric ghi nhận hành vi khi script chạy. Hai phần bổ sung cho nhau: không nên đo hiệu năng của một flow gửi sai endpoint, cũng không nên suy ra hệ thống chịu tải tốt chỉ từ một lần login thành công.

### 2.2 SUT, API contract và kịch bản nghiệp vụ

**SUT — System Under Test** là hệ thống được kiểm thử. Trong case study, SUT là backend EShop và dữ liệu SQLite mà nó sử dụng. Web audit là công cụ điều phối việc kiểm thử, không phải SUT và không thay thế backend.

**API contract** mô tả cách client và server trao đổi: URL, method, header, schema request/response và điều kiện thành công. Ví dụ, login của EShop là `POST /api/login` với JSON email/password và response có `token`; không được tự đổi thành `/api/auth/login` hoặc `accessToken` chỉ vì cách đó quen thuộc ở một dự án khác. Contract dùng trong bài được nêu ở [chương 1.2](#12-hệ-thống-được-kiểm-thử).

**Kịch bản nghiệp vụ** là chuỗi thao tác có mục tiêu và quan hệ phụ thuộc, chẳng hạn Login → Checkout. Một lần chạy kịch bản có thể chứa nhiều HTTP request. Do đó, cần tách “một giao dịch nghiệp vụ” khỏi “một request” khi đọc throughput hoặc đếm số mẫu.

Nếu SUT chưa chạy, k6 không có API để gọi. Khi đó kết quả kết nối thất bại phản ánh điều kiện chạy chưa đáp ứng; chưa đủ để kết luận logic script sai. Ngược lại, SUT hoạt động nhưng script dùng sai endpoint là vấn đề cần đối chiếu với contract.

### 2.3 Các loại kiểm thử hiệu năng và baseline

Các kiểu kiểm thử khác nhau ở mục tiêu, hình dạng tải và thời gian duy trì. Không có một số VU cố định phù hợp cho mọi hệ thống; profile phải dựa trên bối cảnh và rủi ro cần khảo sát. Nguồn: [k6 — các loại load test](https://grafana.com/docs/k6/latest/testing-guides/test-types/).

| Khái niệm | Câu hỏi cần trả lời | Ví dụ thiết kế cho EShop, không phải số liệu đã chạy |
| --- | --- | --- |
| Smoke test | Script và SUT có hoạt động với tải rất nhỏ không? | Chạy một iteration, kiểm tra login và action được chọn trước khi tạo tải lớn |
| Load test | Hệ thống hoạt động ra sao ở mức sử dụng dự kiến? | Duy trì một mức người dùng đại diện, đo thời gian response và lỗi |
| Stress test | Khi vượt mức tải bình thường, hệ thống suy giảm như thế nào? | Tăng tải qua nhiều mức, theo dõi độ trễ, lỗi và khả năng phục hồi |
| Spike test | Hệ thống phản ứng thế nào trước tải tăng đột ngột? | Tăng mạnh lượt tìm kiếm/checkout trong một khoảng ngắn rồi hạ tải |
| Soak test | Hệ thống có ổn định khi tải kéo dài không? | Duy trì tải lâu để quan sát xu hướng RAM, độ trễ và lỗi theo thời gian |

Smoke cần nhỏ và ngắn, ưu tiên phát hiện sai flow hoặc cấu hình. Stress tập trung vào tải cao hơn thông thường; spike tập trung vào tốc độ biến đổi tải; soak tập trung vào thời gian kéo dài. Các hướng dẫn tương ứng: [smoke](https://grafana.com/docs/k6/latest/testing-guides/test-types/smoke-testing/), [stress](https://grafana.com/docs/k6/latest/testing-guides/test-types/stress-testing/), [spike](https://grafana.com/docs/k6/latest/testing-guides/test-types/spike-testing/) và [soak](https://grafana.com/docs/k6/latest/testing-guides/test-types/soak-testing/).

**Baseline** là bộ số liệu nền dùng làm mốc so sánh, không đồng nghĩa với một số VU mặc định. Baseline chỉ có ý nghĩa khi ghi rõ source, dữ liệu, môi trường và profile. Khi đánh giá tối ưu trước/sau, thay đổi cả workload lẫn code sẽ khiến việc quy kết nguyên nhân thiếu cơ sở.

Web audit trong báo cáo giới hạn smoke ở **1 VU × 1 iteration**, với timeout tiến trình 45 giây. Timeout là giới hạn vận hành của công cụ, không phải yêu cầu mỗi request được phép mất 45 giây. Kết quả smoke ở chương 6 không thay thế kết quả load, stress hoặc soak.

### 2.4 Script k6 và vòng đời thực thi

**Script k6** là chương trình mô tả request, dữ liệu, điều kiện kiểm tra và cấu hình tải. Script chạy bằng k6, không chạy như một ứng dụng Node.js thông thường. Trong hệ thống này, Node.js/Express khởi chạy tiến trình k6; chính k6 mới thực thi hai script và gọi SUT.

| Thành phần | Vai trò | Liên hệ với source của bài |
| --- | --- | --- |
| Init | Import module, khai báo dữ liệu và hàm | Import `k6/http`, khai báo `BASE_URL`, tập keyword và helper |
| `options` | Khai báo cấu hình tải và thresholds | Các script có profile nhỏ và điều kiện kiểm tra metric |
| `setup()` | Chuẩn bị dữ liệu trước phần VU, nếu cần | Là khái niệm mở rộng; hai script trong evidence không bắt buộc dùng |
| `default` hoặc hàm scenario | Chứa logic lặp của VU | Hai script login rồi chọn một action trong mỗi iteration |
| `teardown()` | Xử lý kết thúc, nếu cần | Không được mặc định coi là đã có dọn dữ liệu nếu source không khai báo |

Tách vòng đời giúp hiểu vị trí của login: đặt login trong hàm iteration sẽ tạo số request khác với đăng nhập một lần trước các vòng lặp. Phải đọc source thực tế thay vì chỉ suy luận từ tên “test người dùng”. Nguồn vòng đời: [k6 test lifecycle](https://grafana.com/docs/k6/latest/using-k6/test-lifecycle/).

### 2.5 Virtual user, iteration và concurrency

**Virtual user — VU** là đơn vị thực thi mô phỏng hoạt động của người dùng. VU chạy logic script; không có nghĩa là k6 tự mở một cửa sổ trình duyệt. Hai script trong báo cáo dùng HTTP API trực tiếp.

**Iteration** là một lần hoàn tất hàm scenario; với hai script này là một lần chạy hàm `default`. Nếu login thành công và action được thực thi, một iteration gồm Login → Search, Login → Detail hoặc Login → Checkout. Vì vậy **1 iteration không bằng 1 request**. Trong lần audit minh chứng, mỗi script có một iteration và hai HTTP request.

**Concurrency** nói tới mức hoạt động đồng thời, nhưng phải chỉ rõ đang đếm VU hay request đang xử lý. Nhiều VU không có nghĩa mọi VU đều đang chờ response cùng lúc: một số có thể đang ngủ think-time. Cũng không được hiểu `vus: 10` là server luôn nhận đúng 10 request mỗi giây.

Ngoài số VU còn phải đọc cách phân phối iteration trong scenario. Đặc biệt, cấu hình **1 VU × 1 iteration** của web chỉ cho một lượt chạy tổng cộng cho mỗi script, không chứng minh tất cả các nhánh của source đã được đi qua. Nguồn cơ chế lặp: [VU stage của k6](https://grafana.com/docs/k6/latest/using-k6/test-lifecycle/#the-vu-stage).

### 2.6 Workload, think-time và tốc độ tạo tải

**Workload** mô tả công việc hệ thống phải tiếp nhận: loại thao tác, tỷ lệ giữa chúng, dữ liệu, số người dùng hoặc tốc độ đến, thời lượng và nhịp tăng/giảm tải. Chỉ ghi “50 VU” chưa đủ để tái lập một thử nghiệm vì 50 VU chỉ tìm sản phẩm khác với 50 VU liên tục checkout.

Trong bài, biến ngẫu nhiên chọn Search ở khoảng `[0; 0,55)`, Detail ở `[0,55; 0,80)` và Checkout ở `[0,80; 1)`. Đây là tỷ lệ **action sau login**, không phải tỷ lệ của toàn bộ request HTTP. Ví dụ lý tưởng với 1.000 iteration đều hoàn tất: kỳ vọng khoảng 1.000 login và 550/250/200 action; tổng khoảng 2.000 request. Khi đó search chiếm khoảng 27,5% tổng request, không phải 55%. Số đếm thực tế dao động vì chọn ngẫu nhiên.

**Think-time** là khoảng nghỉ mô phỏng người dùng đọc hoặc quyết định. `sleep(1 + Math.random() * 2)` tạo khoảng nghỉ từ 1 đến dưới 3 giây, thường mô tả ngắn là 1–3 giây. Khoảng nghỉ làm iteration dài hơn nhưng không được cộng vào thời gian của HTTP request vừa hoàn tất.

**Throughput** là lượng công việc hoàn thành trong một đơn vị thời gian. **RPS** tính số request/giây; iteration/giây tính số lượt kịch bản/giây. Trong ví dụ một iteration có hai request, hai tốc độ không bằng nhau. Cần ghi cả số mẫu và khoảng đo, tránh so sánh các lần chạy chỉ bằng tổng số request.

Trong **closed model**, một VU bắt đầu lượt tiếp theo sau khi lượt trước hoàn tất, nên response chậm hoặc think-time dài có thể làm giảm tốc độ phát tải. **Open model** định lịch tốc độ bắt đầu iteration tương đối độc lập với thời gian hoàn tất, vẫn cần đủ tài nguyên VU. Vì vậy cùng một con số cấu hình nhưng khác mô hình tải có thể tạo áp lực khác nhau lên SUT. Nguồn: [k6 open and closed models](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/).

### 2.7 Metric, thời gian response và phân vị

**Metric** là đại lượng quan sát được trong lần chạy. k6 có bốn nhóm chính: Counter cộng dồn, Gauge ghi nhận giá trị tức thời, Rate ghi nhận tỷ lệ và Trend tổng hợp phân bố của nhiều mẫu. Ví dụ, đếm request là Counter; tỷ lệ check đạt là Rate; phân bố thời gian request là Trend. Nguồn: [k6 metrics](https://grafana.com/docs/k6/latest/using-k6/metrics/).

| Metric hoặc đại lượng | Cách đọc | Điều cần đối chiếu |
| --- | --- | --- |
| `http_reqs` | Số request đã phát sinh | Nhánh nào chạy và có retry/redirect hay không |
| `checks` | Tỷ lệ các điều kiện check thành công | Một response có thể có nhiều check |
| `http_req_failed` | Tỷ lệ request bị k6 phân loại lỗi | Phân loại HTTP không thay thế kiểm tra token/orderId |
| `http_req_duration` | Thời gian gửi + chờ + nhận response | Không gồm thời gian DNS/kết nối ban đầu; không gồm sleep |
| Thời gian iteration | Thời gian thực hiện một lượt logic | Có thể chứa nhiều request, xử lý script và think-time |

Vì `http_req_duration` không bao gồm mọi pha kết nối, nó không phải toàn bộ thời gian người dùng chờ từ lúc thao tác giao diện. Với API test, cũng không dùng metric này để khẳng định trang React render nhanh. Định nghĩa các metric HTTP: [k6 built-in metrics](https://grafana.com/docs/k6/latest/using-k6/metrics/reference/).

**Average** là trung bình của các mẫu; **median/p50** là mốc giữa phân bố; **p95** và **p99** mô tả vùng gần cuối phân bố, giúp nhìn nhóm request chậm mà trung bình có thể che đi. Ví dụ minh họa: 95 request mất 100 ms và 5 request mất 2.000 ms cho trung bình 195 ms, nhưng vẫn có 5 lượt chậm tới 2 giây. Giá trị phân vị cụ thể phụ thuộc cách công cụ tính; p95 không phải “95% độ chính xác” của phép đo.

Có hai giới hạn quan trọng với case study. Thứ nhất, p95 từ hai mẫu chỉ tóm tắt hai request đó, không đủ đại diện cho tải thực. Thứ hai, metric tổng có thể trộn login và các action khác nhau. Cần xét riêng endpoint, status và số mẫu trước khi so sánh; response lỗi nhanh cũng không phải bằng chứng hiệu năng nghiệp vụ tốt.

### 2.8 Checkpoint, check, threshold và mục tiêu chấp nhận

**Checkpoint** là điểm xác nhận trạng thái mong đợi trong flow. Trong k6, `check()` đánh giá điều kiện Boolean của từng lần quan sát, chẳng hạn status bằng 200 hoặc token có dữ liệu. Một response có thể đạt check status nhưng không đạt check token. Check thất bại không tự dừng script hoặc tự làm exit status thất bại. Nguồn: [k6 checks](https://grafana.com/docs/k6/latest/using-k6/checks/).

**Threshold** là điều kiện chấp nhận trên metric đã thu, không phải một request mới. Nếu threshold không đạt thì k6 kết thúc với trạng thái failed. Ví dụ của bài được phân biệt như sau; nguồn cơ chế: [k6 thresholds](https://grafana.com/docs/k6/latest/using-k6/thresholds/).

| Cấu hình | Diễn giải | Không được hiểu thành |
| --- | --- | --- |
| `p(95)<500` | Phân vị 95 của thời gian request phải dưới 500 ms | Mọi request đều dưới 500 ms |
| `checks: rate>=0.99` | Tỷ lệ check thành công phải từ 99% | 99% request chắc chắn đúng toàn bộ nghiệp vụ |
| `http_req_failed: rate<0.01` | Tỷ lệ request lỗi phải dưới 1% | Tối đa 1% mọi loại lỗi trong toàn bộ ứng dụng |

Ví dụ tự tính: nếu 100 request đều trả status được k6 chấp nhận nhưng một response login thiếu token, HTTP failure rate có thể vẫn là 0%, trong khi check token thất bại. Nếu chỉ có hai request và một request lỗi, failure rate là 50%; vì vậy phải đọc cả tử số và mẫu số.

Trong case study, ngưỡng trong source là tiêu chuẩn khai báo trước khi chạy; ngưỡng Luna đề xuất là gợi ý để người kiểm thử xem xét sau khi đọc evidence. Chúng không cùng vai trò. Mục tiêu dịch vụ được nhóm thống nhất có thể được gọi là SLO; một số do AI sinh ra chưa tự trở thành SLO đã phê duyệt hoặc cam kết với người dùng.

Web còn có điều kiện **smoke pass** riêng: phải có request/check thực thi, đủ metric, không có lỗi được bộ đọc nhận diện, không có request/check thất bại, không timeout và exit code phù hợp. Đây là quy tắc của công cụ trong project, không phải định nghĩa chung của mọi smoke test. **Điểm rubric**, **smoke pass/fail** và **nhận xét AI** là ba kết quả cần đọc riêng.

### 2.9 HAR, redaction và record/playback

**HAR — HTTP Archive** lưu traffic HTTP của một phiên quan sát: URL, method, status, header, timing và dữ liệu request/response tùy bản ghi. HAR giúp xác định giao diện thật đã gọi API nào, nhưng chỉ phản ánh phiên đã ghi; không phải tài liệu đầy đủ cho mọi nhánh nghiệp vụ.

**Record/playback** gồm ghi lại tương tác và tái thực hiện kịch bản. Trong bài, Chrome DevTools ghi traffic; LLM và người kiểm thử chuyển thông tin đó thành script; k6 thực thi nghiệp vụ qua API. Đây không phải phát lại từng entry HAR nguyên xi: asset, preflight `OPTIONS` và cache cần được phân biệt với request nghiệp vụ.

**Redaction** là che dữ liệu nhạy cảm trước khi chia sẻ. Với EShop, cần kiểm tra password, token, cookie và thông tin cá nhân trong cả header, query và body. Không coi một bản HAR “sanitized” là mặc nhiên đã loại hết dữ liệu ứng dụng. Hướng dẫn thao tác Network/xuất HAR: [Chrome DevTools Network reference](https://developer.chrome.com/docs/devtools/network/reference/).

Trong quy trình của project, HAR hỗ trợ tạo và đối chiếu script; tải HAR lên không có nghĩa web tự chạy mọi request trong HAR. Manifest của báo cáo chỉ giữ method/path/status để minh chứng contract mà không công bố credential.

### 2.10 Parameterization, data driven và correlation

**Parameterization — tham số hóa** tách giá trị khỏi logic cố định để tái sử dụng script. Ví dụ của bài là `__ENV.BASE_URL`, keyword chọn từ danh sách và product ID trong tập test. **Data-driven testing** tổ chức việc chạy cùng logic với nhiều bộ dữ liệu, có thể từ mảng, JSON hoặc CSV; không bắt buộc dữ liệu phải ngẫu nhiên. Nguồn: [k6 data parameterization](https://grafana.com/docs/k6/latest/examples/data-parameterization/).

**Correlation** xử lý phụ thuộc dữ liệu giữa các bước: trích giá trị từ response trước rồi đưa vào request sau. Với EShop, token nhận từ login được truyền vào `Authorization: Bearer ...` của checkout. Token chép cứng từ HAR không phải correlation runtime và có thể hết hạn. Nguồn: [k6 correlation and dynamic data](https://grafana.com/docs/k6/latest/examples/correlation-and-dynamic-data/).

| Tình huống của EShop | Khái niệm | Lý do |
| --- | --- | --- |
| Thay địa chỉ server qua biến môi trường | Parameterization | Đổi giá trị cấu hình mà giữ logic |
| Chọn keyword/product ID từ tập hợp hợp lệ | Dữ liệu kiểm thử biến thiên | Giảm phụ thuộc vào một input duy nhất |
| Đọc token login rồi truyền vào checkout | Correlation | Request sau phụ thuộc response trước |
| Kiểm tra checkout trả `orderId` | Checkpoint | Xác nhận kết quả; chưa có bước tái dùng ID |

Một flow bền vững cần kiểm tra status/body, parse JSON an toàn và chặn request cần quyền nếu thiếu token. Trong bài, `orderId` là giá trị động nhưng chỉ được kiểm tra ở bước cuối; không bịa thêm request dùng `orderId` để gọi đó là correlation. Đồng thời, chọn dữ liệu hợp lệ vẫn quan trọng: ID ngoài tập test có thể tạo lỗi do dữ liệu, không phải do tải.

### 2.11 Phân tích tĩnh, phân tích động và rubric

**Phân tích tĩnh** xem source mà không chạy chương trình. Web dùng Acorn chuyển JavaScript thành **AST — Abstract Syntax Tree**, tức cây cấu trúc cú pháp, rồi nhận diện method, body, header, nhánh workload và sự truyền token. So với dò chuỗi bằng regex, cấu trúc giúp nhận ra các cách viết tương đương; tuy nhiên parser tạo AST không tự chứng minh logic đúng. Nguồn về parser: [Acorn](https://github.com/acornjs/acorn).

**Phân tích động** quan sát khi script thực thi: có kết nối được SUT không, response thế nào, check nào chạy, metric và exception ra sao. Một lần chạy chỉ chứng minh những đường đi thực tế đã xuất hiện. Source có nhánh checkout không đồng nghĩa smoke đã thực hiện checkout.

**Rubric** là bộ tiêu chí chấm có quy tắc và evidence. Project dùng chín tiêu chí source cùng một tiêu chí smoke, mỗi tiêu chí tối đa một điểm. Rubric giúp đối chiếu hai script nhất quán, nhưng tổng điểm không phải phần trăm khả năng chịu tải của SUT. Script có thể phù hợp nhiều tiêu chí source mà chưa chạy được do môi trường; ngược lại, chạy thành công một nhánh không chứng minh mọi yêu cầu trong source đều đạt.

**False positive/false negative** phải gắn với điều đang phát hiện. Nếu coi “script có lỗi” là kết quả dương tính, báo sai cho một source hợp lệ là false positive; bỏ sót một source thật sự sai là false negative. Với evaluator, cần test cả source hợp lệ viết theo nhiều cách và các bản sai có kiểm soát, không chỉ kiểm tra một ví dụ đạt.

### 2.12 Bottleneck, tuning và kiểm thử hồi quy

**Bottleneck — điểm nghẽn** là thành phần đang giới hạn khả năng xử lý trong điều kiện quan sát, có thể liên quan CPU, I/O, truy vấn, khóa dữ liệu hoặc hàng chờ. p95 tăng là dấu hiệu cần điều tra, chưa tự xác định được nguyên nhân. Với EShop, các truy vấn sản phẩm và thao tác ghi đơn là nơi có thể đặt giả thuyết; phải đối chiếu log/tài nguyên trước khi kết luận.

**Tuning** là điều chỉnh để cải thiện hành vi hệ thống. Một so sánh trước/sau cần giữ workload, nguồn dữ liệu và môi trường tương đương; ghi rõ thay đổi và chạy lại để xem lợi ích có tái lập không. Không nên gọi một lần đo nhanh hơn do nhánh random khác là kết quả tối ưu.

**Regression testing — kiểm thử hồi quy** kiểm tra thay đổi mới có làm hỏng hành vi đã có không. Trong phần web của Trịnh Hồ Minh Thắng, hồi quy áp dụng cho bộ chấm và parser k6. Điều này khác với load test của SUT: 15 test evaluator đạt cho thấy các tình huống kiểm thử bộ chấm đạt, không có nghĩa EShop đã chịu được 15 người dùng hoặc 15 mức tải.

### 2.13 AI hỗ trợ, evidence và khả năng tái lập

**LLM** được dùng để sinh script hoặc giải thích source và kết quả. Trong quy trình này, AI là bên đưa ra nội dung cần kiểm chứng, không phải nguồn xác nhận cuối cùng. Một nhận xét “source có correlation” không tương đương “checkout đã thành công ở runtime”.

**Structured output** là đầu ra có cấu trúc dữ liệu đã quy định, chẳng hạn JSON gồm metric, ngưỡng, lý do, evidence và cách kiểm chứng. Web kiểm tra schema để chuyển kết quả Luna thành bảng. JSON đúng schema chỉ bảo đảm có cấu trúc phù hợp; nội dung vẫn có thể thiếu căn cứ hoặc chưa phù hợp mục tiêu nghiệp vụ.

**Evidence** là bằng chứng để truy lại kết luận: source đầu vào, audit ID, điều kiện chạy, summary, log, scorecard, ảnh giao diện và output AI. **Khả năng tái lập** là việc người khác có đủ dữ liệu/cấu hình để thực hiện lại và đối chiếu; không đòi hỏi mọi chữ số timing giống nhau giữa các máy hoặc giữa các nhánh ngẫu nhiên.

**Semi-automation** trong bài nghĩa là người dùng vẫn chuẩn bị HAR, yêu cầu sinh source và duyệt kết quả; server tự làm phần phân tích/chạy/thu bằng chứng. Người kiểm thử giữ quyền kết luận. Bộ evidence chương 6 minh họa cách kết nối khái niệm với một lần thực hành có thể truy vết, thay vì chỉ đưa tổng điểm hoặc ảnh màu xanh.

## 3 Khảo sát và lựa chọn công cụ

| Công cụ | Vai trò trong seminar | Điểm phù hợp với case study | Giới hạn cần xét |
| --- | --- | --- | --- |
| k6 | Chạy script API và thu metric | Script JavaScript, checks/thresholds rõ trong source, chạy CLI | Cần hiểu contract và thiết kế workload; metric đẹp không chứng minh flow đúng |
| Apache JMeter | Workload và đối chiếu của Võ Hữu Thắng | Test plan, sampler, extractor, assertion và báo cáo | Cần kiểm soát cấu hình để so sánh công bằng với k6 |
| Chrome DevTools | Capture HAR làm đầu vào | Quan sát traffic của phiên thao tác EShop | HAR cần chọn lọc và che dữ liệu nhạy cảm |
| LLM sinh script | Tạo source thử nghiệm từ HAR và prompt | Giảm thao tác viết khung script, dễ tạo các phiên bản để đối chiếu | Có thể suy đoán sai endpoint, schema hoặc flow |
| Luna trong web | Nhận xét source và gợi ý threshold/correlation | Dùng source và runtime evidence cùng một lần audit; JSON có cấu trúc | Đầu ra cần được người dùng kiểm tra; smoke ít mẫu không tạo ra baseline đáng tin cậy |
| Acorn | Parse JavaScript cho bộ chấm | Nhận diện cấu trúc thay vì chỉ dò chuỗi | Phân tích do nhóm xây dựng hỗ trợ các mẫu phổ biến, không chứng minh mọi chương trình JS |

JMeter có tài liệu chính thức về test plan, recording và dashboard tại [User Manual](https://jmeter.apache.org/usermanual/index.html). Acorn được dùng như JavaScript parser theo [mã nguồn dự án](https://github.com/acornjs/acorn). Các nhận xét về tích hợp web trong bảng được rút ra từ mã nguồn và thực nghiệm của nhóm, không phải benchmark giữa các công cụ.

### 3.1 So sánh k6 và JMeter theo từng khía cạnh

Nhóm chạy thực tế cả hai công cụ trên cùng SUT: k6 ở chương 4 (smoke, baseline, spike, soak, stress) và JMeter ở chương 5 (smoke, baseline). Cột "Thực nghiệm của nhóm" chỉ ghi điều đã làm hoặc gặp trong hai chương đó; các ý không thử nghiệm được ghi rõ.

| Khía cạnh | k6 | Apache JMeter | Thực nghiệm của nhóm |
| --- | --- | --- | --- |
| Cách viết kịch bản | Code JavaScript (`smoke.js`, `baseline.js`, thư viện trong `lib/`) | Test plan `.jmx` (XML), dựng bằng GUI từ Thread Group, Sampler, Controller | Script k6 đọc và review dễ trong git, web audit ở chương 6 phân tích được bằng Acorn. `eshop_workload.jmx` dài khoảng 26 KB XML, khó đọc khi so sánh thay đổi |
| Record and Playback | CLI không có recorder; ghi bằng HAR rồi chuyển thành script (công cụ của Grafana như k6 Studio, hoặc tự viết) | Có sẵn HTTP(S) Test Script Recorder, ghi qua proxy | Nhóm ghi HAR bằng Chrome DevTools rồi cho LLM sinh script k6 (mục 2.9, chương 6). Test plan JMeter dựng thủ công, không dùng recorder (mục 5.2) |
| Data driven | `SharedArray` đọc CSV/JSON một lần, dùng chung cho mọi VU | CSV Data Set Config hoặc script JSR223 | Cả hai đọc `test_accounts.csv`. k6 dùng 10.000 tài khoản, 200 sản phẩm, 12 từ khóa có trọng số, kiểm tra SHA-256 manifest và `preflight()` trước tải (mục 4.1.2); JMeter dùng JSR223 chọn keyword và product ID ngẫu nhiên |
| Correlation | Đọc `res.json()`, lưu token vào biến của VU, đưa vào header | Regular Expression Extractor hoặc JSON Extractor, gọi lại bằng `${token}` trong HTTP Header Manager | Cả hai lấy token từ Login và gửi `Authorization: Bearer` cho Checkout |
| Checkpoints | `check()` kiểm tra status/body (không dừng test); `thresholds` quyết định PASS/FAIL cả bài và exit code | Assertion (Response, JSON, Duration...) đánh dấu từng sample lỗi; không có cơ chế đánh dấu cả bài PASS/FAIL theo SLO | k6: thresholds theo từng API và từng phase (25/25 ở baseline và soak). JMeter: nhóm phải viết `summarize.cjs` để tự tính SLO từ JTL |
| Mô hình tải | `scenarios`, `stages`: dễ mô tả bậc thang, tăng đột ngột, cửa sổ đo theo phase | Thread Group với ramp-up và duration; profile bậc thang phức tạp cần thêm plugin hoặc nhiều Thread Group | Stress 10 bậc, spike và soak chỉ chạy bằng k6; JMeter chỉ chạy baseline |
| Tỷ lệ nghiệp vụ | Tự viết logic chọn nhánh ngẫu nhiên trong code | Throughput Controller (Percent Executions) | JMeter đạt tỷ lệ thực tế 55.253/24.961/19.786% so với mục tiêu 55/25/20 (mục 5.3) |
| Báo cáo | Tóm tắt cuối bài, `--summary-export` JSON, web dashboard xuất HTML | File JTL, HTML dashboard (`-e -o`), Listener trong GUI | Dùng cả hai loại HTML report; Listener GUI của JMeter bị tắt khi chạy tải |
| Chạy CLI / CI | Một file thực thi; exit code khác 0 khi threshold fail nên dễ gắn vào CI | Chạy `-n` không GUI; cần Java | Bài đo dùng JMeter 5.6.3 với Java 17 (mục 5.1); máy chạy phải cài đúng phiên bản Java tương thích |
| Mức độ dễ học | Cần biết JavaScript | GUI trực quan cho người mới nhưng nhiều loại element | Không đo định lượng |
| Kết hợp AI | Script là code nên LLM sinh trực tiếp từ HAR và dễ kiểm tra tự động | AI sinh `.jmx` XML khó kiểm tra hơn | Nhóm dùng Gemini/Claude sinh script k6 và chấm bằng rubric (chương 6); không thử sinh `.jmx` bằng AI |
| Chi phí | Mã nguồn mở, miễn phí | Mã nguồn mở, miễn phí | Cả hai chạy local, không tốn phí |

Locust (viết kịch bản bằng Python) chỉ được khảo sát ở giai đoạn proposal và không chạy thử, vì thêm công cụ thứ ba sẽ dàn mỏng thời gian của nhóm ([proposal](../05_PhanCong/Tool_Survey_Proposal.md)).

### 3.2 Đánh giá và lựa chọn

- **k6** phù hợp khi kịch bản cần quản lý như code, review trong git, chạy trong CI với tiêu chí PASS/FAIL rõ ràng, hoặc khi cần profile tải phức tạp như stress nhiều bậc và spike. Điểm yếu nhóm gặp: không có GUI và recorder trong CLI, nên người mới phải đọc code; `check()` thất bại không làm bài fail nếu không khai báo threshold tương ứng.
- **JMeter** phù hợp khi người kiểm thử quen giao diện đồ họa, cần ghi kịch bản bằng recorder, hoặc tổ chức đã có sẵn test plan `.jmx`. Điểm yếu nhóm gặp: file `.jmx` khó review, phụ thuộc phiên bản Java, không tự kết luận PASS/FAIL theo SLO nên phải viết thêm script tính toán.
- **Lựa chọn của nhóm:** k6 là công cụ chính cho mọi loại test tải; JMeter dùng để dựng lại cùng workload baseline và đối chiếu kết quả.
- Không kết luận công cụ nào nhanh hơn từ bảng số liệu ở mục 5.3: hai bài khác cấu hình workload, dữ liệu, hệ điều hành và cửa sổ đo.

## 4 Thực nghiệm k6 của Lê Nguyễn Quốc Thái

Phần thực nghiệm do **Lê Nguyễn Quốc Thái — MSSV 23120352** phụ trách trên hệ thống EShop, gồm 6 lượt đo chính thức ngày **06/11/2026**: `Smoke`, `Baseline`, `Spike`, `Soak` (rút gọn 15 phút), `Stress` trên SUT gốc và `Stress` sau tuning SQLite (`WAL` + index). Câu hỏi thực nghiệm là: EShop có đạt SLO ở tải ngày thường, tải duy trì kéo dài, sốc tải đột ngột và tải bậc thang hay không; hệ thống có tự phục hồi sau quá tải và tuning SQLite cải thiện được những vùng tải nào?

### 4.1 Môi trường, dữ liệu và phương pháp đánh giá

#### 4.1.1 Môi trường thực nghiệm và bộ thu Telemetry

EShop dùng backend Node.js/Express và cơ sở dữ liệu SQLite embedded; k6 gọi trực tiếp API HTTP (không mở trình duyệt) và chạy cùng một máy Linux với SUT. Toàn bộ các lượt đo tải (`02`–`06`) gắn bộ thu telemetry tự động cho đúng tiến trình backend thay vì ghi chép thủ công.

| Thành phần | Cấu hình thực nghiệm |
| --- | --- |
| Backend gốc | `backend/server.js`, SQLite chế độ journal mặc định (`DELETE`), cổng `3000` (`BASE_URL=http://localhost:3000`) |
| Backend tối ưu | `tuned-backend/server.js`, bật `PRAGMA journal_mode=WAL` và tạo index `idx_products_name ON products(name)` |
| Load generator | k6 chạy local qua các runner `performance/k6/run-*.sh`, xuất `summary.json`, `measurement-timeline.json` và HTML report |
| Telemetry tiến trình | [`telemetry/node.cjs`](../07_SourceCode/performance/k6/telemetry/node.cjs) lấy mẫu CPU (`100% = 1 core`) và RAM (`RSS MiB`) của tiến trình backend mỗi giây trong **30s trước k6**, suốt bài đo và **60s sau k6**; phân tích tự động theo pha qua [`lib/server_analyze.py`](../07_SourceCode/performance/k6/lib/server_analyze.py) |

#### 4.1.2 Dữ liệu kiểm thử, correlation và checkpoints

Để tránh hiện tượng tái sử dụng quá ít tài khoản hay sản phẩm ở tải cao, bộ dữ liệu kiểm thử được nâng quy mô và kiểm tra toàn vẹn bằng SHA-256 trong [`data/test-data-manifest.json`](../07_SourceCode/performance/k6/data/test-data-manifest.json) ngay ở pha init ([`lib/data.js`](../07_SourceCode/performance/k6/lib/data.js)), đồng thời xác nhận khớp DB bằng `preflight()` trước khi phát tải:

- **Tài khoản (`test_accounts.csv`):** **10.000 tài khoản** (`user1@eshop.com`..`user10000@eshop.com`), cấp phát vòng tròn theo `exec.scenario.iterationInTest % accounts.length`.
- **Sản phẩm (`test_products.csv`):** **200 sản phẩm** (ID 1–200) dùng cho luồng Detail, Cart và Checkout.
- **Từ khóa tìm kiếm có trọng số:** **12 từ khóa** (`iPhone` 25%, `Samsung` 20%, `MacBook` 15%, `AirPods` 10%, `Keychron` 8%, `Sony` 6%, `Logitech` 5%, `iPad` 4%, `Dell` 3%, `LG` 2%, `Anker` 1%, `ASUS` 1%), mỗi truy vấn đối chiếu tập kết quả trả về khớp đúng `expectedIds`.
- **Correlation & đếm lỗi nghiệp vụ:** Mỗi thao tác cần xác thực (`Cart` hoặc `Checkout`) đều gọi **Login riêng** trong chính lượt đó để trích `body.token` và gắn vào header `Authorization: Bearer <token>`. Nếu Login thất bại, kịch bản tăng `business_requests_skipped`, **không** gửi request thiếu token và ghi nhận 1 lượt `business_operations_failed`.

| API | Endpoint | Điều kiện `check()` bắt buộc (status + body) |
| --- | --- | --- |
| Login | `POST /api/login` | Status `200`, `body.token` tồn tại khác rỗng |
| Search | `GET /api/products?search=...` | Status `200`, mảng kết quả khớp chính xác tập `expectedIds` của từ khóa |
| Detail | `GET /api/products/:id` | Status `200`, `body.id` khớp ID sản phẩm được yêu cầu |
| Cart | `POST /api/cart` (Bearer) | Status `200`, `body.message` xác nhận thêm giỏ hàng thành công |
| Checkout | `POST /api/checkout` (Bearer) | Status `200`, `body.orderId` hợp lệ |

#### 4.1.3 Mô hình tải khép kín và tiêu chí chấp nhận (SLO)

Các bài đo tải dùng mô hình khép kín (`ramping-vus`), timeout HTTP `10s`, gắn tag `phase` tại thời điểm bắt đầu request để tách riêng các cửa sổ đo (`steady`, `hold_*`, `recovery_1`). Tiêu chí chấp nhận khai báo tập trung tại [`lib/metrics.js`](../07_SourceCode/performance/k6/lib/metrics.js):

| Phạm vi áp dụng | Metric | Ngưỡng SLO | Số thresholds |
| --- | --- | --- | --- |
| Smoke (`smoke.js`) | `http_req_duration`, `checks` | `p(95) < 500 ms`, `rate == 1.0` | **2** |
| Mỗi cửa sổ đo (`steady`, `hold_*`, `recovery_1`) — Tổng phase & từng API (`login`, `search`, `detail`, `cart`, `checkout`) | `http_req_duration`, `http_req_failed`, `checks`, `http_reqs` | `p(95) < 500 ms`, `rate < 0.01`, `rate >= 0.99`, `count > 0` | **24 / phase** |
| Mỗi cửa sổ đo — Toàn phase | `business_operations_failed` | `rate < 0.01` | **1 / phase** |

Tổng số thresholds đánh giá PASS/FAIL của từng bài: **Smoke = 2**, **Baseline = 25**, **Soak = 25**, **Spike = 75** (3 pha), **Stress = 275** (11 pha). Một bài chỉ **PASS** khi đạt 100% thresholds đã cấu hình.

### 4.2 Hướng dẫn chạy và thiết kế kịch bản tải

Quy trình tái lập đầy đủ được ghi trong [`performance/k6/README.md`](../07_SourceCode/performance/k6/README.md). Tóm tắt các lệnh chạy chính từ thư mục gốc `07_SourceCode/`:

```bash
# 1. Nạp dữ liệu 10.000 tài khoản & 200 sản phẩm vào DB mục tiêu và khởi động backend
node performance/k6/data/seed.js
node backend/server.js               # Hoặc: node tuned-backend/server.js

# 2. Chạy lần lượt 5 kịch bản (tự động thu telemetry CPU/RAM; thêm TELEMETRY=0 nếu muốn tắt)
./performance/k6/run-smoke.sh
./performance/k6/run-baseline.sh
./performance/k6/run-spike.sh
./performance/k6/run-soak.sh
./performance/k6/run-stress.sh
```

Nhóm thiết kế **2 mô hình workload** phản ánh hai bối cảnh sử dụng khác nhau (cùng khoảng think-time: Search `1–3s`, Detail `2–5s`, Cart `1–3s`, Checkout `3–6s`):

| Mô hình workload | Tệp nguồn | Search | Detail | Cart (có Login) | Checkout (có Login) | Bài áp dụng |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| Ngày thường (*Normal-day*) | [`lib/normal-day-workload.js`](../07_SourceCode/performance/k6/lib/normal-day-workload.js) | 55% | 25% | 14% | 6% | Baseline, Soak |
| Cao điểm (*Black Friday*) | [`lib/black-friday-workload.js`](../07_SourceCode/performance/k6/lib/black-friday-workload.js) | 40% | 20% | 22% | 18% | Spike, Stress |

Lịch phát tải của 5 kịch bản:

| Kịch bản | Profile tải (VUs & thời lượng) | Tổng thời lượng | Cửa sổ chấm SLO |
| --- | --- | --- | --- |
| Smoke | 1 VU × 1 iteration tuần tự 5 API | ~5s | Toàn bài |
| Baseline | `0→50` (60s) → `steady 50` (300s) → `50→0` (60s) | 7 phút | `steady` (1 pha) |
| Spike | `0→50` (10s) → `hold_50` (30s) → `50→800` (10s) → `hold_800` (60s) → `800→50` (10s) → `recovery_1` (60s) | 2 phút 30s | `hold_50`, `hold_800`, `recovery_1` (3 pha) |
| Soak (rút gọn) | `0→400` (60s) → `steady 400` (900s) → `400→0` (60s) | 17 phút | `steady` (1 pha) |
| Stress | 10 bậc `200→2000` VUs (mỗi bậc: ramp 30s + `hold` 120s) → `recovery_1` 50 VUs (60s) | 26 phút | `hold_200`..`hold_2000`, `recovery_1` (11 pha) |

### 4.3 Kết quả thực nghiệm trên SUT gốc

#### 4.3.1 Tổng quan 6 lượt đo ngày 06/11/2026

Bảng dưới đây tổng hợp toàn bộ 6 lượt đo chính thức (bao gồm cả lượt Stress sau tuning để đối chiếu nhanh); bấm vào từng mã Run hoặc Báo cáo gốc để tra cứu bảng đầy đủ theo từng API và từng pha.

| Bài (Cấu hình) | Run ID & Dữ liệu gốc | Cửa sổ hiển thị | VUs / Thời lượng | Requests | RPS | p50 (ms) | p95 (ms) | p99 (ms) | HTTP lỗi | Thresholds / Kết luận |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Smoke (Gốc) | [`cVgZoy`](../07_SourceCode/performance/k6/output/smoke-20261106-201703-cVgZoy/summary.json) · [BC 01](../07_SourceCode/performance/k6/reports/01-smoke-test-report.md) | Toàn bài | 1 VU × 1 iter (~5.05s) | 5 | 0.990 | 4.015 | 20.644 | — | 0.000% | 2/2 — **PASS** |
| Baseline (Gốc) | [`cXQggA`](../07_SourceCode/performance/k6/output/baseline-20261106-180216-cXQggA/summary.json) · [BC 02](../07_SourceCode/performance/k6/reports/02-baseline-test-report.md) | `steady` | 50 VUs / 300s | 7141 | 23.803 | 1.846 | 4.675 | 11.878 | 0.000% | 25/25 — **PASS** |
| Spike (Gốc) | [`CyyDmN`](../07_SourceCode/performance/k6/output/spike-20261106-182250-CyyDmN/summary.json) · [BC 04](../07_SourceCode/performance/k6/reports/04-spike-test-report.md) | `hold_800` | 800 VUs / 60s | 24796 | 413.267 | 2.118 | 10.476 | 244.433 | 0.004% | 75/75 — **PASS** |
| Soak (Gốc) | [`BINgxV`](../07_SourceCode/performance/k6/output/soak-20261106-195208-BINgxV/summary.json) · [BC 05](../07_SourceCode/performance/k6/reports/05-soak-test-report.md) | `steady` | 400 VUs / 900s | 170375 | 189.306 | 1.592 | 10.089 | 99.743 | 0.001% | 25/25 — **PASS** |
| Stress (Gốc) | [`JpCHYG`](../07_SourceCode/performance/k6/output/stress-20261106-185434-JpCHYG/summary.json) · [BC 03](../07_SourceCode/performance/k6/reports/03-stress-test-report.md) | Toàn bài 26m* | 200–2000 VUs + rec | 663083 | 423.794 | 3.239 | 2428.076 | 7193.319 | 1.615% | 199/275 — **FAIL** |
| Stress (Tuned) | [`ryYFCZ`](../07_SourceCode/performance/k6/output/stress-20261106-201722-ryYFCZ/summary.json) · [BC 06](../07_SourceCode/performance/k6/reports/06-tuned-stress-test-report.md) | Toàn bài 26m* | 200–2000 VUs + rec | 805693 | 514.971 | 1.799 | 264.619 | 1035.038 | 0.027% | 260/275 — **FAIL** |

*\*Ghi chú:* Hai dòng Stress hiển thị thống kê toàn bài để thấy quy mô 26 phút đo; kết luận PASS/FAIL thực tế được đánh giá riêng trên từng cửa sổ trong mục 4.3.4 và 4.4.2. Số liệu Smoke lấy trực tiếp từ `summary.json` của run `cVgZoy` (`p95 = 20.644 ms`), khớp tuyệt đối với Bài 1 Chương 7.

#### 4.3.2 Smoke, Baseline và Soak (Workload ngày thường)

- **Smoke (`smoke-20261106-201703-cVgZoy`):** 1 VU đi trọn luồng `Login → Search → Detail → Cart → Checkout` trong ~5.05s, đạt 5 requests, 10/10 checks (`100%`), `p50 = 4.015 ms`, `p95 = 20.644 ms`, 0% lỗi (**2/2 PASS**), xác nhận contract và correlation hoạt động đúng trước khi chạy tải lớn ([báo cáo gốc 01](../07_SourceCode/performance/k6/reports/01-smoke-test-report.md)).
- **Đối chiếu Baseline (50 VUs × 5 phút) và Soak rút gọn (400 VUs × 15 phút):** Cả hai dùng cùng workload ngày thường và đều đạt **25/25 thresholds PASS**. Bảng dưới đặt cạnh nhau số liệu từng API trong cửa sổ `steady`:

| API | Baseline `steady` (50 VUs) — Reqs | Baseline `p95` (ms) | Baseline Lỗi HTTP | Soak `steady` (400 VUs) — Reqs | Soak `p95` (ms) | Soak Lỗi HTTP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Login | 1228 | 4.157 | 0.000% | 28293 | 8.240 | 0.007% |
| Search | 3250 | 3.054 | 0.000% | 78045 | 7.186 | 0.000% |
| Detail | 1435 | 2.686 | 0.000% | 35745 | 7.019 | 0.000% |
| Cart | 845 | 1.590 | 0.000% | 19901 | 1.684 | 0.000% |
| Checkout | 383 | 13.249 | 0.000% | 8391 | 27.399 | 0.000% |
| **Tổng `steady`** | **7141** | **4.675** | **0.000%** | **170375** | **10.089** | **0.001%** |

Khi tải tăng gấp 8 lần từ 50 lên 400 VUs và kéo dài 15 phút, thông lượng tăng tương xứng từ `23.803` lên `189.306 req/s`; `Checkout` luôn có `p95` cao nhất do thao tác ghi đơn vào SQLite (`13.249 ms` → `27.399 ms`) nhưng vẫn thấp hơn rất nhiều so với ngưỡng `500 ms`. Toàn bài Soak ghi nhận chỉ 2 request `Login` lỗi (kèm 2 lượt skipped, tỷ lệ lỗi nghiệp vụ `0.001%`). Bảng phân vị đầy đủ (`p50/p95/p99`) và thống kê toàn bài xem tại [báo cáo 02 (Baseline)](../07_SourceCode/performance/k6/reports/02-baseline-test-report.md) và [báo cáo 05 (Soak)](../07_SourceCode/performance/k6/reports/05-soak-test-report.md).

#### 4.3.3 Spike trên SUT gốc (50 → 800 → 50 VUs)

Bài Spike (`spike-20261106-182250-CyyDmN`, workload Black Friday) tăng đột ngột tải gấp 16 lần trong 10 giây rồi giữ 800 VUs trong 60 giây trước khi hạ về 50 VUs. Toàn bài phát `27109` requests (`175.068 req/s`) và đạt **75/75 thresholds PASS**:

| Cửa sổ đo | VUs / Thời lượng | Requests | RPS | p50 (ms) | p95 (ms) | p99 (ms) | HTTP lỗi | Checks | Lỗi nghiệp vụ | Kết quả |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `hold_50` | 50 / 30s | 793 | 26.433 | 2.650 | 26.542 | 29.550 | 0.000% | 100.000% | 0.000% | **PASS** |
| `hold_800` | 800 / 60s | 24796 | 413.267 | 2.118 | 10.476 | 244.433 | 0.004% | 99.996% | 0.006% | **PASS** |
| `recovery_1` | 50 / 60s | 1507 | 25.117 | 2.535 | 29.915 | 209.717 | 0.000% | 100.000% | 0.000% | **PASS** |

![Hình K6-1 Biểu đồ pha Spike trên SUT gốc](../07_SourceCode/performance/k6/reports/figures/01-spike-phase-chart.svg)

*Hình K6-1. Diễn biến `p95` (trục trái) và tỷ lệ HTTP lỗi (trục phải) qua 3 pha Spike trên SUT gốc (`spike-20261106-182250-CyyDmN`).*

Tại đỉnh 800 VUs, toàn bài chỉ phát sinh duy nhất 1 lỗi HTTP ở `Login` (`0.004%`, kèm 1 lượt skipped). Tuy nhiên `p99` tăng vọt lên `244.433 ms` (so với `p50 = 2.118 ms`), cho thấy tồn tại đuôi độ trễ khi hàng trăm kết nối dồn tới cùng lúc; sau khi hạ tải về `recovery_1`, tỷ lệ lỗi về `0.000%`. Chi tiết 5 API theo từng pha xem tại [báo cáo 04 (Spike)](../07_SourceCode/performance/k6/reports/04-spike-test-report.md) và [biểu đồ HTML tương tác](../07_SourceCode/performance/k6/reports/04-spike-phase-charts.html).

#### 4.3.4 Stress trên SUT gốc (200–2000 VUs + phục hồi)

Bài Stress (`stress-20261106-185434-JpCHYG`, workload Black Friday) tăng tải 10 bậc từ 200 đến 2000 VUs trong 26 phút. Toàn bài ghi nhận `663083` requests, `10711` lỗi HTTP (`1.615%`), `4472` lượt skipped do Login lỗi, **199/275 thresholds đạt (76 vi phạm) — FAIL**.

![Hình K6-2 Biểu đồ pha Stress trước tuning](../07_SourceCode/performance/k6/reports/figures/02-stress-untuned-phase-chart.svg)

*Hình K6-2. Diễn biến `p95` và tỷ lệ HTTP lỗi qua 10 bậc tải 200–2000 VUs và pha phục hồi trên SUT gốc (`stress-20261106-185434-JpCHYG`).*

- **Hành vi không đơn điệu ở vùng trung gian:** Vi phạm đầu tiên xuất hiện ở `hold_600` (`p95 = 718.715 ms`, FAIL), nhưng sang `hold_800` lại hạ về `8.411 ms` (PASS). Điều này cho thấy không thể kết luận ngưỡng chịu tải chỉ dựa vào một bậc vi phạm đơn lẻ.
- **Vùng suy thoái liên tục (1000–2000 VUs):** Từ `hold_1000` trở đi, hệ thống vi phạm liên tiếp cả độ trễ (`p95` leo từ `945.520 ms` lên `6640.532 ms` tại `hold_2000`) lẫn tỷ lệ lỗi (tại `hold_2000`: HTTP lỗi `10.932%`, lỗi nghiệp vụ `14.587%`, thông lượng tụt từ đỉnh `769.250 req/s` ở 1800 VUs xuống còn `539.067 req/s`).
- **Khả năng phục hồi:** Khi giảm tải về 50 VUs ở `recovery_1`, hệ thống tự phục hồi về **PASS** (`p95 = 320.834 ms`, HTTP lỗi `0.062%`). Số liệu từng pha của bản gốc được đặt đối chiếu trực tiếp với bản tối ưu tại bảng mục 4.4.2; bảng 55 dòng theo từng API và danh sách 76 vi phạm xem tại [báo cáo 03 (Stress gốc)](../07_SourceCode/performance/k6/reports/03-stress-test-report.md).

### 4.4 Tuning SQLite, đối chiếu Stress và phân tích Telemetry

#### 4.4.1 Cấu hình Tuning SQLite (`WAL` + Index)

Trên bản sao `tuned-backend/server.js`, nhóm áp dụng hai thay đổi dữ liệu và giữ nguyên toàn bộ logic API cũng như kịch bản k6:
1. Bật chế độ **Write-Ahead Logging (`PRAGMA journal_mode=WAL;`)** để các thao tác ghi (`POST /api/checkout`) ghi nối tiếp vào tệp `-wal` thay vì khóa độc quyền toàn bộ tệp database như chế độ `DELETE`, nhờ đó các truy vấn đọc (`Login`, `Search`, `Detail`) không bị chặn khi có writer hoạt động đồng thời (xem giải thích cơ chế tại [`tune-db/WAL.md`](../07_SourceCode/performance/k6/tune-db/WAL.md)).
2. Tạo chỉ mục **`CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);`** cho cột tên sản phẩm. *(Lưu ý giới hạn kỹ thuật: SQLite WAL vẫn chỉ cho phép một writer tại một thời điểm, và truy vấn tìm kiếm dạng `LIKE '%keyword%'` không tận dụng được B-tree index để loại bỏ quét bảng).*

![Hình K6-3 Cơ chế SQLite DELETE journal so với WAL](../07_SourceCode/performance/k6/tune-db/WAL.svg)

*Hình K6-3. So sánh cơ chế khóa đọc/ghi giữa SQLite journal mặc định (`DELETE`) và Write-Ahead Logging (`WAL`).*

Do `Baseline` (50 VUs), `Spike` (800 VUs) và `Soak` (400 VUs) đã đạt **100% SLO** ngay trên SUT gốc, đợt đánh giá sau tuning tập trung chạy lại đúng bài **Stress 200–2000 VUs** — nơi điểm nghẽn đọc/ghi SQLite bộc lộ rõ nhất.

#### 4.4.2 Đối chiếu Stress trước và sau tuning (11 pha)

Bảng dưới đối chiếu trực tiếp 11 cửa sổ giữa Stress gốc (`stress-20261106-185434-JpCHYG`) và Stress sau tuning (`stress-20261106-201722-ryYFCZ`):

| Cửa sổ | p95 (ms) Trước → Sau | RPS Trước → Sau | HTTP lỗi (%) Trước → Sau | Lỗi NV (%) Trước → Sau | Kết quả (Trước → Sau) |
| --- | ---: | ---: | ---: | ---: | --- |
| `hold_200` | `381.965 → 5.056` | `91.658 → 101.400` | `0.164 → 0.000` | `0.226 → 0.000` | PASS → **PASS** |
| `hold_400` | `96.243 → 15.020` | `200.475 → 202.675` | `0.008 → 0.004` | `0.012 → 0.006` | PASS → **PASS** |
| `hold_600` | `718.715 → 768.405` | `289.083 → 285.167` | `0.098 → 0.158` | `0.137 → 0.221` | FAIL → **FAIL** |
| `hold_800` | `8.411 → 59.030` | `407.908 → 404.042` | `0.002 → 0.006` | `0.003 → 0.009` | PASS → **PASS** |
| `hold_1000` | `945.520 → 4.292` | `449.800 → 510.117` | `0.741 → 0.000` | `1.032 → 0.000` | FAIL → **PASS** |
| `hold_1200` | `1139.754 → 117.396` | `540.975 → 601.225` | `0.747 → 0.012` | `1.042 → 0.017` | FAIL → **PASS** |
| `hold_1400` | `2540.663 → 6.228` | `558.025 → 709.100` | `0.811 → 0.001` | `1.131 → 0.002` | FAIL → **PASS** |
| `hold_1600` | `3940.081 → 6.636` | `538.275 → 814.783` | `1.584 → 0.000` | `2.207 → 0.000` | FAIL → **PASS** |
| `hold_1800` | `2433.126 → 758.822` | `769.250 → 862.000` | `0.564 → 0.063` | `0.783 → 0.088` | FAIL → **FAIL** |
| `hold_2000` | `6640.532 → 1021.388` | `539.067 → 936.625` | `10.932 → 0.068` | `14.587 → 0.095` | FAIL → **FAIL** |
| `recovery_1` | `320.834 → 13.328` | `26.850 → 26.433` | `0.062 → 0.000` | `0.105 → 0.000` | PASS → **PASS** |

![Hình K6-4 Đối chiếu Stress trước và sau tuning SQLite](../07_SourceCode/performance/k6/reports/figures/04-stress-comparison.svg)

*Hình K6-4. Đối chiếu trực tiếp 11 pha Stress giữa SUT gốc (`JpCHYG`) và SUT tuned (`ryYFCZ`) theo độ trễ `p95` (thang log10), tỷ lệ HTTP lỗi và thông lượng RPS. Xem thêm [biểu đồ riêng Stress tuned](../07_SourceCode/performance/k6/reports/figures/03-stress-tuned-phase-chart.svg) và [báo cáo gốc 06](../07_SourceCode/performance/k6/reports/06-tuned-stress-test-report.md).*

- **Cải thiện vượt bậc trên dải tải 1000–1600 VUs:** Toàn bộ 4 bậc `hold_1000`, `hold_1200`, `hold_1400`, `hold_1600` chuyển từ **FAIL sang PASS** (tại `1600 VUs`, `p95` giảm từ `3940.081 ms` xuống `6.636 ms`, `RPS` tăng từ `538.275` lên `814.783`, lỗi HTTP giảm từ `1.584%` về `0.000%`). Tổng số request hoàn tất toàn bài tăng **+21.5%** (`663083 → 805693`); tổng lỗi HTTP giảm từ **10711 (`1.615%`) xuống 220 (`0.027%`)**; số thresholds vi phạm giảm mạnh từ **76 xuống 15** (`260/275` đạt).
- **Giới hạn còn lại sau tuning:** Toàn bài vẫn **FAIL** do 15 vi phạm độ trễ `p95 >= 500 ms` tập trung tại 3 cửa sổ `hold_600` (`768.405 ms`), `hold_1800` (`758.822 ms`) và `hold_2000` (`1021.388 ms`). Đáng chú ý, ngay tại đỉnh `2000 VUs`, toàn bộ tiêu chí lỗi và checks đều đạt (`HTTP lỗi 0.068%`, `lỗi NV 0.095%`) và riêng API `Cart` xử lý trên RAM vẫn giữ `p95 = 409.102 ms < 500 ms`.

#### 4.4.3 Telemetry CPU và RAM tiến trình backend

Bảng dưới tổng hợp số liệu tài nguyên đo tự động bằng `telemetry/node.cjs` cho cả 5 bài tải (`02`–`06`), giúp đánh giá hành vi CPU, bộ nhớ RSS và độ trễ lấy mẫu (`Gap max` — dấu hiệu nghẽn vòng lặp sự kiện hoặc áp lực CPU):

| Bài đo (Thời lượng) | CPU TB / Max trong tải (%) | CPU pha chính (%) | RSS trước tải (MiB) | RSS TB / Max trong tải (MiB) | RSS sau 60s nghỉ (MiB) | Gap max (s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Baseline (`424s`) | `3.760 / 11.893` | `4.253` (`steady`) | `67.730` | `74.900 / 80.270` | `65.934` | `1.007` |
| Spike (`156s`) | `21.893 / 60.621` | `47.808` (`hold_800`) | `67.730` | `170.230 / 208.945` | `94.230` | `1.003` |
| Soak (`1026s`) | `22.205 / 42.757` | `23.402` (`steady`) | `66.270` | `111.365 / 169.965` | `115.246` | `1.164` |
| Stress gốc (`1568s`) | `35.074 / 73.573` | — | `65.535 → 81.090` | `138.256 / 227.910` | `100.938` | `10.043` |
| Stress tuned (`1568s`) | `40.975 / 77.898` | — | `82.227` | `141.410 / 218.906` | `105.242` | `2.875` |

- **CPU (`100% = 1 core`):** Tiến trình backend chưa bao giờ bão hòa trọn 1 core; ở Stress tuned CPU trung bình tăng nhẹ (`35.07% → 40.98%`, đỉnh `77.90%`) tương ứng với việc server xử lý thông lượng cao hơn **+21.5%** thay vì chờ khóa SQLite.
- **Bộ nhớ RSS & Soak:** RSS tăng theo mức tải (tối đa `227.91 MiB` ở Stress gốc và `218.91 MiB` ở Stress tuned) rồi hạ nhanh về `~66–115 MiB` sau 60s nghỉ. Trong bài Soak 400 VUs/15 phút, RSS dao động trong biên độ `115–170 MiB` (đầu pha `steady` `144.062 MiB`, cuối pha `115.332 MiB`), không cho thấy dấu hiệu rò rỉ bộ nhớ tăng đơn điệu trong cửa sổ 15 phút.
- **Độ trễ lấy mẫu (`Gap max`):** Tại Stress gốc `hold_2000`, `Gap max` vọt lên `10.043 s` cho thấy áp lực nghẽn cục bộ rất nặng; sau tuning, `Gap max` toàn bài giảm xuống `2.875 s` (và tại `hold_2000` chỉ còn `1.604 s`). Bảng telemetry chi tiết theo từng pha được lưu ở mục 5 của các báo cáo gốc [02](../07_SourceCode/performance/k6/reports/02-baseline-test-report.md)–[06](../07_SourceCode/performance/k6/reports/06-tuned-stress-test-report.md).

#### 4.4.4 Kết luận thực nghiệm và giới hạn

1. **Tải ngày thường và tải duy trì:** Trên SUT gốc, cả `Baseline` (50 VUs × 5 phút) lẫn `Soak` rút gọn (400 VUs × 15 phút) đều đạt **25/25 thresholds PASS** với độ trễ `p95` rất thấp (`4.675 ms` và `10.089 ms`), RSS ổn định.
2. **Sốc tải đột ngột:** SUT gốc chịu được cú sốc tải `Spike` gấp 16 lần (`50 → 800 VUs`) với **75/75 thresholds PASS**, tỷ lệ lỗi `0.004%`, song `p99 = 244.433 ms` cảnh báo độ trễ đuôi tăng mạnh khi đột biến kết nối.
3. **Tải bậc thang và hiệu quả tuning:** Trên SUT gốc, `Stress` suy thoái liên tục từ `1000` đến `2000 VUs` (`76` vi phạm, lỗi `10.932%` tại `2000 VUs`). Bật `SQLite WAL + index` cải thiện mạnh dải `1000–1600 VUs` (chuyển toàn bộ sang PASS), giảm 98% số lỗi HTTP (`10711 → 220`) và giảm vi phạm còn `15/275`, nhưng chưa loại bỏ hết vi phạm `p95` ở `600`, `1800` và `2000 VUs`.
4. **Giới hạn khách quan:** Mỗi cấu hình mới chạy 1 lượt đo chính thức ngày 06/11 (chưa chạy lặp thống kê cho riêng dị thường bậc `600 VUs`); k6 và SUT chạy chung host Linux; chưa tách riêng thí nghiệm chỉ bật WAL so với chỉ thêm index; chưa thu log DB lock/disk I/O nội bộ; bài Soak 15 phút là bản rút gọn nên chưa đủ cơ sở khẳng định tuyệt đối không có memory leak khi vận hành nhiều giờ. Toàn bộ chỉ mục minh chứng và báo cáo gốc được liệt kê tại mục 9.4.

## 5 Thực nghiệm JMeter của Võ Hữu Thắng

### 5.1 Môi trường và dữ liệu

Trong chương này, bài kiểm thử tải bình thường bằng k6 có mã D2; bài JMeter có mã D3; nhiệm vụ chạy lại k6 để kiểm chứng có mã D8b trong bảng phân công. Máy A là môi trường Linux đo k6 ban đầu; máy B là môi trường Windows đo JMeter và kiểm chứng k6. “Tuned” là bản backend bật SQLite WAL và thêm index tên sản phẩm.

Bài JMeter được đo ngày 21/10/2026 trên Windows 10.0.26200 x64, AMD Ryzen 7 5700U, 16 logical CPUs, RAM khoảng 7.35 GiB. Công cụ: Apache JMeter 5.6.3, Temurin Java 17.0.20.1+1, Node.js v24.20.0. SUT và load generator cùng máy; VS Code và JMeter GUI nhàn rỗi cũng mở lúc đo. Phát tải và sinh report bằng CLI. Nguồn môi trường: [run-environment.json](../07_SourceCode/performance/jmeter/results/run-environment.json).

Backend gốc dùng SQLite; reset/restart và chờ seed hoàn tất trước baseline. Dữ liệu gồm 50 account riêng cho 50 threads từ `backend/test-data/test_accounts.csv`, năm sản phẩm ID 1–5 từ `test_products.csv`; các keyword iPhone/Samsung/MacBook/AirPods/Keychron được chọn theo catalog. Account giữ trong cả phiên, mỗi thread login một lần. Bản baseline không áp dụng tuning WAL/index của D8.

Metadata D3 ghi source base commit `db5530bfca1dc7f4e2057fe4ed1a1c3717fbde2d`, thời gian và hash test plan tại lúc đo; không dùng commit hiện tại để thay thế thông tin lịch sử. Raw [baseline.jtl](../07_SourceCode/performance/jmeter/results/baseline.jtl) và [summary](../07_SourceCode/performance/jmeter/results/baseline-summary.json) là bằng chứng số liệu.

### 5.2 Hướng dẫn sử dụng và các kịch bản

Test plan [eshop_workload.jmx](../07_SourceCode/performance/jmeter/eshop_workload.jmx) được dựng bằng các sampler/controller và logic đọc CSV; không có bằng chứng đã tạo bằng HTTP recorder nên không nhận là bản record/playback từ trình duyệt. JMeter có thể hỗ trợ quy trình ghi và phát lại HTTP, nhưng thực nghiệm D3 này chạy lại plan được dựng sẵn. Hướng dẫn đầy đủ cho Windows/Linux: [README CLI](../07_SourceCode/performance/jmeter/README.md).

| Thành phần | Cách triển khai trong D3 |
| --- | --- |
| Thread Group | 50 threads, ramp-up 10s, tổng duration 300s bao gồm ramp |
| Data driven | JSR223 đọc account/product CSV; chọn keyword và product ID ngẫu nhiên cho từng action |
| Login/correlation | Once Only Controller → `POST /api/login` → Regular Expression Extractor lấy `token` |
| Xác thực checkout | HTTP Header Manager gửi `Authorization: Bearer ${token}` |
| Workload | Ba Throughput Controller độc lập, Percent Executions/Per User: Search 55%, Detail 25%, Checkout 20% |
| Think-time | Uniform random trước request: Search 1–3s, Detail 2–5s, Checkout 3–6s |
| Checkpoints | HTTP 200; Login có token; Search có kết quả phù hợp keyword; Detail đúng ID; Checkout có orderId hợp lệ |
| Output | JTL, HTML dashboard; `summarize.cjs` tính actions riêng và SLO |

Chuẩn bị Java/JMeter trong PATH và backend theo README. Từ `performance/jmeter`, ví dụ smoke PowerShell:

```powershell
$outDir = 'local-runs/smoke-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff')
New-Item -ItemType Directory -Path $outDir | Out-Null
jmeter.bat -n -t eshop_workload.jmx -q report.properties -Jusers=1 -Jrampup=1 -Jduration=60 -l "$outDir/smoke.jtl" -j "$outDir/jmeter.log"
node summarize.cjs "$outDir/smoke.jtl"
```

Smoke kiểm tra script/CSV/token và assertions; số mẫu ít không đủ đánh giá phân bố workload. Reset/restart backend, chờ seed hoàn tất, rồi chạy baseline bằng thư mục output mới:

```powershell
$outDir = 'local-runs/baseline-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff')
New-Item -ItemType Directory -Path $outDir | Out-Null
jmeter.bat -n -t eshop_workload.jmx -q report.properties -Jusers=50 -Jrampup=10 -Jduration=300 -l "$outDir/baseline.jtl" -j "$outDir/jmeter.log" -e -o "$outDir/jmeter-report"
node summarize.cjs "$outDir/baseline.jtl" | Tee-Object "$outDir/summary.json"
```

`-n` chạy CLI, `-t` đọc plan, `-q` đọc cấu hình report, `-J` truyền tham số, `-l` ghi samples, `-j` ghi log, `-e -o` sinh dashboard. Mở `jmeter-report/index.html`; output report phải là thư mục chưa có dữ liệu. Listeners GUI trong plan được disabled. SLO chính thức tính trên actions Search/Detail/Checkout, loại Login; không sửa assertions để biến kết quả fail thành pass.

Workload có login, correlation, nhiều nhánh và dữ liệu ngẫu nhiên là kịch bản phức hợp đã thực hiện. Chưa có bài stress/spike bằng JMeter; D8b phía dưới chạy k6 A và không được gắn nhãn kết quả JMeter.

### 5.3 Kết quả và đối chiếu với k6

| Run ID | Công cụ | Điều kiện workload | Số request | p95 ms | Error rate | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| D2 `baseline-20261022-110446-eGLTX1`, steady | k6 A | 50 VUs; 300s steady sau ramp 60s | 5925, gồm 6 Login | 8.122 | 0% HTTP | [Summary A](../06_MinhChung/k6/summaries/baseline-20261022-110446-eGLTX1/summary.json) |
| D3 baseline 21/10, actions | JMeter B | 50 threads; tổng 300s gồm ramp 10s | 5140, loại Login | 16 | 0% sample failure | [Summary D3](../07_SourceCode/performance/jmeter/results/baseline-summary.json) |

| API | D2 steady p95 ms | D3 p95 ms | Lỗi D2 / D3 |
| --- | ---: | ---: | --- |
| Search | 3.071 | 5 | 0% / 0% |
| Detail | 3.031 | 5 | 0% / 0% |
| Cart | 2.770 | N/A | 0% / N/A |
| Checkout | 16.006 | 21 | 0% / 0% |
| Login toàn run, báo riêng | 4.820 (50 mẫu) | 157 (50 mẫu) | 0% / 0% |

D3 actions có p50/p95/p99=2/16/21ms, đạt SLO; toàn test có 5190 samples gồm 50 Login. Search/Detail/Checkout có counts 2840/1283/1017, tỷ lệ 55.253/24.961/19.786%, gần mục tiêu 55/25/20. Throughput actions 17.321 requests/s lấy 5140/296.748s observed span; D2 là 19.750 từ 5925/300s cố định. [HTML D3](../07_SourceCode/performance/jmeter/results/jmeter-report/index.html) có tổng gồm Login; khi đọc SLO phải giữ đúng phạm vi mẫu.

**Giới hạn so sánh:** D2 có Cart và mix 55/25/14/6, dữ liệu cố định iPhone/ID 1, lazy login, đo steady và chạy Linux. D3 không Cart, checkout 20%, dữ liệu ID 1–5 ngẫu nhiên, login ngay đầu thread, đo cả ramp và chạy Windows. Think-time của API chung cùng khoảng nhưng vị trí timer và cơ chế chọn action khác. JMeter failure bao gồm assertions; k6 tách HTTP error và checks. Percentile JMeter dùng nearest rank trên elapsed ms; k6 dùng `http_req_duration`. Chưa có thí nghiệm kiểm soát connection pooling hoặc đủ metadata reference để quy nguyên nhân. Hai công cụ đều đạt SLO riêng; không dùng tổng khác phạm vi để xếp hạng công cụ.

### 5.4 Kiểm chứng kết quả k6 trước và sau tối ưu SQLite trên Windows

Phép kiểm chứng dùng cùng script **k6 đã chạy trên Linux**. Ngày 23/10, trợ lý Codex thực hiện trên máy B bằng Windows/PowerShell, k6 2.2.0, Node 24.20.0 và SQLite 3.52.0. Mỗi lần chạy dùng ứng dụng bản sao mới và khởi tạo tài khoản đúng DB; file SQLite nguồn được kiểm tra bằng hàm băm để xác nhận không đổi. Bản gốc journal DELETE; bản tối ưu dùng WAL + index; cả hai truy vấn `LIKE '%iPhone%'` vẫn `SCAN products`.

Hai smoke đều đủ 5 requests/10 checks. Baseline gốc/tuned đạt 25/25 thresholds: steady p50/p95/p99 lần lượt 1.806/12.381/16.353 và 1.656/5.524/9.010ms, HTTP lỗi 0%. Spike giữ 50 VUs 30s →1500 VUs 60s →50 VUs recovery 60s được chạy hai lượt mỗi cấu hình:

| Cấu hình / lượt | p95 đỉnh ms | HTTP lỗi đỉnh | Skipped | Thresholds đạt / kết quả |
| --- | ---: | ---: | ---: | --- |
| Gốc / 1 | 1948.729 | 4.674% | 480 | 51/63 — FAIL |
| Gốc / 2 | 1360.578 | 4.622% | 474 | 51/63 — FAIL |
| Tuned / 1 | 93.402 | 3.360% | 444 | 56/63 — FAIL |
| Tuned / 2 | 59.286 | 3.434% | 490 | 56/63 — FAIL |

Recovery cả bốn spike đạt SLO trong 60s, HTTP lỗi 0%. Raw metrics ghi lỗi chủ yếu connection refused/reset, không có HTTP 4xx/5xx. A tuned spike PASS (p95 6.849ms, lỗi 0%); B tuned cải thiện latency nhưng vẫn fail error/checks/skipped sau hai lượt. **Đã chạy lại được, baseline và xu hướng latency tái lập một phần; kết quả PASS spike tuned của A chưa tái lập trên B.**

Khác môi trường là giả thuyết cần điều tra, chưa đủ telemetry để kết luận chỉ do máy/Windows hoặc SQLite. SUT và k6 cùng host, reference thiếu snapshot build/DB và phiên bản đầy đủ; chưa tách tác động WAL/index hoặc đối soát từng order sau lỗi transport. Cần đo socket/backlog, event-loop, tài nguyên từng process và DB I/O, rồi chạy kiểm chứng bổ sung. Recovery ngắn không chứng minh ổn định dài hạn.

Run IDs, metadata, logs, source hashes và cách tính: [confirmation report](../07_SourceCode/performance/verification/verification_report.md), [evidence B](../06_MinhChung/assignee-b/README.md).

### 5.5 Cross-run — phạm vi và trạng thái

Cross-run chứng minh thành viên có thể tự chạy script của người khác và đọc kết quả, theo yêu cầu cả nhóm sử dụng được k6 lẫn JMeter. D8b đánh giá khả năng tái lập số liệu; cross-run đánh giá chuyển giao thao tác. Có thể dùng chung evidence nếu ghi đúng người thực hiện. SLO fail không tự làm cross-run fail nếu workload chạy đúng và người chạy giải thích được lỗi.

Các confirmation run hiện có do trợ lý thực thi trên workspace B, chưa được ghi là B/A/C trực tiếp thao tác hoặc xác nhận. Còn cần B xác nhận lượt k6 thực tế và A/C chạy JMeter, kèm người chạy, môi trường, lệnh, run ID, log/summary và nhận xét. Không đánh dấu cross-run toàn nhóm hoàn thành. [Bảng sign-off và hướng dẫn](../05_PhanCong/cross_run_signoff.md) ghi rõ các mục Pending.

## 6 Web automation và ứng dụng AI của Trịnh Hồ Minh Thắng

### 6.1 Mục tiêu và kết quả triển khai

Trịnh Hồ Minh Thắng triển khai quy trình đánh giá hai script trên web thay cho việc nhập bảng điểm và gom log thủ công. Hai script có thể đến từ bất kỳ LLM nào; giao diện dùng nhãn Script 1 và Script 2 cùng tên file thật. Hai artifact thực tế của báo cáo là `gemini_script_real.js` và `claude_scipt_real.js`; tên file Claude được giữ nguyên để truy vết source.

Đây là quy trình bán tự động: người dùng capture/redact HAR, yêu cầu LLM sinh script, chọn file và duyệt điểm. Từ lúc nhận đủ đầu vào, server tự phân tích source, chạy smoke từng script, đọc metric, tạo evidence và xuất scorecard. Khi được người dùng yêu cầu, Luna tạo nhận xét hoặc đề xuất.

| Thành phần đã triển khai | Chức năng quan sát được | Mã nguồn |
| --- | --- | --- |
| React UI | Upload, bảng điểm song song, log mở rộng, trạng thái chạy/lỗi | `frontend/src/App.jsx` |
| Express API | Nhận file, tạo audit ID, điều phối và lưu kết quả | `server/src/index.js` |
| Bộ phân tích source | Parse AST, theo dấu dữ liệu và các mẫu code được hỗ trợ | `server/src/source-analysis.js`, `rules.js` |
| k6 runner | Spawn k6, giới hạn thời gian, đọc summary/log | `server/src/runner.js` |
| Nhận xét AI | Gửi source, rubric và smoke evidence cho Luna | `server/src/model-review.js` |
| Threshold và correlation | Prompt JSON, validate cấu trúc và render bảng | `server/src/d7-guidance.js` |
| Kết nối ChatGPT | Đăng nhập, làm mới phiên và đăng xuất ở ứng dụng | `server/src/chatgpt-auth.js` |
| Scorecard | Xuất Markdown theo audit đã lưu | `server/src/markdown.js` |

### 6.2 Kiến trúc và luồng xử lý

```mermaid
flowchart TD
    H[HAR đã che dữ liệu nhạy cảm] --> U[Upload trên React]
    S1[Script 1] --> U
    S2[Script 2] --> U
    U --> E[Express tạo audit ID]
    E --> A[Acorn phân tích source]
    E --> K[k6 smoke từng script]
    K --> SUT[EShop API cổng 3000]
    A --> R[Rubric và runtime evidence]
    K --> R
    R --> D[Bảng điểm và log]
    R --> L[Luna phân tích khi người dùng yêu cầu]
    L --> J[Validate output và hiển thị bảng]
    D --> P[Người chấm duyệt điểm]
    P --> M[Tải scorecard Markdown]
```

Các trường upload nội bộ vẫn dùng tên tương thích với phiên bản đầu, nhưng không giới hạn nhà cung cấp script. Các file lưu `chatgpt_script.js`/`claude_script.js` trong thư mục audit là tên kỹ thuật; nhãn hiển thị và `originalName` mới xác định đầu vào thực tế. Vì vậy trong evidence của báo cáo, storage name `chatgpt_script.js` ánh xạ tới file Gemini.

### 6.3 Chuẩn bị HAR và prompt

Quy trình thực hành bắt đầu bằng phiên thao tác EShop: login, tìm iPhone, xem sản phẩm 1, checkout. HAR đầu vào có 16 entry API, gồm bốn request nghiệp vụ thành công dưới đây cùng preflight/cached request. Bảng được trích từ HAR, không chứa password, token hay cookie.

| Request nghiệp vụ trong HAR | Status ghi nhận |
| --- | --- |
| `POST /api/login` | 200 |
| `GET /api/products?search=iPhone` | 200 |
| `GET /api/products/1` | 200 |
| `POST /api/checkout` | 200 |

Nguồn: [manifest API trích từ HAR](../06_MinhChung/har-api-manifest.json). Bản HAR phải được che dữ liệu nhạy cảm trước khi chia sẻ với LLM. Khi chỉ cần minh chứng các endpoint, manifest này phù hợp hơn việc đưa toàn bộ traffic có khả năng chứa thông tin phiên vào báo cáo.

Prompt yêu cầu script theo API contract, tỷ lệ action, random data, think-time, checks và thresholds. Có thể đính kèm HAR thay vì dán toàn bộ JSON. Prompt là hướng dẫn sinh code; kết quả vẫn phải được kiểm chứng độc lập. Hai script được lưu nguyên source để đánh giá; quy trình không sửa source chỉ để khớp một regex của bộ chấm.

Tài liệu tái sử dụng: [prompt sinh script](../06_MinhChung/ai_prompt_template.txt), [script Gemini](../06_MinhChung/scripts/gemini_script_real.js) và [script Claude](../06_MinhChung/scripts/claude_scipt_real.js). Tên file thể hiện nguồn artifact do người thực hiện cung cấp; báo cáo không suy đoán phiên bản model đã sinh source.

### 6.4 Hướng dẫn cài đặt và chạy web

Cần Node.js/npm và k6 CLI. Cổng SUT và server audit phải khác nhau. Từ thư mục `07_SourceCode/`:

```powershell
# Cửa sổ 1: SUT; npm install khi chưa có dependency
cd backend
npm install
npm start

# Cửa sổ 2: audit API
cd ai-script-audit
npm run install:all
npm run dev:server

# Cửa sổ 3: audit frontend
cd ai-script-audit
npm run dev:frontend
```

Mỗi cửa sổ bắt đầu từ thư mục `07_SourceCode/` trước khi thực hiện `cd`. Việc reset database chỉ làm khi cần chuẩn bị lại dữ liệu test, vì reset làm thay đổi dữ liệu hiện có. Truy cập `http://localhost:5175/`; frontend proxy API tới cổng 4000. `SUT_BASE_URL` mặc định là `http://localhost:3000`; đường dẫn k6 có thể cấu hình qua `K6_BINARY`.

### 6.5 Kịch bản cơ bản đánh giá hai script

1. Chọn HAR đã redacted, Script 1 là Gemini và Script 2 là Claude.
2. Điền người chấm/ghi chú nếu cần và bấm **Chạy audit**.
3. Server phân tích source và chạy k6 theo thứ tự cho từng file.
4. Đọc tổng điểm, bảng tiêu chí và log; đối chiếu source khi có kết luận chưa được nhận diện.
5. Nếu duyệt lại một điểm, ghi lý do và chọn **Lưu điểm đã duyệt**.
6. Chọn tải scorecard để lưu báo cáo của đúng audit.

![Hình 1 Giao diện chọn HAR và hai script](../06_MinhChung/01-upload.png)

*Hình 1. Ảnh giao diện thật tại localhost:5175, chụp ngày 23/10/2026. Trạng thái chọn file và thao tác upload được thực hiện bằng trình duyệt; ảnh không phải mockup.*

![Hình 2 Tổng quan kết quả của hai script thật](../06_MinhChung/02-overview.png)

*Hình 2. Kết quả của audit AUD-20261023-E85CDC: Gemini và Claude cùng đạt 10/10, smoke pass.*

### 6.6 Rubric và ý nghĩa của điểm

Rubric có chín tiêu chí phân tích source và một tiêu chí runtime. Mỗi tiêu chí 0/1 điểm; tổng tối đa 10. Điểm phản ánh mức phù hợp với contract và mẫu phân tích được hỗ trợ, không phải điểm xếp hạng tổng quát của một LLM.

| # | Tiêu chí | Evidence cần đối chiếu | Gemini | Claude |
| --- | --- | --- | --- | --- |
| 1 | Endpoint | Login, search, detail và checkout theo contract | 1 | 1 |
| 2 | Method và body | GET/POST đúng; JSON body và Content-Type | 1 | 1 |
| 3 | Flow và guard | Dừng flow khi không có token login hợp lệ | 1 | 1 |
| 4 | Correlation token | Lấy token response login và truyền Bearer cho checkout | 1 | 1 |
| 5 | Think-time | Random đúng khoảng theo từng action | 1 | 1 |
| 6 | Workload | Nhánh theo mốc 55% và 80%, kể cả hằng số cộng | 1 | 1 |
| 7 | Parameterization | Keyword từ tập test; ID random 1–5 | 1 | 1 |
| 8 | Checkpoints | Status, token và orderId trong các check | 1 | 1 |
| 9 | Thresholds | p95 dưới 500 ms và checks tối thiểu 99% | 1 | 1 |
| 10 | Runtime smoke | Request/check được thực thi, đủ metric và không lỗi | 1 | 1 |
| | **Tổng** | | **10/10** | **10/10** |

Nguồn chi tiết theo dòng source: [scorecard](../06_MinhChung/rubric_scorecard.md) và [JSON kết quả audit](../06_MinhChung/audit-results.json). Kết quả source chỉ nhận diện logic của code; runtime mới cung cấp bằng chứng hành vi của nhánh đã chạy. Khi bộ phân tích chưa hỗ trợ một cấu trúc, hệ thống yêu cầu đối chiếu source trước khi kết luận sai.

![Hình 3 Bảng chấm 10 tiêu chí](../06_MinhChung/03-rubric.png)

*Hình 3. Bảng rubric hiển thị hai script song song, kèm dòng source và thông báo. Mở ảnh ở kích thước gốc để đọc các dòng evidence.*

### 6.7 Kết quả smoke thực tế

Lần chụp bằng chứng được tạo lúc **09:50:07 ngày 23/10/2026, UTC+7**, tương ứng `2026-10-23T02:50:07.105Z`. Không có chỉnh điểm thủ công trong lần chạy này.

| Chỉ số | Script 1 Gemini | Script 2 Claude |
| --- | --- | --- |
| File gốc | `gemini_script_real.js` | `claude_scipt_real.js` |
| Profile | 1 VU × 1 iteration | 1 VU × 1 iteration |
| Request thực thi | 2 | 2 |
| Check thành công | 3/3 | 4/4 |
| Tỷ lệ HTTP lỗi | 0% | 0% |
| p95 theo summary JSON | 33,62 ms | 3,92 ms |
| Exit code | 0 | 0 |
| Nhánh được log xác nhận | Login → Search | Login → Detail |
| Tổng điểm | 10/10 | 10/10 |

Số p95 được làm tròn từ JSON; phần console của k6 có thể hiển thị rút gọn khác một đơn vị ở chữ số cuối. Do mỗi file chỉ có hai request và thực hiện action khác nhau, không thể kết luận Claude nhanh hơn Gemini từ hai con số này. Các request cùng chạy trên một SUT; source LLM tổ chức kiểm thử chứ không quyết định tốc độ xử lý của backend.

![Hình 4 Log smoke trên web](../06_MinhChung/04-smoke-logs.png)

*Hình 4. Log thực tế của hai script trong audit dùng cho báo cáo. File đầy đủ được lưu riêng để đối chiếu, vì vùng log trên web có cuộn.*

Nguồn: [summary Script 1](../06_MinhChung/script-1-summary.json), [summary Script 2](../06_MinhChung/script-2-summary.json), [log Script 1](../06_MinhChung/script-1-k6.log), [log Script 2](../06_MinhChung/script-2-k6.log). Lần smoke này không thực thi checkout; kết quả correlation runtime end-to-end phải được phân biệt với logic correlation thấy trong source.

### 6.8 Cải thiện bộ đánh giá và kiểm thử hồi quy

Phiên bản đầu dùng regex nên nhận diện thiếu các cách viết hợp lệ. Hai script thật ban đầu có điểm lần lượt 8 và 7, dù log k6 không có lỗi. Sau khi đối chiếu source, Trịnh Hồ Minh Thắng sửa bộ đánh giá thay vì sửa script đúng để ép khớp một mẫu chuỗi.

| Vấn đề đã xử lý | Hành vi trước | Hành vi sau |
| --- | --- | --- |
| Parse token qua helper | Không nhận ra JSON.parse/hàm parse an toàn | Theo dấu dữ liệu từ response login qua helper tới Bearer |
| Header có dấu nháy | Mẫu `'Authorization'` có thể không khớp regex | Đọc property trong AST và kiểm tra header của checkout |
| Workload qua hằng số | Không nhận ra 0.55 + 0.25 | Phân tích hằng số, biểu thức và nhánh action |
| Random ID qua helper | Chỉ nhận công thức viết trực tiếp | Nhận hàm random với tham số 1–5 và việc dùng trong request |
| Summary k6 khác cấu trúc | Metric thành null; exit 0 có thể che lỗi | Hỗ trợ metric phẳng/nested; kiểm tra request, check và lỗi |

Acorn tạo AST; bộ phân tích của Trịnh Hồ Minh Thắng xử lý các cấu trúc và helper phổ biến, không thực thi source bằng Node để chấm. Comment được loại khỏi evidence. Thuật toán không phải bộ chứng minh đúng đắn cho mọi chương trình JavaScript: shadowing phức tạp, cấu trúc động hoặc cách tổ chức ngoài mẫu hỗ trợ vẫn cần người chấm kiểm tra.

Bộ parser runtime yêu cầu summary có dữ liệu và có request/check thực thi. Nó kiểm tra exit code, timeout, lỗi runtime nhận diện được trong log, checks rate, HTTP failure rate và p95. Exit 0 đơn lẻ không đủ để kết luận pass. Khi replay summary của script cố ý sai, kết quả được đọc đúng là checks 0%, HTTP lỗi 100% và smoke không đạt.

**Kết quả hồi quy:** 15 test đạt, 0 test thất bại. Các nhóm test bao gồm mẫu source thật, mẫu cố ý sai, sửa sai token/header/body/workload/random/checks/threshold, summary phẳng/nested, dữ liệu thiếu, không có request/check, timeout, exception và đăng xuất khi đang refresh phiên. Nguồn: [log test đầy đủ](../06_MinhChung/evaluation-tests.txt).

![Hình 5 Log kiểm thử hồi quy của bộ đánh giá](../06_MinhChung/08-regression-tests.png)

*Hình 5. Ảnh file log của lần chạy test thật; 15 test thành công. Đây là log kiểm thử mã nguồn evaluator, khác với log k6 chạy SUT.*

Hai script thực tế được giữ nguyên trong quá trình sửa evaluator. Vì vậy thay đổi điểm 8/7 thành 10/10 phản ánh việc sửa bộ chấm, không phải một cải thiện hiệu năng hay một lần sửa code AI. Các audit lịch sử được giữ nguyên; một audit mới dùng bộ đánh giá mới.

### 6.9 Nhận xét AI và đề xuất threshold correlation

Giao diện đặt **Phân tích AI** trước **Gợi ý hiệu năng**. Người dùng bấm **Nhận xét** để yêu cầu nhận xét source theo rubric và evidence, hoặc **Tạo đề xuất** để nhận bảng threshold/correlation. Phần nhận xét dùng Markdown, còn phần đề xuất dùng JSON có schema được kiểm tra ở server. AI không tự ghi đè điểm rubric.

**Cách tạo đề xuất:** server gửi source và smoke evidence cho model `gpt-5.6-luna`, reasoning `medium`. Prompt quy định cấu trúc gồm summary, thresholds, correlations và limitations; giá trị threshold và nội dung correlation do model phân tích. Server xác minh trường bắt buộc, tên script và kiểu dữ liệu trước khi lưu. Confidence còn trong JSON để truy vết nhưng không hiện nhãn trên hai bảng UI.

#### 6.9.1 Bằng chứng kết quả sau khi chạy AI

Bốn ảnh dưới đây do Trịnh Hồ Minh Thắng cung cấp từ giao diện sau khi chạy AI, gồm nhận xét script và hai bảng đề xuất. Khác với ảnh trạng thái chức năng, các ảnh này hiển thị nội dung kết quả đã được render trên web. Nhãn Script 1/Script 2 được giữ đúng như trong ảnh, không suy đoán tên file hoặc nhà cung cấp từ nhãn giao diện.

![Hình 6 Kết quả nhận xét script của Luna sau khi chạy AI](../06_MinhChung/09-ai-review-result.png)

*Hình 6. Kết quả nhận xét bằng gpt-5.6-luna, reasoning medium: tóm tắt chất lượng source, rủi ro/cải thiện và phạm vi evidence. Nội dung đang hiển thị ghi nhận smoke pass với một iteration, hai request, nhánh detail, checks 100% và HTTP failure 0%; đồng thời phân biệt các nhánh có trong source với các nhánh thực tế đã chạy.*

![Hình 7 Bảng threshold Luna đề xuất cho hai script phần đầu](../06_MinhChung/10-ai-threshold-results-part-1.png)

*Hình 7. Bảng threshold sau khi tạo đề xuất: mỗi dòng có script/metric, ngưỡng, lý do và evidence, cùng cách kiểm chứng. Trong bộ ảnh này, Luna đề xuất p(95)<200 ms cho Script 1 và p(95)<100 ms cho Script 2; đây là ngưỡng khởi điểm do AI đề xuất, không phải số đo hoặc ngưỡng đã được kiểm chứng dưới tải.*

![Hình 8 Phần tiếp theo của bảng threshold và đầu bảng correlation](../06_MinhChung/11-ai-threshold-correlation-results.png)

*Hình 8. Phần tiếp theo của bảng threshold, gồm các dòng còn lại của Script 2, và phần đầu bảng correlation. Các giá trị checks rate>=0.99 và http_req_failed rate<0.01 được giải thích bằng evidence và bước kiểm chứng; token được mô tả theo nguồn lấy và nơi truyền vào checkout.*

![Hình 9 Kết quả correlation của hai script và giới hạn evidence](../06_MinhChung/12-ai-correlation-results.png)

*Hình 9. Bảng correlation của hai script: token đi từ response login vào Bearer header của checkout; orderId hiện là checkpoint ở bước cuối, không bị tạo thành correlation giả. Khu vực cuối bảng nêu giới hạn của smoke 1 VU × 1 iteration và việc checkout chưa được runtime xác nhận trong bộ kết quả này.*

**Đối chiếu số liệu trong ảnh:** bảng đề xuất hiển thị p95 smoke khoảng **86,7 ms** cho Script 1 và **1,21 ms** cho Script 2; cả hai smoke chỉ chạy nhánh Detail sau login. Các con số này chỉ thuộc bộ ảnh được cung cấp. Ảnh không hiển thị audit ID hoặc thời điểm chạy, nên không gán chúng cho audit E85CDC ở mục 6.7 hoặc audit CD3D6B dưới đây. Các ảnh chụp có phần nội dung chồng lặp để đọc tiếp bảng, không được tính là những lần chạy độc lập.

Qua kết quả hiển thị, web đã trình bày được hai dạng đầu ra AI: nhận xét Markdown và đề xuất có cấu trúc. Người chấm vẫn cần đối chiếu từng nhận định với source/log; số mẫu nhỏ và response thành công ở Detail không tự chứng minh Search/Checkout đã hoạt động trong cùng lần smoke.

#### 6.9.2 Đối chiếu output JSON đã lưu

Ngoài bộ ảnh trên, báo cáo giữ một output Luna có thể truy vết bằng JSON: lưu lúc **08:57:54 ngày 23/10/2026, UTC+7**, thuộc audit **AUD-20261023-CD3D6B**. Đây là lần phân tích riêng của hai script thật, không ghép với bộ ảnh mục 6.9.1 hoặc audit E85CDC ở mục 6.7. Evidence của lần D7 này có p95 khoảng 120,35 ms và 28,01 ms, mỗi script hai request và chỉ chạy Login → Search. Các bảng dưới đây chỉ tổng hợp output của audit CD3D6B.

| Script | Metric | Đề xuất Luna đã lưu | Cơ sở và cách diễn giải |
| --- | --- | --- | --- |
| Gemini | `http_req_duration` | `p(95)<400` | Luna chọn biên cao hơn p95 smoke; là ngưỡng thử nghiệm cần kiểm chứng dưới tải |
| Gemini | `checks` | `rate>=0.99` | Giữ điều kiện checkpoint; cần quan sát nhiều nhánh và nhiều iteration |
| Gemini | `http_req_failed` | `rate<0.01` | Mức khởi điểm; hai request không đủ xác nhận tỷ lệ lỗi dài hạn |
| Claude | `http_req_duration` | `p(95)<300` | Đề xuất riêng từ evidence của script; chưa phải SLO được nhóm phê duyệt |
| Claude | `checks` | `rate>=0.99` | Theo dõi cả status, JSON và dữ liệu nghiệp vụ |
| Claude | `http_req_failed` | `rate<0.01` | Cần đối chiếu lỗi HTTP với log và nhánh nghiệp vụ |

| Dữ liệu động | Nguồn | Nơi dùng | Nhận định từ output đã lưu |
| --- | --- | --- | --- |
| Token Gemini | JSON response login, field token | Authorization của checkout | Code có extract/inject và guard; smoke D7 chưa chạy checkout |
| Token Claude | Hàm login trả về body.token | Tham số checkout(token), rồi Bearer header | Có cấu trúc hàm hỗ trợ; cần phân biệt logic source và runtime |
| orderId của hai script | JSON response checkout | Check dữ liệu trả về | Checkout là bước cuối; không cần giả định request tiếp theo |

Nguồn nguyên văn: [output D7 của Luna](../06_MinhChung/luna-d7-output.json); prompt: [d7_luna_prompt.md](../06_MinhChung/d7_luna_prompt.md). Các ngưỡng đề xuất có thể khác giữa script/lần chạy. Khi dùng để so sánh chính thức, người kiểm thử phải thống nhất mục tiêu và điều kiện tải phù hợp; không lấy giá trị AI sinh ra làm tiêu chuẩn chấp nhận tự động.

### 6.10 Tài khoản và trải nghiệm sử dụng

Menu tài khoản ở đầu trang cung cấp đăng nhập và đăng xuất ChatGPT. Khi chưa kết nối, bấm Nhận xét/Tạo đề xuất hiện thông báo yêu cầu tài khoản ChatGPT Plus trở lên cùng nút đăng nhập và Để sau. Quyền gọi AI thực tế được server kiểm tra theo phiên và scope tài khoản đã cấp, không suy ra từ dòng chữ giao diện.

![Hình 10 Vị trí menu tài khoản trên web](../06_MinhChung/07-account-menu.png)

*Hình 10. Icon và trạng thái kết nối ở đầu trang; ảnh không mở nội dung profile hoặc thông tin phiên.*

Sau OAuth redirect, audit đang xem có thể được khôi phục trong cùng tab bằng session storage, gồm chỉnh điểm trong bản đang xem. Đăng xuất xóa profile kết nối của ứng dụng trên máy và giữ audit; không đăng xuất người dùng khỏi toàn bộ website ChatGPT. Bộ test có trường hợp refresh đang chạy thì logout để bảo đảm phản hồi refresh không khôi phục profile đã ngắt.

Các thao tác upload, chạy smoke, duyệt điểm và tải scorecard không bắt buộc kết nối AI. Lỗi mạng hoặc output JSON sai được phản hồi cho người dùng; output không đúng cấu trúc không được lưu như một kết quả D7 hoàn tất. Giao diện hỗ trợ trạng thái chờ, lỗi, chưa có kết quả và kết quả hoàn tất.

### 6.11 Kịch bản kết hợp và khả năng tái sử dụng

Kịch bản kết hợp bắt đầu bằng hai script từ cùng case study, chạy web audit, đọc metric và kiểm tra source, sau đó yêu cầu AI phân tích evidence và xuất scorecard. Người dùng có thể thay hai file đầu vào mà không sửa nhãn giao diện theo nhà cung cấp. Đây là điểm tổng quát hóa của quy trình, thay vì chỉ viết một prompt trả lời cho một source cố định.

Phần chuẩn EShop vẫn gắn với endpoint, dữ liệu và workload của case study. Để áp dụng cho một SUT khác, cần thay contract/rubric và cấu hình địa chỉ được phép; chỉ đổi tên file không đủ. Các giới hạn local cũng phải được giữ đúng: script được thực thi bởi k6 và có thể gửi request, nên bộ lọc source hiện tại không được xem là sandbox bảo mật đầy đủ cho dịch vụ công cộng.

Trong ba khía cạnh thực hành, HAR đóng vai trò ghi nhận traffic đầu vào; replay nghiệp vụ do script k6 được sinh và kiểm tra đảm nhiệm, không phải phát lại HAR nguyên xi. Data driven thể hiện ở keyword/product ID ngẫu nhiên và thông số môi trường. Checkpoints thể hiện ở status/token/orderId trong script và điều kiện runtime ở evaluator.

## 7 Bài tập áp dụng

### 7.1 Giới thiệu Performance Lab

Bài tập áp dụng của nhóm được xây dựng thành website **Performance Lab**: <https://group4-performance-lab.onrender.com/>. Người học đi qua bốn bài Smoke, Baseline, Stress và Spike, mô phỏng đúng các loại kiểm thử nhóm đã thực hiện với k6 trên EShop. Ở mỗi bài, người học quan sát hình dạng tải, đọc số liệu kết quả rồi trả lời câu hỏi trắc nghiệm.

| Thành phần | Mô tả |
| --- | --- |
| Truy cập | Chỉ cần nhập tên hiển thị, không cần tài khoản. Tên xuất hiện trong bảng kết quả của lớp; tiến độ được lưu tự động. |
| Lộ trình | 4 bài thực hành, 16 câu trắc nghiệm. Bài sau chỉ mở khi đã hoàn thành bài trước; thanh tiến độ hiển thị số bài đã xong. |
| Mục tiêu bài học | Mỗi bài nêu một câu hỏi cần trả lời, ví dụ Smoke kiểm tra luồng API và điều kiện cơ bản trước khi tạo tải lớn. |
| Quan sát hình dạng tải | Biểu đồ số VU theo thời gian của profile mục tiêu, phát lại rút gọn trong vài giây. |
| Đọc những con số | Bốn chỉ số chính: độ trễ p95, thông lượng, tỷ lệ HTTP lỗi, tỷ lệ checks thành công, kèm ngưỡng. Có thể chọn từng cửa sổ đo, ví dụ từng bậc VU trong Stress. |
| Biểu đồ và bảng số liệu | p95 theo cửa sổ đo so với ngưỡng 500 ms, p95 theo từng API, bảng requests, RPS, p50/p95/p99, HTTP lỗi, checks, lỗi nghiệp vụ, kết luận PASS/FAIL và số thresholds đạt của toàn bài. |
| Câu hỏi kiến thức | 4 câu mỗi bài, 4 lựa chọn mỗi câu: 2 câu lý thuyết và 2 câu đọc số liệu. |

![Hình 11 Trang chủ Performance Lab](../04_BaiTap/website_exercise/images/01-trang-chu.png)

*Hình 11. Trang chủ: nhập tên hiển thị để vào phòng thực hành gồm 4 bài và 16 câu trắc nghiệm.*

### 7.2 Nguồn số liệu

Số liệu trên website lấy từ bộ chạy k6 của Lê Nguyễn Quốc Thái ngày 06/11/2026, report chi tiết ở [`07_SourceCode/performance/k6/reports/`](../07_SourceCode/performance/k6/reports/):

| Bài | Run ID | Report |
| --- | --- | --- |
| Smoke | `smoke-20261106-201703-cVgZoy` | [01-smoke-test-report.md](../07_SourceCode/performance/k6/reports/01-smoke-test-report.md) |
| Baseline | `baseline-20261106-180216-cXQggA` | [02-baseline-test-report.md](../07_SourceCode/performance/k6/reports/02-baseline-test-report.md) |
| Stress | `stress-20261106-185434-JpCHYG` | [03-stress-test-report.md](../07_SourceCode/performance/k6/reports/03-stress-test-report.md) |
| Spike | `spike-20261106-182250-CyyDmN` | [04-spike-test-report.md](../07_SourceCode/performance/k6/reports/04-spike-test-report.md) |

Bốn bài thực hành trên website sử dụng trực tiếp bộ số liệu thực nghiệm trên SUT gốc ngày 06/11/2026 trình bày tại Chương 4 (riêng bài Soak và bài Stress sau tuning chỉ phân tích trong Chương 4, không đưa vào 4 bài trắc nghiệm cơ bản).

### 7.3 Bài 1 — Smoke test

Profile 1 VU × 1 iteration, đi hết luồng Login → Search → Detail → Add to Cart → Checkout. Kết quả: 5 requests, 10/10 checks đạt (mỗi API 2 checks), p50 4.015 ms, p95 20.644 ms, 0.99 req/s, HTTP lỗi 0%; toàn bài PASS 2/2 thresholds.

Câu hỏi: định nghĩa Smoke test; vì sao chạy Smoke trước bài tải lớn; vì sao số checks gấp đôi số requests; quyết định tiếp theo sau khi Smoke đạt.

![Hình 12 Smoke test hình dạng tải và chỉ số](../04_BaiTap/website_exercise/images/02-smoke-hinh-dang-tai.png)

*Hình 12. Smoke test: mục tiêu bài học, hình dạng tải 1 VU và bốn chỉ số chính.*

![Hình 13 Smoke test biểu đồ và bảng số liệu](../04_BaiTap/website_exercise/images/03-smoke-so-lieu.png)

*Hình 13. Smoke test: p95 so với ngưỡng 500 ms, checks từng API, bảng số liệu và thresholds toàn bài.*

![Hình 14 Smoke test câu hỏi 1–2](../04_BaiTap/website_exercise/images/04-smoke-cau-hoi-1-2.png)

*Hình 14. Smoke test: câu hỏi lý thuyết 1–2.*

![Hình 15 Smoke test câu hỏi 3–4](../04_BaiTap/website_exercise/images/05-smoke-cau-hoi-3-4.png)

*Hình 15. Smoke test: câu hỏi số liệu 3–4 và nút nộp câu trả lời.*

### 7.4 Bài 2 — Baseline test

Profile 50 VUs trong 7 phút: tăng tải, giữ ổn định (steady), giảm tải. Kết quả đọc trong cửa sổ steady: 7141 requests, 23.8 req/s, p50/p95/p99 = 1.846/4.675/11.878 ms, HTTP lỗi 0%, checks 100%; p95 theo API: Search 3.054 ms, Detail 2.686 ms, Cart 1.59 ms, Checkout 13.249 ms. Toàn bài PASS 25/25 thresholds.

Câu hỏi: định nghĩa Baseline test; vì sao quan sát cửa sổ steady; ý nghĩa của p95 4.675 ms; API nào có p95 cao nhất.

![Hình 16 Baseline test hình dạng tải và chỉ số](../04_BaiTap/website_exercise/images/06-baseline-hinh-dang-tai.png)

*Hình 16. Baseline test: profile 50 VUs trong 420 giây và bốn chỉ số của cửa sổ tải ổn định.*

![Hình 17 Baseline test biểu đồ và bảng số liệu](../04_BaiTap/website_exercise/images/07-baseline-so-lieu.png)

*Hình 17. Baseline test: p95 cửa sổ steady, p95 theo API, bảng số liệu và 25/25 thresholds đạt.*

![Hình 18 Baseline test câu hỏi 1–3](../04_BaiTap/website_exercise/images/08-baseline-cau-hoi-1-3.png)

*Hình 18. Baseline test: câu hỏi 1–3.*

![Hình 19 Baseline test câu hỏi 3–4](../04_BaiTap/website_exercise/images/09-baseline-cau-hoi-3-4.png)

*Hình 19. Baseline test: câu hỏi 3–4.*

### 7.5 Bài 3 — Stress test

Profile tăng từ 200 lên 2000 VUs theo bậc 200 VUs trong khoảng 26 phút, sau đó giảm về 50 VUs để quan sát phục hồi. Các mốc chính:

| Cửa sổ | Requests | RPS | p95 (ms) | HTTP lỗi | Kết quả |
| --- | ---: | ---: | ---: | ---: | --- |
| 200 VUs | 10999 | 91.66 | 381.965 | 0.164% | PASS |
| 400 VUs | 24057 | 200.48 | 96.243 | 0.008% | PASS |
| 600 VUs | 34690 | 289.08 | 718.715 | 0.098% | FAIL |
| 800 VUs | 48949 | 407.91 | 8.411 | 0.002% | PASS |
| 1000 VUs | 53976 | 449.80 | 945.520 | 0.741% | FAIL |
| 1600 VUs | 64593 | 538.28 | 3940.081 | 1.584% | FAIL |
| 2000 VUs | 64688 | 539.07 | 6640.532 | 10.932% | FAIL |
| Phục hồi 50 VUs | 1611 | 26.85 | 320.834 | 0.062% | PASS |

Toàn bài FAIL, 199/275 thresholds đạt. Bậc 600 VUs vượt ngưỡng p95 nhưng 800 VUs lại đạt, từ 1000 VUs trở đi vi phạm liên tục; ở 2000 VUs tỷ lệ HTTP lỗi lên 10.932%. Đây là chỗ bài tập yêu cầu người học không kết luận giới hạn chịu tải chỉ từ một bậc vi phạm.

Câu hỏi: định nghĩa Stress test; vì sao cần quan sát giai đoạn phục hồi; bậc đầu tiên có p95 vượt 500 ms; vì sao chưa thể kết luận 600 VUs là giới hạn chính xác.

![Hình 20 Stress test hình dạng tải và chỉ số](../04_BaiTap/website_exercise/images/10-stress-hinh-dang-tai.png)

*Hình 20. Stress test: profile bậc thang 200–2000 VUs và chỉ số của cửa sổ 600 VUs.*

![Hình 21 Stress test p95 theo bậc tải](../04_BaiTap/website_exercise/images/11-stress-p95-theo-bac.png)

*Hình 21. Stress test: p95 theo từng bậc VU so với ngưỡng 500 ms (đỏ là vượt ngưỡng) và p95 theo API.*

![Hình 22 Stress test bảng số liệu](../04_BaiTap/website_exercise/images/12-stress-bang-so-lieu.png)

*Hình 22. Stress test: bảng số liệu đầy đủ 11 cửa sổ đo và thresholds toàn bài 199/275.*

![Hình 23 Stress test câu hỏi 1–3](../04_BaiTap/website_exercise/images/13-stress-cau-hoi-1-3.png)

*Hình 23. Stress test: câu hỏi 1–3.*

![Hình 24 Stress test câu hỏi 2–4](../04_BaiTap/website_exercise/images/14-stress-cau-hoi-2-4.png)

*Hình 24. Stress test: câu hỏi 2–4.*

### 7.6 Bài 4 — Spike test

Profile 50 → 800 → 50 VUs trong 2 phút 30 giây, tải tăng đột ngột lên đỉnh rồi giảm về tải nền.

| Cửa sổ | Requests | RPS | p50 (ms) | p95 (ms) | p99 (ms) | HTTP lỗi | Kết quả |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Tải nền 50 VUs | 793 | 26.43 | 2.650 | 26.542 | 29.550 | 0% | PASS |
| Đỉnh tải 800 VUs | 24796 | 413.27 | 2.118 | 10.476 | 244.433 | 0.004% | PASS |
| Phục hồi 50 VUs | 1507 | 25.12 | 2.535 | 29.915 | 209.717 | 0% | PASS |

Toàn bài PASS 75/75 thresholds.

Câu hỏi: định nghĩa Spike test; hình dạng tải Spike khác Stress thế nào; đánh giá đỉnh 800 VUs theo yêu cầu p95 < 500 ms và lỗi < 1%; thông tin bị bỏ sót nếu chỉ báo cáo p50.

![Hình 25 Spike test hình dạng tải](../04_BaiTap/website_exercise/images/15-spike-hinh-dang-tai.png)

*Hình 25. Spike test: profile 50 → 800 → 50 VUs trong 150 giây.*

![Hình 26 Spike test chỉ số và biểu đồ](../04_BaiTap/website_exercise/images/16-spike-so-lieu.png)

*Hình 26. Spike test: chỉ số tại đỉnh tải 800 VUs, p95 ba cửa sổ đo và p95 theo API.*

![Hình 27 Spike test bảng số liệu](../04_BaiTap/website_exercise/images/17-spike-bang-so-lieu.png)

*Hình 27. Spike test: bảng số liệu, thresholds toàn bài 75/75 và câu hỏi đầu tiên.*

![Hình 28 Spike test câu hỏi 1–3](../04_BaiTap/website_exercise/images/18-spike-cau-hoi-1-3.png)

*Hình 28. Spike test: câu hỏi 1–3.*

![Hình 29 Spike test câu hỏi 4](../04_BaiTap/website_exercise/images/19-spike-cau-hoi-4.png)

*Hình 29. Spike test: câu hỏi 4 về p50, p95 và p99.*

### 7.7 Hướng dẫn làm bài

1. Mở <https://group4-performance-lab.onrender.com/>, nhập tên hiển thị và vào phòng thực hành.
2. Làm lần lượt Smoke → Baseline → Stress → Spike; bài sau mở khi hoàn thành bài trước.
3. Ở mỗi bài, đọc mục tiêu bài học, xem hình dạng tải, rồi đọc bốn chỉ số, biểu đồ p95 và bảng số liệu. Với Stress và Spike, chọn từng cửa sổ đo để so sánh.
4. Trả lời 4 câu hỏi và nộp. Câu số liệu cần đọc đúng cửa sổ đo được hỏi, không lấy số của toàn bài.
5. Gợi ý: p95 là mức thời gian mà 95% request không vượt quá, không phải trung bình; một bài đạt hay không phụ thuộc mọi threshold đã cấu hình; một cửa sổ đạt hoặc vi phạm riêng lẻ chưa đủ để kết luận giới hạn của hệ thống.

Ảnh chụp và link website cũng được lưu trong [`04_BaiTap/website_exercise/`](../04_BaiTap/website_exercise/README.md).

## 8 Kết luận và phân công

### 8.1 Kết quả của Trịnh Hồ Minh Thắng

Web automation đã kết nối đầu vào HAR/script với quá trình kiểm chứng source, smoke runtime, duyệt điểm và xuất evidence. Hai script thực tế được đánh giá theo cùng rubric; lỗi nhận diện ở evaluator được phát hiện bằng đối chiếu source/log và sửa bằng phân tích cấu trúc. Bộ hồi quy gồm 15 test bảo vệ cả trường hợp source hợp lệ và các mẫu sai.

AI được dùng ở hai vai trò: tạo script đầu vào và phân tích source/evidence sau khi chạy. Người chấm giữ trách nhiệm kiểm tra đầu ra AI và diễn giải đúng giới hạn của mẫu đo. Kết quả smoke và điểm rubric tạo cơ sở để xem xét script trước các thử nghiệm tải của nhóm.

### 8.2 Phân công và minh chứng

| Thành viên | Công việc và minh chứng |
| --- | --- |
| Lê Nguyễn Quốc Thái — 23120352 | Chuẩn bị k6 và SUT; bộ dữ liệu 10.000 tài khoản/200 sản phẩm kèm manifest SHA-256; smoke/correlation; baseline, spike, soak và stress; telemetry CPU/RAM tiến trình backend; tuning SQLite trên bản sao; so sánh trước/sau và tổng hợp số liệu. Phân công Jira: SCRUM-15–17, SCRUM-26–28, SCRUM-36–38. Chi tiết thực nghiệm và nhận xét ở chương 4. |
| Võ Hữu Thắng — 23120355 | Chuẩn bị SUT/dữ liệu/reset; JMeter workload, token, CLI/report và đối chiếu k6; xác minh tái lập, performance report và slide. Phân công Jira: SCRUM-18–21, SCRUM-29–32, SCRUM-39–41. Chi tiết thực nghiệm và nhận xét do Hữu Thắng bổ sung ở chương 5. |
| Trịnh Hồ Minh Thắng — 23120354 | HAR, prompt và rubric; hai script thật; React/Express audit; Acorn source analysis và parser k6; duyệt điểm; phiên ChatGPT; Luna nhận xét/JSON output; kiểm thử hồi quy; báo cáo và ảnh/evidence. Phân công Jira: SCRUM-22–25, SCRUM-33–35, SCRUM-42–45. Nội dung thực hiện ở chương 6. |

#### 8.2.1 Tổ chức công việc theo ba tuần

Nhóm quản lý công việc trên [Jira — QA Testing team](https://testing-best-team.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog), chia thành ba sprint theo giai đoạn chuẩn bị, kiểm thử chính và hoàn thiện. Mỗi task có người phụ trách, mô tả và tiêu chí hoàn thành; task được liên kết với Epic theo nhóm chức năng. Các bảng dưới đây đối chiếu phân công với mã task, không thay thế phần trình bày phương pháp và kết quả thực nghiệm.

**Tuần 1 — Chuẩn bị, 05–11/10/2026**

| Thành viên | Công việc được phân công và mã Jira | Đầu ra cần đối chiếu |
| --- | --- | --- |
| Lê Nguyễn Quốc Thái | [SCRUM-15](https://testing-best-team.atlassian.net/browse/SCRUM-15): cài k6/dựng SUT; [SCRUM-16](https://testing-best-team.atlassian.net/browse/SCRUM-16): viết smoke script; [SCRUM-17](https://testing-best-team.atlassian.net/browse/SCRUM-17): xác nhận correlation token. | Môi trường chạy, smoke script và evidence login/token. |
| Võ Hữu Thắng | [SCRUM-18](https://testing-best-team.atlassian.net/browse/SCRUM-18): dựng SUT/kiểm tra endpoint; [SCRUM-19](https://testing-best-team.atlassian.net/browse/SCRUM-19): dữ liệu tài khoản/keyword; [SCRUM-20](https://testing-best-team.atlassian.net/browse/SCRUM-20): reset dữ liệu; [SCRUM-21](https://testing-best-team.atlassian.net/browse/SCRUM-21): hoàn thiện proposal. | SUT, dữ liệu kiểm thử, cách reset và tài liệu chuẩn bị. |
| Trịnh Hồ Minh Thắng | [SCRUM-22](https://testing-best-team.atlassian.net/browse/SCRUM-22): capture HAR; [SCRUM-23](https://testing-best-team.atlassian.net/browse/SCRUM-23): soạn prompt; [SCRUM-24](https://testing-best-team.atlassian.net/browse/SCRUM-24): xây dựng rubric; [SCRUM-25](https://testing-best-team.atlassian.net/browse/SCRUM-25): hoàn thiện proposal phần AI. | HAR đã che dữ liệu nhạy cảm, API contract, prompt chuẩn và rubric 10 tiêu chí. |

Tên task ban đầu “smoke.js 5 luồng” và “Postman test 5 endpoint” được giữ nguyên trên Jira để truy vết. Phạm vi API thực tế trình bày trong báo cáo này là bốn nhóm nghiệp vụ Login, Search, Detail và Checkout ở mục 1.2; không dùng tên task để khẳng định có thêm một luồng đã được kiểm chứng.

**Tuần 2 — Core Testing, 12–18/10/2026**

| Thành viên | Công việc được phân công và mã Jira | Đầu ra cần đối chiếu |
| --- | --- | --- |
| Lê Nguyễn Quốc Thái | [SCRUM-26](https://testing-best-team.atlassian.net/browse/SCRUM-26): k6 baseline; [SCRUM-27](https://testing-best-team.atlassian.net/browse/SCRUM-27): spike và phục hồi; [SCRUM-28](https://testing-best-team.atlassian.net/browse/SCRUM-28): stress và vùng suy giảm. | Script/profile, summary/log và bảng metric theo đúng run. |
| Võ Hữu Thắng | [SCRUM-29](https://testing-best-team.atlassian.net/browse/SCRUM-29): JMeter workload/data driven; [SCRUM-30](https://testing-best-team.atlassian.net/browse/SCRUM-30): correlation token; [SCRUM-31](https://testing-best-team.atlassian.net/browse/SCRUM-31): CLI/HTML report; [SCRUM-32](https://testing-best-team.atlassian.net/browse/SCRUM-32): đối chiếu k6–JMeter. | Test plan, dữ liệu thô, report và điều kiện so sánh. |
| Trịnh Hồ Minh Thắng | [SCRUM-33](https://testing-best-team.atlassian.net/browse/SCRUM-33): script Gemini; [SCRUM-34](https://testing-best-team.atlassian.net/browse/SCRUM-34): script Claude từ cùng HAR/prompt; [SCRUM-35](https://testing-best-team.atlassian.net/browse/SCRUM-35): web audit React/Express, rubric và k6 smoke. | Hai source gốc, luồng upload/chạy audit, bảng điểm, log và scorecard Markdown. |

**Tuần 3 — Finalization, 19–25/10/2026**

| Thành viên | Công việc được phân công và mã Jira | Đầu ra cần đối chiếu |
| --- | --- | --- |
| Lê Nguyễn Quốc Thái | [SCRUM-36](https://testing-best-team.atlassian.net/browse/SCRUM-36): bản sao SUT/tuning SQLite; [SCRUM-37](https://testing-best-team.atlassian.net/browse/SCRUM-37): đo trước/sau; [SCRUM-38](https://testing-best-team.atlassian.net/browse/SCRUM-38): tổng hợp số liệu k6 cuối. | Cấu hình tuning, run so sánh và bộ số liệu có thể tái lập. |
| Võ Hữu Thắng | [SCRUM-39](https://testing-best-team.atlassian.net/browse/SCRUM-39): xác minh tái lập; [SCRUM-40](https://testing-best-team.atlassian.net/browse/SCRUM-40): performance report; [SCRUM-41](https://testing-best-team.atlassian.net/browse/SCRUM-41): slide đối chiếu hai công cụ. | Log xác minh, nhận xét có căn cứ và tài liệu trình bày. |
| Trịnh Hồ Minh Thắng | [SCRUM-42](https://testing-best-team.atlassian.net/browse/SCRUM-42): hoàn thiện Acorn evaluator/parser k6; [SCRUM-43](https://testing-best-team.atlassian.net/browse/SCRUM-43): Luna nhận xét/threshold/correlation; [SCRUM-44](https://testing-best-team.atlassian.net/browse/SCRUM-44): kiểm thử hồi quy; [SCRUM-45](https://testing-best-team.atlassian.net/browse/SCRUM-45): báo cáo Markdown và evidence. | Bộ chấm cải thiện, phiên ChatGPT/AI output, log test, ảnh web và thư mục submission. |

| Tuần kế hoạch | Task Quốc Thái | Task Hữu Thắng | Task Minh Thắng | Tổng task | Tổng estimate |
| --- | --- | --- | --- | --- | --- |
| 1: 05–11/10 | 3 | 4 | 4 | 11 | 22 điểm |
| 2: 12–18/10 | 3 | 4 | 3 | 10 | 20 điểm |
| 3: 19–25/10 | 3 | 3 | 4 | 10 | 20 điểm |
| **Tổng** | **9** | **11** | **11** | **31** | **62 điểm** |

Estimate 2 điểm/task là quy ước lập kế hoạch của nhóm, không quy đổi thành số giờ và không dùng để xếp hạng chất lượng đóng góp giữa các thành viên. Khi đối chiếu ngày 23/10/2026, cả 31 task được Jira ghi nhận Done. Trạng thái quản lý này không tự chứng minh chất lượng kỹ thuật; kết quả của từng công cụ vẫn phải đọc cùng source, log và report.

Các khoảng tuần là **mốc kế hoạch** dùng để tổ chức công việc. Task tuần 2–3 được bổ sung vào Jira ngày 23/10/2026; không diễn giải bảng hoặc ảnh thành bằng chứng rằng từng task đã được tạo hay hoàn tất đúng trong tuần kế hoạch. Phần kết quả thực nghiệm giữ nguyên audit ID và thời điểm thực chạy ở chương 6.

#### 8.2.2 Phân chia phần C theo các hạng mục đã triển khai

Phần của Trịnh Hồ Minh Thắng được tổ chức thành chuỗi công việc có đầu vào và đầu ra nối tiếp. Bảng này tổng hợp các hạng mục đã có trong source/evidence, không dựng lại ngày triển khai từ trạng thái sprint.

| Tuần | Phần việc cụ thể của Trịnh Hồ Minh Thắng | Minh chứng trong repository và báo cáo |
| --- | --- | --- |
| **Tuần 1: chuẩn bị đầu vào và chuẩn đánh giá** | Capture phiên EShop; rà contract Login/Search/Detail/Checkout; chuẩn bị HAR trước khi chia sẻ; soạn prompt thống nhất để sinh hai script; định nghĩa 10 tiêu chí rubric và phạm vi ứng dụng AI. | [Manifest HAR](../06_MinhChung/har-api-manifest.json), [prompt sinh script](../06_MinhChung/ai_prompt_template.txt), [rubric](../07_SourceCode/ai-script-audit/inputs/rubric_audit.md); mục 6.3 và 6.6. |
| **Tuần 2: xây quy trình audit chạy được** | Thu và giữ nguyên hai source Gemini/Claude; triển khai React nhận HAR/hai script và Express điều phối; chạy smoke từng script ở 1 VU × 1 iteration; hiển thị điểm/evidence/log; cho phép duyệt điểm và tải scorecard Markdown. | [Hai source gốc](../06_MinhChung/scripts/), [README web](../07_SourceCode/ai-script-audit/README.md), [audit JSON](../06_MinhChung/audit-results.json), [scorecard](../06_MinhChung/rubric_scorecard.md) và ảnh 1–4; mục 6.4–6.7. |
| **Tuần 3: hoàn thiện phân tích và đóng gói kết quả** | Cải thiện bộ chấm AST và parser summary; xử lý helper/hằng số, lỗi runtime và metric thiếu; hoàn thiện đăng nhập/đăng xuất ChatGPT và phản hồi UI; Luna nhận xét Markdown, đề xuất JSON threshold/correlation; kiểm thử hồi quy; bổ sung lý thuyết, bài tập 3, ảnh AI và evidence vào báo cáo. | [Log 15 test](../06_MinhChung/evaluation-tests.txt), [output Luna](../06_MinhChung/luna-d7-output.json), [prompt D7](../06_MinhChung/d7_luna_prompt.md), ảnh 5–10 và [bộ ảnh phân công](../05_PhanCong/Split_task/); mục 6.8–6.11 và chương 7. |

Các cải tiến giao diện như tên Script 1/Script 2 tổng quát, menu tài khoản, bố trí Phân tích AI trước Gợi ý hiệu năng và render Markdown được tổng hợp trong giai đoạn hoàn thiện, vì phục vụ việc đọc evidence và thao tác duyệt. Luồng audit bằng rule/k6 vẫn độc lập với việc người dùng có yêu cầu AI hay không.

Task SCRUM-43 thuộc Epic mang tên lịch sử “D7 - Grafana k6 AI”, nhưng phần đã thực hiện và mô tả task hiện tại là **Luna trên web**. Tương tự, Epic “Screencast & Report” là nhãn quản lý chung; minh chứng được trình bày cho SCRUM-45 là báo cáo Markdown và evidence trong submission. Không suy ra một công cụ hoặc artifact khác chỉ từ tên Epic.

#### 8.2.3 Ảnh minh chứng phân công trên Jira

Ba ảnh sau là ảnh Jira do người thực hiện cung cấp, được giữ nguyên trong `05_PhanCong/Split_task/`. Nội dung hiển thị mã task, người được giao, trạng thái và estimate; ảnh phản ánh thời điểm chụp, không thay thế lịch sử thay đổi trong Jira. Ảnh Sprint 1–2 có nút Complete sprint là trạng thái lúc chụp; hai sprint này đã được đóng ở lần đối chiếu sau đó.

![Hình 30 Phân công tuần 1 trên Jira](../05_PhanCong/Split_task/sprint_1.png)

*Hình 30. Sprint 1, kế hoạch 05–11/10: 11 task, tổng 22 điểm. Phần Trịnh Hồ Minh Thắng gồm SCRUM-22–25, tương ứng HAR, prompt, rubric và proposal phần AI.*

![Hình 31 Phân công tuần 2 trên Jira](../05_PhanCong/Split_task/sprint_2.png)

*Hình 31. Sprint 2 - Core Testing, kế hoạch 12–18/10: 10 task, tổng 20 điểm. Phần Trịnh Hồ Minh Thắng gồm SCRUM-33–35: hai script thực tế và web audit React/Express kết hợp rubric/k6.*

![Hình 32 Phân công tuần 3 trên Jira](../05_PhanCong/Split_task/sprint_3.png)

*Hình 32. Sprint 3 - Finalization, kế hoạch 19–25/10: 10 task, tổng 20 điểm. Phần Trịnh Hồ Minh Thắng gồm SCRUM-42–45: evaluator/parser, Luna, test hồi quy và báo cáo/evidence. Nhãn Done là trạng thái Jira trong ảnh, không phải số đo hiệu năng.*

Các ảnh được kiểm tra tính toàn vẹn bằng [SHA256SUMS của bộ ảnh phân công](../05_PhanCong/Split_task/SHA256SUMS.txt). Phần k6/JMeter ở chương 4–5 do hai thành viên phụ trách trình bày nội dung thực nghiệm của mình.

#### 8.2.4 Commit và minh chứng triển khai phần C

| Commit minh chứng của Trịnh Hồ Minh Thắng | Nội dung |
| --- | --- |
| [00f10e2](https://github.com/minhthang2k5/eshop-sut/commit/00f10e2) | Web audit và Luna D7 |
| [75dee0f](https://github.com/minhthang2k5/eshop-sut/commit/75dee0f) | Tài khoản, nhãn script tổng quát và chỉnh giao diện |
| [fcbaf22](https://github.com/minhthang2k5/eshop-sut/commit/fcbaf22) | Hai script thực tế Gemini và Claude |
| [4b8a930](https://github.com/minhthang2k5/eshop-sut/commit/4b8a930) | Cải thiện bộ chấm và parser summary, test hồi quy |
| [29b886f](https://github.com/minhthang2k5/eshop-sut/commit/29b886f) | Báo cáo seminar Markdown, 12 ảnh và bộ source/log/JSON/evidence |

Các commit là bằng chứng thay đổi source, không tự thay thế bằng chứng chạy. Log, summary và ảnh được dẫn theo audit riêng trong chương 6.

### 8.3 Tổng hợp của nhóm

Kết quả k6 ở chương 4 (đợt đo chính thức 06/11/2026) xác nhận SUT gốc đạt 100% SLO ở baseline 50 VUs, spike 800 VUs và soak 400 VUs/15 phút; khi tải bậc thang 200–2000 VUs, tuning SQLite (`WAL` + index) giúp chuyển toàn bộ dải 1000–1600 VUs từ FAIL sang PASS và giảm vi phạm từ 76 xuống 15/275 thresholds, nhưng vẫn vi phạm độ trễ `p95` tại 600, 1800 và 2000 VUs. Chương 5 bổ sung D3 JMeter đạt SLO cho workload đã đo, với dữ liệu/mix/cửa sổ khác D2 nên chưa dùng để xếp hạng công cụ. D8b trên Windows B tái lập baseline và xu hướng latency, nhưng hai lượt spike tuned vẫn fail lỗi/checks/skipped, khác kết quả PASS của A. Kết luận giới hạn theo môi trường và số lượt thực đo; cross-run toàn nhóm còn chờ sign-off trực tiếp như mục 5.5.

## 9 Tài liệu tham khảo và chỉ mục evidence

### 9.1 Tài liệu yêu cầu và thiết kế

- Yêu cầu seminar của học phần (do giảng viên cung cấp): nội dung lý thuyết, khảo sát, hướng dẫn, demo, bài tập, phân công và minh chứng.
- [Phân công cập nhật](../05_PhanCong/Task_Assignment_Detail.md): phạm vi web automation của Trịnh Hồ Minh Thắng; nội dung k6/JMeter do Lê Nguyễn Quốc Thái và Võ Hữu Thắng bổ sung.
- [Proposal](../05_PhanCong/Tool_Survey_Proposal.md): bối cảnh SUT và kế hoạch công cụ.
- [API specification](../07_SourceCode/api_specification.md) và mã nguồn `backend/server.js`: contract của case study.
- [Rubric](../07_SourceCode/ai-script-audit/inputs/rubric_audit.md), `ai-script-audit/server/src/rubric.js`: chuẩn tài liệu và cấu hình máy đọc. Server dùng cấu hình JavaScript; không parse Markdown để tự sinh rule.
- [README ứng dụng](../07_SourceCode/ai-script-audit/README.md): cách chạy và phạm vi của công cụ.

### 9.2 Nguồn kỹ thuật chính thức

1. Grafana Labs, [k6 checks](https://grafana.com/docs/k6/latest/using-k6/checks/).
2. Grafana Labs, [k6 thresholds](https://grafana.com/docs/k6/latest/using-k6/thresholds/).
3. Grafana Labs, [k6 metrics](https://grafana.com/docs/k6/latest/using-k6/metrics/).
4. Chrome for Developers, [Network features reference](https://developer.chrome.com/docs/devtools/network/reference/).
5. Apache Software Foundation, [JMeter User Manual](https://jmeter.apache.org/usermanual/index.html).
6. Acorn contributors, [Acorn source repository](https://github.com/acornjs/acorn).
7. Grafana Labs, [Load test types](https://grafana.com/docs/k6/latest/testing-guides/test-types/): phân biệt smoke, load, stress, spike và soak; liên kết chi tiết nằm tại mục 2.3.
8. Grafana Labs, [Test lifecycle](https://grafana.com/docs/k6/latest/using-k6/test-lifecycle/): init, setup, VU code và teardown.
9. Grafana Labs, [Open and closed models](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/): quan hệ giữa tốc độ đến và thời gian hoàn thành iteration.
10. Grafana Labs, [Built-in metrics](https://grafana.com/docs/k6/latest/using-k6/metrics/reference/): định nghĩa các metric HTTP.
11. Grafana Labs, [Data parameterization](https://grafana.com/docs/k6/latest/examples/data-parameterization/) và [Correlation and Dynamic Data](https://grafana.com/docs/k6/latest/examples/correlation-and-dynamic-data/): phân biệt dữ liệu đầu vào với dữ liệu phụ thuộc response.

Ngày đối chiếu nguồn: 23/10/2026. Nội dung triển khai, số liệu và nhận xét về case study dựa trên source/evidence của nhóm; các nguồn trên giải thích khái niệm và cách sử dụng công cụ.

### 9.3 Chỉ mục artifact của Trịnh Hồ Minh Thắng

| Artifact | Nguồn và mục đích |
| --- | --- |
| [audit-results.json](../06_MinhChung/audit-results.json) | Audit E85CDC, metric, điểm, tên check và hash source |
| [rubric_scorecard.md](../06_MinhChung/rubric_scorecard.md) | Báo cáo điểm xuất từ chính audit E85CDC |
| [script-1-summary.json](../06_MinhChung/script-1-summary.json) | Metric thô k6 của Gemini |
| [script-2-summary.json](../06_MinhChung/script-2-summary.json) | Metric thô k6 của Claude |
| [script-1-k6.log](../06_MinhChung/script-1-k6.log), [script-2-k6.log](../06_MinhChung/script-2-k6.log) | Log chạy; đường dẫn máy cá nhân được thay bằng PROJECT_ROOT |
| [luna-d7-output.json](../06_MinhChung/luna-d7-output.json) | Output Luna nguyên nội dung của audit CD3D6B, có audit ID và mapping filename |
| [evaluation-tests.txt](../06_MinhChung/evaluation-tests.txt) | Kết quả chạy 15 test hồi quy |
| [har-api-manifest.json](../06_MinhChung/har-api-manifest.json) | Method/path/status API trích HAR; không chứa credential |
| [scripts/](../06_MinhChung/scripts/) | Hai source thực tế được giữ nguyên |
| [SHA256SUMS.txt](../06_MinhChung/SHA256SUMS.txt) | Hash kiểm tra tính toàn vẹn file evidence |
| `01-upload.png` đến `07-account-menu.png` | Ảnh chụp các vùng giao diện thật; phân biệt ảnh chức năng với output model đã lưu |
| `08-regression-tests.png` | Ảnh file log hồi quy thực tế |
| [09-ai-review-result.png](../06_MinhChung/09-ai-review-result.png) | Ảnh người thực hiện cung cấp: kết quả nhận xét script sau khi chạy AI, đặt tại mục 6.9.1 |
| [10-ai-threshold-results-part-1.png](../06_MinhChung/10-ai-threshold-results-part-1.png) | Ảnh bảng threshold do Luna đề xuất cho hai script, phần đầu |
| [11-ai-threshold-correlation-results.png](../06_MinhChung/11-ai-threshold-correlation-results.png) | Ảnh phần tiếp bảng threshold và đầu bảng correlation; có nội dung chồng lặp để đọc tiếp |
| [12-ai-correlation-results.png](../06_MinhChung/12-ai-correlation-results.png) | Ảnh correlation của hai script và giới hạn evidence; không hiển thị audit ID/thời điểm chạy |
| [Split_task/](../05_PhanCong/Split_task/) | Ba ảnh Jira phân công tuần 1–3, dùng tại mục 8.2.3; có README nguồn ảnh và SHA256SUMS riêng |

Evidence không bao gồm file `.env` hoặc profile OAuth của ChatGPT. Các artifact và ảnh được dùng để người đọc truy lại từng bước thực hiện, thay vì chỉ dựa vào tổng điểm cuối.


### 9.4 Minh chứng thực nghiệm k6 — Lê Nguyễn Quốc Thái

Toàn bộ mã nguồn, dữ liệu, telemetry, báo cáo chi tiết và kết quả gốc của 6 lượt đo chính thức ngày **06/11/2026** được lưu tại [`07_SourceCode/performance/k6/`](../07_SourceCode/performance/k6/). Các biểu đồ SVG tĩnh dùng trong Chương 4 được trích xuất và dựng tự động bằng script Python từ chính HTML báo cáo và `summary.json` đã lưu (không phát tải lại).

| Evidence | Nội dung và vị trí sử dụng |
| --- | --- |
| [Hướng dẫn & Script k6](../07_SourceCode/performance/k6/README.md) | 5 kịch bản (`smoke.js`, `baseline.js`, `spike.js`, `soak.js`, `stress.js`), 5 runner (`run-*.sh`) và thư viện `lib/` (`data.js`, `metrics.js`, `normal-day-workload.js`, `black-friday-workload.js`, `server_analyze.py`) |
| [Dữ liệu & Manifest](../07_SourceCode/performance/k6/data/test-data-manifest.json) | `test_accounts.csv` (10.000 tài khoản), `test_products.csv` (200 sản phẩm), `seed.js` và bảng SHA-256 kiểm tra toàn vẹn (mục 4.1.2) |
| [Telemetry & Tuning](../07_SourceCode/performance/k6/telemetry/README.md) | Bộ thu CPU/RAM tiến trình backend (`telemetry/node.cjs`), tài liệu [WAL.md](../07_SourceCode/performance/k6/tune-db/WAL.md) và sơ đồ [WAL.svg](../07_SourceCode/performance/k6/tune-db/WAL.svg) (mục 4.1.1, 4.4.1) |
| [Báo cáo 01 — Smoke](../07_SourceCode/performance/k6/reports/01-smoke-test-report.md) · [summary.json](../07_SourceCode/performance/k6/output/smoke-20261106-201703-cVgZoy/summary.json) | `smoke-20261106-201703-cVgZoy` (1 VU × 1 iter, 2/2 PASS; mục 4.3.2) |
| [Báo cáo 02 — Baseline](../07_SourceCode/performance/k6/reports/02-baseline-test-report.md) · [summary.json](../07_SourceCode/performance/k6/output/baseline-20261106-180216-cXQggA/summary.json) · [HTML](../07_SourceCode/performance/k6/output/baseline-20261106-180216-cXQggA/baseline_report.html) | `baseline-20261106-180216-cXQggA` (50 VUs, steady 300s, 25/25 PASS; mục 4.3.2, 4.4.3) |
| [Báo cáo 03 — Stress gốc](../07_SourceCode/performance/k6/reports/03-stress-test-report.md) · [summary.json](../07_SourceCode/performance/k6/output/stress-20261106-185434-JpCHYG/summary.json) · [HTML](../07_SourceCode/performance/k6/output/stress-20261106-185434-JpCHYG/stress_report.html) | `stress-20261106-185434-JpCHYG` (10 bậc 200–2000 VUs + recovery, 199/275 FAIL; mục 4.3.4, 4.4.2) |
| [Báo cáo 04 — Spike gốc](../07_SourceCode/performance/k6/reports/04-spike-test-report.md) · [summary.json](../07_SourceCode/performance/k6/output/spike-20261106-182250-CyyDmN/summary.json) · [HTML](../07_SourceCode/performance/k6/output/spike-20261106-182250-CyyDmN/spike_report.html) | `spike-20261106-182250-CyyDmN` (50 → 800 → 50 VUs, 75/75 PASS; mục 4.3.3, 4.4.3) |
| [Báo cáo 05 — Soak gốc](../07_SourceCode/performance/k6/reports/05-soak-test-report.md) · [summary.json](../07_SourceCode/performance/k6/output/soak-20261106-195208-BINgxV/summary.json) · [HTML](../07_SourceCode/performance/k6/output/soak-20261106-195208-BINgxV/soak_report.html) | `soak-20261106-195208-BINgxV` (400 VUs, steady 900s, 25/25 PASS; mục 4.3.2, 4.4.3) |
| [Báo cáo 06 — Stress tuned](../07_SourceCode/performance/k6/reports/06-tuned-stress-test-report.md) · [summary.json](../07_SourceCode/performance/k6/output/stress-20261106-201722-ryYFCZ/summary.json) · [HTML](../07_SourceCode/performance/k6/output/stress-20261106-201722-ryYFCZ/stress_report.html) | `stress-20261106-201722-ryYFCZ` (SQLite WAL + index, 260/275 FAIL; mục 4.4.2, 4.4.3) |
| [Biểu đồ pha HTML & SVG](../07_SourceCode/performance/k6/reports/figures/) · [render_figures.py](../07_SourceCode/performance/k6/reports/render_figures.py) | Hình K6-1 (`01-spike-phase-chart.svg`), K6-2 (`02-stress-untuned-phase-chart.svg`), `03-stress-tuned-phase-chart.svg`, K6-4 (`04-stress-comparison.svg`) và 5 file `*-phase-charts.html` |

*Lưu trữ lịch sử:* Bộ kết quả k6 đợt đo đầu tiên (ngày 22–23/10/2026) được giữ nguyên tại [`06_MinhChung/k6/`](../06_MinhChung/k6/README.md) kèm [`SHA256SUMS.txt`](../06_MinhChung/k6/SHA256SUMS.txt) để bảo toàn liên kết đối chiếu lịch sử từ Chương 5.
