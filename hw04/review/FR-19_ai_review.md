# FR-19: Review script do AI sinh

- **Bản AI sinh nguyên gốc:** [`ai-draft-fr19/`](ai-draft-fr19/) (spec, Page Object `AdminUsersPage`, dữ liệu JSON, `db.ts` có fixture users), chép lại sau khi sinh và trước lần chạy đầu tiên.
- **Bản sau review:** `automation/tests/fr19-admin-users.spec.ts`, `automation/pages/AdminUsersPage.ts`, `automation/utils/db.ts`.
- **Công cụ AI:** Claude Code (claude-opus-5-5), dùng skill **`playwright-feature-automation`** (tính năng đầu tiên làm với skill). Prompt/output trong `ai-audit/AI_Audit_Log.md`.

## 1. Lỗi trong bản AI sinh và cách sửa

| # | Nhóm lỗi (theo đề) | Bản AI sinh | Hậu quả khi chạy | Cách sửa | Vì sao AI sinh sai |
|---|---|---|---|---|---|
| 1 | Assertion sai oracle → **fail sai** | Kiểm tra tab order bằng tọa độ pixel: phần tử sau phải có `top` lớn hơn, hoặc cùng `top` (±2 px) và `left` lớn hơn. | TC-FR19-01 báo "Tab không đúng thứ tự" ở 3 nút Xóa. Nút Xóa cao hơn checkbox cùng dòng nên `top` nhỏ hơn vài pixel, bị coi là "đi ngược lên". HW02 kiểm tra tay thì tab order **đạt**. Case vẫn FAIL (vì lỗi ngôn ngữ) nên kết luận cấp case không đổi, `summarize.mjs` không gắn cờ. | So theo vị trí logic trong bảng: `(rowIndex, cellIndex)` phải tăng dần. Sau khi sửa, TC-FR19-01 chỉ còn lỗi nhãn tiếng Anh, đúng như HW02. | AI dịch máy móc "từ trên xuống, trái sang phải" thành phép so tọa độ, không tính tới việc các phần tử cùng hàng có chiều cao khác nhau. |
| 2 | Wait không ổn định → **pass sai** (một assertion con) | TC-FR19-11 kiểm tra `expect.soft(brandHeading).toBeVisible()` ngay sau khi mở trang. | Assertion pass ở khung hình đầu tiên, **trước** khi dữ liệu lỗi về và React sập trắng trang. Báo cáo ghi "khung Admin vẫn hiển thị" trong khi thực tế trang trắng (đã thấy khi dò SUT và ở HW02). Phát hiện được vì lỗi báo ra **khác** mô tả Actual Output của HW02. | Chờ mọi request tải dữ liệu kết thúc (`networkidle`) rồi đọc trạng thái cuối một lần. Sau khi sửa, case báo đủ 2 lỗi: trang vỡ và không có thông báo. | Biến thể mới của P2: P2 cảnh báo assertion **phủ định** pass sớm. Ở đây là assertion **dương** có retry pass ngay trên trạng thái thoáng qua, khi trạng thái cuối mới là thứ cần kiểm tra. |

**Lỗi đã được skill chặn trước** (bản nháp đã áp dụng đúng từ đầu, không phải sửa):

| Mẫu lỗi trong `pitfalls.md` | Bản nháp FR-19 làm gì |
|---|---|
| P1: soft assertion có retry cho dữ liệu tĩnh | Màu nút, nhãn tiếng Anh, số `<h1>`, mật khẩu trong UI đều đọc một lần (`count()`, `evaluate`, `innerText`). Case chậm nhất (K = 1.000) chỉ 2–9 s. |
| P2: assertion phủ định không neo | `deleteAndWait()` chờ request DELETE **và** lượt tải lại danh sách trước khi kiểm tra "đã biến mất"; kèm đọc DB làm oracle độc lập. TC-FR19-14 neo vào "form đăng nhập hoặc khung Admin đã hiển thị". |
| P3: SPA, URL không đổi | `openUsers()` chờ heading "Quản lý Người dùng" và dòng Admin; sau `reload()` chờ lại dòng Admin. |
| P5: cache 304 | Dùng `fixtures/base.ts` (freshApi) có sẵn; Firefox không có lỗi 304. |
| P8: oracle sai dạng | "Phản hồi lỗi" chấp nhận dialog, `role="alert"` hoặc chữ báo lỗi; việc danh sách tải lại không được tính là phản hồi. |
| P9: strict mode do trang cũ | Heading tìm theo tên (`EShop Admin`, `Quản lý Người dùng`), không dùng `locator('h1')` để thao tác. |
| P10: dữ liệu dùng chung | Fixture users có khôi phục trong `afterEach`; lỗi DB thật (đổi tên bảng, trigger) gỡ trong `finally`; không đăng nhập sai mật khẩu; không đăng ký user mới. |

**Lỗi mới** (đã thêm vào `pitfalls.md` thành P11, P12): so thứ tự bằng tọa độ pixel; assertion dương pass trên trạng thái thoáng qua.

**So sánh số lỗi AI theo từng tính năng:**

| Tính năng | Có skill? | Lỗi AI phải sửa | Lỗi gây sai kết luận cấp case (pass/fail sai, timeout) |
|---|---|---|---|
| FR-05 | Không | 6 | 3 (timeout, Firefox pass sai, Firefox fail do 304) |
| FR-07 | Không | 4 | 3 (3 case pass sai, 2 case timeout, 4 case WebKit strict mode) |
| FR-19 | **Có** | 2 | **0** (cả 2 lỗi chỉ sai ở assertion con) |

**Kết quả (17/11/2026, Run by 23120354):**

| Lượt | Bản AI sinh | Sau sửa |
|---|---|---|
| Chromium | 13 pass / 9 fail (08:10:19Z); 2 assertion con sai | 13 pass / 9 fail (08:11:41.965Z) |
| Firefox | chưa chạy | 13 pass / 9 fail (08:12:28.500Z) |
| WebKit | chưa chạy | 13 pass / 9 fail (08:13:57.535Z) |

So với HW02: 19/19 case cũ cho cùng kết luận (12 PASS, 7 FAIL) và cùng lý do fail. Ba case mới: TC-FR19-13 pass; TC-FR19-14, TC-FR19-15 fail. Đúng dự đoán trong thiết kế (13/9).

## 2. Phân loại các case fail sau khi sửa

| Test ID | Lỗi báo cáo | Kết luận | Bug / Issue |
|---|---|---|---|
| TC-FR19-01 | Còn nhãn "Dashboard", "Role", giá trị "admin", "user" | Lỗi SUT | #11 |
| TC-FR19-04 | Admin gọi DELETE chính mình: 200, Admin bị xóa khỏi DB | Lỗi SUT | #12 |
| TC-FR19-15 | Nút Xóa trên dòng Admin dùng được và xóa luôn Admin | Lỗi SUT (mức giao diện) | #12 |
| TC-FR19-05, TC-FR19-06 | Token role `user` gọi GET/DELETE admin: 200, trả danh sách / xóa được | Lỗi SUT | #13 |
| TC-FR19-14 | Token role `user` đặt vào Admin FE: vào được phân hệ Admin và thấy danh sách | Lỗi SUT (mức giao diện) | #13 |
| TC-FR19-10 | Xóa ID 999999: 200 `User deleted` | Lỗi SUT (baseline) | #15 |
| TC-FR19-11 | Lỗi DB khi đọc users: trang trắng, không có thông báo | Lỗi SUT (baseline) | #14 |
| TC-FR19-12 | DB từ chối xóa: user còn nguyên nhưng không có thông báo lỗi | Lỗi SUT (baseline) | #15 |

Không có bug mới: hai case HW04 fail (TC-FR19-14, 15) là biểu hiện ở giao diện của Issue #12 và #13 đã có.

## 3. Điểm còn yếu, chưa sửa

- **~~`networkidle` ở TC-FR19-11~~:** đã thay bằng neo vào response danh sách user và chờ trang phản ứng (xem mục 4, dòng 1).
- **Nhãn tiếng Anh:** chỉ dò danh sách nhãn đã biết trong JSON; nhãn tiếng Anh mới sẽ không bị phát hiện.
- **Tab order:** chỉ kiểm tra trong bảng người dùng, không toàn trang.
- **Lỗi DB thật:** đổi tên bảng và trigger tác động trực tiếp lên `backend/database.sqlite`; nếu lượt chạy bị ngắt giữa chừng, cần khởi động lại backend để seed lại.
- **`summarize.mjs` chỉ so kết luận cấp case.** Cả hai lỗi của FR-19 nằm ở assertion con và phải phát hiện bằng cách đọc lý do fail so với cột Actual Output của HW02. Đã ghi bước này vào `SKILL.md`.

## 4. Sinh viên tự review (điền thêm)

| # | Phát hiện | Đã sửa? | Ghi chú |
|---|---|---|---|
| 1 | TC-FR19-11 dùng `networkidle` (500 ms không có request), không gắn với sự kiện nào của test. | Có (77afc4d) | Neo vào response của request danh sách user (gửi từ `useEffect` nên khung Admin chắc chắn đã render), rồi `expect.poll` đến khi trang phản ứng (thông báo lỗi, alert, dialog hoặc khung Admin biến mất), thời gian chờ `loadFailureSettleMs` trong JSON. Kết quả không đổi: trang trắng, không có thông báo lỗi. |
| 2 | TC-FR19-14: chờ request danh sách sau khi bấm tab với `.catch(() => null)`. App gọi API này lúc tải trang nên lời chờ thường hết 3 s rồi trả null, test đếm dòng khi bảng có thể chưa render (có thể pass sai "0 dòng"). | Có (77afc4d) | Ghi response từ trước khi mở trang; khung Admin hiện thì bắt buộc có response, bảng phải render đủ số dòng của response rồi mới kiểm tra FR-12. Nếu API từ chối thì khung Admin phải biến mất. |
| 3 | Tab order chỉ kiểm tra trong bảng, không toàn trang. | Không | Giữ nguyên có chủ đích: thiết kế (mục giới hạn) và kết quả HW02 của TC-FR19-01 chấm "Tab order theo bảng". Mở rộng ra toàn trang là đổi oracle so với HW02, nên chỉ ghi lại là giới hạn. |
