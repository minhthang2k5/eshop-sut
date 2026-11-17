# FR-xx: Thiết kế test case cho automation

- **Sinh viên:** <Họ tên>, MSSV <MSSV>
- **Tính năng:** FR-xx, <tên> (<Web/Admin>, Pool <A/B/C>)
- **Nguồn test case:** HW02 có <n> test case do sinh viên thiết kế và chạy tay bằng Domain Testing và BVA (ngày <dd/mm/yyyy>). Toàn bộ nội dung được chép lại đầy đủ dưới đây để tài liệu đọc được độc lập. Phần HW04 bổ sung <k> case mới và ghi cách tự động hóa từng case.
- **Trạng thái:** bản nháp do AI (<công cụ>) soạn bằng skill `playwright-feature-automation`. Sinh viên cần duyệt trước khi sinh dữ liệu JSON và script.

---

## 1. Căn cứ đặc tả
<!-- Bảng quy tắc R1..Rn trích nguyên văn ý của FR-xx; bảng yêu cầu liên quan (FR-21/23/24, SEC, API); dữ liệu seed/fixture. -->

## 2. Domain Testing (HW02)
### 2.1 Biến Input / Output
### 2.2 Lớp tương đương (EC)
### 2.3 Test case phủ từng EC / minimum set
<!-- Chép ĐẦY ĐỦ từ HW02: Test ID, Partitions, dữ liệu/thao tác, Expected Output. -->

## 3. Boundary Value Analysis (HW02)
### 3.1 Biến có biên
### 3.2 Test case BVA
### 3.3 Giả định và điểm yếu (HW02)

## 4. Kết quả chạy tay ở HW02 và bug đã ghi nhận
<!-- Bảng Test ID | Kết quả | Actual Output; bảng Bug ID | Test liên quan | Mô tả | Issue | Ảnh (evidence-hw02/...). -->

## 5. Bổ sung ở HW04
### 5.1 Khảo sát SUT (<ngày>)
<!-- Ghi rõ điểm nào đã dò thật, điểm nào chỉ đọc code. -->
### 5.2 Case mới
| Test ID | Loại | Căn cứ | Dữ liệu / thao tác | Expected Output |
|---|---|---|---|---|
### 5.3 Tổng hợp
<!-- Tổng số case (≥ 12), số positive/negative/edge, số exploratory. -->

## 6. Cách tự động hóa từng case
<!-- Cách dựng dữ liệu/trạng thái chung; quyết định dễ gây pass sai (đối chiếu references/pitfalls.md);
     bảng Test ID | Loại | Tag | Cách thực hiện | Ghi chú automation; dự đoán case pass. -->
### 6.1 Kiểu assertion dự kiến (≥ 3)
### 6.2 Điểm không tự động hóa được hoàn toàn
