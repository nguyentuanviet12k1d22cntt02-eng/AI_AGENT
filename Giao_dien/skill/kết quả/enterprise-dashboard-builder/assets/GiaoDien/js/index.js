/**
 * index.js — Dashboard tổng
 * Các biểu đồ thu nhỏ dùng CHUNG hệ thống thiết kế với 12 khối chi tiết (chart-system.js):
 * cùng bảng màu, nét, lưới, định dạng số vi-VN và tooltip — sang trang chi tiết không bị "đổi giọng".
 */
ChartSystem.ready(() => {
  const { COLORS, CAT, ORD6, SEQ8, HEAT5, fmt, apex, tooltip, textOn, esc, key, alpha } = ChartSystem;
  const D = EnterpriseDataset;
  const $ = (sel) => document.querySelector(sel);
  const make = (sel, opts) => {
    const el = $(sel);
    if (!el) return null;
    const chart = new ApexCharts(el, opts);
    chart.render();
    return chart;
  };
  const LEGEND = {
    show: true,
    position: 'top',
    horizontalAlign: 'left',
    fontSize: '12px',
    fontWeight: 500,
    labels: { colors: COLORS.ink2 },
    markers: { size: 5, shape: 'square', strokeWidth: 0 },
    itemMargin: { horizontal: 10, vertical: 2 }
  };
  const CARD_H = 280;   // mọi ô trong lưới cao bằng nhau

  /* ---------------- 1. Sparkline trong 4 thẻ KPI (một màu nhấn, nhẹ) ---------------- */
  const spark = (sel, data) => make(sel, apex({
    chart: { type: 'area', height: 38, sparkline: { enabled: true }, animations: { enabled: false } },
    series: [{ name: '', data }],
    colors: [COLORS.accent],
    stroke: { width: 2, curve: 'monotoneCubic' },
    fill: { type: 'gradient', gradient: { shadeIntensity: 0, opacityFrom: 0.22, opacityTo: 0, stops: [0, 100] } },
    tooltip: { enabled: false }
  }));
  spark('#spark-rev', [28, 40, 36, 52, 48, 60, 68]);
  spark('#spark-exp', [45, 52, 48, 55, 42, 40, 38]);
  spark('#spark-prof', [20, 25, 30, 28, 38, 42, 50]);
  spark('#spark-kpi', [75, 78, 80, 84, 82, 86, 89]);

  /* ---------------- 2. Doanh thu: thực tế · mục tiêu · cùng kỳ ---------------- */
  const REV = [
    { name: 'Thực tế 2026', type: 'area', data: D.revenueActual, color: COLORS.accent, kind: 'line' },
    { name: 'Mục tiêu', type: 'line', data: D.revenueTarget, color: COLORS.target, kind: 'dash' },
    { name: 'Cùng kỳ 2025', type: 'line', data: D.revenueLastYear, color: COLORS.context, kind: 'line' }
  ];
  make('#chart-revenue-main', apex({
    chart: { type: 'line', height: CARD_H },
    series: REV.map((s) => ({ name: s.name, type: s.type, data: s.data })),
    colors: REV.map((s) => s.color),
    stroke: { width: [2.5, 1.75, 2], curve: 'monotoneCubic', dashArray: [0, 6, 0] },
    fill: { type: ['gradient', 'solid', 'solid'], opacity: [1, 1, 1], gradient: { type: 'vertical', shadeIntensity: 0, opacityFrom: 0.24, opacityTo: 0.01, stops: [0, 100] } },
    markers: { size: 0, colors: REV.map((s) => s.color), strokeWidth: 2, strokeColors: '#FFFFFF', hover: { size: 4 } },
    xaxis: { categories: D.months },
    yaxis: { min: 0, max: 4000, tickAmount: 4, labels: { formatter: (v) => fmt.num(v) } },
    legend: LEGEND,
    tooltip: {
      shared: true,
      intersect: false,
      custom: ({ dataPointIndex: i }) => tooltip({
        title: 'Tháng ' + (i + 1) + ' · triệu đồng',
        rows: REV.map((s, k) => ({ color: s.color, kind: s.kind, name: s.name, value: fmt.num(s.data[i]), muted: k > 0 }))
      })
    }
  }));

  /* ---------------- 3. Cơ cấu chi phí OPEX (vành khuyên) ---------------- */
  make('#chart-expense-donut', apex({
    chart: { type: 'donut', height: CARD_H },
    series: D.expenses.values,
    labels: D.expenses.labels,
    colors: [CAT[0], CAT[1], CAT[2], CAT[3], COLORS.context],
    stroke: { width: 2, colors: ['#FFFFFF'] },
    plotOptions: {
      pie: {
        expandOnClick: false,
        donut: {
          size: '70%',
          labels: {
            show: true,
            name: { fontSize: '12px', fontWeight: 600, color: COLORS.ink3, offsetY: 18 },
            value: { fontSize: '22px', fontWeight: 700, color: COLORS.ink, offsetY: -12, formatter: (v) => fmt.pct(Number(v), 0) },
            total: { show: true, label: 'Tổng ngân sách', fontSize: '12px', fontWeight: 600, color: COLORS.ink3, formatter: () => '16,12 tỷ ₫' }
          }
        }
      }
    },
    legend: { ...LEGEND, position: 'bottom', horizontalAlign: 'center' },
    tooltip: { enabled: false }
  }));

  /* ---------------- 4. KPI 3 vòng ---------------- */
  const RING = [CAT[0], CAT[1], CAT[2]];
  make('#chart-kpi-radial', apex({
    chart: { type: 'radialBar', height: CARD_H },
    series: [88, 94, 91],
    labels: ['Doanh số', 'Hài lòng (CSAT)', 'Vận hành'],
    colors: RING,
    plotOptions: {
      radialBar: {
        hollow: { size: '40%' },
        track: { background: RING.map((c) => alpha(c, 0.13)), strokeWidth: '100%', margin: 6 },
        dataLabels: {
          name: { fontSize: '12px', fontWeight: 600, color: COLORS.ink3, offsetY: -6 },
          value: { fontSize: '22px', fontWeight: 700, color: COLORS.ink, offsetY: 4, formatter: (v) => fmt.pct(Number(v)) },
          total: { show: true, label: 'KPI tổng hợp', fontSize: '12px', fontWeight: 600, color: COLORS.ink3, formatter: () => fmt.pct(0.4 * 88 + 0.3 * 94 + 0.3 * 91) }
        }
      }
    },
    stroke: { lineCap: 'round' }
  }));

  /* ---------------- 5. Radar năng lực ---------------- */
  make('#chart-radar-main', apex({
    chart: { type: 'radar', height: CARD_H },
    series: [
      { name: 'Thực tế', data: [92, 94, 87, 79, 91, 88] },
      { name: 'Chuẩn HĐQT', data: [85, 88, 82, 85, 85, 82] }
    ],
    colors: [COLORS.accent, COLORS.target],
    stroke: { width: [2, 1.5], dashArray: [0, 5] },
    fill: { opacity: [0.12, 0] },
    markers: { size: [3, 0], colors: ['#FFFFFF'], strokeColors: [COLORS.accent], strokeWidth: 2 },
    plotOptions: { radar: { size: 84, polygons: { strokeColors: '#E3E8EF', connectorColors: '#E3E8EF', fill: { colors: ['#FFFFFF', '#FAFBFD'] } } } },
    yaxis: { min: 50, max: 100, tickAmount: 5, show: false },
    xaxis: {
      categories: ['Năng suất', 'Chất lượng', 'Tốc độ', 'Đổi mới', 'Đội ngũ', 'Chi phí'],
      labels: { style: { colors: Array(6).fill(COLORS.ink2), fontSize: '11.5px', fontWeight: 600 } }
    },
    legend: { ...LEGEND, position: 'bottom', horizontalAlign: 'center' },
    tooltip: { marker: { show: true }, y: { formatter: (v) => v + ' / 100' } }
  }));

  /* ---------------- 6. Doanh số theo khối (cột chồng) ---------------- */
  make('#chart-department-sales', apex({
    chart: { type: 'bar', height: CARD_H, stacked: true },
    series: D.departments.series,
    colors: CAT.slice(0, 4),
    fill: { opacity: 1 },
    plotOptions: { bar: { columnWidth: '42%', borderRadius: 4, borderRadiusApplication: 'end', borderRadiusWhenStacked: 'last' } },
    stroke: { show: true, width: 2, colors: ['#FFFFFF'] },
    xaxis: { categories: D.departments.quarters, crosshairs: { show: false } },
    yaxis: { min: 0, max: 12000, tickAmount: 4, labels: { formatter: (v) => fmt.num(v / 1000) + ' tỷ' } },
    legend: { ...LEGEND, position: 'bottom' },
    states: { hover: { filter: { type: 'darken', value: 0.92 } } },
    tooltip: { shared: true, intersect: false, marker: { show: true }, y: { formatter: (v) => fmt.trieu(v) } }
  }));

  /* ---------------- 7. Xếp hạng chi nhánh (một màu, số ở cuối thanh) ---------------- */
  make('#chart-branch-ranking', apex({
    chart: { type: 'bar', height: CARD_H },
    series: [{ name: 'Doanh số', data: D.branches.revenues }],
    colors: [COLORS.accent],
    fill: { opacity: 1 },
    plotOptions: { bar: { horizontal: true, barHeight: '46%', borderRadius: 4, borderRadiusApplication: 'end', dataLabels: { position: 'top' } } },
    dataLabels: { enabled: true, textAnchor: 'start', offsetX: 10, formatter: (v) => fmt.num(v), style: { fontSize: '11.5px', fontWeight: 700, colors: [COLORS.ink] } },
    xaxis: { categories: D.branches.names, min: 0, max: 12000, tickAmount: 4, crosshairs: { show: false }, labels: { formatter: (v) => fmt.num(Number(v) / 1000) + ' tỷ' } },
    yaxis: { labels: { style: { colors: COLORS.ink2, fontSize: '12px', fontWeight: 600 } } },
    grid: { xaxis: { lines: { show: true } }, yaxis: { lines: { show: false } }, padding: { right: 20 } },
    tooltip: { y: { formatter: (v) => fmt.trieu(v) } }
  }));

  /* ---------------- 8. Bản đồ nhiệt (5 bậc một sắc độ) ---------------- */
  const BINS = [[0, 29, 'Dưới 30'], [30, 59, '30–59'], [60, 79, '60–79'], [80, 89, '80–89'], [90, 1000, 'Từ 90']];
  make('#chart-activity-heatmap', apex({
    chart: { type: 'heatmap', height: CARD_H },
    series: D.heatmap,
    colors: [COLORS.accent],
    plotOptions: { heatmap: { radius: 4, enableShades: false, colorScale: { ranges: BINS.map(([from, to, name], i) => ({ from, to, name, color: HEAT5[i] })) } } },
    stroke: { width: 2, colors: ['#FFFFFF'] },
    xaxis: { categories: ['8–10h', '10–12h', '13–15h', '15–17h', '17–19h'], axisBorder: { show: false }, crosshairs: { show: false } },
    yaxis: { labels: { style: { colors: COLORS.ink2, fontSize: '12px', fontWeight: 600 } } },
    grid: { show: false },
    legend: { ...LEGEND, position: 'bottom' },
    tooltip: { y: { formatter: (v) => v + ' hồ sơ' } }
  }));

  /* ---------------- 9. Bong bóng dự án (màu = ROI, dải tuần tự) ---------------- */
  const P = D.projectsScatter.map((p) => {
    const [budget, profit, team] = p.data[0];
    return { name: p.name, budget, profit, team, roi: profit / budget };
  });
  const rMin = Math.min(...P.map((p) => p.roi));
  const rMax = Math.max(...P.map((p) => p.roi));
  const SCALE = ORD6.slice(1);
  P.forEach((p) => { p.color = SCALE[Math.round((p.roi - rMin) / (rMax - rMin) * (SCALE.length - 1))]; });
  make('#chart-project-scatter', apex({
    chart: { type: 'bubble', height: CARD_H },
    series: P.map((p) => ({ name: p.name, data: [[p.budget, p.profit, p.team]] })),
    colors: P.map((p) => p.color),
    fill: { opacity: 0.94 },
    stroke: { width: 2, colors: ['#FFFFFF'] },
    plotOptions: { bubble: { zScaling: true, minBubbleRadius: 8, maxBubbleRadius: 22 } },
    xaxis: { type: 'numeric', min: 0, max: 900, tickAmount: 3, crosshairs: { show: false }, labels: { formatter: (v) => fmt.num(Number(v)) } },
    yaxis: { min: 0, max: 2500, tickAmount: 5, labels: { formatter: (v) => fmt.num(v) } },
    grid: { xaxis: { lines: { show: true } } },
    tooltip: {
      intersect: true,
      custom: ({ seriesIndex: s }) => tooltip({
        title: P[s].name,
        rows: [
          { color: P[s].color, kind: 'circle', name: 'ROI', value: fmt.num(P[s].roi, 2) + '×' },
          { color: COLORS.context, kind: 'square', name: 'Ngân sách', value: fmt.trieu(P[s].budget), muted: true },
          { color: COLORS.context, kind: 'square', name: 'Lợi nhuận', value: fmt.trieu(P[s].profit), muted: true }
        ]
      })
    }
  }));

  /* ---------------- 10. Treemap thị trường (một sắc độ theo thứ hạng, nhãn trái-trên) ---------------- */
  const T = [...D.marketTreemap].sort((a, b) => b.y - a.y);
  const tTotal = T.reduce((a, t) => a + t.y, 0);
  T.forEach((t, i) => { t.color = SEQ8[SEQ8.length - 1 - i]; t.text = textOn(t.color); });
  const treemapEl = $('#chart-market-treemap');
  function placeTreemapLabels() {
    if (!treemapEl) return;
    let layer = treemapEl.querySelector('.tm-labels');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'tm-labels';
      treemapEl.appendChild(layer);
    }
    layer.innerHTML = '';
    const box = treemapEl.getBoundingClientRect();
    treemapEl.querySelectorAll('.apexcharts-treemap-rect').forEach((rect, i) => {
      const fill = (rect.getAttribute('fill') || '').toLowerCase();
      const t = T.find((x) => x.color.toLowerCase() === fill) || T[i];
      const r = rect.getBoundingClientRect();
      if (!t || r.width < 64 || r.height < 34) return;
      const d = document.createElement('div');
      d.className = 'tm-label' + (r.height < 60 ? ' is-compact' : '');
      d.style.left = (r.left - box.left) + 'px';
      d.style.top = (r.top - box.top) + 'px';
      d.style.width = r.width + 'px';
      d.style.height = r.height + 'px';
      d.style.color = t.text;
      d.innerHTML = `<span class="tm-label__name">${esc(t.x)}</span><span class="tm-label__val">${fmt.pct(t.y / tTotal * 100)}</span>`;
      layer.appendChild(d);
    });
  }
  make('#chart-market-treemap', apex({
    chart: { type: 'treemap', height: CARD_H, events: { mounted: placeTreemapLabels, updated: placeTreemapLabels, animationEnd: placeTreemapLabels } },
    series: [{ name: 'Doanh thu', data: T.map((t) => ({ x: t.x, y: t.y, fillColor: t.color })) }],
    colors: T.map((t) => t.color),
    plotOptions: { treemap: { distributed: true, enableShades: false, borderRadius: 4 } },
    stroke: { width: 2, colors: ['#FFFFFF'] },
    dataLabels: { enabled: false },
    states: { hover: { filter: { type: 'darken', value: 0.9 } } },
    tooltip: { y: { formatter: (v) => fmt.num(v) + ' tỷ · ' + fmt.pct(v / tTotal * 100) } }
  }));

  /* ---------------- 10B. Cơ cấu độ tuổi (dải thứ bậc) ---------------- */
  const demo = D.demographics.categories;
  const demoEl = $('#chart-demographics-pie-index');
  const paintDemo = () => {
    if (!demoEl) return;
    demoEl.querySelectorAll('.apexcharts-pie-label').forEach((t) => {
      const c = demo.find((x) => fmt.pct(x.percentage) === t.textContent);
      if (c) t.setAttribute('fill', textOn(c.color));
    });
  };
  make('#chart-demographics-pie-index', apex({
    chart: { type: 'pie', height: CARD_H, events: { mounted: paintDemo, updated: paintDemo, animationEnd: paintDemo } },
    series: demo.map((c) => c.percentage),
    labels: demo.map((c) => c.label),
    colors: demo.map((c) => c.color),
    stroke: { show: true, width: 2, colors: ['#FFFFFF'] },
    plotOptions: { pie: { expandOnClick: false, customScale: 0.95, dataLabels: { offset: -8, minAngleToShowLabel: 12 } } },
    dataLabels: { enabled: true, formatter: (v) => fmt.pct(v), style: { fontSize: '11.5px', fontWeight: 700, colors: ['#FFFFFF'] }, dropShadow: { enabled: false } },
    legend: { ...LEGEND, position: 'right', horizontalAlign: 'center', fontSize: '11.5px', markers: { size: 5, shape: 'square', strokeWidth: 0 } },
    tooltip: { y: { formatter: (v) => fmt.pct(v, 2) } }
  }));
  const demoLegend = $('#index-demographics-legend');
  if (demoLegend) {
    demoLegend.innerHTML = demo.map((c) => `
      <div class="idx-legend-item${c.isExploded ? ' is-target' : ''}">
        ${key(c.color, 'square')}
        <div class="idx-legend-item__text"><strong>${esc(c.label)}</strong><span>${esc(c.group)}</span></div>
        <span class="idx-legend-item__val">${fmt.pct(c.percentage)}</span>
      </div>`).join('');
  }

  /* ---------------- 10C. Mật độ phân phối (trục số, chú thích μ và SLA) ---------------- */
  const K = D.densityData;
  const slaStop = (K.stats.slaLimit / 7.5) * 100;
  make('#chart-density-index', apex({
    chart: { type: 'area', height: CARD_H },
    series: [{ name: 'Mật độ f(x)', data: K.intervals.map((x, i) => [x, K.actualKDE[i]]) }],
    colors: [COLORS.accent],
    stroke: { width: 2, curve: 'monotoneCubic' },
    fill: {
      type: 'gradient',
      gradient: {
        type: 'horizontal',
        colorStops: [
          { offset: 0, color: COLORS.accent, opacity: 0.16 },
          { offset: slaStop, color: COLORS.accent, opacity: 0.16 },
          { offset: slaStop, color: COLORS.critical, opacity: 0.22 },
          { offset: 100, color: COLORS.critical, opacity: 0.22 }
        ]
      }
    },
    xaxis: { type: 'numeric', min: 0, max: 7.5, tickAmount: 15, labels: { formatter: (v) => (Math.abs(v - Math.round(v)) < 0.001 ? Math.round(v) + ' s' : '') } },
    yaxis: { min: 0, max: 0.35, tickAmount: 7, labels: { formatter: (v) => fmt.num(v, 2) } },
    annotations: {
      xaxis: [
        { x: K.stats.mean, borderColor: COLORS.accent, strokeDashArray: 5, label: { text: `μ = ${fmt.num(K.stats.mean, 2)} s`, orientation: 'horizontal', position: 'top', borderWidth: 0, style: { background: '#EEF2FF', color: '#4338CA', fontSize: '11.5px', fontWeight: 600 } } },
        { x: K.stats.slaLimit, borderColor: COLORS.critical, strokeDashArray: 5, label: { text: `SLA ${fmt.num(K.stats.slaLimit, 1)} s`, orientation: 'horizontal', position: 'top', borderWidth: 0, style: { background: '#FEF2F2', color: '#B91C1C', fontSize: '11.5px', fontWeight: 600 } } }
      ]
    },
    tooltip: { shared: true, intersect: false, x: { formatter: (v) => 'Thời gian ' + fmt.num(v, 1) + ' s' }, y: { formatter: (v) => fmt.num(v, 3) } }
  }));

  /* ---------------- 10D. Cơ cấu doanh thu 5 phân khúc — tròn 3D thật (Highcharts 3D) ---------------- */
  const segs = D.pie3DData.segments;
  const SHORT3D = { standard: 'Tiêu chuẩn', trial: 'Trải nghiệm', enterprise: 'Doanh nghiệp', direct: 'Trực tiếp', vip: 'VIP' };
  if ($('#chart-pie3d-index-widget') && window.Highcharts) {
    Highcharts.setOptions({ lang: { decimalPoint: ',', thousandsSep: '.' } });
    Highcharts.chart('chart-pie3d-index-widget', {
      chart: {
        type: 'pie',
        height: CARD_H,
        backgroundColor: 'transparent',
        spacing: [4, 4, 4, 4],
        style: { fontFamily: ChartSystem.FONT },
        options3d: { enabled: true, alpha: 50, beta: 0, depth: 30, viewDistance: 25 }
      },
      title: { text: null },
      credits: { enabled: false },
      accessibility: { enabled: false },
      legend: {
        enabled: true,
        layout: 'horizontal',
        align: 'center',
        verticalAlign: 'bottom',
        itemDistance: 14,
        symbolRadius: 3,
        symbolHeight: 10,
        symbolWidth: 10,
        itemMarginBottom: 6,
        itemStyle: { fontSize: '12px', fontWeight: '500', color: COLORS.ink2 },
        labelFormatter() { return `${esc(this.name)} <b>${fmt.pct(this.percentage, 0)}</b>`; }
      },
      // Ô nhỏ: tooltip nổi sẽ che khối 3D → tắt; chú giải bên dưới đã ghi đủ tỷ trọng
      tooltip: { enabled: false },
      plotOptions: {
        pie: {
          size: '124%',   // góc nghiêng làm khối dẹt → được phép lớn hơn 100% chiều cao vùng vẽ
          center: ['50%', '44%'],
          depth: 30,
          slicedOffset: 14,
          showInLegend: true,
          allowPointSelect: true,
          cursor: 'pointer',
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.7)',
          states: { inactive: { opacity: 0.45 } },
          // phần trăm đã có trong chú giải → không in lên lát (nhãn trong khối 3D dễ lệch mép)
          dataLabels: {
            enabled: false,
            distance: -26,
            style: { fontSize: '11.5px', fontWeight: '700', textOutline: 'none' },
            formatter() {
              return this.percentage < 10 ? '' : `<span style="color:${textOn(this.color)}">${fmt.pct(this.percentage, 0)}</span>`;
            }
          }
        }
      },
      series: [{
        name: 'Doanh thu',
        data: segs.map((s) => ({ name: SHORT3D[s.id] || s.name, y: s.percentage, color: s.color, sliced: !!s.sliced, selected: !!s.sliced }))
      }]
    });
  }

  /* ---------------- 10E. Doanh thu dạng cột 3D (Highcharts 3D) ---------------- */
  if ($('#chart-column3d-index') && window.Highcharts) {
    Highcharts.chart('chart-column3d-index', {
      chart: {
        type: 'column',
        height: CARD_H,
        backgroundColor: 'transparent',
        spacing: [16, 4, 4, 4],
        style: { fontFamily: ChartSystem.FONT },
        options3d: {
          enabled: true, alpha: 10, beta: 12, depth: 50, viewDistance: 25,
          frame: { bottom: { size: 1, color: '#E8ECF2' }, back: { size: 1, color: '#F3F5F9' }, side: { size: 1, color: '#F3F5F9' } }
        }
      },
      title: { text: null },
      credits: { enabled: false },
      accessibility: { enabled: false },
      legend: { enabled: false },
      tooltip: { enabled: false },   // ô nhỏ: tooltip nổi sẽ che cột 3D
      xAxis: { categories: D.months, lineColor: COLORS.axis, tickLength: 0, labels: { style: { color: COLORS.ink3, fontSize: '10.5px' } } },
      yAxis: { title: { text: null }, min: 0, max: 4000, tickInterval: 1000, gridLineColor: COLORS.grid, labels: { style: { color: COLORS.ink3, fontSize: '11px' }, formatter() { return fmt.num(this.value); } } },
      plotOptions: { column: { depth: 30, pointPadding: 0.14, groupPadding: 0.06, borderWidth: 0, states: { inactive: { opacity: 0.4 } } } },
      series: [{ name: 'Doanh thu', data: D.revenueActual.map((v, i) => ({ y: v, color: v >= D.revenueTarget[i] ? COLORS.accent : ORD6[0] })) }]
    });
  }

  /* ---------------- 10F. Phân tán 3D dự án (Highcharts scatter3d) ---------------- */
  const FRAME3D = ChartSystem.FRAME3D;
  if ($('#chart-scatter3d-index') && window.Highcharts) {
    Highcharts.chart('chart-scatter3d-index', {
      chart: { type: 'scatter3d', height: CARD_H, backgroundColor: 'transparent', margin: [10, 40, 50, 46], style: { fontFamily: ChartSystem.FONT },
        options3d: { enabled: true, alpha: 14, beta: 30, depth: 200, viewDistance: 10, frame: FRAME3D } },
      title: { text: null }, credits: { enabled: false }, accessibility: { enabled: false }, legend: { enabled: false }, tooltip: { enabled: false },
      xAxis: { min: 0, max: 900, tickInterval: 300, gridLineWidth: 1, gridLineColor: COLORS.grid, title: { text: null }, labels: { style: { color: COLORS.ink3, fontSize: '10.5px' } } },
      yAxis: { min: 0, max: 2500, tickInterval: 500, gridLineColor: COLORS.grid, title: { text: null }, labels: { style: { color: COLORS.ink3, fontSize: '10.5px' }, formatter() { return fmt.num(this.value); } } },
      zAxis: { min: 0, max: 80, tickInterval: 40, gridLineColor: COLORS.grid, showFirstLabel: false, labels: { style: { color: COLORS.ink3, fontSize: '10.5px' } } },
      plotOptions: { series: { states: { inactive: { opacity: 1 } } } },
      series: P.map((p) => ({ type: 'scatter3d', data: [[p.budget, 0, p.team], [p.budget, p.profit, p.team]], lineWidth: 1.25, color: Highcharts.color(p.color).setOpacity(0.45).get(), marker: { enabled: false }, enableMouseTracking: false }))
        .concat([{ data: P.map((p) => ({ x: p.budget, y: p.profit, z: p.team, color: p.color })), marker: { radius: 7, symbol: 'circle', lineWidth: 1.5, lineColor: '#FFFFFF' } }])
    });
  }

  /* ---------------- 10G. Ma trận cột 3D tải công việc ---------------- */
  if ($('#chart-matrix3d-index') && window.Highcharts) {
    const LV = [SEQ8[0], SEQ8[2], SEQ8[4], SEQ8[6], SEQ8[7]];
    const lvOf = (v) => LV[v < 30 ? 0 : v < 60 ? 1 : v < 80 ? 2 : v < 90 ? 3 : 4];
    Highcharts.chart('chart-matrix3d-index', {
      chart: { type: 'column', height: CARD_H, backgroundColor: 'transparent', margin: [10, 30, 46, 70], style: { fontFamily: ChartSystem.FONT },
        options3d: { enabled: true, alpha: 26, beta: 32, depth: 260, viewDistance: 12, frame: FRAME3D } },
      title: { text: null }, credits: { enabled: false }, accessibility: { enabled: false }, legend: { enabled: false }, tooltip: { enabled: false },
      xAxis: { categories: ['8h', '10h', '13h', '15h', '17h'], gridLineWidth: 1, gridLineColor: COLORS.grid, tickLength: 0, labels: { style: { color: COLORS.ink3, fontSize: '10.5px' } } },
      yAxis: { min: 0, max: 100, tickInterval: 50, title: { text: null }, gridLineColor: COLORS.grid, labels: { style: { color: COLORS.ink3, fontSize: '10.5px' } } },
      zAxis: { min: 0, max: D.heatmap.length - 1, tickInterval: 1, labels: { enabled: false } },
      plotOptions: { column: { grouping: false, depth: 22, groupZPadding: 16, pointPadding: 0.2, groupPadding: 0.08, borderWidth: 0, states: { inactive: { opacity: 1 } } } },
      series: D.heatmap.map((d) => ({ name: d.name, data: d.data.map((v) => ({ y: v, color: lvOf(v) })) }))
    });
  }

  /* ---------------- 11. Bảng 5 hợp đồng gần nhất ---------------- */
  const tableBody = $('#overview-table-body');
  if (tableBody) {
    const PILL = { 'Hoàn thành': 'status-completed', 'Đang thực hiện': 'status-pending', 'Chờ duyệt': 'status-pending', 'Trễ hạn': 'status-cancelled' };
    tableBody.innerHTML = D.tableRows.slice(0, 5).map((row) => `
      <tr>
        <td class="idx-cell-id">${esc(row.id)}</td>
        <td class="idx-cell-strong">${esc(row.customer)}</td>
        <td><span class="badge-pill badge-blue">${esc(row.department)}</span></td>
        <td class="idx-cell-muted">${esc(row.manager)}</td>
        <td class="idx-cell-num">${formatVND(row.value)}</td>
        <td class="idx-cell-muted">${esc(row.date.split('-').reverse().join('/'))}</td>
        <td><span class="status-pill ${PILL[row.status] || 'status-completed'}">${esc(row.status)}</span></td>
      </tr>`).join('');
  }

  /* ---------------- Xem chi tiết ngay trên trang: mở trang thiết kế đầy đủ trong cửa sổ ---------------- */
  const dlg = $('#detailDialog');
  const frame = $('#detailFrame');
  if (dlg && frame) {
    document.querySelectorAll('.idx-card__open').forEach((btn) => {
      btn.addEventListener('click', () => {
        const url = btn.dataset.detail;
        $('#detailTitle').textContent = btn.dataset.title;
        $('#detailOpenPage').href = url;
        frame.src = url + '?embed=1';
        dlg.showModal();
        document.body.classList.add('idx-dialog-open');
      });
    });
    const close = () => dlg.close();
    $('#detailClose').addEventListener('click', close);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });   // bấm ra ngoài để đóng
    dlg.addEventListener('close', () => {
      document.body.classList.remove('idx-dialog-open');
      frame.src = 'about:blank';
    });
  }

  /* ---------------- Thu gọn sidebar & Hiệu ứng đường cong Liquid Transition ---------------- */
  const sidebarEl = $('#sidebar');
  const sidebarContent = $('#sidebar-content');
  const curveWrap = $('#sidebar-curve-indicator');
  const curveSvg = $('#sidebar-curve-svg');
  const curveFill = $('#sidebar-curve-fill-path');
  const curveStroke = $('#sidebar-curve-stroke-path');
  const toggleBtn = $('#toggle-sidebar-btn');
  const navItems = Array.from(document.querySelectorAll('.sidebar .nav-item'));

  if (sidebarEl && sidebarContent && curveWrap && curveSvg && curveFill && curveStroke && navItems.length) {
    const FILLET = 18;
    let activeItem = document.querySelector('.sidebar .nav-item.active') || navItems[0];
    let currentTarget = activeItem;
    let morphRaf = null;

    navItems.forEach((item) => {
      const lbl = item.querySelector('.nav-label');
      if (lbl && !item.getAttribute('title')) {
        item.setAttribute('title', lbl.textContent.trim());
      }
    });

    const buildCurvePaths = (w, itemH) => {
      const h = itemH + FILLET * 2;
      const cy = h / 2;
      const noseX = 2;
      const noseW = 24;
      const joinRightX = Math.max(noseX + noseW, w - 24);

      const d = [
        `M ${w},0`,
        `C ${w},${(FILLET * 0.68).toFixed(1)} ${(w - 9).toFixed(1)},${FILLET} ${joinRightX.toFixed(1)},${FILLET}`,
        `L ${(noseX + noseW).toFixed(1)},${FILLET}`,
        `C ${(noseX + noseW * 0.38).toFixed(1)},${FILLET} ${noseX},${(cy - itemH * 0.34).toFixed(1)} ${noseX},${cy.toFixed(1)}`,
        `C ${noseX},${(cy + itemH * 0.34).toFixed(1)} ${(noseX + noseW * 0.38).toFixed(1)},${h - FILLET} ${(noseX + noseW).toFixed(1)},${h - FILLET}`,
        `L ${joinRightX.toFixed(1)},${h - FILLET}`,
        `C ${(w - 9).toFixed(1)},${h - FILLET} ${w},${(h - FILLET * 0.68).toFixed(1)} ${w},${h}`
      ].join(' ');

      return { d, h };
    };

    const syncCurveTo = (item, immediateTransform = false) => {
      if (!item) return;
      currentTarget = item;

      navItems.forEach((el) => el.classList.toggle('is-curve-target', el === item));

      const isCollapsed = sidebarEl.classList.contains('collapsed');
      const contentWidth = sidebarContent.clientWidth || (isCollapsed ? 72 : 260);
      const curveWidth = Math.max(48, isCollapsed ? contentWidth - 10 : contentWidth - 12);

      const contentRect = sidebarContent.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      const itemH = Math.max(36, Math.round(itemRect.height));
      const topY = Math.round(itemRect.top - contentRect.top + sidebarContent.scrollTop - FILLET);

      const { d, h } = buildCurvePaths(curveWidth, itemH);

      curveSvg.setAttribute('width', curveWidth);
      curveSvg.setAttribute('height', h);
      curveSvg.setAttribute('viewBox', `0 0 ${curveWidth} ${h}`);
      curveFill.setAttribute('d', `${d} L ${curveWidth + 2},${h} L ${curveWidth + 2},0 Z`);
      curveStroke.setAttribute('d', d);

      if (immediateTransform) curveWrap.classList.add('no-anim');
      curveWrap.style.width = `${curveWidth}px`;
      curveWrap.style.height = `${h}px`;
      curveWrap.style.transform = `translate3d(0, ${topY}px, 0)`;
      curveWrap.classList.add('is-visible');

      if (immediateTransform) {
        void curveWrap.offsetWidth;
        curveWrap.classList.remove('no-anim');
      } else {
        curveWrap.classList.add('is-gliding');
        clearTimeout(curveWrap._glideTimer);
        curveWrap._glideTimer = setTimeout(() => curveWrap.classList.remove('is-gliding'), 420);
      }
    };

    requestAnimationFrame(() => syncCurveTo(activeItem, true));

    navItems.forEach((item) => {
      item.addEventListener('mouseenter', () => syncCurveTo(item, false));
      item.addEventListener('focusin', () => syncCurveTo(item, false));
      item.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

        const href = item.getAttribute('href');
        navItems.forEach((el) => el.classList.remove('active'));
        item.classList.add('active', 'is-clicking');
        activeItem = item;
        syncCurveTo(item, false);
        setTimeout(() => item.classList.remove('is-clicking'), 220);

        if (!href || href === 'index.html' || href === '#') {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        e.preventDefault();
        const targetWin = item.getAttribute('target') === '_top' ? window.top : window;
        setTimeout(() => {
          targetWin.location.href = href;
        }, 240);
      });
    });

    sidebarContent.addEventListener('mouseleave', () => syncCurveTo(activeItem, false));

    const runMorphLoop = (duration = 420) => {
      cancelAnimationFrame(morphRaf);
      const start = performance.now();
      const tick = (now) => {
        syncCurveTo(currentTarget, true);
        if (now - start < duration) {
          morphRaf = requestAnimationFrame(tick);
        }
      };
      morphRaf = requestAnimationFrame(tick);
    };

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const collapsed = sidebarEl.classList.toggle('collapsed');
        toggleBtn.setAttribute('title', collapsed ? 'Mở rộng menu' : 'Thu gọn menu');
        runMorphLoop(420);
      });
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => syncCurveTo(currentTarget, true));
      ro.observe(sidebarContent);
    } else {
      window.addEventListener('resize', () => syncCurveTo(currentTarget, true));
    }
  } else if (toggleBtn && sidebarEl) {
    toggleBtn.addEventListener('click', () => sidebarEl.classList.toggle('collapsed'));
  }
});
