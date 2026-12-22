/**
 * chart-matrix-3d.js — Địa hình tải công việc (ma trận cột 3D, Highcharts 3D)
 * Cùng dữ liệu với bản đồ nhiệt: 7 ngày (trục sâu) × 5 khung giờ (trục ngang), độ cao = số hồ sơ.
 * Màu theo 5 mức tải trên dải tuần tự một sắc độ (cùng ngưỡng với khối heatmap).
 * Ngày bận (thứ Hai…thứ Sáu) đặt phía sau, cuối tuần phía trước → cột thấp không bị cột cao che.
 */
ChartSystem.ready(() => {
  const { COLORS, SEQ8, FONT, FRAME3D, fmt, esc, legend, stats, dataView, view3d } = ChartSystem;
  const H = EnterpriseDataset.heatmap;                    // [Chủ nhật, Thứ bảy, …, Thứ Hai]
  const SLOTS = ['08:00–10:00', '10:00–12:00', '13:00–15:00', '15:00–17:00', '17:00–19:00'];
  const SLOT_SHORT = ['8–10h', '10–12h', '13–15h', '15–17h', '17–19h'];
  const BINS = [
    { from: 0, to: 29, name: 'Dưới 30', level: 'Thấp' },
    { from: 30, to: 59, name: '30–59', level: 'Trung bình' },
    { from: 60, to: 79, name: '60–79', level: 'Khá cao' },
    { from: 80, to: 89, name: '80–89', level: 'Cao' },
    { from: 90, to: 1000, name: 'Từ 90', level: 'Cao điểm' }
  ].map((b, i) => ({ ...b, color: [SEQ8[0], SEQ8[2], SEQ8[4], SEQ8[6], SEQ8[7]][i] }));
  const binOf = (v) => BINS.find((b) => v >= b.from && v <= b.to) || BINS[BINS.length - 1];

  const dayTotal = (d) => d.data.reduce((a, b) => a + b, 0);
  const slotTotal = (i) => H.reduce((a, d) => a + d.data[i], 0);
  const peak = Math.max(...H.flatMap((d) => d.data));
  const peakDay = H.findIndex((d) => d.data.includes(peak));
  const peakSlot = H[peakDay].data.indexOf(peak);

  /* ---------- Dải thông tin ---------- */
  const readout = document.querySelector('#mx3dReadout');
  const fact = (l, v) => `<div class="v3d-readout__fact"><span>${esc(l)}</span><b>${esc(v)}</b></div>`;
  function show(dayIdx, slotIdx) {
    const d = H[dayIdx];
    const v = d.data[slotIdx];
    const b = binOf(v);
    readout.innerHTML = `
      <span class="v3d-readout__swatch" style="--c:${b.color}"></span>
      <div class="v3d-readout__name"><strong>${esc(d.name)} · ${SLOTS[slotIdx]}</strong><span>Mức tải ${b.level.toLowerCase()}</span></div>
      ${fact('Hồ sơ xử lý', fmt.num(v))}
      ${fact('Cả ngày', fmt.num(dayTotal(d)) + ' hồ sơ')}
      ${fact('Cả tuần, khung giờ này', fmt.num(slotTotal(slotIdx)) + ' hồ sơ')}
      ${fact('So với ô cao điểm', fmt.pct(v / peak * 100, 0))}`;
  }

  /* ---------- Biểu đồ ---------- */
  const DEFAULTS = { alpha: 26, beta: 32, depth: 380 };
  const view = { ...DEFAULTS };

  const chart = Highcharts.chart('mx3DContainer', {
    chart: {
      type: 'column',
      height: document.querySelector('#mx3DContainer').clientHeight || 470,
      backgroundColor: 'transparent',
      margin: [20, 70, 70, 170],
      style: { fontFamily: FONT },
      options3d: { enabled: true, alpha: view.alpha, beta: view.beta, depth: view.depth, viewDistance: 12, frame: FRAME3D }
    },
    title: { text: null },
    credits: { enabled: false },
    accessibility: { enabled: false },
    legend: { enabled: false },
    tooltip: { enabled: false },
    xAxis: {
      categories: SLOT_SHORT,
      gridLineWidth: 1,
      gridLineColor: COLORS.grid,
      lineColor: COLORS.axis,
      tickLength: 0,
      labels: { style: { color: COLORS.ink3, fontSize: '12px', fontWeight: '500' } }
    },
    yAxis: {
      min: 0,
      max: 100,
      tickInterval: 25,
      title: { text: null },
      gridLineColor: COLORS.grid,
      labels: { style: { color: COLORS.ink3, fontSize: '11.5px' } }
    },
    zAxis: {
      min: 0,
      max: H.length - 1,
      tickInterval: 1,
      // nhãn theo vị trí hàng (categories của trục sâu không được Highcharts 3D ánh xạ đủ cho cột)
      labels: { y: 4, rotation: 0, style: { color: COLORS.ink2, fontSize: '12px', fontWeight: '600' }, formatter() { return H[this.pos] ? H[this.pos].name : ''; } }
    },
    plotOptions: {
      column: {
        grouping: false,
        depth: 30,
        groupZPadding: 24,
        pointPadding: 0.2,
        groupPadding: 0.08,
        borderWidth: 0,
        states: { hover: { brightness: 0.12 }, inactive: { opacity: 1 } },
        point: {
          events: {
            mouseOver() { show(this.series.index, this.index); },
            mouseOut() { show(peakDay, peakSlot); }
          }
        }
      }
    },
    series: H.map((d) => ({
      name: d.name,
      data: d.data.map((v) => ({ y: v, color: binOf(v).color }))
    }))
  });

  view3d({
    getChart: () => chart,
    box: document.querySelector('#mx3DContainer'),
    view,
    defaults: DEFAULTS,
    limits: { alpha: [5, 45], beta: [-60, 60] },
    sliders: { alpha: document.querySelector('#sliderAlpha'), beta: document.querySelector('#sliderBeta') },
    labels: { alpha: document.querySelector('#valAlpha'), beta: document.querySelector('#valBeta') },
    reset: document.querySelector('#btnReset')
  });

  /* ---------- Chú giải, số liệu, bảng ---------- */
  legend(document.querySelector('#mx3dLegend'), BINS.map((b) => ({ name: b.name, color: b.color, kind: 'square' })), { interactive: false });

  const days = [...H].reverse();
  const busiestDay = days.reduce((a, b) => (dayTotal(b) > dayTotal(a) ? b : a));
  const busiestSlot = SLOTS.map((s, i) => ({ s, t: slotTotal(i) })).reduce((a, b) => (b.t > a.t ? b : a));
  const grand = H.reduce((a, d) => a + dayTotal(d), 0);
  const weekend = H.filter((d) => /Bảy|nhật/i.test(d.name)).reduce((a, d) => a + dayTotal(d), 0);
  stats(document.querySelector('#mx3dStats'), [
    { label: 'Đỉnh cao nhất', value: fmt.num(peak) + ' hồ sơ', note: `${H[peakDay].name} · ${SLOT_SHORT[peakSlot]}` },
    { label: 'Ngày bận nhất', value: busiestDay.name, note: fmt.num(dayTotal(busiestDay)) + ' hồ sơ trong ngày' },
    { label: 'Khung giờ bận nhất', value: busiestSlot.s, note: fmt.num(busiestSlot.t) + ' hồ sơ cả tuần' },
    { label: 'Cuối tuần chiếm', value: fmt.pct(weekend / grand * 100), note: 'trên ' + fmt.num(grand) + ' hồ sơ mỗi tuần' }
  ]);

  dataView(document.querySelector('#mx3dTable'), {
    columns: [{ label: 'Ngày' }].concat(SLOTS.map((s) => ({ label: s, align: 'right' })), [{ label: 'Cả ngày', align: 'right', cls: 'strong' }]),
    rows: days.map((d) => [esc(d.name)].concat(d.data.map((v) => fmt.num(v)), [fmt.num(dayTotal(d))]))
  });

  show(peakDay, peakSlot);
});
