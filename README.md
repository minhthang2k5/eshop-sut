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

Các thư mục được đánh số theo thứ tự mục "Yêu cầu về trình bày" của đề; tài liệu dạng văn bản có bản Markdown, kèm bản PowerPoint/PDF khi đề yêu cầu.

| # | Yêu cầu | Thư mục | Nội dung chính |
| --- | --- | --- | --- |
| 1 | Slide trình bày | [01_Slides](01_Slides/) | 70 slide: [Slide.pptx](01_Slides/Slide.pptx), [Slide.pdf](01_Slides/Slide.pdf), bản Markdown [Slide.md](01_Slides/Slide.md) |
| 2 | Báo cáo chi tiết | [02_BaoCao](02_BaoCao/) | [Báo cáo seminar (Markdown)](02_BaoCao/Bao_cao_seminar_Performance_Testing.md), [bản PDF](02_BaoCao/Bao_cao_seminar_Performance_Testing.pdf); gồm so sánh k6–JMeter ở chương 3 |
| 3 | Video demo | [03_VideoDemo](03_VideoDemo/) | [4 video demo](03_VideoDemo/README.md) trên YouTube: k6, JMeter (GUI và CLI), web audit |
| 4 | Bài tập áp dụng | [04_BaiTap](04_BaiTap/) | Website [Performance Lab](https://group4-performance-lab.onrender.com/): 4 bài Smoke/Baseline/Stress/Spike, 16 câu trắc nghiệm; ảnh chụp trong `website_exercise/` |
| 5 | Phân công và minh chứng | [05_PhanCong](05_PhanCong/) | Ảnh Jira 3 sprint, phân công chi tiết, proposal khảo sát công cụ |
| 6 | Minh chứng thực nghiệm | [06_MinhChung](06_MinhChung/) | Ảnh, log, summary JSON, script đã chạy, kết quả kiểm chứng |
| 7 | Scripts / source code | [07_SourceCode](07_SourceCode/) | Hệ thống EShop (SUT), script k6/JMeter, web audit script AI kèm rubric, prompt và HAR đầu vào |
| 8 | Git commit log | [08_GitCommitLog](08_GitCommitLog/) | [GIT_COMMIT_LOG.md](08_GitCommitLog/GIT_COMMIT_LOG.md): toàn bộ commit của nhánh nộp bài, tổng hợp theo thành viên |
| 9 | AI usage declaration | [09_AI_Usage](09_AI_Usage/) | [AI Audit Log](09_AI_Usage/AI_Audit_Log.md) gộp 3 thành viên, [AI Audit Report](09_AI_Usage/AI_Audit_Report.md) (mẫu AI-02), [AI Critique](09_AI_Usage/AI_Critique.md); mỗi file kèm bản PDF |
| 10 | Seminar contribution | [10_Contributor](10_Contributor/) | [Bảng đóng góp của nhóm (Excel)](10_Contributor/2025-2026-HK2-Group4-Project%20Contribution.xlsx): task, số giờ, commit và tỷ lệ đóng góp của từng thành viên |

Tài liệu tham khảo bên ngoài được liệt kê ở [chương 9 của báo cáo](02_BaoCao/Bao_cao_seminar_Performance_Testing.md#9-tài-liệu-tham-khảo-và-chỉ-mục-evidence).

## Cấu trúc thư mục

```text
.
├── 01_Slides/                   # Slide.pptx, Slide.pdf, Slide.md
├── 02_BaoCao/                   # báo cáo .md + .pdf
├── 03_VideoDemo/                # link 4 video demo YouTube
├── 04_BaiTap/
│   └── website_exercise/        # link website Performance Lab + 19 ảnh chụp
├── 05_PhanCong/
│   ├── Split_task/              # ảnh Jira sprint 1–3 (+ SHA256SUMS)
│   ├── Task_Assignment_Detail.md
│   └── Tool_Survey_Proposal.md  # proposal khảo sát công cụ (tuần 2–3)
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
├── 08_GitCommitLog/             # GIT_COMMIT_LOG.md
├── 09_AI_Usage/                 # AI Audit Log, AI Audit Report, AI Critique (.md + .pdf)
└── 10_Contributor/              # bảng đóng góp của nhóm (Excel)
```

## Chạy nhanh

Mọi lệnh trong báo cáo đều chạy từ thư mục `07_SourceCode/`. Xem chi tiết trong [setup_guide.md](07_SourceCode/setup_guide.md).

```powershell
cd 07_SourceCode
powershell -ExecutionPolicy Bypass -File run_servers.ps1   # backend :3000, web :5173, admin :5174
bash performance/k6/run-smoke.sh                           # cần cài k6
```
