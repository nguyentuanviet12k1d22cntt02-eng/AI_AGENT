/**
 * chart-revenue-trend.js — Doanh thu thực tế · mục tiêu · cùng kỳ (vùng + đường)
 * Nét: thực tế 2,5px liền + vùng tô nhạt dần về 0; mục tiêu 1,75px nét đứt trung tính;
 * cùng kỳ 2px xám lùi về sau. Trục Y bắt đầu từ 0 vì có vùng tô.
 */
ChartSystem.ready(() => {
  const { COLORS, fmt, apex, tooltip, legend, stats, dataView, focusSeries } = ChartSystem;
  const D = EnterpriseDataset;
  const monthName = (m) => 'Tháng ' + m.replace('T', '');

  const SERIES = [
    { name: 'Thực tế 2026', short: 'Thực tế', data: D.revenueActual, color: COLORS.accent, kind: 'area' },
    { name: 'Mục tiêu', short: 'Mục tiêu', data: D.revenueTarget, color: COLORS.target, kind: 'dash' },
    { name: 'Cùng kỳ 2025', short: 'Cùng kỳ', data: D.revenueLastYear, color: COLORS.context, kind: 'line' }
  ];
  const [actual, target, lastYear] = SERIES.map((s) => s.data);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const last = actual.length - 1;

  const el = document.querySelector('#chart-main');
  const chart = new ApexCharts(el, apex({
    chart: { type: 'line', height: 380 },
    series: SERIES.map((s) => ({ name: s.name, type: s.kind === 'area' ? 'area' : 'line', data: s.data })),
    colors: SERIES.map((s) => s.color),
    stroke: { width: [2.5, 1.75, 2], curve: 'monotoneCubic', dashArray: [0, 6, 0] },
    fill: {
      type: ['gradient', 'solid', 'solid'],
      opacity: [1, 1, 1],
      gradient: { type: 'vertical', shadeIntensity: 0, opacityFrom: 0.26, opacityTo: 0.01, stops: [0, 100] }
    },
    markers: { size: 0, colors: SERIES.map((s) => s.color), strokeWidth: 2, strokeColors: '#FFFFFF', hover: { size: 5 } },
    xaxis: { categories: D.months },
    yaxis: { min: 0, max: 4000, tickAmount: 4, labels: { formatter: (v) => fmt.num(v) } },
    grid: { padding: { top: 6, right: 28 } },
    annotations: {
      points: [{
        x: D.months[last],
        y: actual[last],
        marker: { size: 5, fillColor: COLORS.accent, strokeColor: '#FFFFFF', strokeWidth: 2 },
        label: {
          text: fmt.num(actual[last]),
          borderWidth: 0,
          offsetY: -8,
          style: { background: 'transparent', color: COLORS.ink, fontSize: '12px', fontWeight: 700, padding: { left: 0, right: 0, top: 0, bottom: 0 } }
        }
      }]
    },
    tooltip: {
      shared: true,
      intersect: false,
      custom: ({ dataPointIndex: i }) => {
        const vsTarget = (actual[i] / target[i] - 1) * 100;
        const vsLast = (actual[i] / lastYear[i] - 1) * 100;
        return tooltip({
          title: monthName(D.months[i]) + ' · 2026',
          rows: SERIES.map((s, k) => ({ color: s.color, kind: s.kind === 'area' ? 'line' : s.kind, name: s.short, value: fmt.trieu(s.data[i]), muted: k > 0 })),
          foot: `So với mục tiêu <b>${fmt.signed(vsTarget, 1, '%')}</b> · so với cùng kỳ <b>${fmt.signed(vsLast, 1, '%')}</b>`
        });
      }
    }
  }));
  chart.render();

  // Chú giải: rê chuột → làm nổi một đường; bấm → ẩn/hiện
  legend(document.querySelector('#revenueLegend'), SERIES.map((s) => ({ name: s.name, color: s.color, kind: s.kind })), {
    onHover: (i) => focusSeries(el, i, SERIES.length),
    onToggle: (i) => chart.toggleSeries(SERIES[i].name)
  });

  // Thẻ số liệu: tính trực tiếp từ dữ liệu, không gõ tay
  const total = sum(actual);
  const totalTarget = sum(target);
  const totalLast = sum(lastYear);
  const beatMonths = actual.filter((v, i) => v >= target[i]).length;
  const peak = actual.indexOf(Math.max(...actual));
  stats(document.querySelector('#revenueStats'), [
    { label: 'Tổng doanh thu 2026', value: fmt.tyTuTrieu(total, 1) + ' ₫', delta: { text: fmt.signed((total / totalLast - 1) * 100, 1, '%'), dir: 1, good: true }, note: 'so với 2025' },
    { label: 'Tỷ lệ đạt mục tiêu năm', value: fmt.pct(total / totalTarget * 100), delta: { text: `${beatMonths}/12 tháng`, dir: 1, good: true }, note: 'vượt chỉ tiêu' },
    { label: 'Tháng cao nhất', value: fmt.trieu(actual[peak]), delta: { text: fmt.signed((actual[peak] / target[peak] - 1) * 100, 1, '%'), dir: 1, good: true }, note: monthName(D.months[peak]).toLowerCase() + ', so với mục tiêu' },
    { label: 'Trung bình mỗi tháng', value: fmt.trieu(Math.round(total / 12)), note: 'Cùng kỳ 2025: ' + fmt.trieu(Math.round(totalLast / 12)) }
  ]);

  // Bảng số liệu tương đương (cho người cần số chính xác hoặc không dùng chuột)
  dataView(document.querySelector('#revenueTable'), {
    columns: [
      { label: 'Tháng' }, { label: 'Thực tế', align: 'right', cls: 'strong' }, { label: 'Mục tiêu', align: 'right' },
      { label: 'Chênh lệch', align: 'right' }, { label: 'Cùng kỳ 2025', align: 'right' }, { label: 'Tăng trưởng', align: 'right' }
    ],
    rows: D.months.map((m, i) => {
      const gap = actual[i] - target[i];
      return [
        monthName(m), fmt.num(actual[i]), fmt.num(target[i]),
        `<span class="${gap >= 0 ? 'good' : 'bad'}">${fmt.signed(gap, 0)}</span>`,
        fmt.num(lastYear[i]), fmt.signed((actual[i] / lastYear[i] - 1) * 100, 1, '%')
      ];
    })
  });
});
