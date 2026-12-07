# API 2 — Bước 8: Audit + Extend

> Khung trống — **sinh viên tự điền** nhãn, lý do, bản sửa và case bổ sung. AI không đề xuất nhãn.
> Hướng dẫn: `.claude/skills/api-testing/references/audit-guide.md`. Kết quả chạy lần 1: `09-run1.md`, `reports/newman/API2_run1.html`.
> Bản AI gốc: `cases.ai-original.json` (không sửa). Sửa trên `cases.json`: điền `audit.verdict` / `reason` / `fix` cho từng case, case thêm dùng `source: "Student"` + `missed_reason`.

## 1. Tổng hợp

| Nhãn | Số case AI | Tỉ lệ |
|---|---:|---:|
| VALID |  |  |
| INCOMPLETE |  |  |
| INVALID |  |  |
| **Tổng case AI** | **79** | |
| Case Student (Extend) |  | ≥ 5 |

Nhận xét chung về lỗi của AI:

-

## 2. Bảng audit từng case AI

Nhãn: **VALID** / **INVALID** / **INCOMPLETE** (tiêu chí ở audit-guide §1).

| ID | Case | Tech | Type | Nhãn | Lý do | Bản sửa |
|---|---|---|---|---|---|---|
| API2-TC01 | [P01] Thêm sản phẩm hợp lệ → giỏ có dòng đúng quantity và giá thật | EP | Spec |  |  |  |
| API2-TC02 | [P02] POST không token | EP | Spec |  |  |  |
| API2-TC03 | [P03] POST token rác | EP | Spec |  |  |  |
| API2-TC04 | [P04] Body không phải JSON | EP | Baseline |  |  |  |
| API2-TC05 | [P05] Body rỗng {} | EP | Baseline |  |  |  |
| API2-TC06 | [P06] Thiếu id | EP | Baseline |  |  |  |
| API2-TC07 | [P07] id không tồn tại (999) | EP | Baseline |  |  |  |
| API2-TC08 | [P08] id = 0 | EP | Baseline |  |  |  |
| API2-TC09 | [P09] id chuỗi "abc" | EP | Baseline |  |  |  |
| API2-TC10 | [P10] id null | EP | Baseline |  |  |  |
| API2-TC11 | [P11] id chuỗi số "4" | EP | Exploratory |  |  |  |
| API2-TC12 | [P12] quantity = 0 | EP | Spec |  |  |  |
| API2-TC13 | [P13] quantity âm | EP | Spec |  |  |  |
| API2-TC14 | [P14] quantity thập phân | EP | Spec |  |  |  |
| API2-TC15 | [P15] quantity chuỗi "2" | EP | Spec |  |  |  |
| API2-TC16 | [P17] quantity null | EP | Spec |  |  |  |
| API2-TC17 | [P16] Thiếu quantity | EP | Exploratory |  |  |  |
| API2-TC18 | [P18] Giá giả mạo bị bỏ qua | EP | Spec |  |  |  |
| API2-TC19 | [P19] Thiếu price → dùng giá thật | EP | Spec |  |  |  |
| API2-TC20 | [P20] price âm | EP | Spec |  |  |  |
| API2-TC21 | [P21] Tên giả mạo bị bỏ qua | EP | Spec |  |  |  |
| API2-TC22 | [P22] Thiếu name → dùng tên thật | EP | Spec |  |  |  |
| API2-TC23 | [P23] Thêm sản phẩm đã có → cộng dồn | EP | Spec |  |  |  |
| API2-TC24 | [G01] Giỏ của user mới là mảng rỗng | EP | Spec |  |  |  |
| API2-TC25 | [G02] GET không token | EP | Spec |  |  |  |
| API2-TC26 | [G03] GET token rác | EP | Spec |  |  |  |
| API2-TC27 | [G04] Giỏ 1 dòng | EP | Spec |  |  |  |
| API2-TC28 | [G05] Giỏ nhiều dòng | EP | Spec |  |  |  |
| API2-TC29 | [B01] quantity = 1 (LB) | BVA | Spec |  |  |  |
| API2-TC30 | [B02] quantity = 2 (LB+1) | BVA | Spec |  |  |  |
| API2-TC31 | [B03] quantity = 5 (nominal) | BVA | Spec |  |  |  |
| API2-TC32 | [B04] quantity = 1 000 000 (extreme) | BVA | Exploratory |  |  |  |
| API2-TC33 | [B05] quantity = 9007199254740993 (9*) | BVA | Exploratory |  |  |  |
| API2-TC34 | [B06] id = 2 (LB+1) với giá thật | BVA | Spec |  |  |  |
| API2-TC35 | [B07] id = 3 (nominal) với giá thật | BVA | Spec |  |  |  |
| API2-TC36 | [B08] id = 4 (UB-1) với giá thật | BVA | Spec |  |  |  |
| API2-TC37 | [B09] id = 5 (UB) với giá thật | BVA | Spec |  |  |  |
| API2-TC38 | [B10] id = 6 (UB+1) | BVA | Baseline |  |  |  |
| API2-TC39 | [B11] id = -1 | BVA | Baseline |  |  |  |
| API2-TC40 | [ST01] Giỏ rỗng → thêm sản phẩm đầu tiên | STATE | Spec |  |  |  |
| API2-TC41 | [ST02] Thêm sản phẩm thứ hai → thêm dòng | STATE | Spec |  |  |  |
| API2-TC42 | [ST03] Thêm cùng sản phẩm 3 lần → một dòng quantity 3 | STATE | Spec |  |  |  |
| API2-TC43 | [ST04] Cộng dồn với giá/tên giả mạo vẫn giữ giá/tên thật | STATE | Spec |  |  |  |
| API2-TC44 | [ST05] Cô lập giỏ giữa hai user | STATE | Spec |  |  |  |
| API2-TC45 | [ST06] Đăng nhập lại vẫn thấy giỏ cũ | STATE | Baseline |  |  |  |
| API2-TC46 | [ST07] Thêm sai khi giỏ rỗng → giỏ vẫn rỗng | STATE | Spec |  |  |  |
| API2-TC47 | [ST08] POST không token không làm đổi giỏ của user | STATE | Spec |  |  |  |
| API2-TC48 | [ST09] Checkout xong giỏ rỗng | STATE | Spec |  |  |  |
| API2-TC49 | [ST10] Sau checkout thêm mới không có dòng cũ | STATE | Spec |  |  |  |
| API2-TC50 | [ST11] Checkout tính theo giá thật, không theo giá/tổng client gửi | STATE | Spec |  |  |  |
| API2-TC51 | [ST12] Sản phẩm bị xóa khi đang trong giỏ | STATE | Exploratory |  |  |  |
| API2-TC52 | [ST13] Sản phẩm đổi giá khi đang trong giỏ | STATE | Exploratory |  |  |  |
| API2-TC53 | [ST14] GET lặp không làm đổi giỏ | STATE | Baseline |  |  |  |
| API2-TC54 | [ST15] Checkout khi giỏ rỗng bị từ chối | STATE | Exploratory |  |  |  |
| API2-TC55 | [SC01] POST header 'Bearer' rỗng | SEC | Spec |  |  |  |
| API2-TC56 | [SC02] GET header 'Bearer' rỗng | SEC | Spec |  |  |  |
| API2-TC57 | [SC03] POST JWT ký sai khóa không đổi giỏ admin | SEC | Spec |  |  |  |
| API2-TC58 | [SC04] GET JWT ký sai khóa | SEC | Spec |  |  |  |
| API2-TC59 | [SC05] POST JWT alg none | SEC | Spec |  |  |  |
| API2-TC60 | [SC06] GET JWT alg none | SEC | Spec |  |  |  |
| API2-TC61 | [SC07] Token của user đã bị xóa mất hiệu lực | SEC | Spec |  |  |  |
| API2-TC62 | [SC08] BOLA: tham số user_id không lộ giỏ người khác | SEC | Spec |  |  |  |
| API2-TC63 | [SC09] BOLA: field user_id không ghi vào giỏ người khác | SEC | Spec |  |  |  |
| API2-TC64 | [SC10] Dòng giỏ không lộ field nhạy cảm | SEC | Baseline |  |  |  |
| API2-TC65 | [SC11] SQLi qua id | SEC | Spec |  |  |  |
| API2-TC66 | [SC12] SQLi DROP TABLE qua name | SEC | Spec |  |  |  |
| API2-TC67 | [SC13] XSS qua name: giỏ lưu tên thật | SEC | Spec |  |  |  |
| API2-TC68 | [SC14] Số âm không dùng để giảm số lượng | SEC | Spec |  |  |  |
| API2-TC69 | [SC15] name 1 000 000 ký tự | SEC | Exploratory |  |  |  |
| API2-TC70 | [SC16] JSON hỏng không lộ stack trace | SEC | Baseline |  |  |  |
| API2-TC71 | [SC17] Content-Type text/plain | SEC | Exploratory |  |  |  |
| API2-TC72 | [SC18] DELETE /api/cart không token | SEC | Exploratory |  |  |  |
| API2-TC73 | [SH01] Giỏ đủ 5 sản phẩm: đúng contract và khớp dữ liệu sản phẩm | SCHEMA | Spec |  |  |  |
| API2-TC74 | [SH03] Cộng dồn giữ quantity là số nguyên | SCHEMA | Spec |  |  |  |
| API2-TC75 | [SH04] Mỗi sản phẩm một dòng (id không trùng) | SCHEMA | Spec |  |  |  |
| API2-TC76 | [N01] GET giỏ lặp 20 lần | NFR | Baseline |  |  |  |
| API2-TC77 | [N02] POST liên tiếp 20 lần cộng dồn chính xác | NFR | Baseline |  |  |  |
| API2-TC78 | [N03] Burst 100 GET | NFR | Exploratory |  |  |  |
| API2-TC79 | [N04] Server vẫn phục vụ đúng sau request lỗi | NFR | Baseline |  |  |  |

## 3. Extend — case AI bỏ sót (≥ 5, `source: "Student"`)

`missed_reason` thuộc một trong ba nhóm: **Prompt quality** · **Model limitation** · **API characteristics**.

| ID | Case | Tech | Type | Request / các bước | Expected | Nhóm lý do | Vì sao AI bỏ sót |
|---|---|---|---|---|---|---|---|
| API2-TC80 |  |  |  |  |  |  |  |
| API2-TC81 |  |  |  |  |  |  |  |
| API2-TC82 |  |  |  |  |  |  |  |
| API2-TC83 |  |  |  |  |  |  |  |
| API2-TC84 |  |  |  |  |  |  |  |

## 4. Độ phủ sau audit

Chạy lại sau khi điền xong:

```
python .claude/skills/api-testing/scripts/coverage_check.py hw06/ai-draft/api2-cart/cases.json --model hw06/ai-draft/api2-cart/model.json
```

- ERROR:
- WARNING còn lại + giải thích:

## 5. Chạy lại

Build bỏ case đã gắn INVALID: thêm cờ `--exclude-invalid` cho `build_collection.py`. Gọi lặp cần kiểm mọi lần: đặt `"assert_each": true` trong `request`. Case có thể làm sập server: `"run_last": true`.
