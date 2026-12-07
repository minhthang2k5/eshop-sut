# API 1 — Bước 8: Audit + Extend

> Skill `api-testing` → `references/audit-guide.md`. Công cụ AI: Claude Code.
> **Nhãn dưới đây là ĐỀ XUẤT của AI.** Sinh viên đọc từng dòng, đổi nhãn nếu không đồng ý, và chịu trách nhiệm nhãn cuối cùng (có thể bị hỏi vấn đáp). Bản AI gốc giữ ở `cases.ai-original.json`; `cases.json` là bản đã sửa.
> Căn cứ: kết quả Newman lần 1 (`09-run1.md`), tiêu chí VALID / INVALID / INCOMPLETE của audit-guide §1.

## 1. Tổng hợp

| Nhãn đề xuất | Số case AI | Tỉ lệ |
|---|---:|---:|
| VALID | 61 | 73% |
| INCOMPLETE | 14 | 16% |
| INVALID | 8 | 9% |
| **Tổng case AI** | **83** | |
| Case Student (Extend) | 7 | ≥ 5 |

**Các lỗi của AI theo nhóm:**

| Nhóm lỗi | Case | Hậu quả thấy được ở run 1 |
|---|---|---|
| **Padding / trùng lặp** — sinh thêm case Bước 5 trùng request với Bước 2–4 để đủ số lượng | TC47, TC61, TC72–TC75, TC77 (INVALID) | Không gây fail sai, nhưng thổi phồng số case "phủ" |
| **Phá dữ liệu dùng chung** — case security nhắm sản phẩm seed id 1 | TC49, TC50, TC66, TC67 | Bug B5 xóa sản phẩm 1 → 6 case khác fail dây chuyền |
| **Thiếu bước dọn khi bug xảy ra** | TC40 | Sản phẩm giá 0 còn lại → 10 case fail schema dây chuyền |
| **Đọc lại không đúng lúc** — gộp nhiều lệnh ghi rồi mới đọc lại | TC42 | Không kết luận được PUT trái phép có ghi hay không |
| **Assertion yếu** — kiểm chuỗi `password` thay vì kiểm kiểu/giá trị | TC56 | Assert PASS dù mật khẩu bị lộ |
| **Chỉ assert status/JSON**, không kiểm body | TC15, TC17 | Có thể PASS khi body sai |
| **Exploratory nhưng assert như yêu cầu** | TC09 | FAIL không thể thành bug |
| **Không assert được** — request không tới ứng dụng | TC65 | ECONNRESET, không có kết quả |
| **`repeat` chỉ kiểm lần cuối** | TC78–TC80, TC83 | Không chứng minh được "mọi lần" |

## 2. Bảng audit từng case AI

| ID | Case | Tech | Type | Nhãn đề xuất | Lý do | Bản sửa |
|---|---|---|---|---|---|---|
| API1-TC01 | [L01] Danh sách không có search trả tất cả sản phẩm | EP | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC02 | [L02] Tìm khớp một phần tên (Galaxy) | EP | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC03 | [L03] Tìm trùng toàn bộ tên | EP | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC04 | [L04] Tìm khớp nhiều sản phẩm (Pro) | EP | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC05 | [L05] Tìm Unicode tiếng Việt (phím) | EP | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC06 | [L06] Tìm khác hoa/thường (iphone) | EP | Exploratory | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC07 | [L07] Không có kết quả trả mảng rỗng | EP | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC08 | [L08] search rỗng trả như không lọc | EP | Exploratory | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC09 | [L09] Khoảng trắng đầu được trim | EP | Exploratory | **INCOMPLETE** | Exploratory nhưng assert như yêu cầu bắt buộc (phải trim) — spec không nói; FAIL không thể thành bug. | Chỉ assert 200 + schema + ≤ 1 kết quả; ghi nhận có trim hay không bằng console.log. |
| API1-TC10 | [L10] Ký tự % được coi là ký tự thường | EP | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC11 | [L11] Ký tự _ được coi là ký tự thường | EP | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC12 | [L12] Dấu nháy đơn không gây lỗi SQL | EP | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC13 | [L13] Thẻ HTML trong search trả JSON | EP | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC14 | [L14] Token user không đổi kết quả danh sách | EP | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC15 | [L15] search gửi lặp hai lần | EP | Baseline | **INCOMPLETE** | Chỉ kiểm status + JSON; nếu server trả 200 thì không kiểm body là mảng sản phẩm. | Thêm: nếu 200 → body là mảng. |
| API1-TC16 | [L16] Tham số lạ bị bỏ qua | EP | Exploratory | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC17 | [L17] Token rác trên endpoint public | EP | Exploratory | **INCOMPLETE** | Chỉ kiểm status + JSON; nếu 200 phải trả đủ danh sách như không token. | Thêm: nếu 200 → mảng 5 phần tử. |
| API1-TC18 | [D01] Chi tiết id hợp lệ | EP | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC19 | [D02] id = 0 trả 404 | EP | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC20 | [D03] id không tồn tại trả 404 | EP | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. Nhận thêm assert Content-Type từ API1-TC74 (gộp case trùng). | — |
| API1-TC21 | [D04] id không phải số | EP | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. Nhận thêm assert Content-Type từ API1-TC75 (gộp case trùng). | — |
| API1-TC22 | [D05] id thập phân | EP | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC23 | [D06] Chi tiết với token user | EP | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC24 | [B01] search độ dài 1 (8* extreme thấp) | BVA | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC25 | [B02] search 10 000 ký tự (9* extreme test data) | BVA | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC26 | [B03] id = 2 (LB+1) | BVA | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC27 | [B04] id = 3 (nominal) | BVA | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC28 | [B05] id = 4 (UB-1) | BVA | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC29 | [B06] id = 5 (UB) | BVA | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC30 | [B07] id = 6 (UB+1) | BVA | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC31 | [B08] id = -1 (âm) | BVA | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC32 | [B09] id cực lớn 99999999999999999999 (9*) | BVA | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC33 | [ST01] Thêm sản phẩm → xuất hiện trong danh sách và tìm kiếm | STATE | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC34 | [ST02] Thêm sản phẩm → chi tiết đúng mọi giá trị đã gửi | STATE | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC35 | [ST03] Sửa sản phẩm → chi tiết và tìm kiếm theo giá trị mới | STATE | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC36 | [ST04] Sửa một sản phẩm không làm đổi sản phẩm khác | STATE | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC37 | [ST05] Xóa sản phẩm → 404 và biến khỏi danh sách | STATE | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC38 | [ST06] Import sản phẩm → đọc được qua API 1 | STATE | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC39 | [ST07] GET lặp không có side-effect | STATE | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC40 | [ST08] Thêm với giá 0 bị từ chối, danh sách không đổi | STATE | Spec | **INCOMPLETE** | Thiếu bước dọn: khi SUT có bug (nhận giá 0), sản phẩm sai còn lại làm 10 case sau fail dây chuyền (run 1). | Thêm bước tìm theo tên + xóa (chấp nhận 404 khi không có). |
| API1-TC41 | [ST09] Sửa với giá âm bị từ chối, giá cũ giữ nguyên | STATE | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC42 | [ST10] User thường ghi bị từ chối, dữ liệu không đổi | STATE | Spec | **INCOMPLETE** | Ba lệnh ghi trái phép chạy liền rồi mới đọc lại; khi user DELETE thành công (run 1) thì không còn đọc được kết quả của PUT → không biết PUT có ghi không. | Đọc lại ngay sau mỗi lệnh ghi: PUT → đọc → POST → tìm → DELETE → đọc. |
| API1-TC43 | [ST11] Sửa sản phẩm đã xóa trả 404, không sống lại | STATE | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC44 | [ST12] Xóa hai lần: lần 2 trả 404 | STATE | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC45 | [ST13] Chuỗi dài S0→S1→S2→S3 | STATE | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC46 | [ST14] Danh sách và chi tiết nhất quán | STATE | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC47 | [ST15] Miền id thay đổi theo N (BVA động) | STATE | Spec | **INVALID** | ST15 trùng ST05/ST13: cùng chuỗi tạo → đọc → xóa → 404, nhãn 'BVA động' không thêm assertion nào mới. | Loại khỏi bộ chạy. |
| API1-TC48 | [SC01] Token admin không mở thêm dữ liệu | SEC | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC49 | [SC02] Xóa không token bị từ chối | SEC | Spec | **INCOMPLETE** | Nhắm sản phẩm seed id 1: khi bug có thật (run 1) case xóa mất sản phẩm 1 → 6 case khác fail dây chuyền. | Dùng sản phẩm do case tự tạo thay cho sản phẩm seed id 1. |
| API1-TC50 | [SC03] Sửa với header sai format bị từ chối | SEC | Spec | **INCOMPLETE** | Nhắm sản phẩm seed id 1 (phá dữ liệu dùng chung khi bug có thật). | Dùng sản phẩm do case tự tạo thay cho sản phẩm seed id 1. |
| API1-TC51 | [SC04] Thêm với JWT admin giả (ký sai khóa) bị từ chối | SEC | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC52 | [SC05] Thêm với JWT alg none bị từ chối | SEC | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC53 | [SC06] SQLi tautology trong search | SEC | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC54 | [SC07] SQLi tautology + comment trong search | SEC | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC55 | [SC10] SQLi nháy kép + comment trong search | SEC | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC56 | [SC08] SQLi UNION không lộ bảng users | SEC | Spec | **INCOMPLETE** | Assert body_not_contains 'password' vô dụng: run 1 lộ mật khẩu nằm trong field price nhưng assert này vẫn PASS; chỉ bắt được nhờ kiểm email. | Thêm every_type *.price number và body_not_contains mật khẩu seed. |
| API1-TC57 | [SC09] Blind boolean SQLi: hai biến thể cho cùng kết quả | SEC | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC58 | [SC11] SQLi trong path id | SEC | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC59 | [SC12] Biểu thức trong path không được tính | SEC | Exploratory | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC60 | [SC13] Payload XSS đã lưu được trả nguyên văn dạng JSON | SEC | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC61 | [SC14] Script trong search không phản chiếu thành HTML | SEC | Baseline | **INVALID** | SC14 trùng L13 (TC13): cùng lớp 'thẻ HTML trong search', cùng kỳ vọng 200 + JSON + []. | Loại khỏi bộ chạy. |
| API1-TC62 | [SC15] Không lộ field nhạy cảm | SEC | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC63 | [SC16] Lỗi không lộ thông tin nội bộ | SEC | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC64 | [SC17] Không lộ header X-Powered-By | SEC | Exploratory | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC65 | [SC18] search 100 000 ký tự | SEC | Exploratory | **INVALID** | SC18 gửi URL 100 000 ký tự vượt giới hạn header của Node (~16 KB) → request bị đóng ở tầng kết nối (ECONNRESET), không tới ứng dụng; Newman không assert được. Kiểm tiêu thụ tài nguyên ở tầng API đã có B02 (10 000 ký tự). | Loại khỏi bộ chạy; ghi quan sát ECONNRESET trong báo cáo. |
| API1-TC66 | [SC19] Method PATCH không có trong spec | SEC | Exploratory | **INCOMPLETE** | Nhắm sản phẩm seed id 1 (phá dữ liệu dùng chung khi bug có thật). | Dùng sản phẩm do case tự tạo thay cho sản phẩm seed id 1. |
| API1-TC67 | [SC20] Mass assignment id khi thêm không ghi đè sản phẩm 1 | SEC | Exploratory | **INCOMPLETE** | Mass assignment nhắm id 1 của seed: nếu bug ghi đè thì phá sản phẩm 1 cho case khác. | Dùng sản phẩm do case tự tạo thay cho sản phẩm seed id 1. |
| API1-TC68 | [SH01] Danh sách đúng contract, price là số trên mọi phần tử | SCHEMA | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC69 | [SH02] Chi tiết từng sản phẩm seed đúng contract | SCHEMA | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC70 | [SH03] id trong danh sách không trùng | SCHEMA | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC71 | [SH04] category_id trỏ tới danh mục có thật | SCHEMA | Spec | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC72 | [SH05] Kết quả lọc cùng contract với danh sách | SCHEMA | Spec | **INVALID** | SH05 trùng L04 (TC04): cùng request search=Pro, L04 đã gắn schema ProductList (mọi phần tử). | Loại. |
| API1-TC73 | [SH06] Không có kết quả là mảng rỗng, không phải null/object | SCHEMA | Spec | **INVALID** | SH06 trùng L07 (TC07): schema ProductList của L07 đã bắt buộc body là mảng. | Loại. |
| API1-TC74 | [SH07] 404 là JSON lỗi, không phải 200 {} | SCHEMA | Baseline | **INVALID** | SH07 trùng D03 (TC20) — chỉ thêm assert Content-Type. | Gộp assert Content-Type vào TC20, loại SH07. |
| API1-TC75 | [SH08] id sai định dạng trả JSON lỗi | SCHEMA | Baseline | **INVALID** | SH08 trùng D04 (TC21) — chỉ thêm assert Content-Type. | Gộp assert Content-Type vào TC21, loại SH08. |
| API1-TC76 | [SH09] Response với dấu nháy vẫn đúng contract | SCHEMA | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC77 | [SH10] Sản phẩm mới tạo giữ contract ở cả hai endpoint | SCHEMA | Spec | **INVALID** | SH10 trùng ST02 (TC34): cùng tạo → đọc chi tiết → price = 150000 kiểu number. | Loại. |
| API1-TC78 | [N01] Danh sách gọi lặp 20 lần dưới 2000 ms | NFR | Baseline | **INCOMPLETE** | `repeat` chỉ assert lần gọi cuối → không chứng minh được 'mọi lần' (< 2000 ms / không 5xx). | Bật assert_each: assert trên mọi lần lặp. |
| API1-TC79 | [N02] Chi tiết gọi lặp 20 lần dưới 2000 ms | NFR | Baseline | **INCOMPLETE** | `repeat` chỉ assert lần gọi cuối → không chứng minh được 'mọi lần' (< 2000 ms / không 5xx). | Bật assert_each: assert trên mọi lần lặp. |
| API1-TC80 | [N03] Tìm kiếm khớp nhiều gọi lặp 10 lần | NFR | Baseline | **INCOMPLETE** | `repeat` chỉ assert lần gọi cuối → không chứng minh được 'mọi lần' (< 2000 ms / không 5xx). | Bật assert_each: assert trên mọi lần lặp. |
| API1-TC81 | [N04] Route sai trả 404 JSON | NFR | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC82 | [N05] POST vào endpoint chi tiết trả lỗi JSON | NFR | Baseline | **VALID** | Đúng kỹ thuật, oracle có nguồn, assert status + body/schema, không trùng. | — |
| API1-TC83 | [N06] Burst 100 request: không 5xx | NFR | Exploratory | **INCOMPLETE** | `repeat` chỉ assert lần gọi cuối → không chứng minh được 'mọi lần' (< 2000 ms / không 5xx). | Bật assert_each: assert trên mọi lần lặp. |

Các bản sửa đã áp vào `cases.json`. Case INVALID giữ trong file (để đối chiếu) nhưng **không chạy**: build với `--exclude-invalid`.

## 3. Extend — case AI bỏ sót (`source: "Student"`)

> AI gợi ý hướng và soạn nháp (trường `assist` trong cases.json). **Sinh viên phải tự kiểm tra lại từng case, có thể viết lại bằng lời của mình**, và khai báo phần hỗ trợ này trong AI Audit Report.

| ID | Case | Tech | Type | Vì sao AI bỏ sót (`missed_reason`) |
|---|---|---|---|---|
| API1-TC84 | [X01] Chi tiết với token rác | EP | Exploratory | Model limitation: AI sinh case token rác cho list (L17) nhưng không lặp lại cho detail — thiếu phần bù Invalid của Authorization (detail), coverage_check đã cảnh báo. |
| API1-TC85 | [X02] Từ khóa chỉ có trong mô tả/danh mục không được khớp | EP | Spec | Model limitation: AI chỉ chia partition theo cách khớp với tên (một phần/toàn bộ/hoa thường), không nghĩ tới lớp 'khớp field khác' — phần bù của 'theo tên'. |
| API1-TC86 | [X03] Tên chứa dấu nháy đơn được lưu và tìm được đúng 1 kết quả | SEC | Spec | Model limitation: AI chỉ dùng oracle âm cho SQLi (phải ra [] / không lỗi); không kiểm chiều dương — dữ liệu hợp lệ chứa ký tự đặc biệt vẫn phải tìm được. |
| API1-TC87 | [X04] Tên dài đúng 255 ký tự được lưu nguyên vẹn | BVA | Spec | Prompt quality: prompt Bước 2 chỉ giới hạn ở tham số của API đọc; ràng buộc độ dài tên (FR-15) thuộc API ghi nên AI bỏ qua BVA dù dữ liệu đó hiện ra ở API 1. |
| API1-TC88 | [X05] Tên 256 ký tự (UB+1) bị từ chối, không xuất hiện trong danh sách | BVA | Spec | Prompt quality: như X04 — biên UB+1 của tên sản phẩm bị bỏ qua. |
| API1-TC89 | [X06] Xóa danh mục đang có sản phẩm: chi tiết sản phẩm không trỏ tới danh mục không tồn tại | STATE | Exploratory | Model limitation: AI chỉ mô hình trạng thái của một tài nguyên (sản phẩm), không xét quan hệ giữa hai tài nguyên (sản phẩm ↔ danh mục); Bước 3 có nêu nhưng để ngoài. |
| API1-TC90 | [X07] imageUrl dạng javascript: được lưu và trả về | SEC | Exploratory | API characteristics: spec không ràng buộc định dạng imageUrl; AI chỉ thử XSS ở field name (SC13), bỏ qua field URL. |

Phân loại theo ba nhóm đề yêu cầu: **Prompt quality** — TC87, TC88; **Model limitation** — TC84, TC85, TC86, TC89; **API characteristics** — TC90.

Partitions mới: **EC32** (Authorization detail — token rác, Invalid: lấp WARNING ở 07-coverage), **EC33** (search chỉ khớp mô tả/danh mục, Valid).

## 4. Độ phủ sau audit (`coverage_check.py`)

- 0 ERROR; 33/33 partition được phủ; 83 case AI + 7 case Student.
- WARNING còn lại: `query` chỉ có lớp Valid (đã giải thích ở 07); TC20 ≡ TC74 và TC21 ≡ TC75 (đúng như mong đợi — TC74/75 là INVALID, đã gộp); STATE dùng chung profile admin/user (đã giải thích ở 07).
- Build thử với `--exclude-invalid`: **82 case / 347 request** + setup, 0 lỗi cú pháp JS. Chưa chạy lần 2.

## 5. Việc sinh viên cần làm

1. Đọc bảng §2, đổi nhãn chỗ không đồng ý (sửa trực tiếp `audit.verdict` trong `cases.json`).
2. Duyệt / viết lại 7 case Extend (§3).
3. Chạy Newman lần 2 và so với run 1: số FAIL dây chuyền phải về 0.

