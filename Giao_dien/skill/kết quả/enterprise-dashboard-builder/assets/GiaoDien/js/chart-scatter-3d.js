/**
 * chart-scatter-3d.js — Không gian đầu tư 3 chiều (Highcharts scatter3d)
 * x = ngân sách, y = lợi nhuận, z = nhân sự; màu = ROI (dải tuần tự 1 sắc độ, giống khối bong bóng 2D).
 * Mỗi điểm có ký hiệu A–G; không tooltip nổi → số liệu ở dải thông tin dưới biểu đồ.
 */
ChartSystem.ready(() => {
  const { COLORS, ORD6, FONT, FRAME3D, fmt, esc, stats, dataView, view3d } = ChartSystem;

  const P = EnterpriseDataset.projectsScatter.map((p, i) => {
    const [budget, profit, team] = p.data[0];
    return { code: String.fromCharCode(65 + i), name: p.name, budget, profit, team, roi: profit / budget };
  });
  const rMin = Math.min(...P.map((p) => p.roi));
  const rMax = Math.max(...P.map((p) => p.roi));
  const SCALE = ORD6.slice(1);
  P.forEach((p) => { p.color = SCALE[Math.round((p.roi - rMin) / (rMax - rMin) * (SCALE.length - 1))]; });
  const avgRoi = P.reduce((a, p) => a + p.profit, 0) / P.reduce((a, p) => a + p.budget, 0);
  const best = P.reduce((a, b) => (b.roi > a.roi ? b : a));

  /* ---------- Dải thông tin ---------- */
  const readout = document.querySelector('#sc3dReadout');
  const fact = (l, v, cls) => `<div class="v3d-readout__fact"><span>${esc(l)}</span><b${cls ? ` class="${cls}"` : ''}>${esc(v)}</b></div>`;
  function show(i) {
    const p = P[i];
    readout.innerHTML = `
      <span class="v3d-readout__swatch" style="--c:${p.color}"></span>
      <div class="v3d-readout__name"><strong>${p.code} · ${esc(p.name)}</strong><span>${p.roi >= avgRoi ? 'ROI cao hơn bình quân' : 'ROI thấp hơn bình quân'}</span></div>
      ${fact('Ngân sách', fmt.trieu(p.budget))}
      ${fact('Lợi nhuận', fmt.trieu(p.profit))}
      ${fact('ROI', fmt.num(p.roi, 2) + '×', p.roi >= avgRoi ? 'good' : '')}
      ${fact('Nhân sự', p.team + ' người')}`;
  }
  const bestIdx = P.indexOf(best);

  /* ---------- Biểu đồ ---------- */
  const DEFAULTS = { alpha: 14, beta: 30, depth: 260 };
  const view = { ...DEFAULTS };
  const axisLabel = { style: { color: COLORS.ink3, fontSize: '11.5px' } };
  const axisTitle = (t) => ({ text: t, style: { color: COLORS.ink3, fontSize: '12px', fontWeight: '600' } });

  // Chân cột: đoạn thẳng từ đáy (lợi nhuận = 0) lên điểm → dễ đọc vị trí trong không gian 3D
  const stems = P.map((p) => ({
    type: 'scatter3d',
    data: [[p.budget, 0, p.team], [p.budget, p.profit, p.team]],
    lineWidth: 1.5,
    color: Highcharts.color(p.color).setOpacity(0.45).get(),
    marker: { enabled: false },
    enableMouseTracking: false,
    dataLabels: { enabled: false },
    showInLegend: false
  }));
  // Bóng chiếu xuống đáy
  const shadows = {
    type: 'scatter3d',
    data: P.map((p) => [p.budget, 0, p.team]),
    color: 'rgba(15, 23, 42, 0.16)',
    marker: { radius: 5, symbol: 'circle', lineWidth: 0 },
    enableMouseTracking: false,
    dataLabels: { enabled: false }
  };

  const chart = Highcharts.chart('sc3DContainer', {
    chart: {
      type: 'scatter3d',
      height: document.querySelector('#sc3DContainer').clientHeight || 470,
      backgroundColor: 'transparent',
      margin: [30, 110, 140, 80],
      style: { fontFamily: FONT },
      options3d: { enabled: true, alpha: view.alpha, beta: view.beta, depth: view.depth, viewDistance: 10, fitToPlot: false, frame: FRAME3D }
    },
    title: { text: null },
    credits: { enabled: false },
    accessibility: { enabled: false },
    legend: { enabled: false },
    tooltip: { enabled: false },
    xAxis: { min: 0, max: 900, tickInterval: 150, gridLineWidth: 1, gridLineColor: COLORS.grid, title: axisTitle('Ngân sách (triệu đồng)'), labels: { ...axisLabel, formatter() { return fmt.num(this.value); } } },
    yAxis: { min: 0, max: 2500, tickInterval: 500, gridLineColor: COLORS.grid, title: { text: null }, labels: { ...axisLabel, formatter() { return fmt.num(this.value); } } },
    zAxis: { min: 0, max: 80, tickInterval: 20, gridLineColor: COLORS.grid, showFirstLabel: false, title: { text: null }, labels: { ...axisLabel, formatter() { return this.value + ' người'; } } },
    plotOptions: { series: { states: { inactive: { opacity: 1 } } } },
    // Màn hẹp: lề nhỏ, khối nông hơn, bỏ tiêu đề trục ngang để nhãn trục không bị cắt
    responsive: { rules: [{ condition: { maxWidth: 600 }, chartOptions: { chart: { margin: [16, 40, 70, 96], options3d: { depth: 150, beta: 22 } }, xAxis: { tickInterval: 300, title: { text: null } }, zAxis: { tickInterval: 40 } } }] },
    series: stems.concat([shadows, {
      name: 'Dự án',
      data: P.map((p) => ({ x: p.budget, y: p.profit, z: p.team, color: p.color })),
      marker: { radius: 11, symbol: 'circle', lineWidth: 2, lineColor: '#FFFFFF', states: { hover: { radiusPlus: 3, lineWidth: 2 } } },
      dataLabels: {
        enabled: true,
        align: 'left',
        x: 10,
        y: -10,
        style: { fontSize: '12.5px', fontWeight: '700', color: COLORS.ink, textOutline: '3px #FFFFFF' },
        formatter() { return P[this.point.index].code; }
      },
      point: { events: { mouseOver() { show(this.index); }, mouseOut() { show(bestIdx); } } }
    }])
  });

  view3d({
    getChart: () => chart,
    box: document.querySelector('#sc3DContainer'),
    view,
    defaults: DEFAULTS,
    limits: { alpha: [0, 40], beta: [-80, 80] },
    sliders: { alpha: document.querySelector('#sliderAlpha'), beta: document.querySelector('#sliderBeta') },
    labels: { alpha: document.querySelector('#valAlpha'), beta: document.querySelector('#valBeta') },
    reset: document.querySelector('#btnReset')
  });

  /* ---------- Thang màu, số liệu, bảng ---------- */
  document.querySelector('#roiScale').innerHTML = `
    <span class="v3d-scale__title">ROI</span>
    <span class="v3d-scale__val">${fmt.num(rMin, 2)}×</span>
    <span class="v3d-scale__bar">${SCALE.map((c) => `<span style="--c:${c}"></span>`).join('')}</span>
    <span class="v3d-scale__val">${fmt.num(rMax, 2)}×</span>`;

  const biggest = P.reduce((a, b) => (b.team > a.team ? b : a));
  const perHead = P.map((p) => ({ p, v: p.profit / p.team })).reduce((a, b) => (b.v > a.v ? b : a));
  stats(document.querySelector('#sc3dStats'), [
    { label: 'ROI bình quân', value: fmt.num(avgRoi, 2) + '×', note: P.filter((p) => p.roi >= avgRoi).length + ' dự án đạt hoặc vượt' },
    { label: 'Hiệu quả nhất', value: fmt.num(best.roi, 2) + '×', note: best.code + ' · ' + best.name },
    { label: 'Đội ngũ lớn nhất', value: biggest.team + ' người', note: biggest.code + ' · ' + biggest.name },
    { label: 'Lợi nhuận mỗi nhân sự cao nhất', value: fmt.trieu(Math.round(perHead.v)), note: perHead.p.code + ' · ' + perHead.p.name }
  ]);

  dataView(document.querySelector('#sc3dTable'), {
    columns: [{ label: 'Dự án' }, { label: 'Ngân sách', align: 'right' }, { label: 'Lợi nhuận', align: 'right' }, { label: 'Nhân sự', align: 'right' },
      { label: 'ROI', align: 'right', cls: 'strong' }, { label: 'Lợi nhuận / người', align: 'right' }],
    rows: [...P].sort((a, b) => b.roi - a.roi).map((p) => [
      `<span class="cs-cell-name">${ChartSystem.key(p.color, 'circle')}${p.code} · ${esc(p.name)}</span>`,
      fmt.num(p.budget), fmt.num(p.profit), String(p.team), fmt.num(p.roi, 2) + '×', fmt.num(p.profit / p.team, 1)
    ])
  });

  show(bestIdx);
});
