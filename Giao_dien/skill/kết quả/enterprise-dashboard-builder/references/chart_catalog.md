# Danh Mục 16 Module Biểu Đồ & Ma Trận Chọn Nhanh (`chart_catalog.md`)

## 1. Ma Trận Chọn 4–6 Biểu Đồ Tối Ưu (Khi Người Dùng Chọn "Tùy Ý")

| Câu hỏi nghiệp vụ | Module đề xuất | File trong `pages/` | Thư viện |
| :--- | :--- | :--- | :--- |
| Xu hướng doanh thu / lợi nhuận theo 12 tháng | **Combo Area & Line** | `pages/chart-revenue-trend.html` | ApexCharts |
| Cơ cấu nhóm sản phẩm / chi phí OPEX | **Donut Chart** | `pages/chart-expense-donut.html` | ApexCharts |
| Tỷ lệ hoàn thành KPI mục tiêu (Doanh thu, LN, KPI) | **RadialBar Activity Rings** | `pages/chart-kpi-gauge.html` | ApexCharts |
| So sánh hiệu suất chi nhánh / nhân sự | **Horizontal Bar Ranking** | `pages/chart-branch-ranking.html` | ApexCharts |
| Tỷ trọng doanh thu theo khối / quý | **Stacked Column** | `pages/chart-department-sales.html` | ApexCharts |
| Phân bổ danh mục thiết bị / thị phần | **Treemap Chart** | `pages/chart-market-treemap.html` | ApexCharts |
| Đánh giá năng lực đa chiều (6 trục) | **Radar 360°** | `pages/chart-radar-competency.html` | ApexCharts |
| Mật độ đơn hàng theo ngày & khung giờ | **Heatmap Matrix** | `pages/chart-activity-heatmap.html` | ApexCharts |
| Bảng tra cứu chi tiết + lọc + xuất Excel | **SheetJS Live Grid** | `pages/table-excel-data.html` | SheetJS (`xlsx`) |

## 2. Toàn Bộ 16 Trang Chi Tiết Trong `assets/GiaoDien/pages/`

1. `chart-revenue-trend.html` — Combo Area & Line (Chuỗi thời gian 12 tháng)
2. `chart-expense-donut.html` — Donut Chart (Cơ cấu chi phí / danh mục)
3. `chart-kpi-gauge.html` — RadialBar Activity Rings (Tiến độ KPI)
4. `chart-radar-competency.html` — Radar 360° (So sánh 6 chiều Thực tế vs Chuẩn)
5. `chart-department-sales.html` — Stacked Column (Cơ cấu theo khối/quý)
6. `chart-branch-ranking.html` — Horizontal Bar Ranking (Xếp hạng chi nhánh/nhân sự)
7. `chart-activity-heatmap.html` — Heatmap Matrix (Tần suất hoạt động)
8. `chart-project-scatter.html` — Scatter Bubble (Tương quan 3 biến)
9. `chart-market-treemap.html` — Treemap (Phân bổ quy mô danh mục)
10. `chart-demographics-pie.html` — Exploded Pie (Tách lát phân khúc)
11. `chart-density-plot.html` — Gaussian Density Plot (Phân phối mật độ SLA)
12. `chart-pie-3d.html` — 3D Isometric Pie (Highcharts 3D)
13. `chart-column-3d.html` — 3D Column
14. `chart-matrix-3d.html` — 3D Matrix
15. `chart-scatter-3d.html` — 3D Scatter
16. `table-excel-data.html` — Bảng dữ liệu tương tác SheetJS (Tìm kiếm, lọc trạng thái, xuất `.xlsx`)
