# Slide seminar Performance Testing trên hệ thống EShop

Bản Markdown của [Slide.pptx](Slide.pptx), bản PDF: [Slide.pdf](Slide.pdf). File được sinh tự động từ PowerPoint: mỗi mục là một slide, gồm nội dung chữ (đọc theo từng cột), bảng, link và ghi chú thuyết trình.

## Slide 01 — PERFORMANCE

*SEMINAR SOFTWARE TESTING*

- TESTING
- Kiểm thử API EShop
- k6, JMeter và web audit có AI hỗ trợ
- FIT · Trường Đại học Khoa học Tự nhiên, ĐHQG TP.HCM

> **Ghi chú thuyết trình:** Giới thiệu case study EShop của Nhóm 4 trong học phần Software Testing. Bài trình bày tập trung kiểm thử API bằng k6, JMeter và web audit có AI hỗ trợ. API response time không đồng nghĩa thời gian render giao diện. Nguồn: Slide.pptx, trang 01.

## Slide 02 — Nhóm thực hiện và lộ trình

*GIỚI THIỆU*

- Lê Nguyễn Quốc Thái
- 23120352 · k6 và tuning
- Võ Hữu Thắng
- 23120355 · JMeter và đối chiếu
- Trịnh Hồ Minh Thắng
- 23120354 · Web audit và AI
- LỘ TRÌNH SEMINAR
- 01 Tổng quan và kiến thức nền
- 02 Thiết kế thực nghiệm k6
- 03 Kết quả k6 và tối ưu hiệu năng
- 04 JMeter và đối chiếu kết quả
- 05 HAR, web audit và AI hỗ trợ
- Chi tiết nội dung ở trang mục lục.

> **Ghi chú thuyết trình:** Quốc Thái trình bày k6 và tuning, Hữu Thắng trình bày JMeter và đối chiếu, Minh Thắng trình bày web audit và AI. Bắt đầu bằng kiến thức nền, sau đó đi qua ba phần thực hành. Mỗi phần có video demo và bài tập, kèm cách đọc evidence và giới hạn kết luận. Nguồn: Slide.pptx, trang 02–03.

## Slide 03 — Nội dung trình bày

*MỤC LỤC*

- Tổng quan và
- kiến thức nền
- Trang 04
- Đối tượng và
- công cụ kiểm thử
- Trang 19
- Thiết kế
- thực nghiệm k6
- Trang 24
- Kết quả k6 và
- tối ưu hiệu năng
- Trang 32
- JMeter và
- đối chiếu kết quả
- Trang 52
- HAR, web audit
- và AI hỗ trợ
- Trang 61

## Slide 04 — Tổng quan và kiến thức nền

- Mục tiêu, metric, loại test,
- workload và threshold
- PHẦN 01

## Slide 05 — Nếu không kiểm thử hiệu năng

*KIẾN THỨC NỀN*

- LÚC PHÁT TRIỂN
- Ít người dùng, mọi thứ đều nhanh
- Test chức năng vẫn pass hết.
- KHI NGƯỜI DÙNG THẬT ĐẾN
- Chậm, lỗi, thậm chí sập đúng lúc đông khách nhất
- EShop ở 2000 VUs: p95 6.6 s, 10.9 % lỗi.
- Chậm dần
- Khách bỏ đi khi chờ lâu
- Lỗi, timeout
- Checkout thất bại, mất đơn
- Sập dịch vụ
- Server, DB quá tải
- Sửa muộn, tốn kém
- Lỗi lộ ra trên production

> **Ghi chú thuyết trình:** Trước khi đi vào chi tiết, nhìn vào hậu quả khi bỏ qua kiểm thử hiệu năng. Lúc phát triển chỉ có vài người dùng nên mọi thao tác đều nhanh và test chức năng vẫn pass. Khi người dùng thật đến cùng lúc, ví dụ đợt khuyến mãi, hệ thống chậm dần, bắt đầu lỗi và timeout, có thể sập vì server hoặc cơ sở dữ liệu quá tải. Với chính EShop, ở bậc 2000 VUs của bài stress, p95 lên khoảng 6.6 giây và gần 11 % request lỗi. Nếu chỉ phát hiện trên production thì sửa muộn và tốn kém hơn nhiều, nên cần kiểm thử hiệu năng trước khi ra mắt.

## Slide 06 — Mục tiêu kiểm thử hiệu năng

*KIẾN THỨC NỀN*

- CHỨC NĂNG
- Kết quả có đúng nghiệp vụ?
- Ví dụ: Login trả token hợp lệ.
- HIỆU NĂNG
- Đúng và đủ nhanh ở mức tải nào?
- Ví dụ: p95 đạt mục tiêu ở 50 VU.
- Response time
- Thời gian request
- Throughput
- Khối lượng / thời gian
- Capacity
- Tải đáp ứng mục tiêu
- Bottleneck
- Cần evidence

> **Ghi chú thuyết trình:** Chức năng kiểm tra tính đúng, ví dụ Login phải trả token hợp lệ. Hiệu năng kiểm tra tính đúng và đủ nhanh ở một mức tải, chẳng hạn p95 đạt mục tiêu tại 50 VU. Response time là thời gian request, throughput là khối lượng trên thời gian, capacity là mức tải đáp ứng mục tiêu. Bottleneck cần evidence tài nguyên như CPU, RAM, I/O hoặc DB. Response lỗi nhanh vẫn là lỗi. Ví dụ 50 VU minh họa cách đặt câu hỏi, không phải kết luận mới từ một lần chạy. Nguồn: Slide.pptx, trang 06–07.

## Slide 07 — Các loại kiểm thử và giới hạn smoke

*KIẾN THỨC NỀN*

| Loại test | Mục tiêu | Dạng tải |
| --- | --- | --- |
| Smoke | Kiểm tra script và SUT | Rất nhỏ, ngắn |
| Load / baseline | Đo tại mức tải dự kiến | Tải bình thường |
| Stress | Tìm vùng suy giảm | Tăng cao hơn bình thường |
| Spike | Đột biến và phục hồi | Tăng nhanh rồi giảm |
| Soak | Quan sát ổn định dài hạn | Duy trì tải lâu |

- Web audit: 1 VU × 1 iteration
- Smoke pass chỉ xác nhận nhánh thực tế đã chạy.

> **Ghi chú thuyết trình:** Smoke chạy tải rất nhỏ để kiểm tra script và SUT. Load hoặc baseline đo tại tải dự kiến. Stress tìm vùng suy giảm. Spike khảo sát đột biến và phục hồi. Soak khảo sát ổn định dài hạn. Web audit của nhóm chạy một VU và một iteration, Login rồi chọn một nhánh nghiệp vụ. Smoke pass chỉ xác nhận nhánh thực tế đã chạy, cần test riêng các nhánh khác và đo ở tải lớn hơn. Nguồn: Slide.pptx, trang 08–09.

## Slide 08 — Smoke test

*KIẾN THỨC NỀN*

- ĐỊNH NGHĨA
- Tải rất nhỏ, chạy ngắn kiểm tra script và SUT
- Chạy trước mọi bài test khác; fail thì dừng.
- CHỈ SỐ CẦN THEO DÕI
- VÍ DỤ TRONG ESHOP
- 1 VU × 1 iteration trên luồng nghiệp vụ chính
- Xác nhận API đủ điều kiện để bắt đầu test.
- Checks
- Status, token, payload đúng
- Tỷ lệ lỗi
- Kỳ vọng 0 %
- Exit code
- Không lỗi script / runtime
- Response time
- Chỉ tham khảo

> **Ghi chú thuyết trình:** Smoke test là bài chạy tải rất nhỏ và ngắn, thường 1 VU và 1 iteration, để kiểm tra script và SUT có sẵn sàng hay không. Trong EShop, smoke xác nhận API đủ điều kiện trước khi chạy các bài lớn hơn. Chỉ số quan tâm: checks (status, token, payload), tỷ lệ lỗi phải bằng 0, exit code và lỗi runtime của script. Response time chỉ mang tính tham khảo vì mẫu quá nhỏ. Smoke pass chỉ xác nhận nhánh thực tế đã chạy.

## Slide 09 — Load / baseline test

*KIẾN THỨC NỀN*

- ĐỊNH NGHĨA
- Đo tại mức tải dự kiến khi hệ thống bình thường
- Tạo mốc chuẩn (baseline) để so sánh về sau.
- CHỈ SỐ CẦN THEO DÕI
- VÍ DỤ TRONG ESHOP
- 50 VU giữ ổn định trong 300 giây
- Ramp 60s, giữ 50 VU × 300s, down 60s. Mix ngày thường: 55 / 25 / 14 / 6 %.
- p95 / p99
- So với SLO p95 < 500 ms
- Tỷ lệ lỗi HTTP
- So với SLO < 1 %
- Throughput (RPS)
- Khối lượng mỗi giây
- CPU / RAM
- Tài nguyên backend

> **Ghi chú thuyết trình:** Load hoặc baseline đo hệ thống tại mức tải dự kiến để tạo mốc chuẩn so sánh. Profile của nhóm: ramp 60 giây, giữ 50 VU trong 300 giây, giảm tải 60 giây, với workload ngày thường 55% Search, 25% Detail, 14% Cart, 6% Checkout. Chỉ số quan tâm: p95 và p99 so với SLO p95 dưới 500 ms, tỷ lệ HTTP lỗi dưới 1%, throughput (RPS) và CPU, RAM của backend. Cửa sổ đo là giai đoạn steady.

## Slide 10 — Stress test

*KIẾN THỨC NỀN*

- ĐỊNH NGHĨA
- Tăng tải vượt mức bình thường đến khi hỏng
- Tìm điểm gãy và vùng suy giảm của hệ thống.
- CHỈ SỐ CẦN THEO DÕI
- VÍ DỤ TRONG ESHOP
- 200 → 2.000 VU tăng từng bậc 200 VU
- Mỗi bậc ramp 30s + hold 120s. Recovery: 50 VU × 60s.
- p95 theo bậc
- Bậc đầu tiên vượt SLO
- Tỷ lệ lỗi
- Lỗi tăng vọt ở bậc nào
- RPS tối đa
- Điểm bão hòa throughput
- CPU / RAM
- Nút cổ chai backend

> **Ghi chú thuyết trình:** Stress tăng tải vượt mức bình thường để tìm điểm gãy và vùng suy giảm. Profile của nhóm: 200 đến 2.000 VU, mỗi bậc tăng 200 VU, ramp 30 giây rồi giữ 120 giây, sau đó recovery 50 VU trong 60 giây. Chỉ số quan tâm: p95 theo từng bậc để thấy bậc đầu tiên vượt SLO, tỷ lệ lỗi, RPS tối đa (điểm bão hòa) và CPU, RAM để tìm nút cổ chai. Workload dùng mix Black Friday.

## Slide 11 — Spike test

*KIẾN THỨC NỀN*

- ĐỊNH NGHĨA
- Tải tăng đột ngột rồi giảm nhanh
- Khảo sát khả năng chịu đột biến và phục hồi.
- CHỈ SỐ CẦN THEO DÕI
- VÍ DỤ TRONG ESHOP
- 50 → 800 VU rồi quay về 50 VU
- 50 VU × 30s, 800 VU × 60s. Recovery: 50 VU × 60s.
- p95 lúc đỉnh
- Độ trễ khi tải vọt
- Tỷ lệ lỗi
- Timeout, 5xx khi đột biến
- Thời gian phục hồi
- Về mức p95 ban đầu
- CPU / RAM
- Đỉnh tài nguyên

> **Ghi chú thuyết trình:** Spike tăng tải rất nhanh rồi giảm xuống để khảo sát khả năng chịu đột biến và phục hồi. Profile của nhóm: 50 VU trong 30 giây, vọt lên 800 VU trong 60 giây, rồi recovery 50 VU trong 60 giây. Chỉ số quan tâm: p95 lúc đỉnh, tỷ lệ lỗi như timeout hoặc 5xx, thời gian để p95 và lỗi quay về mức ban đầu, và đỉnh CPU, RAM.

## Slide 12 — Soak test

*KIẾN THỨC NỀN*

- ĐỊNH NGHĨA
- Duy trì tải lâu để xem ổn định dài hạn
- Phát hiện suy giảm dần, nghi ngờ rò rỉ bộ nhớ.
- CHỈ SỐ CẦN THEO DÕI
- VÍ DỤ TRONG ESHOP
- 400 VU liên tục trong 15 phút
- Ramp 60s, giữ 400 VU × 15 phút, down 60s.
- RAM (RSS)
- Xu hướng tăng dần?
- p95 theo thời gian
- Có tăng dần không
- Tỷ lệ lỗi
- Ổn định suốt phiên
- CPU
- Không tăng bất thường

> **Ghi chú thuyết trình:** Soak duy trì tải lâu để quan sát độ ổn định dài hạn và nghi ngờ rò rỉ bộ nhớ. Profile của nhóm: ramp 60 giây, giữ 400 VU trong 15 phút, giảm tải 60 giây. Chỉ số quan tâm: RAM (RSS) có tăng dần không, p95 theo thời gian, tỷ lệ lỗi và CPU. Lưu ý CPU và RSS không đủ để chứng minh memory leak, chỉ là dấu hiệu cần điều tra thêm.

## Slide 13 — ≈ 20 RPS

*KIẾN THỨC NỀN · VU, iteration, request và RPS*

- VU
- Đơn vị mô phỏng người dùng
- Iteration
- Một lượt chạy logic scenario
- Request
- Một lần gọi HTTP
- VU đang sleep vẫn là VU hoạt động.
- VÍ DỤ MINH HỌA · CLOSED MODEL
- 50 VU · 5 giây / vòng
- 2 request / iteration
- 50 / 5 = 10 iteration / giây
- 10 × 2 = 20 request / giây
- Giả định ổn định, request tuần tự.

> **Ghi chú thuyết trình:** VU mô phỏng người dùng, iteration là một lượt logic và một iteration có thể gửi nhiều request. VU đang sleep vẫn thuộc số VU hoạt động. Ví dụ closed model giả định 50 VU, mỗi vòng năm giây gồm hai request tuần tự. Khi ổn định, 50 chia 5 bằng 10 iteration mỗi giây, nhân hai request cho khoảng 20 RPS. Đây là minh họa, không phải số đo EShop. Login bổ sung, retry, request song song và thời gian biến thiên sẽ làm thay đổi phép tính. Nguồn: Slide.pptx, trang 10–11.

## Slide 14 — Think-time và mô hình tạo tải

*KIẾN THỨC NỀN*

- Khoảng nghỉ mô phỏng thời gian đọc và thao tác.
- OPEN MODEL
- Định lịch tốc độ bắt đầu iteration. Cần đủ VU để phát tải.
- Think-time không cộng vào request trước.
- Search 1–3 giây
- Detail 2–5 giây
- Checkout 3–6 giây
- Ví dụ thiết kế script AI. sleep làm iteration dài hơn.
- CLOSED MODEL
- VU chờ lượt trước hoàn tất, rồi bắt đầu lượt tiếp theo.
- Response chậm có thể làm giảm RPS.

> **Ghi chú thuyết trình:** Think-time mô phỏng thời gian đọc và thao tác. Trong thiết kế script AI, Search nghỉ một đến ba giây, Detail hai đến năm giây, Checkout ba đến sáu giây. sleep làm iteration dài hơn nhưng không cộng vào duration request trước. Closed model chờ lượt trước hoàn tất, nên response chậm có thể làm tốc độ phát tải giảm. Open model định lịch tốc độ bắt đầu iteration và cần đủ VU để giữ lịch. Khi so sánh phải giữ mô hình và think-time phù hợp. Nguồn: Slide.pptx, trang 14–15.

## Slide 15 — Ramp-up, warm-up và cửa sổ đo

*KIẾN THỨC NỀN*

- Giúp cache, kết nối và runtime ổn định.
- Warm-up và ramp-up có mục tiêu khác nhau.
- CỬA SỔ ĐO
- Thu metric và đối chiếu trong cùng phạm vi.
- Ramp-up
- Tăng dần tải
- Steady
- Giữ profile ổn định
- Ramp-down
- Giảm tải, quan sát phục hồi
- Warm-up

> **Ghi chú thuyết trình:** Ramp-up tăng dần mức tải. Warm-up giúp cache, kết nối và runtime ổn định, có thể diễn ra khi đang tăng tải nhưng không cùng mục tiêu. Steady giữ profile ổn định để thu metric. Khi so sánh phải dùng cùng cửa sổ và phạm vi mẫu. Ramp-down hoặc recovery giảm tải và quan sát latency cùng lỗi có trở về mức cũ không. Thứ tự trên trang thể hiện giai đoạn định tính, không quy định thời lượng thực nghiệm. Nguồn: Slide.pptx, trang 16.

## Slide 16 — Các metric cần đọc cùng nhau

*KIẾN THỨC NỀN*

| Metric | Đo điều gì? | Cần đọc kèm |
| --- | --- | --- |
| http_reqs | Số HTTP request | Cửa sổ đo |
| http_req_duration | Gửi + chờ + nhận response | Phân vị và số mẫu |
| http_req_failed | Tỷ lệ HTTP lỗi | Checks nội dung |
| checks | Tỷ lệ checkpoint đạt | Số check, mẫu số |
| RPS / TPS | Request / nghiệp vụ mỗi giây | Định nghĩa transaction |

- API response time khác thời gian một vòng và thời gian render giao diện.

> **Ghi chú thuyết trình:** Đọc số request, latency, throughput và tỷ lệ lỗi trong cùng cửa sổ. Duration trong k6 gồm sending, waiting và receiving, không gồm DNS/kết nối đầu. RPS đếm request, TPS đếm nghiệp vụ hoàn tất và cần checkpoint riêng. Nguồn: Slide.pptx, trang 17, 18, 20. Metric tổng có thể trộn các endpoint. Khi cần đánh giá Checkout, lọc theo tag endpoint và phase thay vì chỉ nhìn tổng. Nguồn: https://grafana.com/docs/k6/latest/using-k6/metrics/reference/ https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md Transaction ở đây là đơn vị nghiệp vụ do tester định nghĩa, không tự đồng nghĩa transaction của SQLite. Ví dụ 10 TPS và 30 RPS giả định mỗi lượt có đúng 3 request, không thêm retry/login và không có traffic khác. Kết quả thực phải đếm riêng nghiệp vụ thành công. Trong JMeter có thể dùng Transaction Controller với phạm vi phù hợp. Không lấy toàn bộ sample rate rồi gọi là TPS mua hàng. Nguồn nội bộ: docs/Tool_Analysis_and_Theory.md Nguồn kiểm chứng: https://jmeter.apache.org/usermanual/component_reference.html#Transaction_Controller https://grafana.com/docs/k6/latest/using-k6/metrics/reference/ Thuật ngữ latency có thể có phạm vi khác nhau giữa công cụ. Khi đọc báo cáo phải nêu tên metric, điểm đo và đơn vị. http_req_waiting không tách riêng được thời gian CPU của backend. http_req_duration không tương đương tổng thời gian người dùng nhìn thấy trang. Các số trong ví dụ do nhóm đặt để giải thích phép cộng. Nguồn: https://grafana.com/docs/k6/latest/using-k6/metrics/reference/

## Slide 17 — Phân vị và cỡ mẫu

*KIẾN THỨC NỀN*

- PHÂN VỊ
- p50: vùng giữa phân bố p95 / p99: nhóm request chậm Average có thể che đuôi chậm.
- Luôn đọc percentile cùng số mẫu. Hai request chưa đủ để suy rộng.
- VÍ DỤ NEAREST-RANK
- 100 mẫu đã sắp từ nhanh đến chậm. p95: mẫu thứ 95 p99: mẫu thứ 99

> **Ghi chú thuyết trình:** p50 mô tả vùng giữa, p95/p99 mô tả đuôi chậm. Với 100 mẫu đã sắp xếp, nearest-rank chọn mẫu thứ 95 và 99. p95 không phải độ tin cậy 95%. Percentile từ hai request chỉ mô tả một mẫu rất nhỏ. Nguồn: Slide.pptx, trang 21, 22. Phân vị phụ thuộc cách công cụ tính. p95 không phải độ chính xác 95%. Response lỗi nhanh có thể kéo thời gian xuống mà không phản ánh hiệu năng nghiệp vụ tốt. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://grafana.com/docs/k6/latest/using-k6/metrics/ https://grafana.com/docs/k6/latest/using-k6/checks/ https://grafana.com/docs/k6/latest/using-k6/thresholds/ Nearest-rank dùng để minh họa vị trí phân vị. Công cụ có thể nội suy nên kết quả không nhất thiết đúng bằng mẫu thứ 95. Với 100 mẫu gồm 99 mẫu 100 ms và 1 mẫu 5.000 ms, trung bình là 149 ms nhưng vẫn có một request rất chậm. Cần xem cả phân vị cao, max, tỷ lệ lỗi và cỡ mẫu. Các số là ví dụ học tập. Nguồn: https://grafana.com/docs/k6/latest/using-k6/metrics/reference/ https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/07_SourceCode/performance/jmeter/comparison_d2_vs_d3.md

## Slide 18 — Check, threshold và mục tiêu chấp nhận

*KIẾN THỨC NỀN*

- CHECK
- Status và dữ liệu có đúng? Ví dụ: Login trả 200 và có token. Một response có thể có nhiều check.
- SLI: chỉ số đo SLO: mục tiêu SLA: cam kết dịch vụ
- THRESHOLD
- Metric có đạt mục tiêu? Ví dụ: p95 < 500 ms và lỗi < 1%. Phải nêu đúng phạm vi mẫu.

> **Ghi chú thuyết trình:** Check kiểm tra response, threshold đánh giá metric. HTTP lỗi và checks có mẫu số khác nhau. SLI là chỉ số, SLO là mục tiêu và SLA là cam kết. Ví dụ mục tiêu bài đo: p95 < 500 ms, HTTP lỗi < 1%. Response 200 thiếu token vẫn sai nghiệp vụ. Nguồn: Slide.pptx, trang 23, 24, 25, 26. Check fail không tự làm k6 exit failed. Threshold mới tạo điều kiện pass/fail của test. Web kiểm tra thêm summary và lỗi runtime, không chỉ dựa vào exit code. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://grafana.com/docs/k6/latest/using-k6/metrics/ https://grafana.com/docs/k6/latest/using-k6/checks/ https://grafana.com/docs/k6/latest/using-k6/thresholds/ Ví dụ HTTP và check là hai phép tính minh họa độc lập, không suy ra trực tiếp số check từ số request. k6 phân loại http_req_failed theo expected response callback, mặc định HTTP 200–399 là expected. Một lỗi nội dung nghiệp vụ không tự động làm http_req_failed tăng. Guard dừng sớm có thể khiến check phía sau không chạy, nên check rate 100% vẫn cần kiểm tra coverage. Nguồn: https://grafana.com/docs/k6/latest/using-k6/metrics/reference/ https://grafana.com/docs/k6/latest/using-k6/checks/ Ví dụ SLO và threshold chỉ để học, không khẳng định nhóm có SLA thật. SLO cần phạm vi endpoint, loại request, tải, cửa sổ đo và quy tắc tính rõ ràng. Threshold mã hóa một điều kiện cho lần test. Đề xuất của Luna là đầu vào để review và kiểm chứng, chưa tự trở thành SLO đã được chấp thuận. Nguồn: https://sre.google/sre-book/service-level-objectives/ https://grafana.com/docs/k6/latest/using-k6/thresholds/ Chọn threshold theo SLO, endpoint, môi trường và tải kỳ vọng, không theo một giá trị đẹp trong smoke. Không có ngưỡng 500 ms phù hợp mọi sản phẩm. k6 có exit code 99 khi threshold thất bại, nhưng còn các mã lỗi khác. Ví dụ gắn tag endpoint=checkout rồi đặt threshold cho http_req_duration{endpoint:checkout}, miễn source phát đúng tag. Checks rate và HTTP error rate có mẫu số khác nhau. Chênh lệch công cụ 10–15% không tự được coi là chấp nhận được nếu chưa thống nhất phương pháp đo. Nguồn nội bộ: docs/Tool_Analysis_and_Theory.md Nguồn kiểm chứng: https://grafana.com/docs/k6/latest/using-k6/thresholds/ https://grafana.com/docs/k6/latest/using-k6/tags-and-groups/ https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/07_SourceCode/performance/jmeter/comparison_d2_vs_d3.md

## Slide 19 — Đối tượng và công cụ kiểm thử

- EShop, API contract
- và lựa chọn công cụ
- PHẦN 02

## Slide 20 — Hệ thống EShop và công cụ kiểm thử

*CASE STUDY*

- TẠO TẢI VÀ ĐO API
- k6 / JMeter
- Gửi request, ghi metric
- Frontend EShop dùng để thao tác và ghi HAR.
- WEB AUDIT
- Backend EShop
- Express + SQLite · SUT
- React audit
- Express audit
- k6 smoke và AI
- Nhận HAR và source, chạy smoke, hiển thị evidence để review.

> **Ghi chú thuyết trình:** Backend Express và SQLite là SUT xử lý API ở localhost:3000. Frontend EShop ở localhost:5173 phục vụ thao tác và ghi HAR. k6 và JMeter gửi request API để tạo tải và ghi metric. Web audit gồm React ở localhost:5175 và Express ở localhost:4000, nhận HAR cùng source, chạy k6 smoke và điều phối AI. Khởi động SUT trước smoke. Audit server không thay thế SUT. Nguồn: Slide.pptx, trang 04.

## Slide 21 — API contract và checkpoint

*CASE STUDY*

| API | Request | Checkpoint |
| --- | --- | --- |
| Login | POST /api/login | status, token |
| Search | GET /api/products?search=… | status, dữ liệu |
| Detail | GET /api/products/:id | status, sản phẩm |
| Cart (k6) | POST /api/cart | status, payload |
| Checkout | POST /api/checkout | status, orderId |

- JMeter / web audit dùng bốn API, phần k6 có thêm Cart.

> **Ghi chú thuyết trình:** Phạm vi gồm Login POST /api/login, Search GET /api/products?search=…, Detail GET /api/products/:id, Cart POST /api/cart và Checkout POST /api/checkout. Kiểm tra status cùng token, dữ liệu hoặc sản phẩm, payload và orderId tương ứng. Cart thuộc phần k6, JMeter và web audit dùng bốn API còn lại. Gửi token bằng Authorization: Bearer khi API yêu cầu. Đối chiếu contract trước khi đọc số đo. Nguồn: Slide.pptx, trang 05.

## Slide 22 — Lựa chọn công cụ

*KHẢO SÁT CÔNG CỤ*

| Công cụ | Script / test plan | Kiểm tra kết quả |
| --- | --- | --- |
| k6 | JavaScript / TypeScript | Checks, thresholds |
| JMeter | XML (.jmx), GUI + CLI | Assertions, JTL, HTML |
| Locust | Python, Web UI / CLI | Stats, hook, CSV / HTML |
| Gatling | JVM, SDK JavaScript / TypeScript | Checks, assertions |

- Nhóm dùng k6 và JMeter để bổ sung cách nhìn về cùng hệ thống.

> **Ghi chú thuyết trình:** Nhóm chọn k6 cho source JavaScript và thresholds, JMeter bổ sung GUI, extractor và assertions. Locust dùng Python, Gatling dùng JVM hoặc SDK JS/TS. Lựa chọn còn phụ thuộc kỹ năng, bảo trì và môi trường. Nhóm không benchmark cả bốn công cụ. Nguồn: Slide.pptx, trang 27, 28, 29, 30, 31, 32. Nhóm chọn k6, JMeter và web audit làm ba cụm thực hành. DevTools phục vụ ghi traffic. AI là lớp hỗ trợ, không thay thế công cụ đo tải. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://jmeter.apache.org/usermanual/index.html https://grafana.com/docs/k6/latest/ Đây là khảo sát tính năng, không phải benchmark của nhóm. Cả bốn có phiên bản nguồn mở cho chạy local. Sản phẩm cloud, Enterprise và tính năng bổ sung có điều kiện riêng. Ngôn ngữ và giao diện khác nhau ảnh hưởng cách học và bảo trì, không tự chứng minh công cụ nào nhanh hơn. k6 không phải Node.js đầy đủ. Gatling có cả JavaScript/TypeScript, không chỉ Scala/Java. Node.js dùng để khởi chạy SDK JS/TS của Gatling, engine vẫn trên JVM. Nguồn nội bộ: docs/Tool_Analysis_and_Theory.md Nguồn kiểm chứng: https://grafana.com/docs/k6/latest/using-k6/javascript-typescript-compatibility-mode/ https://jmeter.apache.org/usermanual/get-started.html https://docs.locust.io/en/stable/writing-a-locustfile.html https://docs.gatling.io/reference/deploy/install-local/ Recorder HTTP(S) của JMeter ghi traffic qua proxy, không đồng nghĩa một nút import HAR mặc định. k6 Studio hỗ trợ ghi trình duyệt và sinh test từ HAR. Các script demo nhóm hiện dựa vào HAR và source đã review, không tuyên bố đã dùng mọi recorder trong bảng. Dữ liệu động của mỗi phiên phải extract rồi inject đúng request. Mọi source do recorder hoặc AI tạo cần kiểm tra credential, token, workload và checkpoints. Nguồn nội bộ: docs/Tool_Analysis_and_Theory.md Nguồn kiểm chứng: https://grafana.com/docs/k6/latest/k6-studio/components/recorder/ https://jmeter.apache.org/usermanual/jmeter_proxy_step_by_step.html https://docs.locust.io/en/stable/writing-a-locustfile.html https://docs.gatling.io/reference/script/http/recorder/ Locust hỗ trợ --html, không bắt buộc plugin để xuất HTML report. JMeter có Duration Assertion tích hợp để giới hạn thời gian từng sample, khác điều kiện p95 tổng hợp. Muốn chặn CI theo p95/error rate cần bước đánh giá phù hợp, không nói mọi assertion đều cần plugin. Locust có events.quitting và process_exit_code cho policy tổng hợp. Gatling có assertions. Không có benchmark chung để xếp hạng tốc độ hoặc RAM/VU trong bài này. Nguồn nội bộ: docs/Tool_Analysis_and_Theory.md Nguồn kiểm chứng: https://grafana.com/docs/k6/latest/results-output/web-dashboard/ https://jmeter.apache.org/usermanual/generating-dashboard.html https://jmeter.apache.org/usermanual/component_reference.html#Duration_Assertion https://docs.locust.io/en/stable/configuration.html https://docs.locust.io/en/stable/running-without-web-ui.html https://github.com/gatling/gatling Mức độ phù hợp là quyết định cho nguồn lực và sản phẩm bài seminar, không phải kết luận Locust/Gatling kém. Cộng đồng và tài liệu là tiêu chí hỗ trợ nhưng không xếp hạng bằng cảm nhận. Đường học phụ thuộc kỹ năng sẵn có. LLM có thể hỗ trợ cả code và XML, không bảo đảm output đúng cho bất kỳ công cụ nào. Nhóm kết hợp source audit và runtime evidence thay vì chấm theo tên nhà cung cấp. Mọi công cụ bổ sung đều cần thời gian chuẩn hóa workload và dữ liệu. Nguồn nội bộ: docs/Tool_Analysis_and_Theory.md Nguồn kiểm chứng: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://docs.locust.io/en/stable/what-is-locust.html https://github.com/gatling/gatling Chi phí hạ tầng và thời gian bảo trì vẫn tồn tại khi công cụ có bản nguồn mở. Kiểm tra giấy phép của đúng thành phần và điều kiện của dịch vụ đi kèm. Không suy ra chất lượng công cụ từ số sao hoặc một đánh giá độ khó chung. Những tiêu chí này bổ sung cho tính năng kỹ thuật và điều kiện thực nghiệm, không thay thế benchmark công bằng. Nguồn nội bộ: docs/Tool_Analysis_and_Theory.md Nguồn kiểm chứng: https://github.com/grafana/k6 https://jmeter.apache.org/ https://github.com/locustio/locust https://github.com/gatling/gatling

## Slide 23 — Workload của các phần thực nghiệm

*KHẢO SÁT CÔNG CỤ*

| Phần thực nghiệm | Search | Detail | Cart | Checkout |
| --- | --- | --- | --- | --- |
| k6 · ngày thường | 55% | 25% | 14% | 6% |
| JMeter / script AI | 55% | 25% | — | 20% |

- k6 · Black Friday (Stress, Spike): 40 / 20 / 22 / 18 %.
- k6 login riêng trước mỗi Cart/Checkout; JMeter / AI theo test plan.
- Tỷ lệ chọn hành động khác tỷ lệ tất cả HTTP request thực đo.

> **Ghi chú thuyết trình:** k6 của Quốc Thái có hai workload: ngày thường cho Baseline và Soak chọn Search, Detail, Cart, Checkout theo tỷ lệ 55, 25, 14, 6 phần trăm; Black Friday cho Stress và Spike theo 40, 20, 22, 18 phần trăm. Mỗi lượt Cart hoặc Checkout login riêng trước thao tác. JMeter và script AI dùng Search, Detail, Checkout với tỷ lệ 55, 25, 20 phần trăm, login theo test plan hoặc source. Các tỷ lệ là xác suất chọn action. Login tạo request bổ sung, vì vậy tỷ lệ action, tỷ lệ VU và tỷ lệ tất cả request không tự trùng nhau. Không coi hai workload là đồng nhất khi so sánh. Nguồn: Slide.pptx, trang 12–13.

## Slide 24 — Thiết kế thực nghiệm k6

- Dữ liệu, workload, profile tải
- và telemetry
- PHẦN 03

## Slide 25 — Quy trình thực nghiệm k6

*K6 · THỰC NGHIỆM*

- 01 Data driven
- Seed account, product và trọng số từ CSV.
- 02 Profiles và workloads
- Chọn lịch VU, thời lượng và tỷ lệ nghiệp vụ.
- 03 Scripts chạy
- Smoke xác nhận flow, runner thực thi từng bài test.
- 04 Telemetry
- Thu CPU và RAM trước, trong, sau tải.
- 05 WAL và index
- Đối chiếu backend gốc với cấu hình tuned.
- 06 Chạy và phân tích kết quả
- Đọc theo phase, so ngưỡng và kiểm tra phục hồi.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/README.md, data/README.md, lib/*-test-profiles.js, telemetry/README.md, tune-db/WAL.md.

## Slide 26 — Data driven

*K6 · THỰC NGHIỆM*

- 10.000 account
- CSV dùng chung, SharedArray đọc một lần.
- Account luân phiên theo iteration.
- Trọng số keyword tìm kiếm, tổng 100%
- iPhone 25%, Samsung 20%, MacBook 15%, AirPods 7%
- iPad, Apple Watch, Sony: mỗi loại 6%
- Keychron, Logitech, Dell, Asus, Xiaomi: mỗi loại 3%
- Reset sau mỗi run
- Restart backend để reset DB, sau đó chạy data/seed.js cho bài tiếp theo.
- Seed riêng chỉ thêm/cập nhật, không xóa toàn bộ dữ liệu của run trước.
- 200 sản phẩm
- Manifest kiểm tra dữ liệu kỳ vọng.

> **Ghi chú thuyết trình:** Nguồn: performance/k6/data/README.md, lib/data.js, lib/*workload*.js, README.md. Trọng số keyword là cấu hình hiện tại. Restart backend reset DB, seed chỉ upsert và giữ dữ liệu ngoài CSV.

## Slide 27 — Tỷ lệ lựa chọn nghiệp vụ của workload

*K6 · THỰC NGHIỆM*

| Workload / bài test | Search | Detail | Cart | Checkout |
| --- | --- | --- | --- | --- |
| Ngày thường Baseline, Soak | 55% | 25% | 14% | 6% |
| Black Friday Stress, Spike | 40% | 20% | 22% | 18% |

- Login là request bổ sung
- Mỗi lượt Cart/Checkout login riêng trước thao tác.

> **Ghi chú thuyết trình:** Nguồn: performance/k6/README.md; reports/02-baseline-test-report.md và lib workload. Tỷ lệ là xác suất chọn nghiệp vụ theo iteration, không phải tỷ lệ HTTP request quan sát.

## Slide 28 — Profile tải và mục đích từng bài test

*K6 · THỰC NGHIỆM*

| Test | Profile hiện tại | Mục đích / workload |
| --- | --- | --- |
| Smoke | 1 VU, 1 iteration | Xác nhận API đủ điều kiện để bắt đầu test |
| Baseline | Ramp 60s, 50 VU × 300s, down 60s | Mốc tải thường, mix ngày thường |
| Stress | 200–2.000 VU, bước 200 Mỗi bậc ramp 30s + hold 120s Recovery 50 VU × 60s | Tìm điểm gãy của Server |
| Spike | 50 VU × 30s, 800 VU × 60s Recovery 50 VU × 60s | Đột biến tải và phục hồi |
| Soak | Ramp 60s, 400 VU × 15 phút Down 60s | Theo dõi ổn định theo thời gian, kiểm tra khả năng memory leak |

> **Ghi chú thuyết trình:** Nguồn: performance/k6/lib/{baseline,stress,spike,soak}-test-profiles.js và README.md. Thời lượng profile danh định, chưa gồm preflight/grace.

## Slide 29 — Telemetry: đo CPU và RAM của backend

*K6 · THỰC NGHIỆM*

- Cách đo
- Backend tự lấy mẫu mỗi giây.
- CPU = thời gian CPU / thời gian thực. CPU 100% tương đương một core.
- RAM có đơn vị MB.
- Cửa sổ quan sát
- Runner thu 30 giây trước tải, toàn bộ thời gian k6 và 60 giây sau tải.
- Liên hệ với soak test
- Quan sát RAM trong 15 phút giữ tải và sau khi giảm tải.
- RAM tăng liên tục, không hồi phục là dấu hiệu cần điều tra memory leak.
- RSS gồm nhiều vùng nhớ của tiến trình. Cần heap/GC và chạy dài hơn để xác minh leak.

> **Ghi chú thuyết trình:** Nguồn: performance/k6/telemetry/README.md, reports/02-baseline-test-report.md, reports/05-soak-test-report.md. CPU/RSS không đủ để chứng minh memory leak.

## Slide 30 — WAL và index: kiểm tra giả thuyết nghẽn DB

*K6 · THỰC NGHIỆM*

| Cấu hình | Cách hoạt động / ảnh hưởng |
| --- | --- |
| Gốc, rollback journal | Reader và writer có thể chặn nhau tại một số bước ghi / commit. |
| Tuned, WAL | Ghi thay đổi vào WAL, checkpoint về DB chính. Reader có thể đọc khi writer ghi. Vẫn chỉ một writer. |
| Index products(name) | Tạo idx_products_name. Search dùng LIKE '%keyword%'. Cần query plan để xác nhận index có giúp truy vấn. |

- Mục đích đối chiếu
- Giữ cùng dữ liệu, profile và workload, rồi so p95, lỗi và khả năng phục hồi.
- Kết quả hỗ trợ giả thuyết nghẽn DB. Cần lock/I/O log và đo tách WAL, index để kết luận.

> **Ghi chú thuyết trình:** Nguồn: performance/k6/tune-db/WAL.md; backend/server.js:145; tuned-backend/server.js:145; tuned-backend/database.js:163–170; reports/06-tuned-stress-test-report.md. Đối chiếu cấu hình đồng thời WAL và index không cô lập từng tác dụng.

## Slide 31 — Demo 1: k6 và tuning

*VIDEO DEMO*

- VIDEO DEMO
- Lê Nguyễn
- Quốc Thái
- 01 Chuẩn bị
- Seed dữ liệu và chọn workload / profile tải.
- 02 Thực thi
- Chạy test tải và thu CPU / RAM.
- 03 Đọc kết quả
- Đối chiếu p95, tỷ lệ lỗi và kết quả sau tuning.
- Mở video demo

- Link: <https://youtu.be/beYIAF70AYQ>

## Slide 32 — Kết quả k6 và tối ưu hiệu năng

- Baseline, Stress, Spike, Soak
- và kết quả sau tuning
- PHẦN 04

## Slide 33 — Baseline: kết quả và tài nguyên backend

*K6 · THỰC NGHIỆM*

- Cửa sổ steady: 50 VU trong 300 giây

| Phase | VU | Requests | RPS¹ | p95 ms | p99 ms | HTTP lỗi % | Checks % | Nghiệp vụ lỗi % | Kết quả |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steady | 50 | 7.141 | 23.803 | 4.675 | 11.878 | 0.000 | 100.000 | 0.000 | PASS |

- CPU và RAM của tiến trình backend

| Cửa sổ | Mẫu | CPU TB % | CPU MAX % | RSS TB MiB | RSS max MiB |
| --- | --- | --- | --- | --- | --- |
| Trước k6 | 30 | 0.035 | 0.052 | 67.730 | 67.730 |
| Trong k6 | 424 | 3.760 | 11.893 | 74.900 | 80.270 |
| Sau k6 | 60 | 0.112 | 3.831 | 72.559 | 75.629 |

> **Ghi chú thuyết trình:** Nguồn: performance/k6/reports/02-baseline-test-report.md, bảng 4.2 và mục 5. Run baseline-20261106-180216-cXQggA, 06/11/2026 UTC+07. RPS=count/300s, phase gắn lúc request bắt đầu. TB CPU/RSS là trung bình mẫu.

## Slide 34 — Baseline: p95 và tỷ lệ HTTP lỗi

*K6 · THỰC NGHIỆM*

> **Ghi chú thuyết trình:** Nguồn: ảnh người dùng cung cấp /tmp/codex-clipboard-eb60d6aa-d9b7-483b-b9aa-a7049916646d.png; performance/k6/reports/02-baseline-phase-charts.html và report 02. Biểu đồ là một giá trị tổng hợp steady, không phải chuỗi thời gian p95.

## Slide 35 — Baseline: RAM RSS và CPU backend

*K6 · THỰC NGHIỆM*

> **Ghi chú thuyết trình:** Nguồn: ảnh người dùng cung cấp 2b77c80d-a043-4538-8e17-f21a7d390657 và 83590d2b-f6eb-4c50-b112-3bd79b96a66c; report 02, mục 5. Mốc chia cửa sổ cần đối chiếu measurement-timeline.json.

## Slide 36 — Stress: theo cửa sổ đánh giá

*K6 · THỰC NGHIỆM*

| Phase | VU | Requests | RPS¹ | p95 ms | p99 ms | HTTP lỗi % | Checks % | Nghiệp vụ lỗi % | Kết quả |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hold_200 | 200 | 10999 | 91.658 | 381.965 | 2,909.103 | 0.164 | 99.836 | 0.226 | PASS |
| hold_400 | 400 | 24057 | 200.475 | 96.243 | 431.058 | 0.008 | 99.992 | 0.012 | PASS |
| hold_600 | 600 | 34690 | 289.083 | 718.715 | 1,968.122 | 0.098 | 99.902 | 0.137 | FAIL |
| hold_800 | 800 | 48949 | 407.908 | 8.411 | 17.486 | 0.002 | 99.998 | 0.003 | PASS |
| hold_1000 | 1000 | 53976 | 449.800 | 945.520 | 3,752.538 | 0.741 | 99.259 | 1.032 | FAIL |
| hold_1200 | 1200 | 64917 | 540.975 | 1,139.754 | 5,403.491 | 0.747 | 99.253 | 1.042 | FAIL |
| hold_1400 | 1400 | 66963 | 558.025 | 2,540.663 | 9,218.821 | 0.811 | 99.189 | 1.131 | FAIL |
| hold_1600 | 1600 | 64593 | 538.275 | 3,940.081 | 9,173.026 | 1.584 | 98.416 | 2.207 | FAIL |
| hold_1800 | 1800 | 92310 | 769.250 | 2,433.126 | 4,046.695 | 0.564 | 99.436 | 0.783 | FAIL |
| hold_2000 | 2000 | 64688 | 539.067 | 6,640.532 | 10,000.505 | 10.932 | 89.068 | 14.587 | FAIL |
| recovery_1 | 50 | 1611 | 26.850 | 320.834 | 941.833 | 0.062 | 99.938 | 0.105 | PASS |

- ¹ RPS = count / 120s mỗi hold, / 60s recovery. SLO: p95 < 500 ms, HTTP lỗi < 1%.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/03-stress-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. 800 VU đạt 407.908 RPS. Các bậc 1.000–2.000 VU vi phạm SLO. 600 VU đã FAIL trước đó: chưa thể coi toàn vùng 0–800 VU là ổn định.

## Slide 37 — Stress: CPU và RAM backend

*K6 · THỰC NGHIỆM*

| Cửa sổ | Mẫu | CPU TB % | CPU max % | RSS TB MiB | RSS max MiB |
| --- | --- | --- | --- | --- | --- |
| Trước k6 | 30 | 0.396 | 10.338 | 70.202 | 81.090 |
| Trong k6 | 1433 | 35.074 | 73.573 | 138.256 | 227.910 |
| Sau k6 | 60 | 0.087 | 3.412 | 101.256 | 101.438 |

- Trong tải: CPU max 73.573%, RSS max 227.910 MiB.
- Sau tải: CPU TB về 0.087%, RSS TB còn 101.256 MiB.
- CPU 100% = một core. RAM là RSS (MiB). TB là trung bình các mẫu.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/03-stress-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. 800 VU đạt 407.908 RPS. Các bậc 1.000–2.000 VU vi phạm SLO. 600 VU đã FAIL trước đó: chưa thể coi toàn vùng 0–800 VU là ổn định.

## Slide 38 — Stress: p95 và tỷ lệ HTTP lỗi

*K6 · THỰC NGHIỆM*

- Các bậc 0 – 800 VU tương đối ổn định. Chỉ có duy nhất P95 của 800 VU là vi phạm.
- Các bậc 1.000–2.000 VU vi phạm SLO.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/03-stress-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. 800 VU đạt 407.908 RPS. Các bậc 1.000–2.000 VU vi phạm SLO. 600 VU đã FAIL trước đó: chưa thể coi toàn vùng 0–800 VU là ổn định.

## Slide 39 — Stress: biểu đồ CPU và RAM

*K6 · THỰC NGHIỆM*

- Đối chiếu mốc trước, trong, sau tải theo timeline của lần chạy.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/03-stress-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. 800 VU đạt 407.908 RPS. Các bậc 1.000–2.000 VU vi phạm SLO. 600 VU đã FAIL trước đó: chưa thể coi toàn vùng 0–800 VU là ổn định.

## Slide 40 — Spike: theo cửa sổ đánh giá

*K6 · THỰC NGHIỆM*

| Phase | VU | Requests | RPS¹ | p95 ms | p99 ms | HTTP lỗi % | Checks % | Nghiệp vụ lỗi % | Kết quả |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hold_50 | 50 | 793 | 26.433 | 26.542 | 29.550 | 0.000 | 100.000 | 0.000 | PASS |
| hold_800 | 800 | 24796 | 413.267 | 10.476 | 244.433 | 0.004 | 99.996 | 0.006 | PASS |
| recovery_1 | 50 | 1507 | 25.117 | 29.915 | 209.717 | 0.000 | 100.000 | 0.000 | PASS |

- ¹ RPS = count / thời lượng phase. SLO: p95 < 500 ms, HTTP lỗi < 1%.
- Đỉnh 800 VU: p95 10.476 ms, lỗi 0.004%, PASS. Recovery 50 VU: PASS.
- 800 = 80% mốc suy giảm 1.000 VU.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/04-spike-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. Đỉnh 800 VU: p95 10.476 ms, lỗi 0.004%, PASS. Recovery 50 VU: PASS. 800 = 80% mốc suy giảm 1.000 VU tham chiếu, chưa phải công suất đã xác nhận.

## Slide 41 — Spike: CPU và RAM backend

*K6 · THỰC NGHIỆM*

| Cửa sổ | Mẫu | CPU TB % | CPU max % | RSS TB MiB | RSS max MiB |
| --- | --- | --- | --- | --- | --- |
| Trước k6 | 30 | 0.047 | 0.150 | 67.730 | 67.730 |
| Trong k6 | 156 | 21.893 | 60.621 | 170.230 | 208.945 |
| Sau k6 | 60 | 0.107 | 4.028 | 96.142 | 208.945 |

- Trong spike: CPU max 60.621%, RSS max 208.945 MiB.
- Sau tải: CPU TB 0.107%, RSS TB 96.142 MiB.
- RSS cuối cửa sổ sau tải còn 94.230 MiB, cao hơn ban đầu 67.730 MiB.
- CPU 100% = một core. RAM là RSS (MiB). TB là trung bình các mẫu.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/04-spike-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. Đỉnh 800 VU: p95 10.476 ms, lỗi 0.004%, PASS. Recovery 50 VU: PASS. 800 = 80% mốc suy giảm 1.000 VU tham chiếu, chưa phải công suất đã xác nhận.

## Slide 42 — Spike: p95 và tỷ lệ HTTP lỗi

*K6 · THỰC NGHIỆM*

- Đỉnh 800 VU: p95 10.476 ms, lỗi 0.004%, PASS. Recovery 50 VU: PASS.
- 800 = 80% mốc suy giảm 1.000 VU tham chiếu, chưa phải công suất đã xác nhận.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/04-spike-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. Đỉnh 800 VU: p95 10.476 ms, lỗi 0.004%, PASS. Recovery 50 VU: PASS. 800 = 80% mốc suy giảm 1.000 VU tham chiếu, chưa phải công suất đã xác nhận.

## Slide 43 — Spike: biểu đồ CPU và RAM

*K6 · THỰC NGHIỆM*

- Đối chiếu mốc trước, trong, sau tải theo timeline của lần chạy.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/04-spike-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. Đỉnh 800 VU: p95 10.476 ms, lỗi 0.004%, PASS. Recovery 50 VU: PASS. 800 = 80% mốc suy giảm 1.000 VU tham chiếu, chưa phải công suất đã xác nhận.

## Slide 44 — Soak: theo cửa sổ đánh giá

*K6 · THỰC NGHIỆM*

| Phase | VU | Requests | RPS¹ | p95 ms | p99 ms | HTTP lỗi % | Checks % | Nghiệp vụ lỗi % | Kết quả |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steady | 400 | 170375 | 189.306 | 10.089 | 99.743 | 0.001 | 99.999 | 0.001 | PASS |

- ¹ RPS = count / thời lượng phase. SLO: p95 < 500 ms, HTTP lỗi < 1%.
- 400 VU trong 15 phút: 189.306 RPS, p95 10.089 ms, HTTP lỗi 0.001%.
- Đạt SLO trong cửa sổ đo.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/05-soak-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. 400 VU trong 15 phút: 189.306 RPS, p95 10.089 ms, HTTP lỗi 0.001%. Đạt SLO trong cửa sổ đo. Kết quả độ trễ chưa loại trừ nguy cơ giữ bộ nhớ.

## Slide 45 — Soak: CPU và RAM backend

*K6 · THỰC NGHIỆM*

| Cửa sổ | Mẫu | CPU TB % | CPU max % | RSS TB MiB | RSS max MiB |
| --- | --- | --- | --- | --- | --- |
| Trước k6 | 30 | 0.049 | 0.084 | 66.270 | 66.270 |
| Trong k6 | 1026 | 22.205 | 42.757 | 111.365 | 169.965 |
| Sau k6 | 60 | 0.027 | 0.157 | 115.246 | 115.246 |

- RSS sau 60s vẫn 115.246 MiB, cao hơn ban đầu 66.270 MiB (+73.9%).
- Bằng chứng là: server.js:294: userCarts[userId].push(req.body).
- Giỏ hàng toàn cục, checkout không xóa. Cần heap snapshot để xác minh leak.
- CPU 100% = một core. RAM là RSS (MiB). TB là trung bình các mẫu.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/05-soak-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. 400 VU trong 15 phút: 189.306 RPS, p95 10.089 ms, HTTP lỗi 0.001%. Đạt SLO trong cửa sổ đo. Kết quả độ trễ chưa loại trừ nguy cơ giữ bộ nhớ. Code: backend/server.js:15,285–315. userCarts là object toàn cục, POST cart push req.body, checkout INSERT orders không xóa cart. Chưa có heap snapshot xác minh retained objects.

## Slide 46 — Soak: p95 và tỷ lệ HTTP lỗi

*K6 · THỰC NGHIỆM*

- 400 VU trong 15 phút: 189.306 RPS, p95 10.089 ms, HTTP lỗi 0.001%.
- Đạt SLO trong cửa sổ đo. Kết quả độ trễ chưa loại trừ nguy cơ giữ bộ nhớ.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/05-soak-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. 400 VU trong 15 phút: 189.306 RPS, p95 10.089 ms, HTTP lỗi 0.001%. Đạt SLO trong cửa sổ đo. Kết quả độ trễ chưa loại trừ nguy cơ giữ bộ nhớ.

## Slide 47 — Soak: biểu đồ CPU và RAM

*K6 · THỰC NGHIỆM*

- RSS không trở về nền sau 60s. Đối chiếu code giỏ hàng ở slide trước.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/05-soak-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. 400 VU trong 15 phút: 189.306 RPS, p95 10.089 ms, HTTP lỗi 0.001%. Đạt SLO trong cửa sổ đo. Kết quả độ trễ chưa loại trừ nguy cơ giữ bộ nhớ.

## Slide 48 — Stress sau tuning: theo cửa sổ đánh giá

*K6 · THỰC NGHIỆM*

| Phase | VU | Requests | RPS¹ | p95 ms | p99 ms | HTTP lỗi % | Checks % | Nghiệp vụ lỗi % | Kết quả |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hold_200 | 200 | 12168 | 101.400 | 5.056 | 10.042 | 0.000 | 100.000 | 0.000 | PASS |
| hold_400 | 400 | 24321 | 202.675 | 15.020 | 405.812 | 0.004 | 99.996 | 0.006 | PASS |
| hold_600 | 600 | 34220 | 285.167 | 768.405 | 2,972.039 | 0.158 | 99.842 | 0.221 | FAIL |
| hold_800 | 800 | 48485 | 404.042 | 59.030 | 291.441 | 0.006 | 99.994 | 0.009 | PASS |
| hold_1000 | 1000 | 61214 | 510.117 | 4.292 | 9.982 | 0.000 | 100.000 | 0.000 | PASS |
| hold_1200 | 1200 | 72147 | 601.225 | 117.396 | 265.226 | 0.012 | 99.988 | 0.017 | PASS |
| hold_1400 | 1400 | 85092 | 709.100 | 6.228 | 19.496 | 0.001 | 99.999 | 0.002 | PASS |
| hold_1600 | 1600 | 97774 | 814.783 | 6.636 | 30.199 | 0.000 | 100.000 | 0.000 | PASS |
| hold_1800 | 1800 | 103440 | 862.000 | 758.822 | 1,088.245 | 0.063 | 99.937 | 0.088 | FAIL |
| hold_2000 | 2000 | 112395 | 936.625 | 1,021.388 | 1,400.202 | 0.068 | 99.932 | 0.095 | FAIL |
| recovery_1 | 50 | 1586 | 26.433 | 13.328 | 107.698 | 0.000 | 100.000 | 0.000 | PASS |

- ¹ RPS = count / 120s mỗi hold, / 60s recovery. SLO: p95 < 500 ms, HTTP lỗi < 1%.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/06-tuned-stress-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. 1.600 VU đạt 814.783 RPS, p95 6.636 ms. 1.800 và 2.000 VU FAIL. 600 VU vẫn FAIL. Cải thiện sau cấu hình WAL + index, chưa tách tác dụng WAL.

## Slide 49 — Stress sau tuning: CPU và RAM backend

*K6 · THỰC NGHIỆM*

| Cửa sổ | Mẫu | CPU TB % | CPU max % | RSS TB MiB | RSS max MiB |
| --- | --- | --- | --- | --- | --- |
| Trước k6 | 30 | 0.036 | 0.071 | 82.227 | 82.227 |
| Trong k6 | 1553 | 40.975 | 77.898 | 141.410 | 218.906 |
| Sau k6 | 59 | 0.042 | 0.074 | 105.242 | 105.242 |

- CPU TB trong tải: 40.975% (gốc 35.074%). RSS max: 218.906 MiB.
- CPU cao hơn có thể đi cùng lượng request xử lý lớn hơn.
- CPU/RSS riêng lẻ chưa chứng minh cơ chế nghẽn hay hiệu quả riêng của WAL.
- CPU 100% = một core. RAM là RSS (MiB). TB là trung bình các mẫu.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/06-tuned-stress-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. 1.600 VU đạt 814.783 RPS, p95 6.636 ms. 1.800 và 2.000 VU FAIL. 600 VU vẫn FAIL. Cải thiện sau cấu hình WAL + index, chưa tách tác dụng WAL.

## Slide 50 — Stress sau tuning: p95 và tỷ lệ HTTP lỗi

*K6 · THỰC NGHIỆM*

- 1.600 VU đạt 814.783 RPS, p95 6.636 ms. 1.800 và 2.000 VU FAIL.
- 600 VU vẫn FAIL. Cải thiện sau cấu hình WAL + index, chưa tách tác dụng WAL.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/06-tuned-stress-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. 1.600 VU đạt 814.783 RPS, p95 6.636 ms. 1.800 và 2.000 VU FAIL. 600 VU vẫn FAIL. Cải thiện sau cấu hình WAL + index, chưa tách tác dụng WAL.

## Slide 51 — Stress sau tuning: biểu đồ CPU và RAM

*K6 · THỰC NGHIỆM*

- Đối chiếu mốc trước, trong, sau tải theo timeline của lần chạy.

> **Ghi chú thuyết trình:** Nguồn: eshop-sut/performance/k6/reports/06-tuned-stress-test-report.md; HTML biểu đồ cùng mã báo cáo; telemetry HTML liên kết trong report. RPS = request count / thời lượng phase danh định. PASS xét tổng, từng API và nghiệp vụ. 1.600 VU đạt 814.783 RPS, p95 6.636 ms. 1.800 và 2.000 VU FAIL. 600 VU vẫn FAIL. Cải thiện sau cấu hình WAL + index, chưa tách tác dụng WAL.

## Slide 52 — JMeter và đối chiếu kết quả

- Test plan, demo, kết quả
- và kiểm chứng cross-run
- PHẦN 05

## Slide 53 — JMeter: test plan và cách chạy

*JMETER · HỮU THẮNG*

| Thành phần | Vai trò |
| --- | --- |
| Thread Group | Người dùng, ramp-up, vòng lặp |
| HTTP Request sampler | Gửi request API |
| Config / CSV Data Set | Header, biến và dữ liệu đầu vào |
| Extractor / Assertion | Lấy token và kiểm tra response |
| Timer / Controller | Think-time và điều phối workload |

- GUI để dựng và kiểm tra. CLI để chạy tải, lưu JTL và sinh HTML report.

> **Ghi chú thuyết trình:** Thread Group tạo người dùng, sampler gửi API, config/CSV cung cấp dữ liệu. Extractor lấy dữ liệu động, assertions kiểm tra response. Timer/controller điều phối hành vi. GUI để dựng/kiểm tra, CLI để chạy tải và xuất JTL/HTML. Nguồn: Slide.pptx, trang 49, 50. Chi tiết thao tác theo nguồn: Chủ đề: JMETER / HỮU THẮNG | Thành phần | Vai trò | | --- | --- | | Thread Group | Người dùng, ramp-up và vòng lặp | | HTTP Request sampler | Gửi request API | | Config / CSV Data Set | Header, biến và dữ liệu đầu vào | | Extractor / Assertion | Lấy dữ liệu động và kiểm tra response | | Timer / Controller | Think-time và điều phối workload | Chủ đề: JMETER / CÀI ĐẶT 01 Cài Java và JMeter, kiểm tra phiên bản theo README. 02 Khởi động SUT, chuẩn bị dữ liệu test tương ứng. 03 Mở eshop_workload.jmx để xem cấu trúc. 04 Chạy CLI và xuất JTL cùng HTML report. Giải thích cây test plan trước khi mở video. Dùng GUI để dựng và kiểm tra, CLI cho lần chạy tạo tải và sinh report. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/07_SourceCode/performance/jmeter/README.md https://jmeter.apache.org/usermanual/index.html Lệnh mẫu: jmeter -n -t performance/jmeter/eshop_workload.jmx -l results.jtl -e -o report. Dùng thư mục report mới, không trộn output các lần chạy. Trên Windows dùng jmeter.bat nếu môi trường yêu cầu. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/07_SourceCode/performance/jmeter/README.md https://jmeter.apache.org/usermanual/index.html

## Slide 54 — JMeter: workload và correlation

*JMETER · THIẾT KẾ TEST*

- 50 threads
- Workload 55 / 25 / 20
- Search / Detail / Checkout, có timer mô phỏng think-time.
- CSV, token và checkpoint
- Login, Extract token, Header Manager gửi Bearer. Lưu sample và assertion.
- 10s ramp
- 300s tổng lịch

> **Ghi chú thuyết trình:** 50 threads, ramp 10 giây trong tổng lịch 300 giây. Mix Search/Detail/Checkout 55/25/20. CSV/biến cho tài khoản và dữ liệu. Extractor lấy token, Header Manager gửi Bearer. Timer mô phỏng think-time; assertions kiểm tra nghiệp vụ; lưu samples và assertions. Nguồn: Slide.pptx, trang 51, 52. Chi tiết thao tác theo nguồn: Chủ đề: JMETER / CHỨC NĂNG 01 Mỗi thread đăng nhập theo cấu hình test plan. 02 Chọn Search, Detail hoặc Checkout theo mix 55/25/20. 03 Dùng timer mô phỏng think-time từng action. 04 Ghi từng sample và assertion vào kết quả chạy. Chủ đề: JMETER / KỊCH BẢN | Khía cạnh | Cách dùng trong bài | | --- | --- | | Record / playback | Recorder hoặc traffic HAR làm tham chiếu test plan | | Data driven | CSV/biến cho tài khoản và dữ liệu request | | Correlation | Extractor lấy token, Header Manager gửi Bearer | | Checkpoint | Assertions kiểm tra status và nội dung | | Report | CLI lưu JTL rồi sinh HTML | Run tham chiếu có 50 threads, lịch 300 giây gồm ramp 10 giây. Cửa sổ action quan sát là 296,748 giây. Đây là khác biệt quan trọng so với steady của k6. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/07_SourceCode/performance/jmeter/README.md https://jmeter.apache.org/usermanual/index.html Test plan hiện tại dùng Regular Expression Extractor theo README. Không khẳng định recorder đã tạo toàn bộ .jmx nếu chưa có evidence ghi hình. Video cần chỉ rõ bước ghi hoặc dựng lại request và phát lại. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/07_SourceCode/performance/jmeter/README.md https://jmeter.apache.org/usermanual/index.html

## Slide 55 — Demo 2: JMeter và đối chiếu

*VIDEO DEMO*

- VIDEO DEMO
- Kiểm thử luồng trên GUI (3 threads, 2s ramp, 25s) và chạy tải baseline bằng CLI (50 threads, 10s ramp, 300s).
- Võ Hữu Thắng
- 01 Chuẩn bị
- Mở test plan và chuẩn bị dữ liệu / môi trường.
- 02 Thực thi
- 03 Đọc kết quả
- Xem JTL, HTML report và đối chiếu số liệu.
- Link 1: Video Demo GUI (3 threads * 25s)
- Link 2: Video Demo CLI (50 threads * 300s)

- Link: <https://www.youtube.com/watch?v=U9I0ALA4uNs>
- Link: <https://youtu.be/zBNOMY8TAc8>

> **Ghi chú thuyết trình:** Võ Hữu Thắng trình bày Chuẩn bị: Mở test plan và chuẩn bị dữ liệu / môi trường.. Thực thi: CSV, token extractor, assertions và chạy CLI.. Đọc kết quả: Xem JTL, HTML report và đối chiếu số liệu.. Video: https://youtu.be/U9I0ALA4uNs Nguồn: Slide.pptx, trang 53. Video do thành viên tự thực hiện. Chia clip thành các chương cài đặt, chức năng cơ bản và luồng phức tạp. Sau khi có link YouTube, sửa ô LINK_VIDEO_2 và gắn hyperlink. Không có video nhúng trong bản này. Khi trở lại slide tiếp theo, giải thích kết quả và giới hạn số liệu. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/07_SourceCode/performance/jmeter/README.md https://jmeter.apache.org/usermanual/index.html

## Slide 56 — Kết quả JMeter của lần chạy baseline

*JMETER · KẾT QUẢ*

| Metric | Giá trị | Phạm vi |
| --- | --- | --- |
| Action samples | 5 140 | Không gồm 50 Login |
| p50 / p95 / p99 | 2 / 16 / 21 ms | Search, Detail, Checkout |
| Sample failure | 0% | Có xét assertions |
| Throughput | 17.321 RPS | Cửa sổ action 296.748 giây |

- PASS cho workload đã đo. Chưa suy ra khả năng đáp ứng tải lớn hơn.

> **Ghi chú thuyết trình:** 5140 action samples, không gồm 50 Login. p50/p95/p99 2/16/21 ms. Sample failure 0%, xét assertions. RPS 17.321 trên cửa sổ action 296.748 giây. PASS theo p95 < 500 ms và lỗi < 1% trong workload đã đo. Nguồn: Slide.pptx, trang 54, 58. Nguồn baseline-summary.json. Toàn bài có 5.190 samples, p99 23 ms. Không gộp số toàn bài vào bảng action. Percentile theo nearest rank như file summary. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/07_SourceCode/performance/jmeter/results/baseline-summary.json

## Slide 57 — Cách đọc Summary Report

*JMETER · EVIDENCE*

- Baseline EShop: 50 threads · ramp 10s · tổng lịch 300s
- Checkout: 1 017 samples · average 14 ms · lỗi 0%. TOTAL: 5 190 samples.
- Summary Report không có p95. Mở HTML Statistics hoặc summary để kết luận.

> **Ghi chú thuyết trình:** Ảnh JMeter 5.6.3 render lại từ baseline.jtl, không phát tải mới. Checkout 1017 requests, average hiển thị 14 ms, lỗi 0%. TOTAL 5190 = 50 Login + 5140 actions. Summary Report không có p95; mở HTML Statistics hoặc summary. Không cộng throughput có cửa sổ khác nhau. Nguồn: Slide.pptx, trang 55, 56, 57, 58. Ảnh minh chứng giữ nguyên: evidence/slide-assets/229a7167d31b-jmeter-summary-baseline.png.

## Slide 58 — Đối chiếu k6 và JMeter đúng phạm vi

*ĐỐI CHIẾU*

| API chung | k6 p95 (ms) | JMeter p95 (ms) | Lỗi cả hai |
| --- | --- | --- | --- |
| Search | 3.071 | 5 | 0% |
| Detail | 3.031 | 5 | 0% |
| Checkout | 16.006 | 21 | 0% |

- Khác lịch tải, mix, dữ liệu, login và phạm vi mẫu.
- Hai workload chưa tương đương để xếp hạng tốc độ công cụ.

> **Ghi chú thuyết trình:** Cùng 50 người dùng nhưng khác lịch tải, mix, dữ liệu, login, cách chọn action và cửa sổ tính tổng. API chung Search p95 k6/JMeter 3.071/5 ms, Detail 3.031/5 ms, Checkout 16.006/21 ms; lỗi 0%. Cả hai đạt mục tiêu riêng. Chưa đủ xếp hạng công cụ hoặc quy chênh lệch cho pooling. Nguồn: Slide.pptx, trang 59, 60.

## Slide 59 — Chạy lại k6 trên Linux và Windows

*ĐỐI CHIẾU · CROSS-RUN*

| Bài đo | Môi trường | p95 (ms) | HTTP lỗi | Kết quả |
| --- | --- | --- | --- | --- |
| Baseline gốc / tuned | Linux | 8.122 / 6.328 | 0% / 0% | PASS |
| Baseline gốc / tuned | Windows | 12.381 / 5.524 | 0% / 0% | PASS |
| Spike tuned · lượt 1 | Windows | 93.402 | 3.360% | FAIL |
| Spike tuned · lượt 2 | Windows | 59.286 | 3.434% | FAIL |

- Spike tuned PASS trên Linux chưa tái lập trên Windows. Latency đạt nhưng error / checks / skipped vẫn không đạt.
- Giữ kết quả FAIL và điều tra kết nối, tài nguyên, nghiệp vụ bị bỏ qua.

> **Ghi chú thuyết trình:** Baseline p95 gốc/tuned Linux 8.122/6.328 ms, Windows 12.381/5.524 ms; đều PASS, lỗi 0%. Spike tuned Linux PASS, hai lượt Windows p95 93.402/59.286 ms nhưng lỗi 3.360/3.434%, vẫn FAIL. Không quy nguyên nhân duy nhất cho Windows hoặc SQLite khi thiếu telemetry. Nguồn: Slide.pptx, trang 61, 62.

## Slide 60 — Cross-run và bước xác minh tiếp theo

*ĐỐI CHIẾU · BÀN GIAO*

- Đã có evidence
- Log và summary chạy k6 trên Windows. Một bài tải FAIL vẫn là evidence hợp lệ.
- Còn cần xác nhận trực tiếp
- Thành viên khác tự chạy script, chuẩn bị SUT / dữ liệu và giải thích output.
- Bước xác minh tiếp theo
- Lưu lệnh, môi trường, run ID. Đo kết nối, DB / tài nguyên và đối soát đơn hàng.

> **Ghi chú thuyết trình:** Cross-run cần thành viên khác tự chạy và giải thích kết quả. Theo nguồn đã có log/summary k6 trên Windows do trợ lý chạy; thao tác trực tiếp toàn nhóm còn chờ xác nhận. Lưu lệnh, môi trường, run ID, đo kết nối/hàng đợi/DB/tài nguyên và đối soát đơn hàng khi lỗi. Nguồn: Slide.pptx, trang 63, 64.

## Slide 61 — HAR, web audit và AI hỗ trợ

- HAR, sinh script k6, rubric
- và AI review với Luna
- PHẦN 06

## Slide 62 — HAR: cấu trúc và dữ liệu nhạy cảm

*HAR · MINH THẮNG*

- Một phiên thao tác, nhiều giao dịch HTTP
- API, assets và OPTIONS có thể cùng xuất hiện trong HAR.
- Đọc log.entries[]
- Mỗi entry mô tả request, response và timings. pages / pageref có thể không có.
- Làm sạch dữ liệu trước khi chia sẻ
- Redact password, token, cookie và dữ liệu cá nhân trong URL, headers, body.

> **Ghi chú thuyết trình:** HAR là JSON ghi các giao dịch HTTP của một phiên. Một thao tác UI có thể tạo nhiều API, assets và OPTIONS. log.entries[] chứa request, response, timings; pages/pageref có thể không có. Redact password/token/cookie và dữ liệu cá nhân trước khi chia sẻ. Nguồn: Slide.pptx, trang 66, 67, 68. Manifest trong evidence có 16 entry API, gồm bốn request nghiệp vụ 200. HAR không tự chứng minh toàn bộ API contract. Không đưa HAR chưa redacted lên dịch vụ AI. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://developer.chrome.com/docs/devtools/network/reference/ Bổ sung: HAR có thể chứa secret ngay cả khi xuất sanitized vì dữ liệu tùy biến trong payload/query vẫn cần kiểm tra. Giữ một bản gốc an toàn và chia sẻ bản redacted. pages có thể tùy chọn. Nội dung các slide HAR kế tiếp dựa trên schema HAR 1.2 và tài liệu DevTools. https://github.com/ahmadnassri/har-schema/blob/master/lib/log.json HAR là HTTP Archive, dữ liệu JSON thường dùng cấu trúc HAR 1.2. Root có log. Trong log có version, creator, entries và có thể có browser, pages. Mỗi page có id/title/startedDateTime/pageTimings. pageTimings mô tả sự kiện tải trang, khác timings của request. Một thao tác UI thường sinh nhiều entries. Đọc version và kiểm tra cấu trúc trước khi phân tích. Không gọi HAR là test script có sẵn. Nguồn: https://github.com/ahmadnassri/har-schema/blob/master/lib/log.json https://github.com/ahmadnassri/har-schema/blob/master/lib/page.json https://developer.chrome.com/docs/devtools/network/reference/ HAR entry còn có thể chứa serverIPAddress, connection và trường mở rộng bắt đầu bằng dấu gạch dưới. Các entry có thể chồng lấn theo thời gian vì trình duyệt gửi song song. Không suy ra một flow tuần tự chỉ từ vị trí trong mảng. time dùng millisecond. Dữ liệu không có có thể dùng -1 ở các trường cho phép, cần phân biệt với thời gian 0 ms. Nguồn: https://github.com/ahmadnassri/har-schema/blob/master/lib/entry.json https://webperfwg.org/specs/HAR/Overview.html

## Slide 63 — Sinh script k6: HAR hay ảnh

*HAR · SO SÁNH*

| Tiêu chí | HAR | Ảnh (screenshot) |
| --- | --- | --- |
| Request | Method, URL, query chính xác | Phải đoán từ hình |
| Body, header | Có postData và headers | Thường không thấy |
| Response | Có token, orderId để correlation | Chỉ phần đang hiển thị |
| Cả phiên thao tác | Đủ trong log.entries[] | Chụp nhiều ảnh, dễ sót |
| Rủi ro AI tự tạo ra API giả | Thấp hơn | Cao hơn |

> **Ghi chú thuyết trình:** HAR ghi đầy đủ method, URL, query, body, headers và response của cả phiên, nên AI dựng đúng lời gọi API và lấy được token, orderId để correlation. Ảnh chụp màn hình hoặc Network tab chỉ thấy một phần, AI phải đoán nên dễ bịa endpoint hoặc field, đúng loại lỗi tiêu chí 1 và 2 của rubric chấm. Đây là so sánh dựa trên lập luận, nhóm chưa chạy thí nghiệm sinh script từ ảnh để đo bằng rubric.

## Slide 64 — Đọc một request HAR

*HAR · VÍ DỤ MINH HỌA*

- REQUEST / RESPONSE
- GET /api/products?search=iPhone Status 200 Content-Type: application/json
- TLS nằm trong connect, tránh cộng hai lần. Đây là fragment minh họa.
- TIMINGS MINH HỌA
- send 1 ms + wait 39 ms + receive 2 ms = 42 ms Khi không có pha bổ sung.

> **Ghi chú thuyết trình:** Request gồm method, URL, query, headers và body; response gồm status, Content-Type và nội dung nếu được giữ. Timings có send, wait, receive; TLS nằm trong connect, không cộng hai lần, -1 có nghĩa riêng. Ví dụ Search 1+39+2=42 ms khi không có pha bổ sung, không phải số đo nhóm. Nguồn: Slide.pptx, trang 69, 70, 71, 72. headers và queryString là mảng object name/value, không phải object ánh xạ trực tiếp. postData là tùy chọn. postData.text thường là chuỗi chứa JSON nên cần parse thêm một lớp, sau khi kiểm tra MIME. postData.params phục vụ dạng form phù hợp. Giữ nguyên tên field theo contract, thay credential bằng biến môi trường hoặc dữ liệu test. Không mang nguyên token/cookie cũ vào script. Nguồn: https://github.com/ahmadnassri/har-schema/blob/master/lib/request.json https://github.com/ahmadnassri/har-schema/blob/master/lib/postData.json https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/07_SourceCode/api_specification.md content.text là tùy chọn. Thiếu text có thể do cách export hoặc response không được giữ lại, không tự chứng minh server trả body rỗng. Nếu encoding=base64 phải giải mã trước khi parse. content.size, bodySize và headerSize có ý nghĩa khác nhau, đặc biệt khi nén. Token/orderId trong HAR là bản ghi quá khứ, script phải lấy lại giá trị runtime. Trạng thái 200 một mình chưa chứng minh nghiệp vụ đúng. Nguồn: https://github.com/ahmadnassri/har-schema/blob/master/lib/response.json https://github.com/ahmadnassri/har-schema/blob/master/lib/content.json https://developer.chrome.com/docs/devtools/network/reference/ Ví dụ giáo dục: blocked=0, dns=0, connect=10, ssl=4, send=1, wait=39, receive=2 ms thì entry.time=52 ms, không phải 56 ms vì ssl đã nằm trong connect. Bỏ qua giá trị -1 khi cộng, không coi là số âm để trừ. So sánh với k6 phải chú ý http_req_duration chỉ cộng sending/waiting/receiving. HAR time còn có thể chứa pha kết nối. Trình duyệt và k6 chạy ở hai thời điểm, điều kiện khác nhau nên không đòi số đo trùng nhau. Tài liệu HAR lịch sử dùng làm tham khảo cấu trúc, không tuyên bố là chuẩn W3C hiện hành. Nguồn: https://github.com/ahmadnassri/har-schema/blob/master/lib/timings.json https://webperfwg.org/specs/HAR/Overview.html https://grafana.com/docs/k6/latest/using-k6/metrics/reference/ Đây là fragment minh họa, đã lược các trường bắt buộc khác để dễ học, không phải một file HAR đầy đủ hay kết quả đo EShop. Nếu đặt trong file đầy đủ thì fragment là một phần tử của log.entries. Các giá trị 42, 1, 39 và 2 do nhóm đặt, không lấy từ audit thật. Dòng url cần kiểm tra host/port. queryString chỉ rõ tham số search. Response JSON phải đọc thêm body khi muốn check nội dung sản phẩm. Nguồn: https://github.com/ahmadnassri/har-schema/blob/master/lib/entry.json https://github.com/ahmadnassri/har-schema/blob/master/lib/request.json https://github.com/ahmadnassri/har-schema/blob/master/lib/response.json

## Slide 65 — Từ HAR đến hai script k6

*HAR · AI SINH CODE*

- 01 Chọn và dựng lời gọi API
- Lọc API nghiệp vụ, dựng method / path / body, dùng BASE_URL và dữ liệu test.
- 02 Hoàn thiện thiết kế test
- Token runtime, guard, workload, think-time, checks và thresholds.
- 03 Sinh và audit hai source
- Gemini và Claude nhận cùng HAR / contract / prompt, chấm cùng rubric.

> **Ghi chú thuyết trình:** Lọc API nghiệp vụ, dựng method/path/body, thay host và dữ liệu tĩnh bằng tham số. Lấy token mới khi chạy. Bổ sung workload, think-time, checks và thresholds. Cùng HAR, contract, prompt cho Gemini và Claude; giữ source gốc và chấm cùng rubric. Nguồn: Slide.pptx, trang 73, 74. Request Search mẫu có thể thành http.get(${BASE_URL}/api/products?search=${encodeURIComponent(keyword)}). Cần import http từ k6/http và thêm check status/body theo contract. Với Login thì serialize JSON và giữ Content-Type phù hợp. Recorder hoặc LLM chỉ hỗ trợ khung ban đầu. Kiểm tra SUT, dữ liệu và correlation trước khi smoke. HAR ghi traffic của một phiên nên không đủ xác lập tỉ lệ hành vi hoặc SLO cho toàn hệ thống. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/07_SourceCode/ai-script-audit/README.md https://developer.chrome.com/docs/devtools/network/reference/ https://grafana.com/docs/k6/latest/using-k6/http-requests/ Source thực tế gemini_script_real.js và claude_scipt_real.js. Không suy đoán phiên bản model đã sinh source. LLM có thể sinh endpoint/field sai nên cần kiểm chứng độc lập. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://github.com/minhthang2k5/eshop-sut/tree/refactor/submission-layout/07_SourceCode/ai-script-audit

## Slide 66 — Web audit: chuẩn bị và thao tác

*WEB AUDIT · THỰC HÀNH*

- 01 Upload
- HAR đã redacted và hai source gốc.
- 02 Audit
- Đọc bảng điểm và log k6 smoke.
- 03 Review
- Yêu cầu AI, duyệt và tải scorecard.

> **Ghi chú thuyết trình:** Chạy SUT, Express audit và React frontend, k6 CLI sẵn sàng. Upload HAR đã redacted cùng hai source gốc, chạy audit, đọc bảng điểm và log smoke, yêu cầu AI khi cần. Người dùng review rồi tải scorecard. Nguồn: Slide.pptx, trang 75, 80. Chi tiết thao tác theo nguồn: Chủ đề: WEB AUDIT / CÀI ĐẶT 01 Cài Node.js/npm cùng k6 CLI. 02 Chạy SUT API ở cổng 3000 trước. 03 Trong 07_SourceCode/ai-script-audit: npm run install:all. 04 Chạy dev:server và dev:frontend ở hai cửa sổ. Chủ đề: WEB AUDIT / THỰC HÀNH HAR đã redacted và hai source gốc làm đầu vào Lệnh: npm run dev:server và npm run dev:frontend. Frontend localhost:5175, Express audit localhost:4000. Phần audit cơ bản không yêu cầu phiên AI. Không reset DB ngoài môi trường test. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://github.com/minhthang2k5/eshop-sut/tree/refactor/submission-layout/07_SourceCode/ai-script-audit Sau upload: chạy audit, đọc bảng điểm/log, yêu cầu AI nếu cần, duyệt rồi tải scorecard. Ba kịch bản: cài đặt, audit cơ bản và luồng kết hợp AI/duyệt điểm. Ảnh gốc: 06_MinhChung/01-upload.png Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/06_MinhChung/01-upload.png Ảnh minh chứng giữ nguyên: evidence/01-upload.png.

## Slide 67 — Bộ chấm kết hợp source và runtime

*WEB AUDIT · NGUYÊN LÝ*

- Source: phân tích AST bằng Acorn
- Nhận diện method / body, token và workload theo các mẫu code hỗ trợ.
- Runtime: k6 smoke 1 VU × 1 iteration
- Xác nhận đường đi thực tế. Source đúng chưa chứng minh mọi nhánh đã chạy.
- Người chấm quyết định
- Review evidence và duyệt điểm. AI nhận xét / đề xuất, không tự ghi đè.

> **Ghi chú thuyết trình:** Acorn parse AST nhận diện method/body, token và workload theo mẫu hỗ trợ. k6 smoke 1 VU/1 iteration xác nhận nhánh thực tế. Người chấm đọc evidence và duyệt/chỉnh điểm. AI chỉ nhận xét/đề xuất, không tự ghi đè điểm. Nguồn: Slide.pptx, trang 76. AST nhận diện được các mẫu hỗ trợ, không chứng minh mọi chương trình JavaScript. Comment hoặc tên biến không thay thế evidence của flow. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://github.com/minhthang2k5/eshop-sut/tree/refactor/submission-layout/07_SourceCode/ai-script-audit

## Slide 68 — Rubric 10 tiêu chí

*WEB AUDIT · TIÊU CHUẨN CHẤM*

- 01 Endpoint
- 02 Method và body
- 03 Flow và guard
- 04 Correlation
- 05 Think-time
- Mỗi tiêu chí 0 / 1 điểm. Điểm cần đi cùng evidence source và runtime.
- 06 Workload
- 07 Parameterization
- 08 Checkpoints
- 09 Thresholds
- 10 Runtime smoke

> **Ghi chú thuyết trình:** Mỗi tiêu chí 0/1 điểm: Endpoint, Method/body, Flow/guard, Correlation, Think-time, Workload, Parameterization, Checkpoints, Thresholds, Runtime smoke. Runtime yêu cầu mẫu, đủ metric, request và check không lỗi. Đối chiếu evidence thay vì chỉ source có từ khóa. Nguồn: Slide.pptx, trang 77, 78. Mỗi tiêu chí 0 hoặc 1 điểm. Source evidence nhận diện logic, không đồng nghĩa mỗi nhánh đều đã chạy. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/07_SourceCode/ai-script-audit/inputs/rubric_audit.md Exit 0 chưa đủ nếu summary thiếu, check fail hoặc HTTP request fail. Runtime chỉ xác nhận nhánh đã chạy. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/07_SourceCode/ai-script-audit/inputs/rubric_audit.md

## Slide 69 — AI review, threshold và correlation

*WEB AUDIT · LUNA*

- Review có evidence
- AI nêu rủi ro và cách sửa, người dùng kiểm chứng nội dung.
- Threshold là đề xuất
- CD3D6B: p95 < 400 ms cho Gemini, < 300 ms cho Claude. Chưa là SLO duyệt.
- Correlation khác checkpoint cuối flow
- Token Login dùng tiếp trong Bearer. orderId ở bước cuối dùng để check kết quả.

> **Ghi chú thuyết trình:** Luna đọc source, rubric, runtime evidence để nhận xét rủi ro và cách sửa. Output CD3D6B gợi ý p95 <400 ms cho Gemini và <300 ms cho Claude, chưa là SLO phê duyệt. Token từ Login dùng Bearer là correlation; orderId ở bước cuối là checkpoint nếu không dùng tiếp. Không trộn CD3D6B và E85CDC. Nguồn: Slide.pptx, trang 79, 83, 84, 85. Model cấu hình gpt-5.6-luna, reasoning medium theo triển khai. Structured output đúng schema chưa chứng minh nội dung đúng. Token login là correlation, orderId ở bước cuối là checkpoint. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://github.com/minhthang2k5/eshop-sut/tree/refactor/submission-layout/07_SourceCode/ai-script-audit Ảnh do người thực hiện cung cấp. Nội dung ảnh nêu p95 khoảng 86,7 ms và nhánh Detail. Không gán bộ ảnh này cho audit E85CDC hoặc CD3D6B. Ảnh không chứa audit ID/thời điểm rõ ràng. Ảnh gốc: 06_MinhChung/09-ai-review-result.png Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/06_MinhChung/09-ai-review-result.png Chỉ áp dụng bảng cho output Luna AUD-20261023-CD3D6B, lưu 08:57:54 ngày 23/10. p95 evidence tương ứng khoảng 120,35 và 28,01 ms. Đây là ngưỡng khởi điểm cần load test, chưa phải SLO được phê duyệt. Không ghép với bộ ảnh AI mới. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/06_MinhChung/luna-d7-output.json Nếu flow kết thúc ở checkout, orderId chỉ là checkpoint. Chỉ tạo extraction/injection mới khi có bước thật sự cần giá trị này. Source có correlation không chứng minh checkout đã chạy thành công trong smoke. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://github.com/minhthang2k5/eshop-sut/tree/refactor/submission-layout/07_SourceCode/ai-script-audit

## Slide 70 — Demo 3: web audit

*VIDEO DEMO*

- VIDEO DEMO
- Trịnh Hồ Minh Thắng
- 01 Chuẩn bị
- Khởi động SUT / server / frontend và nộp file.
- 02 Audit
- Xem bảng điểm và log smoke từng script.
- 03 AI và kết quả
- Review nhận xét, đề xuất rồi tải scorecard.
- Mở video demo

- Link: <https://www.youtube.com/watch?v=lf4HC2yA5aw>

> **Ghi chú thuyết trình:** Trịnh Hồ Minh Thắng trình bày Chuẩn bị: Khởi động SUT / server / frontend và nộp file.. Audit: Xem bảng điểm và log smoke từng script.. AI và kết quả: Review nhận xét, đề xuất rồi tải scorecard.. Video: https://www.youtube.com/watch?v=lf4HC2yA5aw Nguồn: Slide.pptx, trang 81. Video do thành viên tự thực hiện. Chia clip thành các chương cài đặt, chức năng cơ bản và luồng phức tạp. Sau khi có link YouTube, sửa ô LINK_VIDEO_3 và gắn hyperlink. Không có video nhúng trong bản này. Khi trở lại slide tiếp theo, giải thích kết quả và giới hạn số liệu. Nguồn: https://github.com/minhthang2k5/eshop-sut/blob/refactor/submission-layout/02_BaoCao/Bao_cao_seminar_Performance_Testing.md https://github.com/minhthang2k5/eshop-sut/tree/refactor/submission-layout/07_SourceCode/ai-script-audit
