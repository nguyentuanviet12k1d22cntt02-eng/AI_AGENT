/**
 * chart-column-3d.js — Doanh thu dạng cột 3D (Highcharts 3D)
 * Hai chế độ: 12 tháng (cột đậm = vượt mục tiêu, cột nhạt = chưa đạt) và 4 khối × 4 quý (cột nhóm).
 * Không dùng tooltip nổi (che cột trong không gian 3D) → số liệu hiện ở dải thông tin dưới biểu đồ.
 * Kéo chuột: ngang → góc xoay (beta), dọc → độ nghiêng (alpha). Mặt bên cột do Highcharts tự tô tối hơn.
 */
ChartSystem.ready(() => {
  const { COLORS, CAT, ORD6, FONT, fmt, esc, legend, stats, dataView, key } = ChartSystem;
  const D = EnterpriseDataset;
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const monthName = (m) => 'Tháng ' + m.replace('T', '');

  const BEAT = COLORS.accent;          // vượt mục tiêu
  const MISS = ORD6[0];                // chưa đạt: cùng sắc độ, nhạt hơn
  const DEPTS = D.departments.series.map((s, i) => ({ name: s.name, data: s.data, color: CAT[i], total: sum(s.data) }));
  const qTotals = D.departments.quarters.map((_, q) => sum(DEPTS.map((d) => d.data[q])));

  const DEFAULT_VIEW = { alpha: 12, beta: 14, depth: 70 };
  const view = { ...DEFAULT_VIEW };
  let mode = 'month';
  let chart = null;

  const readout = document.querySelector('#col3dReadout');
  const fact = (label, value, cls) => `<div class="col3d-readout__fact"><span>${esc(label)}</span><b${cls ? ` class="${cls}"` : ''}>${esc(value)}</b></div>`;

  /* ---------- Dải thông tin ---------- */
  function showMonth(i) {
    const a = D.revenueActual[i];
    const t = D.revenueTarget[i];
    const ly = D.revenueLastYear[i];
    const ok = a >= t;
    readout.innerHTML = `
      <span class="col3d-readout__swatch" style="--c:${ok ? BEAT : MISS}"></span>
      <div class="col3d-readout__name"><strong>${monthName(D.months[i])} · 2026</strong><span>${ok ? 'Vượt mục tiêu' : 'Chưa đạt mục tiêu'}</span></div>
      ${fact('Thực tế', fmt.trieu(a))}
      ${fact('Mục tiêu', fmt.trieu(t))}
      ${fact('Chênh lệch', fmt.signed(a - t, 0) + ' triệu', ok ? 'good' : 'bad')}
      ${fact('So với cùng kỳ', fmt.signed((a / ly - 1) * 100, 1, '%'), 'good')}`;
  }

  function showDept(s, q) {
    const d = DEPTS[s];
    const v = d.data[q];
    readout.innerHTML = `
      <span class="col3d-readout__swatch" style="--c:${d.color}"></span>
      <div class="col3d-readout__name"><strong>${esc(d.name)}</strong><span>${esc(D.departments.quarters[q])} · 2026</span></div>
      ${fact('Doanh số', fmt.trieu(v))}
      ${fact('Tỷ trọng trong quý', fmt.pct(v / qTotals[q] * 100))}
      ${fact('So với quý trước', q > 0 ? fmt.signed((v / d.data[q - 1] - 1) * 100, 1, '%') : '—', q > 0 ? 'good' : '')}
      ${fact('Cả năm', fmt.tyTuTrieu(d.total, 2) + ' ₫')}`;
  }

  const peakMonth = D.revenueActual.indexOf(Math.max(...D.revenueActual));
  const showDefault = () => (mode === 'month' ? showMonth(peakMonth) : showDept(0, 3));

  /* ---------- Biểu đồ ---------- */
  function options() {
    const month = mode === 'month';
    const series = month
      ? [{
        name: 'Doanh thu',
        data: D.revenueActual.map((v, i) => ({ y: v, color: v >= D.revenueTarget[i] ? BEAT : MISS }))
      }]
      : DEPTS.map((d) => ({ name: d.name, data: d.data, color: d.color }));

    return {
      chart: {
        type: 'column',
        height: document.querySelector('#col3DContainer').clientHeight || 430,
        backgroundColor: 'transparent',
        spacing: [24, 8, 8, 8],
        style: { fontFamily: FONT },
        options3d: {
          enabled: true,
          alpha: view.alpha,
          beta: view.beta,
          depth: view.depth,
          viewDistance: 25,
          frame: {
            bottom: { size: 1, color: '#E8ECF2' },
            back: { size: 1, color: '#F3F5F9' },
            side: { size: 1, color: '#F3F5F9' }
          }
        }
      },
      title: { text: null },
      credits: { enabled: false },
      accessibility: { enabled: false },
      legend: { enabled: false },
      tooltip: { enabled: false },
      xAxis: {
        categories: month ? D.months : D.departments.quarters,
        lineColor: COLORS.axis,
        tickLength: 0,
        labels: { style: { color: COLORS.ink3, fontSize: '12px', fontWeight: '500' } }
      },
      yAxis: {
        title: { text: null },
        min: 0,
        max: month ? 4000 : 5000,
        tickInterval: 1000,
        gridLineColor: COLORS.grid,
        labels: { style: { color: COLORS.ink3, fontSize: '12px' }, formatter() { return fmt.num(this.value); } }
      },
      plotOptions: {
        column: {
          depth: month ? 42 : 26,
          groupZPadding: 10,
          pointPadding: month ? 0.14 : 0.06,
          groupPadding: month ? 0.08 : 0.16,
          borderWidth: 0,
          states: { hover: { brightness: 0.1 }, inactive: { opacity: 0.35 } },
          point: {
            events: {
              mouseOver() { month ? showMonth(this.index) : showDept(this.series.index, this.index); },
              mouseOut() { showDefault(); }
            }
          }
        }
      },
      series,
      responsive: {
        rules: [{ condition: { maxWidth: 600 }, chartOptions: { plotOptions: { column: { depth: month ? 22 : 14 } }, xAxis: { labels: { style: { fontSize: '10.5px' } } } } }]
      }
    };
  }

  function renderPanels() {
    const month = mode === 'month';
    document.querySelector('#blockTitle').textContent = month ? 'Doanh thu dạng cột 3D' : 'Doanh số 4 khối theo quý, dạng cột 3D';
    document.querySelector('#blockSubtitle').textContent = month
      ? 'Doanh thu từng tháng; cột đậm là tháng vượt mục tiêu, cột nhạt là tháng chưa đạt. Kéo chuột trên biểu đồ để xoay góc nhìn.'
      : 'Mỗi nhóm cột là một quý, mỗi cột là một khối kinh doanh. Kéo chuột trên biểu đồ để xoay góc nhìn.';

    legend(document.querySelector('#col3dLegend'), month
      ? [{ name: 'Vượt mục tiêu', color: BEAT, kind: 'square' }, { name: 'Chưa đạt mục tiêu', color: MISS, kind: 'square' }]
      : DEPTS.map((d) => ({ name: d.name, color: d.color, kind: 'square' })), { interactive: false });

    const statsEl = document.querySelector('#col3dStats');
    statsEl.className = '';
    const tableEl = document.querySelector('#col3dTable');
    const wasOpen = tableEl.open;

    if (month) {
      const A = D.revenueActual;
      const total = sum(A);
      const beat = A.filter((v, i) => v >= D.revenueTarget[i]).length;
      stats(statsEl, [
        { label: 'Tổng doanh thu 2026', value: fmt.tyTuTrieu(total, 1) + ' ₫', delta: { text: fmt.signed((total / sum(D.revenueLastYear) - 1) * 100, 1, '%'), dir: 1, good: true }, note: 'so với 2025' },
        { label: 'Tháng cao nhất', value: fmt.trieu(A[peakMonth]), note: monthName(D.months[peakMonth]) },
        { label: 'Tháng vượt mục tiêu', value: `${beat}/12`, note: (12 - beat) + ' tháng chưa đạt' },
        { label: 'Tháng 12 so với tháng 1', value: fmt.signed((A[11] / A[0] - 1) * 100, 1, '%'), note: 'tăng trưởng trong năm' }
      ]);
      dataView(tableEl, {
        columns: [{ label: 'Tháng' }, { label: 'Thực tế', align: 'right', cls: 'strong' }, { label: 'Mục tiêu', align: 'right' }, { label: 'Chênh lệch', align: 'right' }, { label: 'Kết quả' }],
        rows: D.months.map((m, i) => {
          const gap = A[i] - D.revenueTarget[i];
          return [monthName(m), fmt.num(A[i]), fmt.num(D.revenueTarget[i]), `<span class="${gap >= 0 ? 'good' : 'bad'}">${fmt.signed(gap, 0)}</span>`,
            `<span class="cs-pill cs-pill--${gap >= 0 ? 'good' : 'warn'}">${gap >= 0 ? 'Vượt mục tiêu' : 'Chưa đạt'}</span>`];
        })
      });
    } else {
      const year = sum(qTotals);
      const lead = DEPTS.reduce((a, b) => (b.total > a.total ? b : a));
      const fastest = DEPTS.map((d) => ({ d, g: (d.data[3] / d.data[0] - 1) * 100 })).reduce((a, b) => (b.g > a.g ? b : a));
      stats(statsEl, [
        { label: 'Tổng doanh số năm', value: fmt.tyTuTrieu(year, 1) + ' ₫', note: '4 khối, 4 quý' },
        { label: 'Quý cao nhất', value: fmt.trieu(Math.max(...qTotals)), note: D.departments.quarters[qTotals.indexOf(Math.max(...qTotals))] },
        { label: 'Khối dẫn đầu', value: fmt.pct(lead.total / year * 100), note: lead.name },
        { label: 'Tăng nhanh nhất', value: fmt.signed(fastest.g, 1, '%'), note: fastest.d.name + ', quý 4 so với quý 1' }
      ]);
      dataView(tableEl, {
        columns: [{ label: 'Khối kinh doanh' }].concat(D.departments.quarters.map((q) => ({ label: q, align: 'right' })), [{ label: 'Cả năm', align: 'right', cls: 'strong' }]),
        rows: DEPTS.map((d) => [`<span class="cs-cell-name">${key(d.color, 'square')}${esc(d.name)}</span>`].concat(d.data.map((v) => fmt.num(v)), [fmt.num(d.total)]))
      });
    }
    tableEl.open = wasOpen;
  }

  function draw() {
    if (chart) chart.destroy();
    chart = Highcharts.chart('col3DContainer', options());
    renderPanels();
    showDefault();
  }

  /* ---------- Góc nhìn ---------- */
  const sA = document.querySelector('#sliderAlpha');
  const sB = document.querySelector('#sliderBeta');
  const sD = document.querySelector('#sliderDepth');
  function apply(redraw = true) {
    sA.value = view.alpha;
    sB.value = view.beta;
    sD.value = view.depth;
    document.querySelector('#valAlpha').textContent = view.alpha + '°';
    document.querySelector('#valBeta').textContent = view.beta + '°';
    document.querySelector('#valDepth').textContent = view.depth + ' px';
    if (redraw && chart) chart.update({ chart: { options3d: { alpha: view.alpha, beta: view.beta, depth: view.depth } } }, true, false, false);
  }
  sA.addEventListener('input', () => { view.alpha = Number(sA.value); apply(); });
  sB.addEventListener('input', () => { view.beta = Number(sB.value); apply(); });
  sD.addEventListener('input', () => { view.depth = Number(sD.value); apply(); });
  document.querySelector('#btnReset').addEventListener('click', () => { Object.assign(view, DEFAULT_VIEW); apply(); });

  const box = document.querySelector('#col3DContainer');
  let drag = null;
  box.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, alpha: view.alpha, beta: view.beta, moved: false }; });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    box.classList.add('is-dragging');
    view.beta = Math.max(-35, Math.min(35, Math.round(drag.beta + dx * 0.15)));
    view.alpha = Math.max(0, Math.min(35, Math.round(drag.alpha + dy * 0.12)));
    apply();
  });
  window.addEventListener('pointerup', () => { drag = null; box.classList.remove('is-dragging'); });

  /* ---------- Chuyển chế độ ---------- */
  document.querySelectorAll('.cs-seg__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.mode === mode) return;
      document.querySelectorAll('.cs-seg__btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      mode = btn.dataset.mode;
      draw();
    });
  });

  apply(false);
  draw();
});
