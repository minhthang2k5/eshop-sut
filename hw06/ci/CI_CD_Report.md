# HW06 — CI/CD Report

- **Sinh viên:** Trịnh Hồ Minh Thắng — 23120354
- **Repository:** https://github.com/minhthang2k5/eshop-sut (nhánh `HW6_THMTHAN`)
- **Workflow:** [`.github/workflows/hw06-api-tests.yml`](../../.github/workflows/hw06-api-tests.yml) — GitHub Actions, `ubuntu-latest`
- **Trang Actions:** https://github.com/minhthang2k5/eshop-sut/actions/workflows/hw06-api-tests.yml

## 1. Cấu hình pipeline

| Bước | Việc làm | Ghi chú |
|---|---|---|
| Kích hoạt | `push` lên `HW6_THMTHAN` / `main` khi đổi `backend/**`, `hw06/ai-draft/**/cases.json`, script build, hoặc chính workflow; chạy tay bằng `workflow_dispatch` | |
| 1. Checkout | `actions/checkout@v4` | |
| 2. Node 22 + Python 3.12 | `actions/setup-node@v4` (cache npm), `actions/setup-python@v5` | Python cho script build collection |
| 3. Cài backend | `npm ci` trong `backend/` | |
| 4. Khởi động SUT | `node server.js` chạy nền; chờ `GET /api/products` trả `200` (tối đa 30 s) | `initDatabase()` tạo lại và seed DB → mỗi lần chạy bắt đầu từ cùng một trạng thái |
| 5. Build collection | `build_collection.py` gộp `cases.json` của 3 API, `--exclude-invalid --exclude-known-bugs`, header `X-Student-Id: 23120354` | Collection luôn sinh từ bộ case đã audit — không sửa tay file Postman |
| 6. Cài Newman | `npm ci` trong `hw06/` (`newman`, `newman-reporter-htmlextra`) | |
| 7. Chạy Newman | `newman run … -r cli,htmlextra,junit` trên `http://localhost:3000` | Có assertion fail → bước này trả exit code ≠ 0 → job đỏ |
| 8. Lưu báo cáo | `actions/upload-artifact@v4` (luôn chạy, kể cả khi fail): `CI_run.html`, `CI_run.xml`, `server.log` | Tải về ở trang run → mục *Artifacts* |

**Bộ regression** = mọi case đã audit của 3 API, trừ:
- case `INVALID` (Bước 8) và case `manual` (API 2 TC81 cần khởi động lại server);
- case có trường `known_bug` — case đang fail vì một bug đã báo trong `Bug_Report.md` (B01–B30). Bốn case API 1 (TC35, TC46, TC60, TC77) cũng gắn `known_bug: B07` vì pass hay fail tùy sản phẩm vừa tạo có id chẵn hay lẻ.

Kết quả: **92 case** (API 1: 37, API 2: 29, API 3: 26), 622 request + Setup. Chạy thử local trước khi đẩy lên: 2080 assertion, **0 fail**.

**Bật một case fail để demo:** biến `FAIL_DEMO_CASE` ở đầu workflow. Khi đặt bằng ID một case known bug, script build giữ lại đúng case đó (`--allow-known-bug`). Chọn **API3-TC04** — user thường gọi `GET /api/admin/users` (bug B20, Issue #13): một request, không ghi dữ liệu, fail ổn định. Chạy thử local: 93 case, đúng **1 case fail** (3 assertion của TC04).

## 2. Hai lần chạy mẫu

| # | Commit | Thay đổi | Kết quả mong đợi | Run | Kết quả thực tế |
|---|---|---|---|---|---|
| 1 | [`459f46b`](https://github.com/minhthang2k5/eshop-sut/commit/459f46b1502419f9432eca4bc13ffae97a4c4b04) | Thêm workflow + bộ regression (`FAIL_DEMO_CASE: ""`) | Xanh — 92/92 case pass | [run 48016291343](https://github.com/minhthang2k5/eshop-sut/actions/runs/48016291343) | ✅ success — 10/10 bước pass; artifact `newman-report` |
| 2 | [`9e45b7f`](https://github.com/minhthang2k5/eshop-sut/commit/9e45b7fcc83c2c25a3d53a22d023b35ba8ee5d53) | `FAIL_DEMO_CASE: "API3-TC04"` | Đỏ — đúng 1 case fail (API3-TC04) | [run 48016545442](https://github.com/minhthang2k5/eshop-sut/actions/runs/48016545442) | ❌ failure — chỉ bước "Run Newman" fail (`Process completed with exit code 1`); các bước khác pass, artifact vẫn được lưu |
| 3 | [`efd6bdd`](https://github.com/minhthang2k5/eshop-sut/commit/efd6bdddc38fd73841017c1d7685e271d409c013) | Trả `FAIL_DEMO_CASE` về `""` | Xanh trở lại | [run 48016822331](https://github.com/minhthang2k5/eshop-sut/actions/runs/48016822331) | ✅ success |

### Run 1 — toàn bộ pass

![Run 1 — Success](img/run1.png)

Trang Summary của run #1 (commit `459f46b`): job `newman` xanh, Status **Success**, 51 s, 1 artifact.

### Run 2 — một case fail

![Run 2 — Failure](img/run2.png)

Trang Summary của run #2 (commit `9e45b7f`): job `newman` đỏ, Status **Failure**, 45 s, annotation `Process completed with exit code 1`; artifact vẫn được lưu. Case fail duy nhất (`API3-TC04`) xem trong log bước "Run Newman" hoặc `CI_run.html` của artifact.

## 3. Nhận xét

- GitHub cảnh báo các action `@v4`/`@v5` đang chạy trên Node.js 20 (đã ngừng hỗ trợ) và bị ép chạy trên Node.js 24 — không ảnh hưởng kết quả.
- Số case fail của run 2 kiểm trong log bước "Run Newman" (bảng tổng kết + danh sách failure chỉ có `[API3-TC04]`) hoặc trong `CI_run.html` của artifact.

- Pipeline xanh **không** có nghĩa SUT không có bug: 30 bug đã báo được loại khỏi bộ regression bằng `known_bug`. Khi một bug được sửa, bỏ `known_bug` của các case liên quan để chúng quay lại bộ regression.
- Bằng chứng chạy trên `localhost`: log Newman trong CI in `[X-Student-Id: 23120354] GET http://localhost:3000/…` cho mọi request (pre-request script cấp collection).
