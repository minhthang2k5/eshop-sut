# API 3 — Bước 8: Audit + Extend

> Khung trống — **sinh viên tự điền** nhãn, lý do, bản sửa và case bổ sung. AI không đề xuất nhãn.
> Hướng dẫn: `.claude/skills/api-testing/references/audit-guide.md`. Kết quả chạy lần 1: `09-run1.md`, `reports/newman/API3_run1.html`.
> Bản AI gốc: `cases.ai-original.json` (không sửa). Sửa trên `cases.json`: điền `audit.verdict` / `reason` / `fix` cho từng case, case thêm dùng `source: "Student"` + `missed_reason`.

## 1. Tổng hợp

| Nhãn | Số case AI | Tỉ lệ |
|---|---:|---:|
| VALID |  |  |
| INCOMPLETE |  |  |
| INVALID |  |  |
| **Tổng case AI** | **53** | |
| Case Student (Extend) |  | ≥ 5 |

Nhận xét chung về lỗi của AI:

-

## 2. Bảng audit từng case AI

Nhãn: **VALID** / **INVALID** / **INCOMPLETE** (tiêu chí ở audit-guide §1).

| ID | Case | Tech | Type | Nhãn | Lý do | Bản sửa |
|---|---|---|---|---|---|---|
| API3-TC01 | [G01] Admin xem danh sách: đủ user, không lộ mật khẩu | EP | Spec |  |  |  |
| API3-TC02 | [G02] GET không token | EP | Spec |  |  |  |
| API3-TC03 | [G03] GET token rác | EP | Spec |  |  |  |
| API3-TC04 | [G04] User thường không xem được danh sách | EP | Spec |  |  |  |
| API3-TC05 | [G05] Tham số query lạ bị bỏ qua | EP | Exploratory |  |  |  |
| API3-TC06 | [D01] Admin xóa user khác | EP | Spec |  |  |  |
| API3-TC07 | [D02] Xóa không token bị từ chối | EP | Spec |  |  |  |
| API3-TC08 | [D03] Xóa với token rác bị từ chối | EP | Spec |  |  |  |
| API3-TC09 | [D04] User thường không xóa được user khác | EP | Spec |  |  |  |
| API3-TC10 | [D05] Admin không được xóa chính mình | EP | Spec |  |  |  |
| API3-TC11 | [D06] id không tồn tại | EP | Baseline |  |  |  |
| API3-TC12 | [D07] id = 0 | EP | Baseline |  |  |  |
| API3-TC13 | [D08] id âm | EP | Baseline |  |  |  |
| API3-TC14 | [D09] id không phải số | EP | Baseline |  |  |  |
| API3-TC15 | [D10] id thập phân không xóa nhầm admin id 1 | EP | Baseline |  |  |  |
| API3-TC16 | [B01] id = max (UB): user vừa đăng ký | BVA | Spec |  |  |  |
| API3-TC17 | [B02] id = max + 1 (UB+1) | BVA | Baseline |  |  |  |
| API3-TC18 | [B03] id cực lớn 99999999999999999999 (9*) | BVA | Baseline |  |  |  |
| API3-TC19 | [ST01] Đăng ký → xuất hiện đúng một lần trong danh sách | STATE | Spec |  |  |  |
| API3-TC20 | [ST02] Vòng đời U0 → U1 → U2: danh sách quay về như cũ | STATE | Spec |  |  |  |
| API3-TC21 | [ST03] Xóa hai lần: lần 2 trả 404 | STATE | Baseline |  |  |  |
| API3-TC22 | [ST04] Token của user đã bị xóa mất hiệu lực | STATE | Spec |  |  |  |
| API3-TC23 | [ST05] User đã bị xóa không đăng nhập lại được | STATE | Spec |  |  |  |
| API3-TC24 | [ST06] Đăng ký lại cùng email sau khi bị xóa | STATE | Exploratory |  |  |  |
| API3-TC25 | [ST07] Xóa user A không ảnh hưởng user B | STATE | Spec |  |  |  |
| API3-TC26 | [ST08] Xóa bị từ chối giữ nguyên tài khoản | STATE | Spec |  |  |  |
| API3-TC27 | [ST09] Xóa user đã có đơn hàng | STATE | Exploratory |  |  |  |
| API3-TC28 | [ST10] GET lặp không đổi danh sách | STATE | Baseline |  |  |  |
| API3-TC29 | [SC01] GET với header 'Bearer' rỗng | SEC | Spec |  |  |  |
| API3-TC30 | [SC02] DELETE với header 'Bearer' rỗng bị từ chối | SEC | Spec |  |  |  |
| API3-TC31 | [SC04] DELETE với JWT admin ký sai khóa bị từ chối | SEC | Spec |  |  |  |
| API3-TC32 | [SC06] DELETE với JWT alg none role admin bị từ chối | SEC | Spec |  |  |  |
| API3-TC33 | [SC03] GET với JWT admin ký sai khóa | SEC | Spec |  |  |  |
| API3-TC34 | [SC05] GET với JWT alg none role admin | SEC | Spec |  |  |  |
| API3-TC35 | [SC07] Token user thật bị sửa role admin, giữ chữ ký cũ | SEC | Spec |  |  |  |
| API3-TC36 | [SC08] User thường tự xóa mình qua API admin bị từ chối | SEC | Spec |  |  |  |
| API3-TC37 | [SC09] Đăng ký kèm role admin không leo quyền | SEC | Spec |  |  |  |
| API3-TC38 | [SC10] Cập nhật hồ sơ kèm role admin không leo quyền | SEC | Spec |  |  |  |
| API3-TC39 | [SC11] Danh sách không lộ mật khẩu, hash, OTP | SEC | Spec |  |  |  |
| API3-TC40 | [SC12] SQLi qua :id không xóa hàng loạt | SEC | Spec |  |  |  |
| API3-TC41 | [SC13] id có ký tự thừa không bị ép thành id nạn nhân | SEC | Baseline |  |  |  |
| API3-TC42 | [SC14] Xóa /01 không vượt qua kiểm tra chính mình | SEC | Spec |  |  |  |
| API3-TC43 | [SC15] Tên chứa HTML được trả nguyên văn trong JSON | SEC | Spec |  |  |  |
| API3-TC44 | [SC16] PUT /api/admin/users/:id (không có trong spec) không đổi role | SEC | Exploratory |  |  |  |
| API3-TC45 | [SC17] POST /api/admin/users (không có trong spec) không tạo user | SEC | Exploratory |  |  |  |
| API3-TC46 | [SC18] Lỗi id không lộ thông tin nội bộ | SEC | Baseline |  |  |  |
| API3-TC47 | [SH01] id và email không trùng trong danh sách | SCHEMA | Spec |  |  |  |
| API3-TC48 | [SH02] Danh sách admin nhất quán với /api/users/me | SCHEMA | Spec |  |  |  |
| API3-TC49 | [SH03] Response của DELETE thành công đúng contract | SCHEMA | Baseline |  |  |  |
| API3-TC50 | [N01] GET danh sách lặp 20 lần | NFR | Baseline |  |  |  |
| API3-TC51 | [N02] Burst 100 GET | NFR | Exploratory |  |  |  |
| API3-TC52 | [N03] Server vẫn xóa đúng sau chuỗi request lỗi | NFR | Baseline |  |  |  |
| API3-TC53 | [N04] Danh sách sau 30 lần đăng ký: không phân trang vẫn nhanh | NFR | Exploratory |  |  |  |

## 3. Extend — case AI bỏ sót (≥ 5, `source: "Student"`)

`missed_reason` thuộc một trong ba nhóm: **Prompt quality** · **Model limitation** · **API characteristics**.

| ID | Case | Tech | Type | Request / các bước | Expected | Nhóm lý do | Vì sao AI bỏ sót |
|---|---|---|---|---|---|---|---|
| API3-TC54 |  |  |  |  |  |  |  |
| API3-TC55 |  |  |  |  |  |  |  |
| API3-TC56 |  |  |  |  |  |  |  |
| API3-TC57 |  |  |  |  |  |  |  |
| API3-TC58 |  |  |  |  |  |  |  |

## 4. Độ phủ sau audit

Chạy lại sau khi điền xong:

```
python .claude/skills/api-testing/scripts/coverage_check.py hw06/ai-draft/api3-admin-users/cases.json --model hw06/ai-draft/api3-admin-users/model.json
```

- ERROR:
- WARNING còn lại + giải thích:

## 5. Chạy lại

Build bỏ case đã gắn INVALID: thêm cờ `--exclude-invalid` cho `build_collection.py`. Gọi lặp cần kiểm mọi lần: đặt `"assert_each": true` trong `request`. Case có thể làm sập server: `"run_last": true`. Case cần bước tay (ví dụ khởi động lại server): `"manual": true` — giữ trong Excel, không build.
