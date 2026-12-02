# AI Critique — HW05

> **BẢN NHÁP do AI soạn từ bằng chứng thật trong bài.** Đề yêu cầu đoạn này là nhận xét của sinh viên: hãy đọc, sửa lại bằng lời của mình, giữ độ dài 200–300 từ, rồi xóa khung này.

Điểm AI làm sai rõ nhất trong bài không nằm ở phép tính mà ở lời giải thích. AI độc lập (Claude.ai) đọc đúng hầu hết số liệu từ file `.jtl`, nhưng khi giải thích vì sao Soak chậm dần thì nó dùng những cơ chế không tồn tại trong SUT: nó nói do checkpoint file WAL trong khi SUT không bật WAL, và nói do session lưu trong RAM trong khi hệ thống dùng JWT không trạng thái. Nó cũng báo tự tương quan 0,82 ở Spike mà tôi tính lại chỉ ra 0,31, và đề xuất chạy nhiều worker bằng cluster, thứ sẽ làm hỏng giỏ hàng lưu trong RAM và xóa database mỗi lần worker khởi động. Bản nháp test plan của AI cũng bỏ sót lỗi khóa tài khoản sau 2 lần sai và đặt tải quá thấp so với trần của backend.

AI không bắt được những lỗi này vì nó không đọc mã nguồn mà suy ra từ triệu chứng, và nó trình bày giả thuyết bằng giọng chắc chắn. Chính công cụ phân tích do AI viết cho tôi cũng báo throughput đỉnh thấp hơn thực tế (940 so với 1.037,7 req/s), và chỉ lộ ra khi tôi đối chiếu với một AI khác.

Nguyên tắc tôi rút ra: mọi con số phải được tính lại từ dữ liệu thô, và AI phải đọc mã nguồn trước khi được phép giải thích nguyên nhân. Một kết luận nghe hợp lý chưa phải là kết luận đúng; tôi chỉ tin khi có thể chạy lại và nhìn thấy bằng chứng.
