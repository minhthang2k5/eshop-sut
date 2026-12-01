# Task 2 — Bộ prompt để AI phân tích `.jtl` (bạn tự chạy với AI của bạn)

> **Mục đích:** lấy một phân tích **thật** từ một AI độc lập với Claude Code (ChatGPT, Gemini, Claude.ai…), rồi đối chiếu với số liệu chuẩn trong [`ground_truth.md`](ground_truth.md) để tìm chỗ AI đọc sai và đánh giá các đề xuất tối ưu là *feasible* hay *hallucinated*.
> **Quy tắc:** làm **từng bước một** (một prompt mỗi lượt, cùng một cuộc trò chuyện), **không sửa prompt** sau khi gửi, **lưu nguyên văn** mọi output. Đừng cho AI xem `ground_truth.md`, báo cáo `analysis/*.md` hay HTML report của JMeter (chúng chứa đáp án).

## 1. File cần tải lên cho AI
Bốn file `.jtl` thô trong `hw05/results/jtl/`:

| File | Dung lượng | Kịch bản |
|---|---:|---|
| `23120354_Load_20261201.jtl` | 3,8 MB | Load |
| `23120354_Stress_20261201.jtl` | 26,7 MB | Stress |
| `23120354_Spike_20261201.jtl` | 11,2 MB | Spike |
| `23120354_Soak_20261201.jtl` | 59,7 MB | Soak |

Nếu AI của bạn giới hạn dung lượng upload: tải **Load và Spike** trước (nhỏ nhất), rồi Stress, cuối cùng Soak (có thể nén `.zip`; nén còn khoảng 4–5 MB/file lớn nhất). Ghi lại nếu có file không tải lên được. Nên dùng chế độ có **phân tích dữ liệu / chạy code** (ví dụ Advanced Data Analysis của ChatGPT) để AI tự tính thay vì ước lượng.

## 2. Ghi lại thông tin cho AI Audit (bắt buộc theo đề)
Mỗi lượt ghi: **tên công cụ AI** (và phiên bản/model nếu thấy), **ngày giờ**, **prompt**, **output nguyên văn**. Gợi ý: sau mỗi lượt dán vào một file trong `hw05/analysis/ai-output/` (tên `step1_*.md`, `step2_*.md`…) theo mẫu:

```markdown
# Bước N — <tên bước>
- Công cụ AI: <ChatGPT / Gemini / ...> (<model>)
- Ngày giờ: <YYYY-MM-DD HH:MM>
- File đã tải lên: <...>

## Prompt
<dán nguyên văn>

## Output của AI
<dán nguyên văn>
```
Nếu bạn dùng ChatGPT/Gemini có nút chia sẻ hoặc xuất cuộc trò chuyện, chụp màn hình thêm cũng được.

## 3. Prompt từng bước (gửi theo thứ tự, trong cùng một cuộc trò chuyện)

### Bước 0 — Bối cảnh (dán đầu tiên, kèm 4 file)
```text
Tôi vừa chạy kiểm thử hiệu năng một ứng dụng thương mại điện tử (backend Node.js + Express + SQLite, chạy trên một laptop Windows 11, 6 nhân / 12 luồng, 16 GB RAM; công cụ tạo tải JMeter chạy cùng máy). Mỗi virtual user lặp lại một luồng mua hàng: đăng nhập, tìm kiếm sản phẩm, xem chi tiết 2 sản phẩm, thêm 2 sản phẩm vào giỏ, xem giỏ, áp mã giảm giá, thanh toán, xem lịch sử đơn (có think-time ngẫu nhiên 1–3 giây giữa các bước).

Tôi đính kèm 4 file .jtl thô (CSV, mỗi dòng là một request) của 4 lần chạy JMeter:
- Load: tăng 0 → 100 VU trong 2 phút, giữ 5 phút, giảm về 0 trong 2 phút.
- Stress: tăng dần 0 → 100 → 400 → 800 → 1200 → 1600 → 2200 VU (mỗi bậc 1 phút), hạ về 100 VU, giữ 1 phút rồi về 0.
- Spike: nền 50 VU trong 1 phút, nhảy lên 2000 VU trong 10 giây, giữ 1 phút, rơi về 50 VU và giữ 2 phút.
- Soak: tăng 0 → 1000 VU trong 1 phút, giữ 12 phút, giảm về 0 trong 1 phút.

Hãy đọc kỹ các file và xác nhận bạn đã đọc được cả 4 (cho biết số dòng và các cột của từng file). Chưa phân tích gì thêm.
```

### Bước 1 — Load
```text
Phân tích kết quả kịch bản Load: số mẫu, tỉ lệ lỗi, thời gian phản hồi (trung bình, p50, p90, p95, p99, max), throughput. Nêu từng con số bạn tính được và cách tính. Sau đó đánh giá hệ thống có đáp ứng tốt ở mức tải này không.
```

### Bước 2 — Stress
```text
Phân tích kết quả kịch bản Stress: tìm điểm knee (mức tải mà thời gian phản hồi hoặc lỗi bắt đầu xấu đi), mô tả hệ thống hỏng theo kiểu nào (từ chối bằng lỗi, treo, hay chậm dần), throughput tối đa đạt được và ở khoảng bao nhiêu VU, và hệ thống có hồi phục sau khi giảm tải không. Nêu rõ con số và cách tính.
```

### Bước 3 — Spike
```text
Phân tích kết quả kịch bản Spike: hệ thống phản ứng thế nào với cú tăng đột ngột (lỗi, thời gian phản hồi trong lúc nhảy và lúc giữ tải cao), và mất bao lâu để thời gian phản hồi trở về mức nền sau khi tải rơi xuống. Nêu rõ con số và cách tính.
```

### Bước 4 — Soak
```text
Phân tích kết quả kịch bản Soak: trong 12 phút giữ tải, thời gian phản hồi và throughput có ổn định không, có dấu hiệu suy giảm dần hoặc rò rỉ bộ nhớ không? Ngưỡng chịu tải bền vững của hệ thống là bao nhiêu? Nêu rõ con số và cách tính.
```

### Bước 5 — Đề xuất ngưỡng hiệu năng
```text
Dựa trên toàn bộ kết quả, hãy đề xuất các ngưỡng hiệu năng (SLO) cho hệ thống này: p95 và p99 tối đa, tỉ lệ lỗi tối đa, throughput tối thiểu, số người dùng đồng thời tối đa nên cho phép trên máy này. Giải thích vì sao chọn từng ngưỡng.
```

### Bước 6 — Đề xuất tối ưu hóa
```text
Hãy đề xuất các tối ưu hóa cụ thể cho backend (Node.js + Express + SQLite) để cải thiện kết quả trên. Với mỗi đề xuất, nêu: thay đổi cụ thể là gì, áp dụng ở đâu, vì sao nó giúp được, và hiệu quả kỳ vọng.
```

## 4. Sau khi bạn có output
Gửi cho mình (hoặc để vào `hw05/analysis/ai-output/` rồi báo mình). Mình sẽ:
1. Đối chiếu **từng con số** AI nêu với `ground_truth.md`, lập bảng "AI nói / `.jtl` nói" kèm lý do AI sai (`AI_Analysis_Review.md`).
2. Phân loại từng đề xuất tối ưu là **feasible** hay **hallucinated**, dẫn chứng bằng code của SUT (`Optimization_Verdicts.md`).
3. Dùng kết quả cho phần AI Critique (200–300 từ) và AI Audit Report.

> **Lưu ý trung thực:** nếu AI đọc đúng hết, ta ghi đúng như vậy; không bịa lỗi. Nhưng với dữ liệu này thường có vài chỗ dễ sai (xem danh sách kiểm tra ở cuối `ground_truth.md`).
