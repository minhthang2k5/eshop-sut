# AI Critique — HW06 API Testing

**Trịnh Hồ Minh Thắng — 23120354 — Nhóm 4**

Claude Code sinh 215 test case cho ba API, 186 case em gắn nhãn VALID. Điểm yếu của AI không nằm ở từng case mà ở sự xung đột khi chúng chạy nối tiếp trên cùng hệ thống thật:

* API 1: Một case xóa sản phẩm seed không khôi phục, kéo các case sau fail dây chuyền.
* API 2: Các case dùng chung giỏ hàng nên assertion đọc nhầm dữ liệu của case trước, gây cả pass ảo lẫn fail giả.
* API 3: AI đặt schema khắt khe hơn đặc tả, khiến khoảng 59% lỗi ở lần chạy đầu là báo động giả.

AI cũng rập khuôn khi chọn dữ liệu bảo mật: chuỗi SQL injection của nó tự triệt tiêu trong `LIKE '%…%'`, nên bỏ lọt lỗ hổng thật. 7 bug AI bỏ sót hoàn toàn, trong đó có 2 bug Critical (sập server khi `PUT` thiếu trường, khóa JWT viết cứng), chỉ được phát hiện nhờ case em tự viết thêm.

AI mắc những lỗi này vì nó chỉ suy luận từ đặc tả và kiến thức chung, không quan sát hệ thống lúc chạy. Nó không thấy được "rác" dữ liệu do case trước để lại, không đoán được các logic ngầm (như hành vi thay đổi theo ID chẵn/lẻ), và không tách được yêu cầu của đặc tả với ràng buộc do nó tự suy diễn.

Bài học em rút ra: AI chỉ là người lên nháp nhanh, không thay con người ra quyết định. Oracle phải bám đặc tả, kết luận phải kiểm chứng bằng lần chạy thật, còn luồng có trạng thái và bảo mật phải do con người thiết kế, vì đó là điểm mù lớn nhất của AI.
