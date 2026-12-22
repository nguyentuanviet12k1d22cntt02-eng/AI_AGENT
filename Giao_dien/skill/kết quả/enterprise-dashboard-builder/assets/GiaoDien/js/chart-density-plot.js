/**
 * chart-density-plot.js — Mật độ phân phối thời gian xử lý (KDE)
 * Sửa lỗi cũ: trục X dạng danh mục + formatter trả '' làm mất toàn bộ chú thích (μ, SLA, đỉnh);
 * trục Y toFixed(1) với bước 0,08 ghi sai nhãn; max cố định 0,32 chém đỉnh đường chuẩn.
 * Nay: trục X dạng số với cặp [x, y] trên lưới đều; trục Y tự tính mốc tròn, 2 chữ số thập phân;
 * đường cong sinh đúng từ N(3,50; 1,41) nên khớp các tham số thống kê.
 * Tô vùng: chàm nhạt trong SLA, đỏ nhạt phần vượt 5,5 s (dải màu ngang có điểm dừng cứng).
 */
ChartSystem.ready(() => {
  const { COLORS, fmt, apex, tooltip, legend, esc, table } = ChartSystem;
  const K = EnterpriseDataset.densityData;
  const S = K.stats;
  const X_MAX = 7.5;
  const actual = K.intervals.map((x, i) => [x, K.actualKDE[i]]);
  const bench = K.intervals.map((x, i) => [x, K.targetBenchmark[i]]);
  const peak = actual.reduce((a, p) => (p[1] > a[1] ? p : a));
  const slaStop = (S.slaLimit / X_MAX) * 100;

  let mode = 'single';
  let chart = null;
  const el = document.querySelector('#chart-main');

  /* ---------- Vùng thời gian (từ dữ liệu) ---------- */
  const ZONES = [
    { name: 'Rất nhanh', from: 0, to: 1.5 },
    { name: 'Nhanh', from: 1.5, to: 2.8 },
    { name: 'Vùng tập trung', from: 2.8, to: 4.2 },
    { name: 'Đạt chuẩn SLA', from: 4.2, to: 5.5 },
    { name: 'Vượt ngưỡng SLA', from: 5.5, to: X_MAX }
  ].map((z, i) => ({ ...z, share: parseFloat(K.zones[i].share), count: K.zones[i].count, color: z.from >= S.slaLimit ? COLORS.critical : COLORS.accent }));

  function legendItems() {
    const items = [
      { name: 'Thực tế', color: COLORS.accent, kind: 'area' },
      { name: 'Vượt SLA (> 5,5 s)', color: COLORS.critical, kind: 'square' }
    ];
    if (mode === 'compare') items.push({ name: 'Chuẩn mục tiêu (μ = 2,0 s)', color: COLORS.target, kind: 'dash' });
    return items;
  }

  function options() {
    const compare = mode === 'compare';
    const yMax = compare ? 0.4 : 0.35;                // chừa khoảng trên đỉnh cho nhãn μ / SLA
    const series = [{ name: 'Thực tế', type: 'area', data: actual }];
    if (compare) series.push({ name: 'Chuẩn mục tiêu', type: 'line', data: bench });

    return apex({
      chart: { type: 'line', height: 440 },
      series,
      colors: [COLORS.accent, COLORS.target],
      stroke: { width: [2.25, 1.75], curve: 'monotoneCubic', dashArray: [0, 6] },
      fill: {
        type: ['gradient', 'solid'],
        opacity: [1, 1],
        gradient: {
          type: 'horizontal',
          colorStops: [[
            { offset: 0, color: COLORS.accent, opacity: 0.16 },
            { offset: slaStop, color: COLORS.accent, opacity: 0.16 },
            { offset: slaStop, color: COLORS.critical, opacity: 0.22 },
            { offset: 100, color: COLORS.critical, opacity: 0.22 }
          ]]
        }
      },
      markers: { size: 0, colors: [COLORS.accent, COLORS.target], strokeWidth: 2, strokeColors: '#FFFFFF', hover: { size: 5 } },
      xaxis: {
        type: 'numeric',
        min: 0,
        max: X_MAX,
        tickAmount: 15,
        title: { text: 'Thời gian phản hồi (giây)', offsetY: 2, style: { color: COLORS.ink3, fontSize: '12px', fontWeight: 600 } },
        labels: { formatter: (v) => (Math.abs(v - Math.round(v)) < 0.001 ? Math.round(v) + ' s' : '') }
      },
      yaxis: {
        min: 0,
        max: yMax,
        tickAmount: compare ? 8 : 7,
        title: { text: 'Mật độ f(x)', style: { color: COLORS.ink3, fontSize: '12px', fontWeight: 600 } },
        labels: { formatter: (v) => fmt.num(v, 2) }
      },
      grid: { padding: { top: 8, right: 16 } },
      annotations: {
        xaxis: [
          {
            x: S.mean,
            borderColor: COLORS.accent,
            strokeDashArray: 5,
            label: {
              text: `μ = ${fmt.num(S.mean, 2)} s`,
              orientation: 'horizontal',
              position: 'top',
              offsetY: -2,
              borderWidth: 0,
              style: { background: '#EEF2FF', color: '#4338CA', fontSize: '12px', fontWeight: 600, padding: { left: 7, right: 7, top: 3, bottom: 3 } }
            }
          },
          {
            x: S.slaLimit,
            borderColor: COLORS.critical,
            strokeDashArray: 5,
            label: {
              text: `SLA ${fmt.num(S.slaLimit, 1)} s`,
              orientation: 'horizontal',
              position: 'top',
              offsetY: -2,
              borderWidth: 0,
              style: { background: '#FEF2F2', color: '#B91C1C', fontSize: '12px', fontWeight: 600, padding: { left: 7, right: 7, top: 3, bottom: 3 } }
            }
          }
        ],
        points: [{
          x: peak[0],
          y: peak[1],
          marker: { size: 5, fillColor: COLORS.accent, strokeColor: '#FFFFFF', strokeWidth: 2 },
          label: {
            text: `Đỉnh ${fmt.num(peak[1], 3)}`,
            offsetY: -6,
            borderWidth: 0,
            style: { background: 'transparent', color: COLORS.ink, fontSize: '12px', fontWeight: 700, padding: { left: 0, right: 0, top: 0, bottom: 0 } }
          }
        }]
      },
      tooltip: {
        shared: true,
        intersect: false,
        custom: ({ dataPointIndex: i }) => {
          const x = K.intervals[i];
          const rows = [{ color: COLORS.accent, kind: 'line', name: 'Thực tế', value: fmt.num(K.actualKDE[i], 3) }];
          if (compare) rows.push({ color: COLORS.target, kind: 'dash', name: 'Chuẩn mục tiêu', value: fmt.num(K.targetBenchmark[i], 3), muted: true });
          const est = Math.round(K.actualKDE[i] * S.sampleSize * 0.1);
          return tooltip({
            title: `Thời gian ${fmt.num(x, 1)} s` + (x > S.slaLimit ? ' · vượt SLA' : ''),
            rows,
            foot: `≈ <b>${fmt.num(est)}</b> giao dịch trong khoảng ${fmt.num(Math.max(0, x - 0.05), 2)}–${fmt.num(x + 0.05, 2)} s`
          });
        }
      }
    });
  }

  function draw() {
    if (chart) chart.destroy();
    chart = new ApexCharts(el, options());
    chart.render();
    legend(document.querySelector('#densityLegend'), legendItems(), { interactive: false });
  }

  /* ---------- Bảng điều khiển ---------- */
  document.querySelector('#statGrid').innerHTML = [
    ['Trung bình', 'μ', fmt.num(S.mean, 2) + ' s', 'tâm của phân phối'],
    ['Độ lệch chuẩn', 'σ', fmt.num(S.stdDev, 2) + ' s', 'phương sai ' + fmt.num(S.variance, 2)],
    ['Trung vị', '', fmt.num(S.median, 2) + ' s', '50% giao dịch nhanh hơn'],
    ['Độ lệch phân phối', '', fmt.num(S.skewness, 2), 'gần như đối xứng']
  ].map(([l, sym, v, n]) => `
    <div class="stat-grid__cell">
      <div class="stat-grid__label">${esc(l)}${sym ? ` <span class="stat-grid__sym">${sym}</span>` : ''}</div>
      <div class="stat-grid__val">${esc(v)}</div>
      <div class="stat-grid__note">${esc(n)}</div>
    </div>`).join('');

  const zoneList = document.querySelector('#zoneList');
  zoneList.innerHTML = ZONES.map((z, i) => `
    <div class="cs-row zone-row" data-index="${i}" tabindex="0">
      <span class="zone-row__name">${esc(z.name)}<span class="zone-row__range">${z.to >= X_MAX ? 'từ ' + fmt.num(z.from, 1) + ' s' : fmt.num(z.from, 1) + '–' + fmt.num(z.to, 1) + ' s'}</span></span>
      <span class="zone-row__share">${fmt.pct(z.share)}</span>
      <div class="zone-row__axis" style="--c:${z.color};--from:${(z.from / X_MAX * 100).toFixed(2)}%;--len:${((z.to - z.from) / X_MAX * 100).toFixed(2)}%"><span></span></div>
      <span class="zone-row__count">${fmt.num(z.count)} giao dịch</span>
    </div>`).join('');

  // Rê chuột lên một vùng → tô dải tương ứng trên biểu đồ
  zoneList.querySelectorAll('.zone-row').forEach((row, i) => {
    const z = ZONES[i];
    const on = () => {
      row.classList.add('is-active');
      chart.removeAnnotation('zone-band');
      chart.addXaxisAnnotation({
        id: 'zone-band',
        x: z.from,
        x2: z.to,
        fillColor: z.color,
        opacity: 0.1,
        borderColor: 'transparent',
        label: { text: '' }
      });
    };
    const off = () => {
      row.classList.remove('is-active');
      chart.removeAnnotation('zone-band');
    };
    row.addEventListener('mouseenter', on);
    row.addEventListener('mouseleave', off);
    row.addEventListener('focus', on);
    row.addEventListener('blur', off);
  });

  /* ---------- Bảng phân vị ---------- */
  const PCT = [
    { p: 'P10', v: 1.69, cum: 10, note: 'Phục vụ từ bộ nhớ đệm (RAM, Redis)', st: ['good', 'Xuất sắc'] },
    { p: 'P25', v: 2.55, cum: 25, note: 'Phần tư thứ nhất, mạng nội bộ ổn định', st: ['good', 'Tối ưu'] },
    { p: 'P50 · trung vị', v: 3.48, cum: 50, note: 'Trải nghiệm của một nửa người dùng', st: ['good', 'Đạt định mức'] },
    { p: 'P75', v: 4.45, cum: 75, note: 'Truy vấn bảng dữ liệu lớn, nhiều quan hệ', st: ['good', 'Đạt SLA'] },
    { p: 'P90', v: 5.31, cum: 90, note: '90% giao dịch đạt cam kết với đối tác', st: ['warn', 'Sát ngưỡng SLA'] },
    { p: 'P99', v: 6.78, cum: 99, note: 'Ngoại lai do nghẽn mạng bên thứ ba hoặc tải đỉnh', st: ['bad', 'Vượt SLA'] }
  ];
  table(document.querySelector('#percentileTable'), {
    columns: [{ label: 'Mốc phân vị' }, { label: 'Thời gian', align: 'right', cls: 'strong' }, { label: 'Tích lũy', align: 'right' },
      { label: 'Số giao dịch', align: 'right' }, { label: 'Diễn giải' }, { label: 'Trạng thái SLA' }],
    rows: PCT.map((r) => [esc(r.p), fmt.num(r.v, 2) + ' s', fmt.pct(r.cum), fmt.num(S.sampleSize * r.cum / 100),
      `<span class="muted">${esc(r.note)}</span>`, `<span class="cs-pill cs-pill--${r.st[0]}">${esc(r.st[1])}</span>`])
  });

  /* ---------- Chuyển chế độ ---------- */
  document.querySelectorAll('.cs-seg__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.mode === mode) return;
      document.querySelectorAll('.cs-seg__btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      mode = btn.dataset.mode;
      draw();
    });
  });

  draw();
});
