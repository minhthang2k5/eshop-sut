# AI Critique — HW04

Claude Code giúp tôi chuyển 59 test case thành script Playwright data-driven chạy trên ba trình duyệt. Script AI sinh ra chạy được nhưng chứa lỗi khó thấy, nghiêm trọng nhất là **pass sai**:
- Ở FR-07, AI coi việc URL đã đổi là trang SPA đã sẵn sàng, nên ba assertion phủ định pass trước khi giỏ hàng kịp render.
- Ở FR-05, `fill()` không kích hoạt `onChange` của React trên Firefox, nên từ khóa `o'` chưa từng được gửi lên server mà test vẫn pass.
- Ở FR-19, `toBeVisible()` pass ngay ở khung hình đầu, trước khi trang Admin sập trắng.

AI còn dùng soft assertion có retry cho dữ liệu tĩnh, gây timeout, và lặp lại lỗi này ở FR-07 dù đã sửa ở FR-05.

Nguyên nhân là AI áp dụng best practice máy móc và không suy luận về thời gian. AI có đủ thông tin (HW02 ghi "trang trắng", mã nguồn tải dữ liệu trong `useEffect`) nhưng không ghép chúng lại. AI cũng chỉ kiểm tra kết quả cuối, không kiểm chứng điều kiện tiên quyết, và chỉ chạy thử bản nháp trên Chromium.

Tôi phát hiện các lỗi này bằng ba cách: so lý do fail với kết quả chạy tay HW02, so kết quả giữa ba trình duyệt, và theo dõi thời gian chạy. Các bài học được đóng gói thành Agent Skill gồm 12 mẫu lỗi. Nhờ đó, FR-19 không còn lỗi nào làm sai kết luận pass/fail.

Nguyên tắc tôi rút ra: test pass chưa phải là bằng chứng. Mọi kết quả AI tạo ra phải được đối chiếu với một oracle độc lập, và phải đọc lý do fail chứ không chỉ nhìn kết quả xanh hay đỏ.
