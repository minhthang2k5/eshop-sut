---
name: domain-testing
description: Thiết kế test case từ spec bằng Domain Testing, Equivalence Partitioning, Boundary Value Analysis (phân vùng tương đương, giá trị biên) theo slide S04 CSC13003 HCMUS. Dùng khi cần xác định Input/Output, Equivalence Class Valid/Invalid, chọn bộ test phủ partition và phân tích LB/UB. Không dùng làm skill chính cho viết code test tự động, chạy test, sửa bug hoặc white-box testing.
---

# Domain Testing theo S04

Thiết kế test từ đặc tả theo bốn bước dưới đây. Viết tiếng Việt, giữ thuật ngữ English và chỉ rõ căn cứ từ spec. Không tuyên bố đã chạy test khi chỉ thiết kế.

## Chuẩn bị và tài liệu tham chiếu

- Đọc spec được cung cấp; không suy ra hành vi mong đợi chỉ từ code hiện tại.
- Đọc [slide-errata.md](references/slide-errata.md) trước khi dùng ví dụ, bảng hoặc công thức trong slide.
- Đọc [guidelines.md](references/guidelines.md) khi chia EC, xử lý điều kiện phụ thuộc, biên mở hoặc kiểu dữ liệu.
- Đọc phần tương ứng trong [examples.md](references/examples.md) khi cần mẫu chọn test, bảng phủ và BVA; các ví dụ đã có đủ bốn bước.
- Nếu thiếu quy tắc quyết định Valid/Invalid hoặc Expected Output, vẫn phân tích phần đã rõ và bổ sung baseline tests theo quy tắc bên dưới. Ghi rõ căn cứ; không biến baseline thành yêu cầu chính thức của spec.
- Không tự đặt thông báo lỗi, giới hạn UI, tập ký tự, quy tắc trim hoặc độ chính xác số như thể đó là nội dung của spec. Các kỳ vọng bổ sung phải mang nhãn Baseline/Exploratory và ghi nguồn hoặc lý do.

## Baseline tests bắt buộc

- Dù spec có đầy đủ hay không, luôn rà các tài liệu liên quan (các FR dùng chung, API specification, UI/design guideline, accessibility requirement, setup/acceptance criteria) để lập và thêm các baseline tests phù hợp với tính năng đang kiểm thử.
- Với mỗi tính năng, chọn các kiểm tra cơ bản áp dụng được: luồng thành công chính, input rỗng/whitespace hoặc sai kiểu, dữ liệu thiếu/sai định dạng, loading/API error, kết quả rỗng, hiển thị an toàn dữ liệu người dùng, định dạng output và accessibility cơ bản. Không thêm máy móc; ghi `Không áp dụng` khi loại kiểm tra không liên quan.
- Mỗi baseline test phải có `Nguồn oracle`: trích tài liệu liên quan nếu có; nếu không có, ghi rõ `Baseline do người kiểm thử bổ sung` cùng lý do ngắn gọn. Ví dụ: không render HTML từ dữ liệu nhập, không làm ứng dụng vỡ khi API/dữ liệu lỗi, có phản hồi dễ hiểu cho trạng thái không thể hoàn thành.
- Được chấm Pass/Fail cho baseline test khi Expected Output đã được nêu rõ. Ghi kết quả là `PASS/FAIL (baseline)` hoặc `PASS/FAIL (exploratory)`, tách khỏi `PASS/FAIL (spec)` trong bảng tổng hợp.
- Một FAIL baseline là phát hiện kiểm thử có giá trị, nhưng chỉ được gọi là bug vi phạm requirement khi có liên kết rõ ràng đến spec hoặc tài liệu liên quan. Nếu không, báo cáo nó là exploratory finding/candidate bug.

## Bước 1. Xác định Input & Output

Liệt kê từng biến, kiểu/đơn vị, miền biểu diễn, ràng buộc, quan hệ giữa biến và nguồn trong spec. Liệt kê cả kết quả thành công lẫn phản hồi lỗi; tách Output khỏi Input. Chốt ý nghĩa độ dài ký tự và bước biểu diễn trước khi tính biên nếu chúng ảnh hưởng kết quả.

## Bước 2. Xác định Equivalence Class

- Chia EC cho từng Input và Output; đánh số EC1, EC2... duy nhất trong một đặc tả, ghi đúng nhãn **`Valid`** hoặc **`Invalid`** ở cột phân loại để đồng bộ format report. Phần diễn giải có thể viết tiếng Việt.
- Áp dụng định nghĩa slide: cùng EC nếu kết quả mong đợi giống nhau. Với kết quả tính toán, hiểu là cùng quy tắc/hành vi mong đợi, không bắt buộc cùng con số; vẫn tính Expected Output cho từng test.
- Trước khi lập bảng, liệt kê từng **điều kiện** và miền của nó. Với điều kiện có ràng buộc (dạng “must be”, khoảng giá trị, tập cho phép, dữ liệu/phản hồi phải dùng được), tạo Valid EC và phần bù Invalid EC; với khoảng, thường là một Valid EC và hai Invalid EC ở hai phía. Không để một điều kiện chỉ có Valid EC khi phần bù có thể xác định.
- Không nhầm **kết quả nghiệp vụ hợp lệ** với Input Invalid. Ví dụ, “tìm thấy kết quả” và “không tìm thấy kết quả” đều là Valid nếu đặc tả yêu cầu empty state; chúng không cần một Invalid EC đối ứng. Một chuỗi có ký tự HTML cũng không tự thành Invalid nếu yêu cầu là hiển thị nó an toàn.
- Với khoảng: một Valid và hai Invalid; với tập giá trị được xử lý khác nhau: một Valid mỗi giá trị và một Invalid ngoài tập; với “must be”: một Valid và một Invalid.
- Tách nhỏ khi có căn cứ xử lý khác nhau; nhận diện EC là heuristic. Phân biệt điều kiện riêng với tổ hợp điều kiện; không tạo giao nhau giả do so sánh chuỗi với số.
- Giữ các EC Output riêng như EC9 (SUM) và EC10 (Error) trong ví dụ cộng; EC Output lỗi là phản hồi đúng cho Input Invalid, không phải một lỗi đầu vào bổ sung.

## Bước 3. Chọn test case

- Chọn ít nhất một test cho mỗi EC khả thi, kể cả EC Output. Ghi rõ EC không thể đạt và nguyên nhân nếu có.
- Gộp các Valid EC vào ít test nhất có thể; giữ bảng truy vết từ EC đến test.
- Mỗi Invalid test chỉ vi phạm đúng MỘT điều kiện Input; các Input/điều kiện còn lại dùng giá trị Valid bình thường. Một biến có thể mang nhiều điều kiện, nên phải kiểm tra từng điều kiện, không chỉ đếm số biến sai.
- Nếu ràng buộc phụ thuộc khiến không thể cô lập, nêu rõ và tách test bổ sung; không tuyên bố test nhiều lỗi tuân thủ quy tắc một Invalid. Xem guidelines.md.
- Tạo cả bảng “Test cases providing coverage of partitions” và “Minimum set of test cases”. Gộp test trùng toàn bộ Input/Expected Output, giữ mọi EC đã phủ.
- Hiểu “Minimum” là bộ rút gọn theo cách gộp của slide; chỉ khẳng định tối thiểu tuyệt đối khi chứng minh được.
- Tính Expected Output độc lập cho từng test; không dùng kết quả chạy làm oracle.
- Sau bộ test phủ EC theo spec, thêm các baseline tests phù hợp và ghi rõ `Loại test` cùng `Nguồn oracle` cho từng test bổ sung.

## Bước 4. Boundary Value Analysis

- Với partition có thứ tự, xác định LB/UB hữu hạn và tính bao hàm. Dùng LB-1, LB, LB+1, UB-1, UB, UB+1 cho miền số nguyên hoặc độ dài.
- Với biên mở trên số nguyên, đổi sang giá trị được nhận đầu/cuối trước; ví dụ 0 < x < 100 có LB=1, UB=99. Với số thập phân dùng ±delta theo độ chính xác; chưa biết delta thì hỏi/ghi chưa xác định.
- Giữ các biến khác tại giá trị Valid danh nghĩa; với độ dài chuỗi, giữ đúng các quy tắc nội dung. Tách test nhiều lỗi nếu cấu trúc dữ liệu không cho phép cô lập.
- **Bản đồ chín điểm theo sơ đồ BVA:** dùng các nhãn này nhất quán khi báo cáo. Các điểm trùng được gộp; điểm không có nghĩa hoặc không thể đạt phải ghi `N/A` kèm lý do, không thay bằng giá trị tự nghĩ ra.

| Nhãn trên sơ đồ | Điểm cần xét | Ghi chú |
|---|---|---|
| `1` | Một giá trị Valid danh nghĩa trong partition | Không phải LB/UB; giữ các biến còn lại Valid danh nghĩa. |
| `2` | `LB+1` | Điểm ngay trong biên dưới. |
| `3` | `LB` | Biên dưới được chấp nhận. |
| `4` | `LB-1` | Điểm ngay ngoài biên dưới. |
| `5` | `UB+1` | Điểm ngay ngoài biên trên. |
| `6` | `UB` | Biên trên được chấp nhận. |
| `7` | `UB-1` | Điểm ngay trong biên trên. |
| `8*` | Giá trị Valid nhỏ nhất hoặc extreme ở phía thấp | Có thể trùng `LB`; khi không có giới hạn UI/spec, ghi rõ đây là test data extreme. |
| `9*` | Giá trị Valid lớn nhất hoặc extreme ở phía cao | Có thể trùng `UB`; khi không có giới hạn UI/spec, ghi rõ đây là test data extreme. |

- Luôn thêm hai extreme test theo mẫu slide: `8*` là giá trị Valid nhỏ nhất và `9*` là giá trị Valid lớn nhất. Khi UI/spec có min/max, dùng đúng các giới hạn đó. Khi không có, vẫn phải chọn giá trị extreme phù hợp với kiểu dữ liệu (ví dụ chuỗi: 1 ký tự và 10.000 ký tự), ghi rõ giá trị đã chọn là test data extreme; không khẳng định nó là giới hạn UI/spec. Kết hợp chúng với một điểm Valid danh nghĩa và sáu điểm biên khi LB/UB hữu hạn: tối đa chín điểm ứng viên trong mẫu slide. Tái sử dụng điểm danh nghĩa của EP và gộp điểm trùng.
- Với partition không có thứ tự, ghi BVA không áp dụng cho chính điều kiện đó. Với miền vô hạn không đặt LB/UB là ±vô cực hoặc tự bịa giới hạn UI. Các partition kề nhau có thể dùng chung test tại ranh giới.
- Giải thích ngắn: sai dấu bất đẳng thức dễ lộ ngay tại biên; gõ nhầm mốc cũng có thể bị phát hiện ở biên. Điểm xa biên như 53 có thể bỏ sót cả hai lỗi trong ví dụ mốc 25 ở slide 24–25; đây không phải bảo đảm cho mọi loại lỗi.

## Đầu ra Markdown theo đúng thứ tự

### (1) Input/Output variables

| Biến | Input/Output | Kiểu/đơn vị | Ràng buộc và nguồn spec |
|---|---|---|---|

### (2) Equivalence Classes

| STT | Input/Output | Equivalence Class | Valid/Invalid |
|---|---|---|---|

### (3) Chọn test case

Tạo hai bảng mang tên **Test cases providing coverage of partitions** và **Minimum set of test cases**. Trong bảng phủ, chỉ rõ từng EC và test đại diện; trong bảng Minimum, mỗi tổ hợp dữ liệu chỉ có một dòng.

| #TC | Loại test / Nguồn oracle | Partitions Tested | Các Input (mỗi biến một cột) | Expected Output |
|---|---|---|---|---|

### (4) Boundary Value Test Cases

Nêu LB/UB, delta, giá trị danh nghĩa và nguồn giới hạn UI. Dùng một dòng cho mỗi tổ hợp Input cụ thể; ghi EC thực sự chứa điểm test, kể cả EC phía ngoài partition đang xét.

| #TC | Loại test / Nguồn oracle | Biến/điểm biên | Partitions Tested | Các Input (mỗi biến một cột) | Expected Output |
|---|---|---|---|---|---|

### (5) Checklist tự kiểm tra

- [ ] Mọi EC khả thi, cả Input và Output, được phủ; EC chưa phủ có lý do.
- [ ] Mỗi điều kiện có ràng buộc đã có partition Valid và các partition Invalid là phần bù cần thiết; kết quả nghiệp vụ được phân loại riêng, không bị gọi nhầm là Input Invalid.
- [ ] Mỗi Invalid test trong bộ chính chỉ vi phạm một điều kiện Input.
- [ ] Các biến còn lại Valid danh nghĩa; test phụ thuộc/robustness được tách rõ.
- [ ] Expected Output tính đúng, không sao chép lỗi dấu/số học từ slide.
- [ ] Biên mở/đóng, delta, điểm trùng và giới hạn UI được xử lý rõ.
- [ ] Có `8*` (giá trị Valid nhỏ nhất) và `9*` (giá trị Valid lớn nhất hoặc extreme test data khi UI/spec chưa nêu giới hạn) cho mỗi điều kiện BVA có thứ tự.
- [ ] Đã rà tài liệu liên quan và bổ sung baseline tests phù hợp; từng test ghi rõ nguồn oracle và nhãn Spec/Baseline.
- [ ] Không gán Passed/Failed hoặc bug đã xác nhận khi chưa thực thi.

### (6) Giả định và điểm yếu cần nhắc

Ghi giả định hoặc câu hỏi còn thiếu: số thập phân, chuỗi rỗng, whitespace/trim, số âm, Unicode, thứ tự validation và giới hạn UI. Ghi “Không có” nếu spec đã rõ, không tự thêm quy tắc. Nhắc Domain Testing có thể bỏ sót lỗi ngoài biên/trường hợp đặc biệt và miền thực tế có thể chưa biết chắc; đề xuất thêm kỹ thuật phù hợp như decision table hoặc state transition nếu cần.

Chỉ khi người dùng yêu cầu lưu kết quả, ghi sáu mục trên vào `domain-testing-output.md` tại thư mục làm việc, hoặc đường dẫn họ chỉ định. Không ghi đè báo cáo có nội dung không liên quan.
