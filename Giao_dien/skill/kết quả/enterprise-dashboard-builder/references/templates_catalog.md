# Danh Mục Mẫu Giao Diện Dashboard (`templates_catalog.md`)

Bộ tài nguyên `assets/GiaoDien/` cung cấp **1 Master Hub + 1 Studio + 4 Mẫu Giao Diện Độc Lập** với CSS/JS tách biệt hoàn toàn:

| File HTML | CSS / JS đi kèm | Phong cách & Bảng màu | Phù hợp cho bài toán |
| :--- | :--- | :--- | :--- |
| `index.html` | `css/index.css`, `js/index.js`, `js/shared-data.js` | **Executive SaaS Light** (`#F8FAFC`, `#4F46E5`, `#10B981`) | Báo cáo điều hành toàn diện 15 biểu đồ + Bento Grid + Sidebar điều hướng sang `pages/` |
| `templates.html` | `css/templates.css`, `js/templates.js` | **Template Studio** | Trang chọn & xem trước nhanh cả 4 phong cách giao diện |
| `mau2.html` | `css/mau2.css`, `js/mau2.js` | **Dark Cyber Neon** (`#0B0E17`, `#FF2E93`, `#00F2FE`) | Báo cáo sự kiện, tăng trưởng lưu lượng, phễu chuyển đổi, bảng xếp hạng |
| `mau3.html` | `css/mau3.css`, `js/mau3.js` | **Aqua FinTech** (`#E6EFFA`, `#3CD88A`, `#29C7D9`, `#4C84F6`) | Tài chính, dòng tiền, tỷ trọng ví/thu-chi, Live Stream theo thời gian thực |
| `mau4.html` | `css/mau4.css`, `js/mau4.js` | **Sunny Amber Admin** (`#FACC15`, `#F59E0B`, `#FB7185`, `#84CC16`) | Quản trị vận hành bán lẻ, tiến độ sản phẩm A/B/C, so sánh tuần |
| `mau5.html` | `css/mau5.css`, `js/mau5.js` | **Prism Curated Studio** (`#312E81`, `#4F46E5`, `#10B981`) | Executive Briefing gọn 5 biểu đồ cốt lõi + Sidebar Liquid Curve |

## Cách Sử Dụng Khi Đóng Gói Báo Cáo Mới
- **Mặc định (Executive Light):** Tái sử dụng `index.html` + `js/shared-data.js` + các trang `pages/chart-*.html` liên quan.
- **Báo cáo gọn 5 biểu đồ:** Dùng khung `mau5.html` + `css/mau5.css` + `js/mau5.js`.
- **Phong cách chuyên đề:** Chọn `mau2` (Dark Neon), `mau3` (FinTech) hoặc `mau4` (Amber) và thay dữ liệu thật trong file `js/mau*.js` tương ứng.
