# API Coupon — Bước 8: Audit + Extend

> Hướng dẫn: `.claude/skills/api-testing/references/audit-guide.md`. Bản AI gốc: `cases.ai-original.json` (không sửa). Sửa trên `cases.json`: điền `audit.verdict` / `reason` / `fix`; case thêm dùng `source: "Student"` + `missed_reason`.
> **Phần này do sinh viên tự làm.** Khung dưới đây chỉ liệt kê ID và tiêu đề; các cột nhãn, lý do, bản sửa để trống.

## 1. Tổng hợp

| Nhãn | Số case AI | Tỉ lệ |
|---|---:|---:|
| VALID | | |
| INCOMPLETE | | |
| INVALID | | |
| **Tổng case AI** | **81** | 100 % |
| Case Student (Extend) | | ≥ 5 |

Nhận xét chung về lỗi của AI:

- 

## 2. Bảng audit từng case AI

| ID | Case | Tech | Type | Nhãn | Lý do | Bản sửa |
|---|---|---|---|---|---|---|
| COUPON-TC01 | [P01] SAVE10 hợp lệ — percent 10% | EP | Spec |  |  |  |
| COUPON-TC02 | [P02] BIGBUY hợp lệ — fixed 50.000 | EP | Spec |  |  |  |
| COUPON-TC03 | [P03] Không gửi token | EP | Spec |  |  |  |
| COUPON-TC04 | [P04] Token rác | EP | Spec |  |  |  |
| COUPON-TC05 | [P05] Body không phải JSON (text/plain) | BASELINE | Baseline |  |  |  |
| COUPON-TC06 | [P06] Body rỗng {} | EP | Baseline |  |  |  |
| COUPON-TC07 | [P07] Mã không tồn tại | EP | Spec |  |  |  |
| COUPON-TC08 | [P08] Mã is_active=0 (không tạo được bằng API) | EP | Spec |  |  |  |
| COUPON-TC09 | [P09] thiếu code | EP | Baseline |  |  |  |
| COUPON-TC10 | [P10] code rỗng | EP | Baseline |  |  |  |
| COUPON-TC11 | [P11] code toàn khoảng trắng | EP | Baseline |  |  |  |
| COUPON-TC12 | [P12] code null | EP | Baseline |  |  |  |
| COUPON-TC13 | [P13] code là số 123 | EP | Baseline |  |  |  |
| COUPON-TC14 | [P14] code sai hoa/thường (save10) | EP | Exploratory |  |  |  |
| COUPON-TC15 | [P15] Mã EXPIRED (hết hạn) | EP | Spec |  |  |  |
| COUPON-TC16 | [P16] SAVE10 dưới ngưỡng (100000 < 300000) | EP | Spec |  |  |  |
| COUPON-TC17 | [P17] thiếu total_amount | EP | Baseline |  |  |  |
| COUPON-TC18 | [P18] total_amount null | EP | Baseline |  |  |  |
| COUPON-TC19 | [P19] total_amount là chuỗi "500000" | EP | Exploratory |  |  |  |
| COUPON-TC20 | [P20] total_amount thập phân 500000.5 | EP | Exploratory |  |  |  |
| COUPON-TC21 | [P21] total_amount âm | EP | Baseline |  |  |  |
| COUPON-TC22 | [P22] total_amount = 0 | EP | Spec |  |  |  |
| COUPON-TC23 | [P23] Thiếu user_id | EP | Exploratory |  |  |  |
| COUPON-TC24 | [P24] user_id sai kiểu ("abc") | EP | Exploratory |  |  |  |
| COUPON-TC25 | [B01] SAVE10 tại LB−1 = 299999 | BVA | Spec |  |  |  |
| COUPON-TC26 | [B02] SAVE10 tại LB = 300000 (biên bao gồm) | BVA | Spec |  |  |  |
| COUPON-TC27 | [B03] SAVE10 tại LB+1 = 300001 | BVA | Spec |  |  |  |
| COUPON-TC28 | [B05] SAVE10 extreme 1.000.000.000 | BVA | Exploratory |  |  |  |
| COUPON-TC29 | [B06] BIGBUY tại LB−1 = 499999 | BVA | Spec |  |  |  |
| COUPON-TC30 | [B08] BIGBUY tại LB+1 = 500001 | BVA | Spec |  |  |  |
| COUPON-TC31 | [B09] VIP100 tại LB−1 = 299999 | BVA | Spec |  |  |  |
| COUPON-TC32 | [B10] VIP100 tại LB = 300000 | BVA | Spec |  |  |  |
| COUPON-TC33 | [B11] SAVE10 total = -1 | BVA | Baseline |  |  |  |
| COUPON-TC34 | [B19] code 1 ký tự | BVA | Baseline |  |  |  |
| COUPON-TC35 | [B20] code 10.000 ký tự | BVA | Baseline |  |  |  |
| COUPON-TC36 | [B18] expired_at đúng ngày hôm nay | BVA | Exploratory |  |  |  |
| COUPON-TC37 | [S01] SAVE10 chỉ dùng 1 lần/user (0→1→chặn) | STATE | Spec |  |  |  |
| COUPON-TC38 | [S02] VIP100 tối đa 2 lần/user (0→1→2→chặn) | STATE | Spec |  |  |  |
| COUPON-TC39 | [S03] Lần apply lỗi không tiêu lượt | STATE | Spec |  |  |  |
| COUPON-TC40 | [S04] Cô lập theo user | STATE | Spec |  |  |  |
| COUPON-TC41 | [S05] Cô lập theo mã | STATE | Spec |  |  |  |
| COUPON-TC42 | [S06] Vòng đời mã: tạo → dùng → xóa → bị từ chối | STATE | Spec |  |  |  |
| COUPON-TC43 | [S07] Token của user đã bị admin xóa | STATE | Exploratory |  |  |  |
| COUPON-TC44 | [S08] Mã admin tạo với expired_at quá khứ | STATE | Spec |  |  |  |
| COUPON-TC45 | [S09] apply-coupon không tạo đơn hàng | STATE | Spec |  |  |  |
| COUPON-TC46 | [S10] Hai request apply đồng thời (race C5) | STATE | Exploratory |  |  |  |
| COUPON-TC47 | [D01] EXPIRED + dưới ngưỡng | EP | Spec |  |  |  |
| COUPON-TC48 | [D02] Mã không tồn tại + total=1 | EP | Spec |  |  |  |
| COUPON-TC49 | [D03] Không token + mã không tồn tại | EP | Baseline |  |  |  |
| COUPON-TC50 | [D04] Không token + dưới ngưỡng | EP | Baseline |  |  |  |
| COUPON-TC51 | [SC01] Authorization: Bearer rỗng | SEC | Spec |  |  |  |
| COUPON-TC52 | [SC02] Authorization: Token abc (sai scheme) | SEC | Spec |  |  |  |
| COUPON-TC53 | [SC03] JWT ký khóa sai (forged:user) | SEC | Spec |  |  |  |
| COUPON-TC54 | [SC04] JWT alg:none | SEC | Spec |  |  |  |
| COUPON-TC55 | [SC05] BOLA: token A dùng user_id của B | SEC | Exploratory |  |  |  |
| COUPON-TC56 | [SC06] BOLA: A không tiêu hộ lượt của B | SEC | Exploratory |  |  |  |
| COUPON-TC57 | [SC07] Né C5 bằng user_id khác | SEC | Exploratory |  |  |  |
| COUPON-TC58 | [SC08] Né C5 bằng biến thể mã (save10, 'SAVE10 ') | SEC | Exploratory |  |  |  |
| COUPON-TC59 | [SC09] SQLi tautology ' OR '1'='1 | SEC | Spec |  |  |  |
| COUPON-TC60 | [SC10] SQLi comment SAVE10' -- | SEC | Spec |  |  |  |
| COUPON-TC61 | [SC11] LIKE wildcard % và SAVE% | SEC | Spec |  |  |  |
| COUPON-TC62 | [SC12] SQLi DROP TABLE rồi apply hợp lệ | SEC | Spec |  |  |  |
| COUPON-TC63 | [SC13] SQLi trong user_id | SEC | Baseline |  |  |  |
| COUPON-TC64 | [SC14] SQLi trong total_amount | SEC | Baseline |  |  |  |
| COUPON-TC65 | [SC15] code là object / array | SEC | Baseline |  |  |  |
| COUPON-TC66 | [SC16] XSS trong code: <script>alert(1)</script> | SEC | Spec |  |  |  |
| COUPON-TC67 | [SC17] XSS trong code: <img src=x onerror=alert(1)> | SEC | Spec |  |  |  |
| COUPON-TC68 | [SC18] Mass assignment: field thừa bị bỏ qua | SEC | Baseline |  |  |  |
| COUPON-TC69 | [SC19] Response không lộ field nhạy cảm/nội bộ | SEC | Baseline |  |  |  |
| COUPON-TC70 | [SC20] JSON hỏng | SEC | Baseline |  |  |  |
| COUPON-TC71 | [SC21] Không lộ công nghệ qua header sau lỗi | SEC | Exploratory |  |  |  |
| COUPON-TC72 | [SC22] Body rất lớn (100.000 ký tự) rồi vẫn phục vụ | SEC | Exploratory |  |  |  |
| COUPON-TC73 | [SC23] total_amount cực trị (>2^53, 1e309) | SEC | Exploratory |  |  |  |
| COUPON-TC74 | [SC24] fixed lớn hơn total → final_amount không âm | SEC | Exploratory |  |  |  |
| COUPON-TC75 | [SC25] Khai khống total_amount với giỏ rỗng | SEC | Exploratory |  |  |  |
| COUPON-TC76 | [SC26] Method khác trên /api/apply-coupon | SEC | Baseline |  |  |  |
| COUPON-TC77 | [SCH01] Contract thành công: percent + fixed | SCHEMA | Spec |  |  |  |
| COUPON-TC78 | [SCH02] Error contract cho C1/C2/C3/body/C4 | SCHEMA | Baseline |  |  |  |
| COUPON-TC79 | [N02] Gọi lặp 20 lần cho kết quả ổn định | NFR | Baseline |  |  |  |
| COUPON-TC80 | [N03] Burst 100 request lỗi C1 (rate limit) | NFR | Exploratory |  |  |  |
| COUPON-TC81 | [N04] Server còn đúng sau request lỗi | NFR | Baseline |  |  |  |

## 3. Extend — case AI bỏ sót (≥ 5)

| ID | Case Student | Tech | Type | Lý do AI bỏ sót (`missed_reason`) | Nhóm (prompt quality / model limitation / API characteristics) |
|---|---|---|---|---|---|
| | | | | | |
| | | | | | |
| | | | | | |
| | | | | | |
| | | | | | |
