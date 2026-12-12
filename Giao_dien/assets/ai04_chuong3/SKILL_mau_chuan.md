---
name: ten-skill-chuan
description: >
  [Làm gì]: Tự động hóa quy trình xử lý dữ liệu và xuất báo cáo chuẩn.
  [Dùng khi]: Người dùng yêu cầu tổng hợp số liệu từ file Excel/CSV đầu vào theo quy chuẩn cố định.
  [Không dùng cho]: Các câu hỏi tra cứu kiến thức chung, soạn email ngắn, hoặc viết slide thuyết trình.
allowed-tools: "Read, Write, Bash"
---

# Mục Tiêu & Phạm Vi (Purpose)
Mô tả ngắn gọn kết quả cuối cùng mà Skill này đảm bảo tạo ra một cách nhất quán.

## 1. Quy Tắc Dừng Bắt Buộc (Stop & Clarify Rules)
Trước khi chạy, kiểm tra đủ các điều kiện sau. Nếu thiếu, **DỪNG LẠI HỎI NGƯỜI DÙNG**, tuyệt đối không tự suy diễn:
- File dữ liệu đầu vào có đúng tên cột bắt buộc trong `references/schema.json` không?
- Kỳ báo cáo / người nhận đã được chỉ định rõ chưa?

## 2. Quy Trình Thực Thi (Workflow)
1. **Bước 1 (Kiểm tra đầu vào):** Đọc cấu trúc file nguồn, đối chiếu với `references/schema.json`.
2. **Bước 2 (Xử lý tất định bằng Script):** Chạy `python scripts/process_data.py` để tính toán số liệu chính xác 100% (không tự tính nhẩm bằng LLM).
3. **Bước 3 (Xuất kết quả từ Template):** Đổ dữ liệu đã tính vào mẫu tại `assets/template_bao_cao.docx` và lưu ra thư mục đầu ra.

## 3. Tiêu Chuẩn Đầu Ra & Tự Kiểm (Definition of Done)
- [ ] Không sửa đè lên file dữ liệu gốc.
- [ ] Tổng số dòng đầu vào khớp với bảng đối chiếu đầu ra.
- [ ] Đã kiểm tra không còn giá trị `NaN`, `#REF!`, hoặc ô trống bất thường.
