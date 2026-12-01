# Hardware report — máy chạy cả SUT và JMeter

Thu thập ngày 2026-11-30 bằng PowerShell (`Get-CimInstance Win32_ComputerSystem / Win32_Processor / Win32_PhysicalMemory / Win32_VideoController`, `Get-PhysicalDisk`). Ảnh `dxdiag` (tab System, có Computer Name `LAPTOP-M79V9ABJ`, CPU và RAM) đặt cùng thư mục này: `dxdiag_system.png`. Card đồ họa ghi trong bảng dưới theo kết quả PowerShell.

| Thành phần | Thông số |
|---|---|
| **Hostname** | `LAPTOP-M79V9ABJ` (trùng với các HW trước) |
| Máy | Acer Nitro AN515-57 |
| Hệ điều hành | Windows 11 Home Single Language 64-bit, build 26300 (theo dxdiag ngày 2026-12-01; lúc thu thập ban đầu 2026-11-30 là build 26200, máy đã cập nhật Windows giữa hai ngày) |
| BIOS | V1.22 (dxdiag) |
| CPU | Intel Core i5-11400H @ 2.70 GHz — 6 nhân / 12 luồng |
| RAM | 15.8 GB khả dụng (2 × 8 GB DDR4-3200: Samsung + Team Group) |
| GPU | NVIDIA GeForce RTX 3050 Laptop GPU; Intel UHD Graphics |
| Ổ đĩa | NVMe SSD Samsung MZVLQ512HBLU-00B00, 477 GB (chứa `database.sqlite`) |
| Node.js (chạy backend) | v25.2.1 |
| Java (chạy JMeter) | OpenJDK 25.0.2 (Temurin) |
| JMeter | Apache JMeter 5.6.3 |
| k6 (bonus) | v2.1.0 |

## Lưu ý về môi trường đo

- SUT (backend Node.js, cổng 3000, SQLite) và JMeter **chạy chung một máy**. JMeter dùng chung CPU/RAM với SUT, nên ngưỡng đo được là ngưỡng của "SUT + bộ sinh tải" trên máy này, không phải của riêng SUT.
- Backend Node.js chạy **một luồng xử lý JavaScript**, nên CPU của process `node` khó vượt ~1 nhân (≈ 8% trên Task Manager của máy 12 luồng) dù CPU tổng còn trống.
- Mỗi lần khởi động, backend xóa và seed lại database (`initDatabase()` trong `backend/database.js`). Đây cũng là cách reset trạng thái khóa tài khoản giữa các lần chạy.
