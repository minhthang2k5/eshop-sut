# Seminar Performance Testing trên hệ thống EShop

**Học phần:** Software Testing – FIT@HCMUS  
**Nhóm:** Nhóm 4  
**Chủ đề:** Performance Testing và ứng dụng AI trong đánh giá script kiểm thử  
**Công cụ:** k6, Apache JMeter, web audit script k6 dùng AI (Luna)  
**Mã nguồn:** [minhthang2k5/eshop-sut, nhánh `refactor/submission-layout`](https://github.com/minhthang2k5/eshop-sut/tree/refactor/submission-layout) (nhánh nộp bài)  
**Website bài tập:** <https://group4-performance-lab.onrender.com/>

| Thành viên | Họ tên | MSSV | Phụ trách |
| --- | --- | --- | --- |
| A | Lê Nguyễn Quốc Thái | 23120352 | k6: smoke, baseline, spike, soak, stress, telemetry và tuning SQLite |
| B | Võ Hữu Thắng | 23120355 | JMeter, dữ liệu kiểm thử, đối chiếu công cụ, kiểm chứng kết quả |
| C | Trịnh Hồ Minh Thắng | 23120354 | Chia việc cho nhóm; HAR, script AI, web audit, bộ chấm, Luna; website bài tập |

## Mục lục bài nộp

Các thư mục được đánh số theo thứ tự mục "Yêu cầu về trình bày" của đề.

| # | Yêu cầu | Thư mục | Nội dung chính |
| --- | --- | --- | --- |
| 1 | Slide trình bày | [01_Slides](01_Slides/) | [Slide.pptx](01_Slides/Slide.pptx), 69 slide |
| 2 | Báo cáo chi tiết | [02_BaoCao](02_BaoCao/) | [Báo cáo seminar](02_BaoCao/Bao_cao_seminar_Performance_Testing.md), gồm so sánh k6–JMeter ở chương 3 |
| 3 | Demo (video YouTube) | [03_Demo](03_Demo/) | [Danh sách video](03_Demo/README.md) kèm link YouTube |
| 4 | Bài tập áp dụng | [04_BaiTap](04_BaiTap/) | Website [Performance Lab](https://group4-performance-lab.onrender.com/): 4 bài Smoke/Baseline/Stress/Spike, 16 câu trắc nghiệm; ảnh chụp trong `website_exercise/` |
| 5 | Phân công và minh chứng | [05_PhanCong](05_PhanCong/) | Ảnh Jira 3 sprint, phân công chi tiết, proposal khảo sát công cụ, bảng cross-run |
| 6 | Minh chứng thực nghiệm | [06_MinhChung](06_MinhChung/) | Ảnh, log, summary JSON, script đã chạy, kết quả kiểm chứng |
| 7 | Source code | [07_SourceCode](07_SourceCode/) | Hệ thống EShop (SUT), script k6/JMeter, web audit script AI kèm rubric, prompt và HAR đầu vào |

Tài liệu tham khảo bên ngoài được liệt kê ở [chương 9 của báo cáo](02_BaoCao/Bao_cao_seminar_Performance_Testing.md#9-tài-liệu-tham-khảo-và-chỉ-mục-evidence).

## Cấu trúc thư mục

```text
.
├── 01_Slides/
├── 02_BaoCao/
├── 03_Demo/
├── 04_BaiTap/
│   └── website_exercise/        # link website Performance Lab + 19 ảnh chụp
├── 05_PhanCong/
│   ├── Split_task/              # ảnh Jira sprint 1–3 (+ SHA256SUMS)
│   ├── Task_Assignment_Detail.md
│   ├── Tool_Survey_Proposal.md  # proposal khảo sát công cụ (tuần 2–3)
│   └── cross_run_signoff.md
├── 06_MinhChung/
│   ├── *.png, *.json, *.log     # web audit và AI (thành viên C)
│   ├── scripts/                 # script AI và k6 đúng phiên bản đã chạy
│   ├── k6/                      # số liệu k6 đợt đầu 22–23/10 (lưu trữ)
│   └── assignee-b/              # kết quả chạy lại trên Windows (thành viên B)
├── 07_SourceCode/
│   ├── README.md                # đặc tả yêu cầu hệ thống EShop
│   ├── setup_guide.md           # hướng dẫn cài đặt
│   ├── backend/  tuned-backend/ # SUT gốc và bản đã tối ưu SQLite
│   ├── frontend-web/  frontend-admin/  frontend-mobile/
│   ├── performance/
│   │   ├── k6/                  # script, dữ liệu, output, report 01–06 (đợt đo chính thức 06/11)
│   │   ├── jmeter/              # test plan .jmx, kết quả, HTML report
│   │   └── verification/        # script kiểm chứng tái lập
│   └── ai-script-audit/         # web audit script k6 bằng rule + AI
│       └── inputs/              # rubric, prompt AI, HAR đầu vào
```

## Chạy nhanh

Mọi lệnh trong báo cáo đều chạy từ thư mục `07_SourceCode/`. Xem chi tiết trong [setup_guide.md](07_SourceCode/setup_guide.md).

```powershell
cd 07_SourceCode
powershell -ExecutionPolicy Bypass -File run_servers.ps1   # backend :3000, web :5173, admin :5174
bash performance/k6/run-smoke.sh                           # cần cài k6
```
