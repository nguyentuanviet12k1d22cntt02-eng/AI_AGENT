---
name: enterprise-dashboard-builder
description: >
  Đóng gói và kiến tạo Web Analytics Dashboard tương tác (HTML/CSS/JS thuần, ApexCharts,
  Highcharts 3D, SheetJS, Lucide Icons) từ dữ liệu bảng tính Excel/CSV hoặc JSON.
  Dùng khi: cần biến dữ liệu kinh doanh, nhân sự, chi nhánh, kho vận thành Dashboard SaaS
  nhiều biểu đồ hoặc trang báo cáo phân tích đa mẫu (Executive SaaS, Dark Neon, Aqua FinTech,
  Sunny Amber, Prism Curated).
  Không dùng cho: báo cáo văn bản Word hành chính, slide PowerPoint, hoặc xử lý API backend.
allowed-tools: "Read, Write, Edit, Bash"
---

# Enterprise Dashboard Builder

Skill chuyên trách trực quan hóa dữ liệu doanh nghiệp thành bộ **Web Dashboard hoàn chỉnh** đóng gói gọn trong thư mục `GiaoDien/`, chỉ gồm `.html`, `.css`, `.js` (tách biệt 100%, không inline style/script lớn, không nút In).

## 1. Cấu Trúc Gói Skill (4 Ngăn Chuẩn)

- `SKILL.md`: Quy trình điều phối & luật kiểm soát chất lượng.
- `scripts/`:
  - `scaffold_giao_dien.js`: Tạo khung `GiaoDien/{css,js,pages}` hoặc nhân bản bộ mẫu chuẩn.
  - `verify_giao_dien.js`: Kiểm định thư mục `GiaoDien/` (chỉ `.html/.css/.js`, sạch nút In, tách CSS/JS, không vỡ link).
- `references/`:
  - `templates_catalog.md`: Danh mục 4 mẫu giao diện (`mau2`–`mau5`) + Master Hub (`index.html`, `templates.html`).
  - `chart_catalog.md`: Ma trận chọn 4–6 biểu đồ tối ưu & đặc tả 16 trang chi tiết trong `pages/`.
  - `design_and_data_rules.md`: Quy ước `shared-data.js`, bảng màu SaaS, tương tác 2 chiều.
- `assets/GiaoDien/`: Bộ mã nguồn mẫu hoàn chỉnh gồm 70 file web chuẩn để tái sử dụng trực tiếp.

## 2. Quy Tắc Dừng Bắt Buộc (Stop Rules)

Trước khi sinh code giao diện, kiểm tra đủ 3 điểm sau. Nếu thiếu, **DỪNG LẠI HỎI NGƯỜI DÙNG** (không tự bịa số liệu):
1. **Nguồn dữ liệu:** Đã có file Excel/CSV hoặc số liệu đầu vào cụ thể chưa? Có cần lọc bỏ trạng thái đặc biệt (ví dụ: `Da_huy`, `RMA`) không?
2. **Phong cách & biểu đồ:** Người dùng muốn dùng mẫu nào (`Executive SaaS` mặc định, `Dark Neon`, `Aqua FinTech`, `Sunny Amber`, `Prism Curated`) và cần những biểu đồ nào? Nếu người dùng giao toàn quyền ("tùy chọn"), đọc `references/chart_catalog.md` để chọn **4–6 biểu đồ** sát bài toán nhất.
3. **Thư mục đầu ra:** Xác nhận nơi tạo `GiaoDien/` để không ghi đè dữ liệu gốc.

## 3. Quy Trình Thực Thi 4 Bước (Workflow)

1. **Bước 1 — Phân tích dữ liệu & chốt cấu trúc:**
   - Nếu đầu vào là `.xlsx`/`.csv`, dùng Python (`openpyxl`/`pandas`) đọc sạch bảng dữ liệu, kiểm tra tổng đối chiếu (số dòng, doanh thu, chi nhánh, 12 tháng), loại bỏ các dòng hủy/rác theo quy định.
   - Chốt danh sách KPI tổng quan + 4–6 biểu đồ phù hợp nhất theo `references/chart_catalog.md`.
2. **Bước 2 — Khởi tạo bộ khung `GiaoDien/`:**
   - Chạy `node scripts/scaffold_giao_dien.js <thu_muc_dich>/GiaoDien` (hoặc copy từ `assets/GiaoDien/` các module cần dùng).
   - Tuân thủ tuyệt đối `references/design_and_data_rules.md`: **chỉ chứa `.html`, `.css`, `.js`**, không đặt file `.xlsx`/`.json`/`.png` bên trong `GiaoDien/`.
3. **Bước 3 — Nạp dữ liệu & dựng giao diện 2 tầng:**
   - Đổ toàn bộ số liệu đã tổng hợp vào `GiaoDien/js/shared-data.js` (dữ liệu thật 100% từ file nguồn, có bảng tổng đối chiếu).
   - Cập nhật `index.html` (hoặc mẫu được chọn `mau2`–`mau5`) và các trang chi tiết liên quan trong `pages/`, gắn bộ lọc tương tác (Tháng / Chi nhánh / Nhóm) và bảng SheetJS xuất Excel.
   - Ẩn toàn bộ toolbar mặc định (`toolbar: { show: false }`) và **không có nút In biểu đồ**.
4. **Bước 4 — Kiểm định tự động trước khi bàn giao:**
   - Chạy lệnh kiểm tra bắt buộc:
     ```bash
     node scripts/verify_giao_dien.js <thu_muc_dich>/GiaoDien
     ```
   - Chỉ báo hoàn thành khi script trả về exit code `0` và các con số KPI trên web khớp 100% với dữ liệu gốc.

## 4. Tiêu Chuẩn Hoàn Thành (Definition of Done)

- [ ] Thư mục `GiaoDien/` chỉ chứa các file `.html`, `.css`, `.js` (0 file thừa).
- [ ] CSS & JS tách riêng 100% trong `css/` và `js/`, không inline logic/style lớn trong HTML.
- [ ] Không tồn tại nút "In Biểu Đồ" hay `window.print()`, đã ẩn toolbar thư viện.
- [ ] Đã đối chiếu ít nhất 3 chỉ số tổng hợp (tổng doanh thu, số đơn hợp lệ, top chi nhánh/nhân sự) khớp với file Excel nguồn.
- [ ] Chạy `verify_giao_dien.js` đạt chuẩn (exit code `0`).
