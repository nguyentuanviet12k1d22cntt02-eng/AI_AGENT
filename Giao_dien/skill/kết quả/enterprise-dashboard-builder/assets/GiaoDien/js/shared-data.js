/**
 * SHARED ENTERPRISE BUSINESS DATASET & FORMATTERS
 * Dùng chung cho Master Dashboard (index.html) và tất cả biểu đồ trong thư mục pages/
 */

// Hàm mật độ chuẩn N(μ, σ) — sinh đường cong khớp đúng các tham số thống kê công bố
function gaussianDensity(x, mean, sd) {
  return Math.exp(-0.5 * Math.pow((x - mean) / sd, 2)) / (sd * Math.sqrt(2 * Math.PI));
}
// Lưới đều 0 → 7,5 giây, bước 0,1 giây
const DENSITY_GRID = Array.from({ length: 76 }, (_, i) => i / 10);

const EnterpriseDataset = {
  kpis: {
    revenue: 28450000000,
    revenueGrowth: 15.4,
    revenueTarget: 32000000000,
    expenses: 16120000000,
    expensesDiff: -4.2,
    netProfit: 12330000000,
    profitMargin: 43.3,
    profitGrowth: 18.2,
    kpiProgress: 88.9
  },

  months: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'],
  revenueActual: [1850, 2100, 2350, 2200, 2600, 2900, 2750, 3100, 3350, 3150, 3500, 3850],
  revenueTarget: [2000, 2000, 2200, 2400, 2500, 2700, 2800, 3000, 3200, 3300, 3400, 3600],
  revenueLastYear: [1500, 1700, 1950, 1800, 2150, 2400, 2300, 2600, 2750, 2700, 2950, 3200],

  departments: {
    quarters: ['Quý 1', 'Quý 2', 'Quý 3', 'Quý 4'],
    series: [
      { name: 'Doanh nghiệp (B2B)', data: [2800, 3400, 3900, 4800] },
      { name: 'Bán lẻ & chuỗi cửa hàng (B2C)', data: [1950, 2400, 2650, 3100] },
      { name: 'Tư vấn quản trị', data: [980, 1250, 1420, 1680] },
      { name: 'Phần mềm SaaS', data: [570, 750, 930, 1120] }
    ]
  },

  expenses: {
    labels: ['Lương & nhân sự', 'Marketing & tiếp thị', 'Cơ sở vật chất & thuê văn phòng', 'Hạ tầng công nghệ & cloud', 'Chi phí vận hành khác'],
    values: [42, 22, 14, 12, 10]
  },

  branches: {
    names: ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Bình Dương', 'Cần Thơ', 'Hải Phòng'],
    revenues: [9850, 8920, 3650, 2480, 1950, 1600]
  },

  radar: {
    categories: ['Năng suất (KPI)', 'Chất lượng dịch vụ', 'Tốc độ giao hàng', 'Đổi mới & sáng tạo', 'Hợp tác đội ngũ', 'Kiểm soát chi phí'],
    actual: [88, 92, 85, 78, 90, 84],
    target: [85, 88, 80, 85, 85, 80]
  },

  heatmap: [
    { name: 'Chủ nhật', data: [12, 18, 25, 20, 14] },
    { name: 'Thứ Bảy',  data: [28, 42, 55, 48, 32] },
    { name: 'Thứ Sáu',  data: [65, 88, 94, 82, 58] },
    { name: 'Thứ Năm',  data: [72, 95, 98, 86, 64] },
    { name: 'Thứ Tư',   data: [70, 92, 96, 85, 60] },
    { name: 'Thứ Ba',   data: [68, 90, 91, 84, 56] },
    { name: 'Thứ Hai',  data: [82, 98, 95, 88, 62] }
  ],

  projectsScatter: [
    { name: 'Hệ thống trọng điểm', data: [[320, 890, 45]] },
    { name: 'Chuyển đổi số', data: [[550, 1420, 60]] },
    { name: 'Triển khai ERP', data: [[780, 1950, 75]] },
    { name: 'Ứng dụng di động', data: [[210, 620, 30]] },
    { name: 'Chiến dịch quảng bá', data: [[430, 980, 40]] },
    { name: 'Tối ưu chuỗi cung ứng', data: [[610, 1580, 50]] },
    { name: 'Trợ lý AI chatbot', data: [[180, 540, 25]] }
  ],

  marketTreemap: [
    { x: 'Dịch vụ đám mây', y: 420 },
    { x: 'Bảo mật & an ninh mạng', y: 310 },
    { x: 'Tư vấn chuyển đổi số', y: 280 },
    { x: 'Phần mềm ERP', y: 240 },
    { x: 'Hạ tầng IT', y: 190 },
    { x: 'Ứng dụng di động & web', y: 160 },
    { x: 'AI & tự động hóa', y: 140 },
    { x: 'Đào tạo & bảo trì', y: 90 }
  ],

  tableRows: [
    { id: 'HD-2026-089', customer: 'Tập đoàn Công nghệ VinTech', department: 'Khối Doanh Nghiệp', manager: 'Trần Minh Đức', value: 1450000000, date: '2026-11-02', status: 'Hoàn thành' },
    { id: 'HD-2026-088', customer: 'Ngân hàng TMCP Phương Đông', department: 'Giải Pháp SaaS', manager: 'Nguyễn Bích Ngọc', value: 890000000, date: '2026-11-01', status: 'Đang thực hiện' },
    { id: 'HD-2026-087', customer: 'Công ty CP Đầu tư Sài Gòn', department: 'Khối Tư Vấn', manager: 'Lê Hoàng Nam', value: 650000000, date: '2026-10-29', status: 'Hoàn thành' },
    { id: 'HD-2026-086', customer: 'Chuỗi Bán lẻ An Khang Group', department: 'Khối Bán Lẻ', manager: 'Phạm Thu Hằng', value: 1280000000, date: '2026-10-27', status: 'Hoàn thành' },
    { id: 'HD-2026-085', customer: 'Tập đoàn Dược Phẩm Quốc Tế', department: 'Khối Doanh Nghiệp', manager: 'Vũ Quốc Huy', value: 2150000000, date: '2026-10-25', status: 'Chờ duyệt' },
    { id: 'HD-2026-084', customer: 'Tổng Công ty Vận tải & Kho vận', department: 'Giải Pháp SaaS', manager: 'Đỗ Hải Đăng', value: 720000000, date: '2026-10-22', status: 'Đang thực hiện' },
    { id: 'HD-2026-083', customer: 'Bảo hiểm Hùng Vương', department: 'Khối Tư Vấn', manager: 'Trần Minh Đức', value: 540000000, date: '2026-10-20', status: 'Hoàn thành' },
    { id: 'HD-2026-082', customer: 'Công ty Thực phẩm GreenFarm', department: 'Khối Bán Lẻ', manager: 'Hoàng Kim Yến', value: 980000000, date: '2026-10-18', status: 'Hoàn thành' },
    { id: 'HD-2026-081', customer: 'Tập đoàn Khách sạn Eden', department: 'Khối Doanh Nghiệp', manager: 'Nguyễn Bích Ngọc', value: 1650000000, date: '2026-10-15', status: 'Trễ hạn' },
    { id: 'HD-2026-080', customer: 'Trung tâm Ngoại ngữ Quốc Tế', department: 'Giải Pháp SaaS', manager: 'Lê Hoàng Nam', value: 430000000, date: '2026-10-12', status: 'Hoàn thành' }
  ],

  demographics: {
    title: 'Cơ cấu độ tuổi khách hàng',
    totalUsers: 1000000,
    averageAge: 36.8,
    ageStdDev: 4.2,
    categories: [
      { id: 'children', label: '0–18 tuổi', group: 'Trẻ em & thiếu niên', range: 'Dưới 18 tuổi', percentage: 23.59, count: 235900, color: '#96A2FE', tag: 'Tiềm năng học đường', arpu: 480000, ltv: 2.4, strategy: 'Sản phẩm giáo dục, thể thao & giải trí' },
      { id: 'young_adults', label: '19–25 tuổi', group: 'Thanh niên Gen Z', range: '19–25 tuổi', percentage: 8.71, count: 87100, color: '#7B84FF', tag: 'Gen Z năng động', arpu: 850000, ltv: 3.1, strategy: 'Gói ưu đãi công nghệ & thời trang tiện lợi' },
      { id: 'working_adults', label: '26–34 tuổi', group: 'Người trẻ đi làm', range: '26–34 tuổi', percentage: 12.47, count: 124700, color: '#6365F8', tag: 'Lực lượng lao động chính', arpu: 1650000, ltv: 4.5, strategy: 'Tài chính cá nhân, nhà ở & du lịch trải nghiệm' },
      { id: 'mature_adults', label: '35–54 tuổi', group: 'Trung niên', range: '35–54 tuổi', percentage: 25.52, count: 255200, color: '#5150D8', tag: 'Tỷ trọng lớn nhất', arpu: 2900000, ltv: 6.8, strategy: 'Đầu tư tài chính, bảo hiểm gia đình & tiêu dùng cao cấp' },
      { id: 'senior_adults', label: '55–64 tuổi', group: 'Tiền hưu trí', range: '55–64 tuổi', percentage: 13.18, count: 131800, color: '#403EB1', isExploded: true, tag: 'Phân khúc mục tiêu', arpu: 3450000, ltv: 7.2, strategy: 'Chăm sóc sức khỏe chuyên sâu, nghỉ dưỡng & bảo an' },
      { id: 'seniors', label: 'Từ 65 tuổi', group: 'Người cao tuổi', range: 'Từ 65 tuổi trở lên', percentage: 16.53, count: 165300, color: '#303085', tag: 'Khách hàng thâm niên', arpu: 1850000, ltv: 5.0, strategy: 'Sức khỏe dưỡng lão, thực phẩm chức năng & dịch vụ an sinh' }
    ]
  },

  densityData: {
    title: 'Phân Phối Mật Độ Xác Suất (Gaussian Kernel Density Estimation)',
    subtitle: 'Đo lường thời gian xử lý giao dịch hệ thống & Độ lệch chuẩn 6 Sigma (50,000 sự kiện)',
    unit: 'Giây (s)',
    stats: {
      mean: 3.50,
      median: 3.48,
      mode: 3.50,
      peakDensity: 0.2829,
      stdDev: 1.41,
      variance: 1.99,
      skewness: 0.08,
      sampleSize: 50000,
      slaLimit: 5.50
    },
    // Lưới đều 0 → 7,5 s (bước 0,1 s). Đường thực tế = N(3,50; 1,41) → đỉnh 0,2829 tại 3,50 s,
    // khớp đúng μ, σ và các phân vị P10…P99 bên dưới. Chuẩn mục tiêu = N(2,00; 1,09), đỉnh 0,366.
    benchmark: { mean: 2.0, stdDev: 1.09 },
    intervals: DENSITY_GRID,
    actualKDE: DENSITY_GRID.map((x) => Math.round(gaussianDensity(x, 3.5, 1.41) * 10000) / 10000),
    targetBenchmark: DENSITY_GRID.map((x) => Math.round(gaussianDensity(x, 2.0, 1.09) * 10000) / 10000),
    zones: [
      {
        id: 'zone1',
        range: '0.0s - 1.5s',
        label: 'Tốc Độ Vượt Trội (Ultra Fast)',
        share: '8.2%',
        count: 4100,
        color: '#10B981',
        desc: 'Giao dịch hoàn tất tức thì trong cache memory'
      },
      {
        id: 'zone2',
        range: '1.5s - 2.8s',
        label: 'Tốc Độ Cao (Fast Optimal)',
        share: '22.8%',
        count: 11400,
        color: '#06B6D4',
        desc: 'Xử lý qua mạng cục bộ và tối ưu hóa truy vấn'
      },
      {
        id: 'zone3',
        range: '2.8s - 4.2s',
        label: 'Vùng Đỉnh Mật Độ (Peak Density Distribution)',
        share: '38.0%',
        count: 19000,
        color: '#8B5CF6',
        isPeak: true,
        desc: 'Khu vực tập trung đông đảo nhất của phân phối chuẩn Gaussian'
      },
      {
        id: 'zone4',
        range: '4.2s - 5.5s',
        label: 'Mức Tiêu Chuẩn (Standard SLA)',
        share: '22.8%',
        count: 11400,
        color: '#F59E0B',
        desc: 'Truy vấn cơ sở dữ liệu lớn có xác thực đa tầng'
      },
      {
        id: 'zone5',
        range: 'Trên 5.5s',
        label: 'Ngưỡng Cảnh Báo Trễ (High Latency)',
        share: '8.2%',
        count: 4100,
        color: '#EF4444',
        desc: 'Vượt trần cam kết SLA (> 5.5s), cần kích hoạt Auto-Scaling'
      }
    ],
    percentiles: [
      { p: 'P10', val: '1.69s', desc: '10% giao dịch nhanh nhất thế giới' },
      { p: 'P25', val: '2.55s', desc: 'Phần tư thứ nhất (Q1)' },
      { p: 'P50 (Median)', val: '3.48s', desc: '50% giao dịch nằm dưới mốc này' },
      { p: 'P75', val: '4.45s', desc: 'Phần tư thứ ba (Q3)' },
      { p: 'P90', val: '5.31s', desc: '90% giao dịch đạt chuẩn cam kết' },
      { p: 'P99', val: '6.78s', desc: 'Độ trễ biên (Edge Case Outliers)' }
    ]
  },

  pie3DData: {
    title: 'Phân Bổ Doanh Thu Phân Khúc Thị Trường (3D Isometric Pie)',
    subtitle: 'Mô hình hóa tỷ trọng doanh số 48.5 Tỷ VNĐ qua 5 khối thị trường chiến lược với góc nghiêng phối cảnh 3D',
    totalRevenue: 48500000000,
    segments: [
      {
        id: 'standard',
        name: 'Phân khúc tiêu chuẩn',
        code: 'STD-TIER',
        percentage: 28,
        value: 13580000000,
        color: '#4F46E5',
        icon: 'users',
        growth: '+14.5%',
        margin: '38.2%',
        desc: 'Khách hàng cá nhân và gói dịch vụ phổ thông',
        calloutPos: 'top-right'
      },
      {
        id: 'trial',
        name: 'Khách hàng trải nghiệm mới',
        code: 'NEW-TRIAL',
        percentage: 8,
        value: 3880000000,
        color: '#0D9488',
        icon: 'user-plus',
        growth: '+28.4%',
        margin: '25.0%',
        desc: 'Người dùng thử nghiệm chuyển đổi phễu bán hàng',
        calloutPos: 'top'
      },
      {
        id: 'enterprise',
        name: 'Đối tác khối doanh nghiệp',
        code: 'B2B-CORP',
        percentage: 24,
        value: 11640000000,
        color: '#F59E0B',
        icon: 'briefcase',
        growth: '+18.2%',
        margin: '46.5%',
        desc: 'Các tập đoàn đa quốc gia và hợp đồng dài hạn',
        calloutPos: 'top-left'
      },
      {
        id: 'direct',
        name: 'Kênh phân phối trực tiếp',
        code: 'DIRECT-D2C',
        percentage: 18,
        value: 8730000000,
        color: '#E11D48',
        icon: 'shopping-bag',
        growth: '+12.0%',
        margin: '41.8%',
        desc: 'Hệ thống chuỗi showroom và sàn thương mại điện tử',
        calloutPos: 'bottom-left'
      },
      {
        id: 'vip',
        name: 'Khách hàng chiến lược VIP',
        code: 'KEY-VIP',
        percentage: 22,
        value: 10670000000,
        color: '#0EA5E9',
        sliced: true, // Lát cắt nhấc bổng 3D
        icon: 'crown',
        growth: '+22.6%',
        margin: '52.4%',
        desc: 'Top 100 tài khoản đóng góp biên lợi nhuận cao nhất',
        calloutPos: 'bottom-right'
      }
    ]
  }
};

function formatVND(value, isShort = false) {
  if (value === undefined || value === null) return '0 ₫';
  const nf = (digits) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: digits });
  if (isShort) {
    if (Math.abs(value) >= 1e9) return nf(2).format(value / 1e9) + ' tỷ ₫';
    if (Math.abs(value) >= 1e6) return nf(0).format(value / 1e6) + ' tr ₫';
  }
  return nf(0).format(value) + ' ₫';
}
