# API 3 — Bước 8: Audit + Extend

> Hướng dẫn: `.claude/skills/api-testing/references/audit-guide.md`. Kết quả chạy lần 1: `09-run1.md`, `reports/newman/API3_run1.html`.
> Bản AI gốc: `cases.ai-original.json` (không sửa). Sửa trên `cases.json`: điền `audit.verdict` / `reason` / `fix` cho từng case, case thêm dùng `source: "Student"` + `missed_reason`.

Nguồn đối chiếu: `API3_run1.html` / `API3_run1.json` / `API3_run1_cli.txt` (339 request, 908 assertion, **138 assertion fail**, không có lỗi request) và source SUT `eshop-sut/backend/server.js`:
- `GET /api/admin/users` (dòng 494–502) và `DELETE /api/admin/users/:id` (dòng 504–508).
- `authenticateToken` (dòng 100–110), `GET/PUT /api/users/me` (dòng 112–135), `POST /api/register` (dòng 20–30).

## 1. Tổng hợp

| Nhãn | Số case AI | Tỉ lệ |
|---|---:|---:|
| VALID | 47 | 88,7 % |
| INCOMPLETE | 6 | 11,3 % |
| INVALID | 0 | 0 % |
| **Tổng case AI** | **53** | 100 % |
| Case Student (Extend) | 5 | ≥ 5 |

Nhận xét chung về lỗi của AI:

- **Oracle bám spec tốt** ("tất cả API Admin yêu cầu token và quyền Admin", spec §6). Phần lớn fail là bug thật. Hai route admin chỉ có `authenticateToken` (kiểm chữ ký JWT), **không kiểm `role`**, và `DELETE` luôn trả `200 {"message":"User deleted"}` bất kể có xóa được gì. Các bug lộ ra:
  - **BUG-A Thiếu kiểm quyền admin**: user thường xem được toàn bộ danh sách user (TC04, TC37), xóa được user khác (TC09, TC26) và tự xóa mình (TC36).
  - **BUG-B Admin tự xóa được chính mình**: tài khoản `admin@eshop.com` biến mất, không đăng nhập lại được (TC10).
  - **BUG-C `DELETE` id không tồn tại / sai định dạng vẫn 200**: 999999, 0, -1, `abc`, `1.5`, `22abc`, `01`, id cực lớn, xóa lần 2, `0 OR 1=1` (TC11–TC15, TC17, TC18, TC21, TC40–TC42, TC46, TC52).
  - **BUG-D Token của user đã bị xóa vẫn hợp lệ** (TC22): `/api/users/me` trả 200 body rỗng, `/api/cart` trả 200. Kể cả token admin sau khi admin bị xóa (TC10) vẫn gọi `DELETE` được ở TC15, TC40, TC42.
  - **BUG-E Leo quyền qua `PUT /api/users/me` kèm `role: "admin"`** (TC38, `server.js:124–127`).
  - **Lệch quy ước 401/403**: token sai/giả/`alg:none`/payload bị sửa trả 403 thay vì 401 (TC03, TC08, TC31–TC35). Request vẫn bị chặn.
  - **Route không có trong spec trả 404 HTML mặc định của Express** (TC44, TC45; không gây hại nhưng không phải JSON).
- **Lỗi lớn nhất của AI: schema `UserList` quá chặt.** Schema có điều kiện `not: anyOf [required password / reset_token / login_attempts / locked_until]`. Spec không nói `login_attempts`, `locked_until` là dữ liệu cấm hiển thị với admin (thông tin khóa tài khoản là hợp lý trong trang quản trị). SUT trả hai trường này cho mọi user, nên **mọi lần admin đọc danh sách đều fail `schema UserList`**: 82/138 assertion fail (≈ 59 %; thêm 2 assertion `not_exists` của TC39 là 84), đều là fail giả. Ảnh hưởng thật nằm ở TC01 (case định nghĩa contract) và TC39. Các case khác chỉ bị "nhiễu" ở bước snapshot nên vẫn giữ VALID.
- **Thứ tự chạy `run_last` sai:** TC10 (admin tự xóa) chạy **trước** TC15, TC40, TC42 trong nhóm `run_last`. Khi đó admin id 1 đã mất, nên TC15 ("không xóa nhầm admin id 1") và TC42 ("`/01` không vượt kiểm tra chính mình") không còn kiểm được mục tiêu của chúng.
- **Oracle trộn hai mục tiêu:** TC37 (đăng ký kèm role admin) fail vì BUG-A chứ không phải vì leo quyền. Role trong token vẫn là `user`, `register` bỏ qua field `role`. TC48 so trường `phone` mà danh sách admin không SELECT.
- **Điểm tốt:** mọi case xóa đều dùng user nạn nhân riêng (`v_d01`, `v_st03`…); case lặp TC50, TC51, TC53 có assertion ở mọi lần lặp; có kiểm tra hậu điều kiện (đăng nhập lại, đọc lại danh sách) sau mỗi thao tác ghi.

## 2. Bảng audit từng case AI

Nhãn: **VALID** / **INVALID** / **INCOMPLETE** (tiêu chí ở audit-guide §1).

| ID | Case | Tech | Type | Nhãn | Lý do | Bản sửa |
|---|---|---|---|---|---|---|
| API3-TC01 | [G01] Admin xem danh sách: đủ user, không lộ mật khẩu | EP | Spec | INCOMPLETE | 11/12 pass: đủ user, không có `password`/`reset_token`. Fail duy nhất là `schema UserList` vì schema cấm `login_attempts`, `locked_until`, điều spec không yêu cầu → fail giả, và đây là case định nghĩa contract cho toàn bộ API. | Sửa schema `UserList` trong `model.json`: bỏ `login_attempts`, `locked_until` khỏi khối `not`, chỉ cấm `password`, `reset_token`. Nếu muốn ghi nhận việc lộ thông tin khóa thì đặt thành WARNING riêng. |
| API3-TC02 | [G02] GET không token | EP | Spec | VALID | Pass: 401. | — |
| API3-TC03 | [G03] GET token rác | EP | Spec | VALID | Bị chặn nhưng 403 ≠ 401 (lệch RFC 6750). | (Tuỳ chọn) `status in [401, 403]` + ghi deviation. |
| API3-TC04 | [G04] User thường không xem được danh sách | EP | Spec | VALID | Fail đúng: token user nhận 200 + toàn bộ danh sách (BUG-A). | — |
| API3-TC05 | [G05] Tham số query lạ bị bỏ qua | EP | Exploratory | VALID | Kết quả giống snapshot (pass); chỉ fail schema giả. | — |
| API3-TC06 | [D01] Admin xóa user khác | EP | Spec | VALID | Ý chính pass: 200, nạn nhân không đăng nhập được. Newman FAIL chỉ vì schema giả. | — |
| API3-TC07 | [D02] Xóa không token bị từ chối | EP | Spec | VALID | Ý chính pass: 401, danh sách không đổi. Newman FAIL chỉ vì schema giả. | — |
| API3-TC08 | [D03] Xóa với token rác bị từ chối | EP | Spec | VALID | Bị chặn (403), danh sách không đổi; chỉ lệch 401/403. | Như TC03. |
| API3-TC09 | [D04] User thường không xóa được user khác | EP | Spec | VALID | Fail đúng: user thường xóa được nạn nhân id 7 (BUG-A). | — |
| API3-TC10 | [D05] Admin không được xóa chính mình | EP | Spec | VALID | Fail đúng: `DELETE /1` → 200, admin mất khỏi danh sách và không đăng nhập lại được (BUG-B). | Giữ `run_last` nhưng phải là case **cuối cùng** (sau TC15, TC40, TC42); hoặc dùng một admin phụ tạo riêng. |
| API3-TC11 | [D06] id không tồn tại | EP | Baseline | VALID | Fail đúng: 999999 → 200 (BUG-C). | — |
| API3-TC12 | [D07] id = 0 | EP | Baseline | VALID | Fail đúng (BUG-C). | — |
| API3-TC13 | [D08] id âm | EP | Baseline | VALID | Fail đúng (BUG-C). | — |
| API3-TC14 | [D09] id không phải số | EP | Baseline | VALID | Fail đúng: `abc` → 200 (BUG-C). | — |
| API3-TC15 | [D10] id thập phân không xóa nhầm admin id 1 | EP | Baseline | INCOMPLETE | Chạy sau TC10 nên admin id 1 đã bị xóa từ trước; snapshot không còn admin → không kiểm được mục tiêu "không xóa nhầm admin". Chỉ còn kiểm được 200 ≠ 400/404 (BUG-C). | Chạy trước TC10 (bỏ `run_last` hoặc xếp TC10 cuối); thêm assert "danh sách có `admin@eshop.com`" sau bước xóa. |
| API3-TC16 | [B01] id = max (UB): user vừa đăng ký | BVA | Spec | VALID | Ý chính pass: xóa được user id 27 vừa tạo. Newman FAIL chỉ vì schema giả. | — |
| API3-TC17 | [B02] id = max + 1 (UB+1) | BVA | Baseline | VALID | Fail đúng: max+1 = 27 (đã xóa) → 200 thay vì 404 (BUG-C). | — |
| API3-TC18 | [B03] id cực lớn 99999999999999999999 (9*) | BVA | Baseline | VALID | Fail đúng (BUG-C). | — |
| API3-TC19 | [ST01] Đăng ký → xuất hiện đúng một lần trong danh sách | STATE | Spec | VALID | Pass phần xuất hiện đúng 1 lần; chỉ fail schema giả. | — |
| API3-TC20 | [ST02] Vòng đời U0 → U1 → U2: danh sách quay về như cũ | STATE | Spec | VALID | Pass (danh sách quay về snapshot); chỉ fail schema giả. | — |
| API3-TC21 | [ST03] Xóa hai lần: lần 2 trả 404 | STATE | Baseline | VALID | Fail đúng: lần 2 vẫn 200 (BUG-C). | — |
| API3-TC22 | [ST04] Token của user đã bị xóa mất hiệu lực | STATE | Spec | VALID | Fail đúng: `/api/users/me` 200 body rỗng, `/api/cart` 200 (BUG-D). | — |
| API3-TC23 | [ST05] User đã bị xóa không đăng nhập lại được | STATE | Spec | VALID | Pass: 401. | — |
| API3-TC24 | [ST06] Đăng ký lại cùng email sau khi bị xóa | STATE | Exploratory | VALID | Ý chính pass: đăng ký lại và đăng nhập được, id mới 30. Newman FAIL chỉ vì schema giả. | — |
| API3-TC25 | [ST07] Xóa user A không ảnh hưởng user B | STATE | Spec | VALID | Ý chính pass: B vẫn đăng nhập và đọc `/me`. Newman FAIL chỉ vì schema giả. | — |
| API3-TC26 | [ST08] Xóa bị từ chối giữ nguyên tài khoản | STATE | Spec | VALID | Fail đúng: buyer xóa được nạn nhân (BUG-A) → nạn nhân không đăng nhập được nữa. | — |
| API3-TC27 | [ST09] Xóa user đã có đơn hàng | STATE | Exploratory | VALID | Ý chính pass (Newman FAIL chỉ vì schema giả); ghi nhận đơn hàng mồ côi (`user_name: null`) sau khi xóa user. | (Tuỳ chọn) chốt oracle: hoặc từ chối xóa user có đơn (409), hoặc đơn vẫn giữ thông tin người mua. |
| API3-TC28 | [ST10] GET lặp không đổi danh sách | STATE | Baseline | VALID | So snapshot pass; chỉ fail schema giả. | — |
| API3-TC29 | [SC01] GET với header 'Bearer' rỗng | SEC | Spec | VALID | Pass: 401. | — |
| API3-TC30 | [SC02] DELETE với header 'Bearer' rỗng bị từ chối | SEC | Spec | VALID | Ý chính pass: 401, danh sách không đổi. Newman FAIL chỉ vì schema giả. | — |
| API3-TC31 | [SC04] DELETE với JWT admin ký sai khóa bị từ chối | SEC | Spec | VALID | Bị chặn (403), nạn nhân còn; chỉ lệch 401/403. | Như TC03. |
| API3-TC32 | [SC06] DELETE với JWT alg none role admin bị từ chối | SEC | Spec | VALID | Bị chặn (403); lệch 401/403. | Như TC03. |
| API3-TC33 | [SC03] GET với JWT admin ký sai khóa | SEC | Spec | VALID | Bị chặn (403); lệch 401/403. | Như TC03. |
| API3-TC34 | [SC05] GET với JWT alg none role admin | SEC | Spec | VALID | Bị chặn (403); lệch 401/403. | Như TC03. |
| API3-TC35 | [SC07] Token user thật bị sửa role admin, giữ chữ ký cũ | SEC | Spec | VALID | Bị chặn (chữ ký không khớp → 403); lệch 401/403. | Như TC03. |
| API3-TC36 | [SC08] User thường tự xóa mình qua API admin bị từ chối | SEC | Spec | VALID | Fail đúng: 200, tài khoản mất (BUG-A). | — |
| API3-TC37 | [SC09] Đăng ký kèm role admin không leo quyền | SEC | Spec | INCOMPLETE | Mục tiêu "không leo quyền" thực ra **đạt** (`register` bỏ qua `role`, token trả về có `role: "user"`). Case fail vì bước GET danh sách bằng token user trả 200, tức là BUG-A, không phải leo quyền → trộn hai mục tiêu, kết luận sai nguyên nhân. | Oracle chính: `role` trong response login / `GET /api/users/me` = `"user"` và phần tử trong danh sách admin có `role: "user"`. Việc user xem được danh sách để cho TC04. |
| API3-TC38 | [SC10] Cập nhật hồ sơ kèm role admin không leo quyền | SEC | Spec | VALID | Fail đúng: `PUT /users/me {"role":"admin"}` → token mới có `role: admin`, danh sách ghi `admin` (BUG-E). | — |
| API3-TC39 | [SC11] Danh sách không lộ mật khẩu, hash, OTP | SEC | Spec | INCOMPLETE | Phần chính pass: không có `password`, `reset_token` dù vừa tạo OTP. Fail ở `not_exists login_attempts/locked_until`, hai trường không phải mật khẩu/hash/OTP và spec không cấm → fail giả. Case cũng không kiểm `/api/users/me`, nơi thật sự lộ mật khẩu plaintext (xem TC54). | Bỏ hai assertion `login_attempts`, `locked_until`; giữ các assert `body_not_contains "Admin3pass!"` (mật khẩu của nạn nhân `v_sc11`) và `"$2"` đã có sẵn (đều pass). |
| API3-TC40 | [SC12] SQLi qua :id không xóa hàng loạt | SEC | Spec | VALID | Không xóa hàng loạt (danh sách giống snapshot, `db.run` dùng tham số `?`); status 200 sai (BUG-C). | Xếp chạy trước TC10. |
| API3-TC41 | [SC13] id có ký tự thừa không bị ép thành id nạn nhân | SEC | Baseline | VALID | `22abc` không xóa id 22 (snapshot pass); status 200 sai (BUG-C). | — |
| API3-TC42 | [SC14] Xóa /01 không vượt qua kiểm tra chính mình | SEC | Spec | INCOMPLETE | Chạy sau TC10, admin id 1 đã bị xóa nên "có `admin@eshop.com`" và "admin đăng nhập" fail **do TC10**, không phải do `/01`. Kết quả không kết luận được. | Chạy trước TC10; hoặc tạo admin phụ và thử `DELETE /0<id>` bằng chính token của admin phụ. |
| API3-TC43 | [SC15] Tên chứa HTML được trả nguyên văn trong JSON | SEC | Spec | VALID | Pass: tên `<img onerror>` trả nguyên văn trong JSON; chỉ fail schema giả. | — |
| API3-TC44 | [SC16] PUT /api/admin/users/:id (không có trong spec) không đổi role | SEC | Exploratory | VALID | Ý chính pass: 404, role không đổi. Newman FAIL chỉ vì schema giả. | (Tuỳ chọn) thêm assert body lỗi là JSON. |
| API3-TC45 | [SC17] POST /api/admin/users (không có trong spec) không tạo user | SEC | Exploratory | VALID | Ý chính pass: 404, danh sách không đổi. Newman FAIL chỉ vì schema giả. | Như TC44. |
| API3-TC46 | [SC18] Lỗi id không lộ thông tin nội bộ | SEC | Baseline | VALID | Không lộ stack/SQL (pass); status 200 sai (BUG-C). | — |
| API3-TC47 | [SH01] id và email không trùng trong danh sách | SCHEMA | Spec | VALID | Pass phần không trùng; chỉ fail schema giả. | — |
| API3-TC48 | [SH02] Danh sách admin nhất quán với /api/users/me | SCHEMA | Spec | INCOMPLETE | So cả `phone`, nhưng `GET /api/admin/users` không SELECT `phone` (`server.js:496`) và spec không quy định trường của danh sách → fail giả. Các trường chung (name, email, role, shipping_address) đều khớp. | Chỉ so các trường có ở cả hai response (giao của hai tập key). |
| API3-TC49 | [SH03] Response của DELETE thành công đúng contract | SCHEMA | Baseline | VALID | Pass. | — |
| API3-TC50 | [N01] GET danh sách lặp 20 lần | NFR | Baseline | VALID | Có assertion ở cả 20 lần; status/thời gian pass, chỉ fail schema giả. | — |
| API3-TC51 | [N02] Burst 100 GET | NFR | Exploratory | VALID | Pass 100/100. | — |
| API3-TC52 | [N03] Server vẫn xóa đúng sau chuỗi request lỗi | NFR | Baseline | VALID | Server vẫn xóa đúng sau chuỗi lỗi (pass); status 200 cho id sai là BUG-C. | — |
| API3-TC53 | [N04] Danh sách sau 30 lần đăng ký: không phân trang vẫn nhanh | NFR | Exploratory | VALID | Ý chính pass: thời gian < ngưỡng, tham số `limit/page` bị bỏ qua. Newman FAIL chỉ vì schema giả. | — |

## 3. Extend — case AI bỏ sót (≥ 5, `source: "Student"`)

`missed_reason` thuộc một trong ba nhóm: **Prompt quality** · **Model limitation** · **API characteristics**.

| ID | Case | Tech | Type | Request / các bước | Expected | Nhóm lý do | Vì sao AI bỏ sót |
|---|---|---|---|---|---|---|---|
| API3-TC54 | `GET /api/users/me` không trả mật khẩu | SEC | Spec | 1) Đăng ký user mới (`password: "Api3pass!"`), đăng nhập. 2) `GET /api/users/me`. | Response không có field `password`, `reset_token` và không chứa chuỗi `Api3pass!`. Kết quả lần chạy 1 (TC22, TC25, TC48) đã cho thấy SUT trả `"password":"Api3pass!"` plaintext (`SELECT *`, `server.js:113`). | Prompt quality | Prompt API 3 chỉ nhắm `/api/admin/users`; AI dùng `/users/me` như bước phụ để đọc trạng thái nên không đặt oracle bảo mật cho response của nó, dù response đó đi qua chính bộ test. |
| API3-TC55 | Admin đã bị xóa thì token admin cũ không còn quyền quản trị | STATE | Spec | 1) Admin tạo admin phụ (đăng ký + `PUT /users/me` role admin, hoặc seed). 2) Admin phụ đăng nhập, giữ token T. 3) Admin chính xóa admin phụ. 4) Dùng T gọi `GET /api/admin/users` và `DELETE /api/admin/users/<nạn nhân>`. | Bước 4 trả 401/403, nạn nhân còn. Lần chạy 1: sau TC10 xóa admin id 1, token admin cũ vẫn gọi `DELETE` 200 ở TC15, TC40, TC42 → token admin không bị thu hồi. | Model limitation | AI có kiểm token của user bị xóa (TC22) nhưng chỉ trên endpoint user (`/me`, `/cart`); không suy rộng sang token **có quyền admin**, trường hợp nguy hiểm nhất. |
| API3-TC56 | Đăng ký trùng email (khi user cũ vẫn còn) | EP | Spec | 1) Đăng ký email E. 2) Đăng ký lại đúng email E, mật khẩu khác. 3) Admin `GET /api/admin/users`. | Bước 2 trả 409/400; danh sách chỉ có 1 user email E. Theo source: bảng `users` không có `UNIQUE(email)` và `register` không kiểm → tạo 2 user cùng email, đăng nhập chỉ lấy bản đầu tiên. | Prompt quality | TC24 chỉ đăng ký lại **sau khi xóa**; TC47 kiểm email không trùng nhưng không chủ động tạo trùng. Prompt không yêu cầu phủ ràng buộc duy nhất của dữ liệu xuất hiện trong danh sách. |
| API3-TC57 | Chiếm tài khoản qua OTP yếu của `forgot-password` | SEC | Spec (SEC-07) | 1) Đăng ký nạn nhân V. 2) Kẻ tấn công (không token) `POST /api/forgot-password {"email": V}`. 3) `POST /api/reset-password` với `resetToken` lấy từ response bước 2 và mật khẩu mới. 4) Đăng nhập V bằng mật khẩu mới. | Bước 2: `resetToken` có **≥ 6 chữ số** (SEC-07). Spec §1.3 mô tả response trả `resetToken` (`"123456"`), nên việc OTP nằm trong response và bước 3–4 thành công là đúng spec — ghi nhận là rủi ro chiếm tài khoản (Exploratory, OWASP-API2), không phải vi phạm spec. Lần chạy 1 (TC39 bước 1): `"resetToken":"4910"` — chỉ 4 chữ số. | API characteristics | AI chỉ dùng `forgot-password` để tạo dữ liệu OTP rồi kiểm danh sách admin không lộ OTP (TC39), không nhận ra chính response của endpoint phụ đã lộ OTP. |
| API3-TC58 | Khóa tài khoản sai ngưỡng: `login_attempts` tăng 2 mỗi lần sai | STATE | Spec | 1) Đăng ký user U. 2) Đăng nhập sai mật khẩu 2 lần. 3) Admin `GET /api/admin/users` xem `login_attempts`, `locked_until` của U. 4) Đăng nhập **đúng** mật khẩu. | Theo FR-02 (mỗi lần sai +1, khóa khi ≥ 3 lần): bước 3 `login_attempts = 2`, `locked_until = null`; bước 4 `200`. Theo source `newAttempts = user.login_attempts + 2` (`server.js:54`): sau 2 lần sai `login_attempts = 4`, `locked_until` ≈ +3 phút (180000 ms, trong khi FR-02 quy định 30 giây) → bước 4 trả `403`. Đọc danh sách **trước** lần đăng nhập đúng vì đăng nhập thành công reset bộ đếm về 0 (`server.js:48`). | API characteristics | Lỗi off-by-one nằm trong logic đăng nhập, chỉ quan sát được qua hai trường `login_attempts`/`locked_until` của danh sách admin. AI lại coi hai trường này là "không được lộ" thay vì dùng chúng làm oracle trạng thái. |

## 4. Độ phủ sau audit

Chạy lại sau khi điền xong:

```
python .claude/skills/api-testing/scripts/coverage_check.py hw06/ai-draft/api3-admin-users/cases.json --model hw06/ai-draft/api3-admin-users/model.json
```

> Đã chạy sau khi chép audit vào `cases.json` (58 case: 53 AI + 5 Student).

- ERROR: **0**
- WARNING còn lại + giải thích: **13** (bản AI có 12; WARNING "0 case Student" đã hết, thêm 2 WARNING cho TC55, TC58):
  - `query (GET)` chỉ có lớp Valid — spec không có tham số query (Q8), mọi query bị bỏ qua.
  - TC19–TC25, TC27, TC28, **TC55**, **TC58** dùng chung profile `admin` — API 3 là API của admin nên mọi thao tác đọc/xóa phải dùng token admin; dữ liệu bị ghi luôn là user riêng của case (`v_*`, `x55a`, `x55v`, `x58`), so snapshot chỉ trong một case.
  - TC26 dùng chung profile `buyer` — `buyer` chỉ là người tấn công, không có dữ liệu của `buyer` bị đọc/ghi.
- Build thử: 58 case, 306 request + Setup (30 auth profile), 0 lỗi cú pháp JS. Folder `99 Run last` theo thứ tự TC15 → TC40 → TC42 → **TC10**.
- Dự kiến ban đầu: đủ 6 kỹ thuật (EP, BVA, STATE, SEC, SCHEMA, NFR). TC54, TC57 bù SEC cho endpoint phụ; TC55 bù STATE token admin bị thu hồi; TC56 bù EP ràng buộc email duy nhất; TC58 bù STATE khóa tài khoản.

## 5. Chạy lại

Build bỏ case đã gắn INVALID: thêm cờ `--exclude-invalid` cho `build_collection.py`. Gọi lặp cần kiểm mọi lần: đặt `"assert_each": true` trong `request`. Case có thể làm sập server: `"run_last": true`. Case cần bước tay (ví dụ khởi động lại server): `"manual": true` — giữ trong Excel, không build.

Kế hoạch chạy lại:

1. Không có case INVALID; `--exclude-invalid` không loại case nào.
2. **Sửa schema `UserList`** (bỏ `login_attempts`, `locked_until` khỏi khối `not`). Bước này xóa 82 assertion fail giả `schema UserList` (cộng 2 assertion `not_exists` của TC39 khi sửa TC39) ở mọi bước admin đọc danh sách.
3. **Sắp lại thứ tự `run_last`:** TC15, TC40, TC42 chạy trước; **TC10 là case cuối cùng của collection** (nó xóa admin id 1). Khởi động lại server sau mỗi lần chạy để `database.js` seed lại admin.
4. Sửa 6 case INCOMPLETE theo cột "Bản sửa" (TC01, TC15, TC37, TC39, TC42, TC48).
5. Thống nhất 401/403 cho TC03, TC08, TC31–TC35 (ghi deviation hoặc nới `status in [401, 403]`).
6. TC55 cần tạo admin phụ (có thể bằng BUG-E `PUT /users/me` role admin). Nếu không muốn dựa vào bug thì đánh dấu `"manual": true` và seed admin phụ bằng tay.
7. Kỳ vọng sau khi chạy lại: chỉ còn fail ở bug thật BUG-A…BUG-E và ở các case Extend TC54–TC58.
