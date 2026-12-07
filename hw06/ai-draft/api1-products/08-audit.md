# API 1 — Bước 8: Audit + Extend

> Khung trống — **sinh viên tự điền** nhãn, lý do, bản sửa và case bổ sung. AI không đề xuất nhãn.
> Hướng dẫn: `.claude/skills/api-testing/references/audit-guide.md`. Kết quả chạy lần 1: `09-run1.md`, `reports/newman/API1.html`.
> Bản AI gốc: `cases.ai-original.json` (không sửa). Sửa trên `cases.json`: điền `audit.verdict` / `reason` / `fix` cho từng case, case thêm dùng `source: "Student"` + `missed_reason`.

## 1. Tổng hợp

| Nhãn | Số case AI | Tỉ lệ |
|---|---:|---:|
| VALID |  |  |
| INCOMPLETE |  |  |
| INVALID |  |  |
| **Tổng case AI** | **83** | |
| Case Student (Extend) |  | ≥ 5 |

Nhận xét chung về lỗi của AI:

-

## 2. Bảng audit từng case AI

Nhãn: **VALID** / **INVALID** / **INCOMPLETE** (tiêu chí ở audit-guide §1).

| ID | Case | Tech | Type | Nhãn | Lý do | Bản sửa |
|---|---|---|---|---|---|---|
| API1-TC01 | [L01] Danh sách không có search trả tất cả sản phẩm | EP | Spec |  |  |  |
| API1-TC02 | [L02] Tìm khớp một phần tên (Galaxy) | EP | Baseline |  |  |  |
| API1-TC03 | [L03] Tìm trùng toàn bộ tên | EP | Spec |  |  |  |
| API1-TC04 | [L04] Tìm khớp nhiều sản phẩm (Pro) | EP | Baseline |  |  |  |
| API1-TC05 | [L05] Tìm Unicode tiếng Việt (phím) | EP | Spec |  |  |  |
| API1-TC06 | [L06] Tìm khác hoa/thường (iphone) | EP | Exploratory |  |  |  |
| API1-TC07 | [L07] Không có kết quả trả mảng rỗng | EP | Spec |  |  |  |
| API1-TC08 | [L08] search rỗng trả như không lọc | EP | Exploratory |  |  |  |
| API1-TC09 | [L09] Khoảng trắng đầu được trim | EP | Exploratory |  |  |  |
| API1-TC10 | [L10] Ký tự % được coi là ký tự thường | EP | Spec |  |  |  |
| API1-TC11 | [L11] Ký tự _ được coi là ký tự thường | EP | Spec |  |  |  |
| API1-TC12 | [L12] Dấu nháy đơn không gây lỗi SQL | EP | Spec |  |  |  |
| API1-TC13 | [L13] Thẻ HTML trong search trả JSON | EP | Spec |  |  |  |
| API1-TC14 | [L14] Token user không đổi kết quả danh sách | EP | Baseline |  |  |  |
| API1-TC15 | [L15] search gửi lặp hai lần | EP | Baseline |  |  |  |
| API1-TC16 | [L16] Tham số lạ bị bỏ qua | EP | Exploratory |  |  |  |
| API1-TC17 | [L17] Token rác trên endpoint public | EP | Exploratory |  |  |  |
| API1-TC18 | [D01] Chi tiết id hợp lệ | EP | Spec |  |  |  |
| API1-TC19 | [D02] id = 0 trả 404 | EP | Baseline |  |  |  |
| API1-TC20 | [D03] id không tồn tại trả 404 | EP | Baseline |  |  |  |
| API1-TC21 | [D04] id không phải số | EP | Baseline |  |  |  |
| API1-TC22 | [D05] id thập phân | EP | Baseline |  |  |  |
| API1-TC23 | [D06] Chi tiết với token user | EP | Baseline |  |  |  |
| API1-TC24 | [B01] search độ dài 1 (8* extreme thấp) | BVA | Spec |  |  |  |
| API1-TC25 | [B02] search 10 000 ký tự (9* extreme test data) | BVA | Baseline |  |  |  |
| API1-TC26 | [B03] id = 2 (LB+1) | BVA | Spec |  |  |  |
| API1-TC27 | [B04] id = 3 (nominal) | BVA | Spec |  |  |  |
| API1-TC28 | [B05] id = 4 (UB-1) | BVA | Spec |  |  |  |
| API1-TC29 | [B06] id = 5 (UB) | BVA | Spec |  |  |  |
| API1-TC30 | [B07] id = 6 (UB+1) | BVA | Baseline |  |  |  |
| API1-TC31 | [B08] id = -1 (âm) | BVA | Baseline |  |  |  |
| API1-TC32 | [B09] id cực lớn 99999999999999999999 (9*) | BVA | Baseline |  |  |  |
| API1-TC33 | [ST01] Thêm sản phẩm → xuất hiện trong danh sách và tìm kiếm | STATE | Spec |  |  |  |
| API1-TC34 | [ST02] Thêm sản phẩm → chi tiết đúng mọi giá trị đã gửi | STATE | Spec |  |  |  |
| API1-TC35 | [ST03] Sửa sản phẩm → chi tiết và tìm kiếm theo giá trị mới | STATE | Spec |  |  |  |
| API1-TC36 | [ST04] Sửa một sản phẩm không làm đổi sản phẩm khác | STATE | Spec |  |  |  |
| API1-TC37 | [ST05] Xóa sản phẩm → 404 và biến khỏi danh sách | STATE | Spec |  |  |  |
| API1-TC38 | [ST06] Import sản phẩm → đọc được qua API 1 | STATE | Spec |  |  |  |
| API1-TC39 | [ST07] GET lặp không có side-effect | STATE | Baseline |  |  |  |
| API1-TC40 | [ST08] Thêm với giá 0 bị từ chối, danh sách không đổi | STATE | Spec |  |  |  |
| API1-TC41 | [ST09] Sửa với giá âm bị từ chối, giá cũ giữ nguyên | STATE | Spec |  |  |  |
| API1-TC42 | [ST10] User thường ghi bị từ chối, dữ liệu không đổi | STATE | Spec |  |  |  |
| API1-TC43 | [ST11] Sửa sản phẩm đã xóa trả 404, không sống lại | STATE | Baseline |  |  |  |
| API1-TC44 | [ST12] Xóa hai lần: lần 2 trả 404 | STATE | Baseline |  |  |  |
| API1-TC45 | [ST13] Chuỗi dài S0→S1→S2→S3 | STATE | Spec |  |  |  |
| API1-TC46 | [ST14] Danh sách và chi tiết nhất quán | STATE | Baseline |  |  |  |
| API1-TC47 | [ST15] Miền id thay đổi theo N (BVA động) | STATE | Spec |  |  |  |
| API1-TC48 | [SC01] Token admin không mở thêm dữ liệu | SEC | Baseline |  |  |  |
| API1-TC49 | [SC02] Xóa không token bị từ chối | SEC | Spec |  |  |  |
| API1-TC50 | [SC03] Sửa với header sai format bị từ chối | SEC | Spec |  |  |  |
| API1-TC51 | [SC04] Thêm với JWT admin giả (ký sai khóa) bị từ chối | SEC | Spec |  |  |  |
| API1-TC52 | [SC05] Thêm với JWT alg none bị từ chối | SEC | Spec |  |  |  |
| API1-TC53 | [SC06] SQLi tautology trong search | SEC | Spec |  |  |  |
| API1-TC54 | [SC07] SQLi tautology + comment trong search | SEC | Spec |  |  |  |
| API1-TC55 | [SC10] SQLi nháy kép + comment trong search | SEC | Spec |  |  |  |
| API1-TC56 | [SC08] SQLi UNION không lộ bảng users | SEC | Spec |  |  |  |
| API1-TC57 | [SC09] Blind boolean SQLi: hai biến thể cho cùng kết quả | SEC | Spec |  |  |  |
| API1-TC58 | [SC11] SQLi trong path id | SEC | Baseline |  |  |  |
| API1-TC59 | [SC12] Biểu thức trong path không được tính | SEC | Exploratory |  |  |  |
| API1-TC60 | [SC13] Payload XSS đã lưu được trả nguyên văn dạng JSON | SEC | Spec |  |  |  |
| API1-TC61 | [SC14] Script trong search không phản chiếu thành HTML | SEC | Baseline |  |  |  |
| API1-TC62 | [SC15] Không lộ field nhạy cảm | SEC | Baseline |  |  |  |
| API1-TC63 | [SC16] Lỗi không lộ thông tin nội bộ | SEC | Baseline |  |  |  |
| API1-TC64 | [SC17] Không lộ header X-Powered-By | SEC | Exploratory |  |  |  |
| API1-TC65 | [SC18] search 100 000 ký tự | SEC | Exploratory |  |  |  |
| API1-TC66 | [SC19] Method PATCH không có trong spec | SEC | Exploratory |  |  |  |
| API1-TC67 | [SC20] Mass assignment id khi thêm không ghi đè sản phẩm 1 | SEC | Exploratory |  |  |  |
| API1-TC68 | [SH01] Danh sách đúng contract, price là số trên mọi phần tử | SCHEMA | Spec |  |  |  |
| API1-TC69 | [SH02] Chi tiết từng sản phẩm seed đúng contract | SCHEMA | Spec |  |  |  |
| API1-TC70 | [SH03] id trong danh sách không trùng | SCHEMA | Baseline |  |  |  |
| API1-TC71 | [SH04] category_id trỏ tới danh mục có thật | SCHEMA | Spec |  |  |  |
| API1-TC72 | [SH05] Kết quả lọc cùng contract với danh sách | SCHEMA | Spec |  |  |  |
| API1-TC73 | [SH06] Không có kết quả là mảng rỗng, không phải null/object | SCHEMA | Spec |  |  |  |
| API1-TC74 | [SH07] 404 là JSON lỗi, không phải 200 {} | SCHEMA | Baseline |  |  |  |
| API1-TC75 | [SH08] id sai định dạng trả JSON lỗi | SCHEMA | Baseline |  |  |  |
| API1-TC76 | [SH09] Response với dấu nháy vẫn đúng contract | SCHEMA | Baseline |  |  |  |
| API1-TC77 | [SH10] Sản phẩm mới tạo giữ contract ở cả hai endpoint | SCHEMA | Spec |  |  |  |
| API1-TC78 | [N01] Danh sách gọi lặp 20 lần dưới 2000 ms | NFR | Baseline |  |  |  |
| API1-TC79 | [N02] Chi tiết gọi lặp 20 lần dưới 2000 ms | NFR | Baseline |  |  |  |
| API1-TC80 | [N03] Tìm kiếm khớp nhiều gọi lặp 10 lần | NFR | Baseline |  |  |  |
| API1-TC81 | [N04] Route sai trả 404 JSON | NFR | Baseline |  |  |  |
| API1-TC82 | [N05] POST vào endpoint chi tiết trả lỗi JSON | NFR | Baseline |  |  |  |
| API1-TC83 | [N06] Burst 100 request: không 5xx | NFR | Exploratory |  |  |  |

## 3. Extend — case AI bỏ sót (≥ 5, `source: "Student"`)

`missed_reason` thuộc một trong ba nhóm: **Prompt quality** · **Model limitation** · **API characteristics**.

| ID | Case | Tech | Type | Request / các bước | Expected | Nhóm lý do | Vì sao AI bỏ sót |
|---|---|---|---|---|---|---|---|
| API1-TC84 |  |  |  |  |  |  |  |
| API1-TC85 |  |  |  |  |  |  |  |
| API1-TC86 |  |  |  |  |  |  |  |
| API1-TC87 |  |  |  |  |  |  |  |
| API1-TC88 |  |  |  |  |  |  |  |

## 4. Độ phủ sau audit

Chạy lại sau khi điền xong:

```
python .claude/skills/api-testing/scripts/coverage_check.py hw06/ai-draft/api1-products/cases.json --model hw06/ai-draft/api1-products/model.json
```

- ERROR:
- WARNING còn lại + giải thích:

## 5. Chạy lại

Build bỏ case đã gắn INVALID: thêm cờ `--exclude-invalid` cho `build_collection.py`. Gọi lặp cần kiểm mọi lần: đặt `"assert_each": true` trong `request`.
