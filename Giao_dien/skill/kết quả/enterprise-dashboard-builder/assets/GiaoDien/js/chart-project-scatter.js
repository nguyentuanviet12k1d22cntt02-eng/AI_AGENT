/**
 * chart-project-scatter.js — Hiệu quả đầu tư dự án (bong bóng)
 * Không dùng bảng màu mặc định của thư viện: màu mã hóa ROI theo dải tuần tự 1 sắc độ;
 * ký hiệu A–G in trong bong bóng; vòng 2px màu nền quanh bong bóng để tách chồng lấn;
 * đường ROI bình quân làm mốc; bảng xếp hạng bên phải tương tác hai chiều.
 */
ChartSystem.ready(() => {
  const { COLORS, ORD6, fmt, apex, tooltip, stats, dataView, textOn, esc, focusSeries } = ChartSystem;

  const P = EnterpriseDataset.projectsScatter.map((p, i) => {
    const [budget, profit, team] = p.data[0];
    return { code: String.fromCharCode(65 + i), name: p.name, budget, profit, team, roi: profit / budget, index: i };
  });
  const rMin = Math.min(...P.map((p) => p.roi));
  const rMax = Math.max(...P.map((p) => p.roi));
  const SCALE = ORD6.slice(1);                         // 5 bậc, bỏ bậc sáng nhất
  const colorOf = (roi) => SCALE[Math.round((roi - rMin) / (rMax - rMin) * (SCALE.length - 1))];
  P.forEach((p) => { p.color = colorOf(p.roi); p.text = textOn(p.color); });

  const totalBudget = P.reduce((a, p) => a + p.budget, 0);
  const totalProfit = P.reduce((a, p) => a + p.profit, 0);
  const avgRoi = totalProfit / totalBudget;
  const X_MAX = 900;
  const Y_MAX = 2500;

  const el = document.querySelector('#chart-main');
  const rows = [];

  const ns = 'http://www.w3.org/2000/svg';

  // Lớp vẽ thêm: đường ROI bình quân (lợi nhuận = ROI × ngân sách) + ký hiệu A–G đặt đúng tâm
  // bong bóng (nhãn dữ liệu mặc định của ApexCharts 8 vẽ trùng một bản lạc lên đầu biểu đồ)
  function drawOverlay(ctx) {
    const g = ctx && ctx.w && ctx.w.globals;
    const grid = el.querySelector('.apexcharts-grid');
    if (!g || !grid) return;
    el.querySelectorAll('.roi-overlay, .bubble-code').forEach((n) => n.remove());
    const px = (x) => (x / X_MAX) * g.gridWidth;
    const py = (y) => g.gridHeight - (y / Y_MAX) * g.gridHeight;
    const xEnd = Math.min(X_MAX, Y_MAX / avgRoi);
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('class', 'roi-overlay roi-line');
    line.setAttribute('x1', px(0));
    line.setAttribute('y1', py(0));
    line.setAttribute('x2', px(xEnd));
    line.setAttribute('y2', py(avgRoi * xEnd));
    grid.appendChild(line);

    P.forEach((p, i) => {
      // ApexCharts 8 vẽ bong bóng bằng <path class="apexcharts-marker" cx cy>
      const group = ChartSystem.seriesGroups(el, i).find((n) => n.querySelector('.apexcharts-marker'));
      const dot = group && group.querySelector('.apexcharts-series-markers .apexcharts-marker[cx], .apexcharts-marker[cx]');
      if (!dot || !dot.getAttribute('cy')) return;
      const t = document.createElementNS(ns, 'text');
      t.setAttribute('class', 'bubble-code');
      t.setAttribute('x', dot.getAttribute('cx'));
      t.setAttribute('y', dot.getAttribute('cy'));
      t.setAttribute('fill', p.text);
      t.textContent = p.code;
      group.appendChild(t);                            // cuối nhóm → nằm trên cả 2 lớp marker
    });
  }

  function setActive(index) {
    focusSeries(el, index, P.length);
    rows.forEach((r) => r.classList.toggle('is-active', Number(r.dataset.index) === index));
  }

  const chart = new ApexCharts(el, apex({
    chart: {
      type: 'bubble',
      height: 500,
      events: {
        mounted: (ctx) => drawOverlay(ctx),
        updated: (ctx) => drawOverlay(ctx),
        animationEnd: (ctx) => drawOverlay(ctx),
        dataPointMouseEnter: (e, ctx, cfg) => setActive(cfg.seriesIndex),
        dataPointMouseLeave: () => setActive(null)
      }
    },
    series: P.map((p) => ({ name: p.code + ' · ' + p.name, data: [[p.budget, p.profit, p.team]] })),
    colors: P.map((p) => p.color),
    fill: { opacity: 0.95 },
    stroke: { width: 2, colors: ['#FFFFFF'] },
    plotOptions: { bubble: { zScaling: true, minBubbleRadius: 14, maxBubbleRadius: 32 } },
    dataLabels: { enabled: false },
    xaxis: {
      type: 'numeric',
      min: 0,
      max: X_MAX,
      tickAmount: 9,
      crosshairs: { show: false },
      title: { text: 'Ngân sách đầu tư (triệu đồng)', offsetY: 4, style: { color: COLORS.ink3, fontSize: '12px', fontWeight: 600 } },
      labels: { formatter: (v) => fmt.num(Number(v)) }
    },
    yaxis: {
      min: 0,
      max: Y_MAX,
      tickAmount: 5,
      title: { text: 'Lợi nhuận (triệu đồng)', style: { color: COLORS.ink3, fontSize: '12px', fontWeight: 600 } },
      labels: { formatter: (v) => fmt.num(v) }
    },
    grid: { xaxis: { lines: { show: true } }, padding: { top: 8, right: 16 } },
    states: { hover: { filter: { type: 'darken', value: 0.9 } } },
    tooltip: {
      intersect: true,
      custom: ({ seriesIndex: s }) => {
        const p = P[s];
        return tooltip({
          title: `${p.code} · ${p.name}`,
          rows: [
            { color: p.color, kind: 'circle', name: 'Tỷ suất lợi nhuận', value: fmt.num(p.roi, 2) + '×' },
            { color: COLORS.context, kind: 'square', name: 'Ngân sách', value: fmt.trieu(p.budget), muted: true },
            { color: COLORS.context, kind: 'square', name: 'Lợi nhuận', value: fmt.trieu(p.profit), muted: true },
            { color: COLORS.context, kind: 'square', name: 'Nhân sự', value: p.team + ' người', muted: true }
          ],
          foot: p.roi >= avgRoi ? 'Cao hơn ROI bình quân' : 'Thấp hơn ROI bình quân'
        });
      }
    }
  }));
  chart.render();

  document.querySelector('#roiNote').textContent = `ROI bình quân ${fmt.num(avgRoi, 2)}× · phía trên đường là hiệu quả hơn`;

  // Thang màu ROI
  document.querySelector('#roiScale').innerHTML = `
    <span class="roi-scale__title">ROI</span>
    <span class="roi-scale__val">${fmt.num(rMin, 2)}×</span>
    <span class="roi-scale__bar">${SCALE.map((c) => `<span style="--c:${c}"></span>`).join('')}</span>
    <span class="roi-scale__val">${fmt.num(rMax, 2)}×</span>`;

  // Bảng xếp hạng theo ROI
  const ranked = [...P].sort((a, b) => b.roi - a.roi);
  document.querySelector('#projectCount').textContent = P.length + ' dự án';
  const list = document.querySelector('#projectList');
  list.innerHTML = ranked.map((p) => `
    <div class="cs-row project-row" data-index="${p.index}" tabindex="0">
      <div class="project-row__top">
        <span class="project-badge" style="--c:${p.color};--t:${p.text}">${p.code}</span>
        <span class="project-name">${esc(p.name)}</span>
        <span class="project-roi">${fmt.num(p.roi, 2)}×</span>
      </div>
      <div class="cs-meter" style="--c:${p.color};--w:${(p.roi / rMax * 100).toFixed(1)}%"><span></span></div>
      <div class="project-meta">Ngân sách ${fmt.num(p.budget)} · lợi nhuận ${fmt.num(p.profit)} · ${p.team} người</div>
    </div>`).join('');
  list.querySelectorAll('.project-row').forEach((r) => {
    rows.push(r);
    const i = Number(r.dataset.index);
    r.addEventListener('mouseenter', () => setActive(i));
    r.addEventListener('mouseleave', () => setActive(null));
    r.addEventListener('focus', () => setActive(i));
    r.addEventListener('blur', () => setActive(null));
  });

  const best = ranked[0];
  stats(document.querySelector('#scatterStats'), [
    { label: 'Tổng ngân sách', value: fmt.trieu(totalBudget), note: P.length + ' dự án' },
    { label: 'Tổng lợi nhuận', value: fmt.trieu(totalProfit), note: 'gấp ' + fmt.num(avgRoi, 2) + ' lần vốn' },
    { label: 'ROI bình quân', value: fmt.num(avgRoi, 2) + '×', note: ranked.filter((p) => p.roi >= avgRoi).length + ' dự án đạt hoặc vượt' },
    { label: 'Hiệu quả nhất', value: fmt.num(best.roi, 2) + '×', note: best.code + ' · ' + best.name }
  ]);

  dataView(document.querySelector('#scatterTable'), {
    columns: [{ label: 'Dự án' }, { label: 'Ngân sách', align: 'right' }, { label: 'Lợi nhuận', align: 'right' },
      { label: 'ROI', align: 'right', cls: 'strong' }, { label: 'Nhân sự', align: 'right' }],
    rows: ranked.map((p) => [`<span class="cs-cell-name">${p.code} · ${esc(p.name)}</span>`, fmt.num(p.budget), fmt.num(p.profit), fmt.num(p.roi, 2) + '×', String(p.team)])
  });
});
