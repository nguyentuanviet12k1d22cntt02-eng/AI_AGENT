# Quy Tắc Thiết Kế & Cấu Trúc Dữ Liệu (`design_and_data_rules.md`)

## 1. Quy Tắc Đóng Gói `GiaoDien/` (Bắt Buộc)
1. **Chỉ 3 định dạng file:** Toàn bộ thư mục đầu ra `GiaoDien/` chỉ chứa `.html`, `.css`, `.js`. Tuyệt đối không đặt `.xlsx`, `.csv`, `.json`, `.png`, `.md`, `.bat` vào bên trong.
2. **Tách lớp 100%:** CSS đặt trong `css/`, JS đặt trong `js/`, trang con đặt trong `pages/`. Không viết `<style>` hay `<script>` logic dài trực tiếp trong HTML.
3. **Giao diện sạch:** Ẩn toolbar mặc định (`toolbar: { show: false }`), tuyệt đối không có nút "In Biểu Đồ" hay `window.print()`.

## 2. Cấu Trúc Dữ Liệu Chuẩn Trong `js/shared-data.js`
Toàn bộ dữ liệu sau khi trích xuất từ Excel/CSV phải được quy chuẩn thành đối tượng `EnterpriseDataset` trong `js/shared-data.js` để `index.html` và các trang `pages/*.html` dùng chung:

```javascript
const EnterpriseDataset = {
  kpis: {
    revenue: 0, revenueGrowth: 0, revenueTarget: 0,
    expenses: 0, expensesDiff: 0,
    netProfit: 0, profitMargin: 0, profitGrowth: 0,
    kpiProgress: 0
  },
  months: ['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'],
  revenueActual: [],   // 12 tháng
  revenueTarget: [],   // 12 tháng
  expenses: { labels: [], values: [] },
  branches: { names: [], revenues: [] },
  tableRows: []        // Dữ liệu chi tiết cho SheetJS Live Grid
};
```

## 3. Tiêu Chuẩn Trải Nghiệm (2-Tier UX & 2-Way Binding)
- **Tầng 1 (`index.html`):** Thanh KPI 4 thẻ + Bento Grid 12 cột, mỗi thẻ biểu đồ có nút **"Xem Chi Tiết ↗"** sang `pages/chart-*.html`.
- **Tầng 2 (`pages/*.html`):** Bố cục 2 cột (Trái: Biểu đồ lớn; Phải: Panel đối chiếu tương tác 2 chiều — bấm/hover dòng bên phải làm nổi bật phần tử bên trái), bên dưới là bảng số liệu phân tích + nút quay về `../index.html`.
- **Tính chính xác:** Mọi đơn vị tiền tệ (`VNĐ` / `Tỷ` / `Triệu`), phần trăm (`%`) và số lượng phải khớp 100% với bảng tổng hợp Excel gốc.
