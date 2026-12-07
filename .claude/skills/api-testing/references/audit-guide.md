# Hướng dẫn Audit (VALID / INVALID / INCOMPLETE) và Extend

Bước 8 là phần **người học** chịu trách nhiệm. AI chỉ được đề xuất nhãn và lý do; người dùng quyết định nhãn cuối cùng.

## 1. Tiêu chí gắn nhãn

| Nhãn | Khi nào | Ví dụ |
|---|---|---|
| **VALID** | Đúng kỹ thuật, oracle có nguồn, kỳ vọng tính đúng từ spec, chạy được, không trùng | Case SQLi trên `search` kỳ vọng không lỗi SQL, ref SEC-05 |
| **INVALID** | Sai về bản chất: kỳ vọng mâu thuẫn spec, oracle lấy từ code/hành vi hiện tại, test sai điều kiện, case trùng hoàn toàn, case không thể chạy (endpoint/field không tồn tại trong spec) | AI kỳ vọng `200 {}` cho sản phẩm không tồn tại vì "server trả vậy" |
| **INCOMPLETE** | Hướng đúng nhưng thiếu: không assert schema/body (chỉ status), thiếu đọc lại side-effect, Invalid test sai nhiều điều kiện cùng lúc, thiếu precondition/dữ liệu, thiếu ref, bỏ sót biên | Case "thêm vào giỏ" chỉ kiểm 200 mà không GET lại giỏ |

## 2. Checklist cho từng case

- [ ] Oracle trích từ spec/FR/SEC hoặc ghi rõ Baseline (slide 22/24) — **không** từ code.
- [ ] Mỗi Invalid test chỉ sai một điều kiện; tham số khác ở giá trị Valid danh nghĩa (S04).
- [ ] Assert đủ: status + body/schema; lệnh ghi có bước đọc lại.
- [ ] Mã lỗi kỳ vọng đúng ngữ nghĩa: 400 dữ liệu sai, 401 thiếu/sai token, 403 thiếu quyền, 404 không tồn tại.
- [ ] Dữ liệu test cụ thể, chạy lặp lại được (dùng `{{runId}}`, reset DB).
- [ ] Không trùng case khác (cùng request + cùng kỳ vọng).
- [ ] Ref đúng (FR/SEC/OWASP).

## 3. Mẫu bảng audit (`08-audit.md`)

| ID | Tóm tắt case AI | Verdict | Lý do (dẫn slide/ISTQB/spec) | Bản sửa |
|---|---|---|---|---|
| API1-TC07 | search=`%` kỳ vọng 200 | INCOMPLETE | Chỉ kiểm status; không kiểm số kết quả nên không phát hiện wildcard | Thêm `length_eq 0` (không sản phẩm nào có `%` trong tên) |

Sau khi sửa, cập nhật `audit` trong `cases.json` (giữ bản AI gốc trong file `ai-draft` để đối chiếu).

## 4. Extend — case AI bỏ sót (≥ 5)

Hướng tìm (thường AI bỏ sót):
- **State nhiều bước**: token của user đã bị xóa; xóa hai lần; dữ liệu tách biệt giữa hai user; trạng thái sau lỗi (thao tác thất bại có làm bẩn dữ liệu không).
- **Security theo quan hệ**: BOLA cần hai tài khoản; BFLA trên *mọi* method của endpoint admin; mass assignment qua field không có trong spec.
- **Contract trên mọi phần tử**: lỗi kiểu chỉ xuất hiện ở một số bản ghi.
- **Luật nghiệp vụ ẩn trong FR** nhưng không có trong API spec (ví dụ "không được xóa chính mình", "không lộ mật khẩu").
- **Encode/ký tự đặc biệt**: `%`, `_`, Unicode, khoảng trắng đầu/cuối.

Mỗi case thêm: `source: "Student"`, `missed_reason` thuộc một trong ba nhóm đề yêu cầu:
1. **Prompt quality** — prompt không cung cấp FR/SEC hoặc không yêu cầu kỹ thuật đó.
2. **Model limitation** — AI chỉ suy luận một request đơn lẻ, không mô hình hóa trạng thái/quan hệ nhiều user, hoặc tin vào ví dụ trong spec.
3. **API characteristics** — spec thiếu (không nêu mã lỗi, không nêu schema), hành vi phụ thuộc dữ liệu (id chẵn/lẻ), trạng thái lưu trong bộ nhớ.
