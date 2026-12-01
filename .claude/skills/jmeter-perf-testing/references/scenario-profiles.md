# Hình dạng tải theo lý thuyết

Bảng "One engine, many tests" (slide 7) và các công thức k6 (slide 8), chuyển sang con số vừa với một laptop chạy cả SUT lẫn JMeter. Chỉ đổi **VU, hình dạng ramp và thời gian giữ**; luồng giữ nguyên.

| Loại | VU | Ramp | Giữ / thời lượng | Theo dõi | Mẫu trong `profiles/` |
|---|---|---|---|---|---|
| Load | mức kỳ vọng | từ từ (≈ 2 m) | giữ ≈ 5 m rồi hạ 2 m | p95, error rate trên chặng giữ | `load.json` |
| Stress | vượt đỉnh, tăng tiếp | tăng liên tục theo bậc | không có chặng giữ an toàn; hạ về mức thường để xem hồi phục | knee, kiểu hỏng (từ chối nhẹ nhàng hay sập), hồi phục | `stress.json` |
| Spike | nền thấp → cao gấp nhiều lần | gần như tức thì (≈ 10 s) | burst ngắn (≈ 1 m), rơi về nền | thời gian hồi phục, request bị rớt | `spike.json` |
| Soak | vừa phải (≈ 70% knee) | từ từ | giữ lâu (slide: hàng giờ; bài tập: 10–15 m) | drift của p95, rò rỉ bộ nhớ | `soak.json` |
| Breakpoint | tăng liên tục tới khi hỏng | liên tục | tới khi hỏng | max stable load | dùng `stress.json` với nhiều bậc nhỏ |
| Smoke (CI) | 1 VU × 1 vòng hoặc VU thấp, ngắn | – | – | gate p95/error | `smoke.json` |

## Cách chọn con số cho SUT

1. **Load — mức kỳ vọng**: lấy từ yêu cầu/giả định nghiệp vụ (ví dụ số người mua đồng thời giờ cao điểm), ghi giả định vào `rationale`. Không lấy con số trong slide (500 VU) cho một laptop mà không giải thích.
2. **Stress — các bậc**: bắt đầu ở mức Load, mỗi bậc giữ đủ lâu (≥ 1–2 m) để có số liệu ổn định, tăng tới khi error rate > 1% hoặc p95 vượt SLO rõ rệt. Nếu chưa gãy ở bậc cuối → chạy lại với bậc cao hơn và ghi rõ.
3. **Spike — biên độ**: 10–20× mức nền, nhảy trong ≤ 10 s. Giữ một khoảng ở mức nền sau spike (≥ 1–2 m) để đo hồi phục.
4. **Soak — mức tải**: ≈ 70% knee tìm được ở Stress, để hệ thống chạy ổn định nhưng đủ nặng để lộ rò rỉ.
5. **Think-time**: người dùng thật dừng giữa các thao tác (1–3 s là hợp lý cho thao tác trên web). Không có think-time thì mỗi VU tạo tải lớn hơn nhiều so với một người dùng thật.
6. Ghi lại: máy chạy JMeter cũng là máy chạy SUT → JMeter tranh CPU với SUT; theo dõi cả hai process.
