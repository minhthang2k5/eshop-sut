# Git commit log — Seminar Performance Testing (Nhóm 4)

- Repository: <https://github.com/minhthang2k5/eshop-sut>
- Nhánh nộp bài: [`refactor/submission-layout`](https://github.com/minhthang2k5/eshop-sut/tree/refactor/submission-layout)
- Tính đến commit [`ac496b0`](https://github.com/minhthang2k5/eshop-sut/commit/ac496b04b2e941a588677fa8432752f452031df1) ngày 2026-12-11 22:33; tổng 67 commit (5 commit merge).
- Mỗi tên tác giả git được quy về thành viên tương ứng: `quocthaLN` → Lê Nguyễn Quốc Thái; `vhthawng` → Võ Hữu Thắng; `minh thang`, `Minh_Thang` → Trịnh Hồ Minh Thắng. Hai commit đầu tiên là mã nguồn EShop ban đầu được cung cấp làm hệ thống kiểm thử (SUT).
- Các nhánh bài tập cá nhân (`HW*`) không thuộc seminar nên không có trong log này.
- File được sinh từ `git log`; có thể tạo lại bằng lệnh ở cuối file.

## Tổng hợp theo thành viên

| Thành viên | Số commit (không tính merge) | Commit đầu | Commit cuối |
| --- | ---: | --- | --- |
| Trịnh Hồ Minh Thắng (23120354) | 31 | 2026-10-13 | 2026-12-11 |
| Lê Nguyễn Quốc Thái (23120352) | 22 | 2026-10-22 | 2026-12-10 |
| Võ Hữu Thắng (23120355) | 7 | 2026-10-21 | 2026-12-11 |
| Mã nguồn EShop ban đầu (SUT) | 2 | 2026-05-15 | 2026-05-15 |

Số commit chỉ phản ánh tần suất cập nhật repository, không dùng để so sánh mức đóng góp; phân công chi tiết ở chương 8 của báo cáo.

## Toàn bộ commit (theo thời gian)

| # | Commit | Ngày giờ | Thành viên | Nội dung |
| ---: | --- | --- | --- | --- |
| 1 | [`2f9bf2b`](https://github.com/minhthang2k5/eshop-sut/commit/2f9bf2bab45855abf211377a5d5eba10031649e3) | 2026-05-15 08:27 | Mã nguồn EShop ban đầu (SUT) | Initial commit |
| 2 | [`85af3ba`](https://github.com/minhthang2k5/eshop-sut/commit/85af3ba875c88283615e22cb108f13e2fccaf0e9) | 2026-05-15 08:30 | Mã nguồn EShop ban đầu (SUT) | first upload |
| 3 | [`419a983`](https://github.com/minhthang2k5/eshop-sut/commit/419a983c22e5a35f6639132fb2b89a9575967bb4) | 2026-10-13 21:24 | Trịnh Hồ Minh Thắng (23120354) | docs: proposal and demo of project, split detail task |
| 4 | [`db5530b`](https://github.com/minhthang2k5/eshop-sut/commit/db5530bfca1dc7f4e2057fe4ed1a1c3717fbde2d) | 2026-10-21 20:17 | Võ Hữu Thắng (23120355) | feat(perf): add week 1 assignee B test setup |
| 5 | [`31a4838`](https://github.com/minhthang2k5/eshop-sut/commit/31a48383df180b3585350b745cce10b2132a12a7) | 2026-10-22 08:14 | Võ Hữu Thắng (23120355) | feat(perf): add week 2 assignee B JMeter CLI workload |
| 6 | [`2086130`](https://github.com/minhthang2k5/eshop-sut/commit/208613043f1020a67869024249b9e52cf1686dd9) | 2026-10-22 15:05 | Lê Nguyễn Quốc Thái (23120352) | chore: add k6 output to .gitignore |
| 7 | [`31fb01d`](https://github.com/minhthang2k5/eshop-sut/commit/31fb01db90382b44953c6e147e3fe7d13c22e673) | 2026-10-22 15:07 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): add smoke, baseline, stress, spiketest scripts |
| 8 | [`e827847`](https://github.com/minhthang2k5/eshop-sut/commit/e827847b7831d87786eff79d524504ed778db198) | 2026-10-22 15:27 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): update server IP for k6 loadtest |
| 9 | [`9915208`](https://github.com/minhthang2k5/eshop-sut/commit/9915208a506080aa45b45dfb5eebb654bbef285d) | 2026-10-22 19:52 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): complete week 2 |
| 10 | [`49be397`](https://github.com/minhthang2k5/eshop-sut/commit/49be397c234ee42aadd1d04dd2953be872439c91) | 2026-10-22 20:33 | Trịnh Hồ Minh Thắng (23120354) | feat: upload HAR file |
| 11 | [`f9a1ff6`](https://github.com/minhthang2k5/eshop-sut/commit/f9a1ff6f3112208befd514c6742ecb9d416b2b7b) | 2026-10-22 23:16 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): create tuned-backend (add index & WAL to database) and WAL explaination |
| 12 | [`00f10e2`](https://github.com/minhthang2k5/eshop-sut/commit/00f10e21372cf6fb9cbdd837dbf2c162ef10a9e7) | 2026-10-23 00:36 | Trịnh Hồ Minh Thắng (23120354) | feat: add performance audit web with Luna D7 guidance |
| 13 | [`75dee0f`](https://github.com/minhthang2k5/eshop-sut/commit/75dee0ff52391f0b19c8463dd9fb5d1ec51a72dc) | 2026-10-23 08:48 | Trịnh Hồ Minh Thắng (23120354) | feat: add account menu and simplify script audit UI |
| 14 | [`fcbaf22`](https://github.com/minhthang2k5/eshop-sut/commit/fcbaf22b7adc378ebe10df9783abd8564837884b) | 2026-10-23 09:01 | Trịnh Hồ Minh Thắng (23120354) | test: add real Claude and Gemini k6 scripts |
| 15 | [`dcb231c`](https://github.com/minhthang2k5/eshop-sut/commit/dcb231cd1bb49cecc84c1f66dd67b97c5f9f2151) | 2026-10-23 09:31 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): complete week 3 |
| 16 | [`21e03be`](https://github.com/minhthang2k5/eshop-sut/commit/21e03beba620a35b63b093fdc918d1e108c6d992) | 2026-10-23 09:33 | Lê Nguyễn Quốc Thái (23120352) | *(merge)* q quit Merge branch 'main' of github.com:minhthang2k5/eshop-sut |
| 17 | [`4b8a930`](https://github.com/minhthang2k5/eshop-sut/commit/4b8a93084c6dfb7576da7fb0683a4163e69302c4) | 2026-10-23 09:39 | Trịnh Hồ Minh Thắng (23120354) | fix: improve k6 script scoring and smoke evidence parsing |
| 18 | [`29b886f`](https://github.com/minhthang2k5/eshop-sut/commit/29b886f5b1db5b7f38abd330321e6cb54a925e88) | 2026-10-23 12:24 | Trịnh Hồ Minh Thắng (23120354) | docs: add performance testing seminar report and evidence |
| 19 | [`f2bb9b4`](https://github.com/minhthang2k5/eshop-sut/commit/f2bb9b43d532be91d4e3ab3c1fd02f5f4cdb0a5e) | 2026-10-23 14:01 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): add K6 hands-on report in submission/ |
| 20 | [`394b9f4`](https://github.com/minhthang2k5/eshop-sut/commit/394b9f4713c4c5bbb3370bdad39fca0f5db034e2) | 2026-10-23 14:26 | Trịnh Hồ Minh Thắng (23120354) | docs: add weekly team assignments and Jira sprint evidence |
| 21 | [`ae2e07d`](https://github.com/minhthang2k5/eshop-sut/commit/ae2e07d8bce3d1707115587fcf7f22472726ae53) | 2026-10-23 14:28 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): add exercises for perfromance concepts review |
| 22 | [`f445dbb`](https://github.com/minhthang2k5/eshop-sut/commit/f445dbb861ff211c1f56883e9a238cf89455fe10) | 2026-10-23 14:31 | Lê Nguyễn Quốc Thái (23120352) | *(merge)* Merge branch 'main' of github.com:minhthang2k5/eshop-sut |
| 23 | [`e374058`](https://github.com/minhthang2k5/eshop-sut/commit/e3740582c67d56d9ec1cf05aa9554ec6940aaaff) | 2026-10-23 16:33 | Trịnh Hồ Minh Thắng (23120354) | docs: add performance testing seminar slides v3 |
| 24 | [`cb8a3d0`](https://github.com/minhthang2k5/eshop-sut/commit/cb8a3d034aa01860e56309b2bcb0413adfd49ebd) | 2026-10-23 16:34 | Trịnh Hồ Minh Thắng (23120354) | *(merge)* Merge remote-tracking branch 'origin/main' |
| 25 | [`3620841`](https://github.com/minhthang2k5/eshop-sut/commit/36208415843e92468d5ee1be1a5e6a132e416760) | 2026-10-23 17:53 | Võ Hữu Thắng (23120355) | feat(perf): complete week 3 assignee B verification and reports |
| 26 | [`ca09cc8`](https://github.com/minhthang2k5/eshop-sut/commit/ca09cc8658a1a3e3f75ea7be3d857feb8f397f10) | 2026-10-23 18:09 | Võ Hữu Thắng (23120355) | *(merge)* Merge branch 'main' of https://github.com/minhthang2k5/eshop-sut |
| 27 | [`537de60`](https://github.com/minhthang2k5/eshop-sut/commit/537de606a0a967771834b468e83564566d281973) | 2026-10-23 18:20 | Võ Hữu Thắng (23120355) | docs(perf): clarify reports and explain internal task references |
| 28 | [`0f681ef`](https://github.com/minhthang2k5/eshop-sut/commit/0f681ef1cec81dc4622d8ad85b647bc79dec5baa) | 2026-10-23 19:22 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): complete slide and demo video |
| 29 | [`60614ea`](https://github.com/minhthang2k5/eshop-sut/commit/60614eaf403ca25b2c485a52e4777f9043c440d2) | 2026-10-23 19:29 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): update youtube URL |
| 30 | [`af0eb2a`](https://github.com/minhthang2k5/eshop-sut/commit/af0eb2acab89554a066a64e950be1a05a02f3dbb) | 2026-10-23 22:49 | Võ Hữu Thắng (23120355) | update slide and add assignment |
| 31 | [`bf76161`](https://github.com/minhthang2k5/eshop-sut/commit/bf7616178fb148d69601dd62325d31466ecaff2c) | 2026-11-02 10:42 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): add k6 data driven |
| 32 | [`7cf7e6a`](https://github.com/minhthang2k5/eshop-sut/commit/7cf7e6a3023dcbcde892af36b07ef0157242c0c3) | 2026-11-02 15:34 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): update stress test script |
| 33 | [`13a83cd`](https://github.com/minhthang2k5/eshop-sut/commit/13a83cdc6da8e2ea653670f5ac7f903b0f91f560) | 2026-11-02 20:17 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): add stress test telemetry |
| 34 | [`3d0ff06`](https://github.com/minhthang2k5/eshop-sut/commit/3d0ff062b3a02c683d432634d2a524ec71f2fb04) | 2026-11-02 20:28 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): add stress test telemetry |
| 35 | [`d8e4e20`](https://github.com/minhthang2k5/eshop-sut/commit/d8e4e20a526b291d135be246bbdcdc437aa649a6) | 2026-11-02 22:08 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): update .gitignore |
| 36 | [`3cf5840`](https://github.com/minhthang2k5/eshop-sut/commit/3cf584014fcec6d087923b3d3c7c797cffefd738) | 2026-11-02 22:10 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): complete stress test report |
| 37 | [`57d536c`](https://github.com/minhthang2k5/eshop-sut/commit/57d536c1297e45aab79e16fec2222e966e426675) | 2026-11-02 22:50 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): baseline |
| 38 | [`ea32339`](https://github.com/minhthang2k5/eshop-sut/commit/ea32339f6e9d285e1047d6638f21e952e9343d0e) | 2026-11-05 00:14 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): performance testing with new data driven |
| 39 | [`645bf8d`](https://github.com/minhthang2k5/eshop-sut/commit/645bf8dca8e8e28ca89010ac60dc1d1f820997ed) | 2026-11-05 00:14 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): performance testing with new data driven |
| 40 | [`d875b2e`](https://github.com/minhthang2k5/eshop-sut/commit/d875b2e546479c1d7de04dcd1ca9e678f2aec7c6) | 2026-11-06 20:54 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): complete K6 performance testing |
| 41 | [`f349b6b`](https://github.com/minhthang2k5/eshop-sut/commit/f349b6b8963dfbf6f63913affe65f5bcd492c429) | 2026-11-06 21:40 | Lê Nguyễn Quốc Thái (23120352) | feat(k6): add  phase chart |
| 42 | [`3c4ba0f`](https://github.com/minhthang2k5/eshop-sut/commit/3c4ba0f14df73ace4d18f58652109ba91901a6a3) | 2026-11-08 10:30 | Võ Hữu Thắng (23120355) | feat(submission): update D8b verification report, add k6 artifacts and comparison slides |
| 43 | [`cfa3e9c`](https://github.com/minhthang2k5/eshop-sut/commit/cfa3e9c5badc059afd21657d06ef04ff2525c900) | 2026-12-09 19:43 | Trịnh Hồ Minh Thắng (23120354) | refactor: reorganize repository into numbered submission layout |
| 44 | [`e9caca1`](https://github.com/minhthang2k5/eshop-sut/commit/e9caca1e1d5ed79ce6cd7ef1effe84941e42aadc) | 2026-12-09 19:46 | Trịnh Hồ Minh Thắng (23120354) | docs: fix links and paths after submission layout refactor |
| 45 | [`27caa84`](https://github.com/minhthang2k5/eshop-sut/commit/27caa848433b50155c1fbdcbaffb81505ef0387a) | 2026-12-09 20:25 | Trịnh Hồ Minh Thắng (23120354) | refactor: move group-made inputs out of 08_TaiLieuThamKhao |
| 46 | [`ee26f8f`](https://github.com/minhthang2k5/eshop-sut/commit/ee26f8f86159c46288123ef20adf4979dc1bedb3) | 2026-12-09 20:26 | Trịnh Hồ Minh Thắng (23120354) | docs: update links after moving inputs out of 08_TaiLieuThamKhao |
| 47 | [`cf34f88`](https://github.com/minhthang2k5/eshop-sut/commit/cf34f885446d465b567122b98d50d802315252cb) | 2026-12-09 20:26 | Trịnh Hồ Minh Thắng (23120354) | docs: remove JMeter demo recording script from 03_Demo |
| 48 | [`5068d6b`](https://github.com/minhthang2k5/eshop-sut/commit/5068d6b619d16f4cf64464f4f3bbd3cbf386a79c) | 2026-12-09 20:49 | Trịnh Hồ Minh Thắng (23120354) | docs(slides): replace slide decks with updated Slide.pptx |
| 49 | [`9ebee7b`](https://github.com/minhthang2k5/eshop-sut/commit/9ebee7b5a0911de2c432a97f903804f3b861edf3) | 2026-12-09 21:03 | Trịnh Hồ Minh Thắng (23120354) | docs(exercise): replace exercises with Performance Lab website |
| 50 | [`e066471`](https://github.com/minhthang2k5/eshop-sut/commit/e06647159c12d9063e2684b9b7ded52971ec2aab) | 2026-12-09 21:11 | Trịnh Hồ Minh Thắng (23120354) | docs(report): add k6 vs JMeter comparison, drop secondary reports |
| 51 | [`217d24c`](https://github.com/minhthang2k5/eshop-sut/commit/217d24c8c9d8515042407ce16a51f0633dafa565) | 2026-12-09 21:14 | Trịnh Hồ Minh Thắng (23120354) | docs: update report summary and group info, fix remaining broken links |
| 52 | [`e8060ad`](https://github.com/minhthang2k5/eshop-sut/commit/e8060ad49652cf65bd63459a38e361cf17fd3f3b) | 2026-12-10 21:05 | Lê Nguyễn Quốc Thái (23120352) | docs: update final report |
| 53 | [`9d11ad2`](https://github.com/minhthang2k5/eshop-sut/commit/9d11ad2bbc0df5702729b7795215f7c2b8c2b0b2) | 2026-12-11 10:52 | Trịnh Hồ Minh Thắng (23120354) | docs(report): rewrite chapter 8 around task assignment and Jira |
| 54 | [`becb82e`](https://github.com/minhthang2k5/eshop-sut/commit/becb82e8a9bc294d9e1410ed7d079b80284abedc) | 2026-12-11 10:54 | Trịnh Hồ Minh Thắng (23120354) | docs(report): note Minh Thang as work splitter and add website task to assignment |
| 55 | [`5c29306`](https://github.com/minhthang2k5/eshop-sut/commit/5c293068203225838a7998b0e54b75b08dbd8d1b) | 2026-12-11 10:58 | Trịnh Hồ Minh Thắng (23120354) | docs(report): drop member names from chapter 4-6 titles |
| 56 | [`56f4fea`](https://github.com/minhthang2k5/eshop-sut/commit/56f4feabba444916a871a0b806181c96b8ad9e58) | 2026-12-11 11:00 | Trịnh Hồ Minh Thắng (23120354) | docs(report): drop member names from section 9.3 and 9.4 titles |
| 57 | [`fe4205a`](https://github.com/minhthang2k5/eshop-sut/commit/fe4205a4bb636c2b3e0e2e68dab4d0ee3426155a) | 2026-12-11 11:06 | Trịnh Hồ Minh Thắng (23120354) | docs: final submission review fixes |
| 58 | [`3ab4d23`](https://github.com/minhthang2k5/eshop-sut/commit/3ab4d23f6d34093082c6fd8b4b026b8d3a4a7d2f) | 2026-12-11 11:09 | Trịnh Hồ Minh Thắng (23120354) | docs: drop render_figures link and cross-run sign-off file |
| 59 | [`b0860bf`](https://github.com/minhthang2k5/eshop-sut/commit/b0860bf02dabf4865e2ec85a5ca7bb4946625ab5) | 2026-12-11 17:32 | Võ Hữu Thắng (23120355) | docs(demo): add GUI and CLI video links for JMeter demo |
| 60 | [`f6fa660`](https://github.com/minhthang2k5/eshop-sut/commit/f6fa660d49afb70d059182031bc3fff05f5becc8) | 2026-12-11 21:26 | Trịnh Hồ Minh Thắng (23120354) | docs: update stale report path in tool survey proposal |
| 61 | [`a20871a`](https://github.com/minhthang2k5/eshop-sut/commit/a20871ac77644ba78c055e6adba32b56eff3e8ce) | 2026-12-11 21:35 | Trịnh Hồ Minh Thắng (23120354) | *(merge)* Merge branch 'docs/update-jmeter-demo-links' into refactor/submission-layout |
| 62 | [`446d110`](https://github.com/minhthang2k5/eshop-sut/commit/446d110f0e4b69e2f950b2fca4497d0de1ac3d24) | 2026-12-11 21:36 | Trịnh Hồ Minh Thắng (23120354) | docs(slides): add 'without performance testing' slide and fix page numbers |
| 63 | [`0f90d1a`](https://github.com/minhthang2k5/eshop-sut/commit/0f90d1ac789c637a4a9368552c2083bb031e6c2b) | 2026-12-11 21:41 | Trịnh Hồ Minh Thắng (23120354) | docs(slides): update k6 workload mix on slide 23 to 40/20/22/18 |
| 64 | [`24e41e6`](https://github.com/minhthang2k5/eshop-sut/commit/24e41e6057d72a975a99fd14ab3e08c8d2bbb38b) | 2026-12-11 21:48 | Trịnh Hồ Minh Thắng (23120354) | docs(slides): show both k6 workload mixes on slide 23 |
| 65 | [`a2a57de`](https://github.com/minhthang2k5/eshop-sut/commit/a2a57de57f018d6ef63fde6463f4387c0181aae7) | 2026-12-11 22:24 | Trịnh Hồ Minh Thắng (23120354) | docs: add PDF/Markdown deliverables, git commit log and AI usage declaration |
| 66 | [`7697f94`](https://github.com/minhthang2k5/eshop-sut/commit/7697f94bd7201c12e26c2b761e765907e56fcccc) | 2026-12-11 22:24 | Trịnh Hồ Minh Thắng (23120354) | docs: refresh git commit log |
| 67 | [`ac496b0`](https://github.com/minhthang2k5/eshop-sut/commit/ac496b04b2e941a588677fa8432752f452031df1) | 2026-12-11 22:33 | Trịnh Hồ Minh Thắng (23120354) | docs: fill seminar contribution workbook, drop Google Sheet link |

## Tạo lại file này

```powershell
git log refactor/submission-layout --reverse --date=format:"%Y-%m-%d %H:%M" --format="%h | %ad | %an | %s"
```
