/**
 * chart-kpi-gauge.js — 3 vòng tiến độ KPI (ApexCharts radialBar)
 * Sửa lỗi cũ: bộ chọn '.apexcharts-radialbar-area' bắt cả 3 rãnh nền + 3 vòng (6 phần tử)
 * nên rê chuột làm mờ sai vòng. Nay chỉ chọn '.apexcharts-radial-series path' (đúng 3 vòng).
 * Rãnh nền = bậc nhạt của chính màu vòng; 3 màu tách hẳn sắc độ; không phát sáng (glow).
 */
ChartSystem.ready(() => {
  const { CAT, fmt, apex, alpha, key, esc, table } = ChartSystem;

  const PILLARS = [
    { name: 'Doanh số', ring: 'Vòng ngoài', pct: 88, weight: 40, color: CAT[0], actual: 'Thực tế 28,5 tỷ ₫', target: 'chỉ tiêu 32,4 tỷ ₫', status: 'Đạt tiến độ' },
    { name: 'Hài lòng khách hàng (CSAT)', ring: 'Vòng giữa', pct: 94, weight: 30, color: CAT[1], actual: 'Điểm 4,7/5', target: 'chỉ tiêu ≥ 4,5', status: 'Vượt kỳ vọng' },
    { name: 'Hiệu suất vận hành', ring: 'Vòng trong', pct: 91, weight: 30, color: CAT[2], actual: 'SLA 99,4%', target: 'chỉ tiêu ≥ 98,0%', status: 'Ổn định' }
  ];
  const overall = PILLARS.reduce((a, p) => a + p.pct * p.weight / 100, 0);
  const PREV_QUARTER = 88.3;   // điểm tổng hợp quý trước (dữ liệu tham chiếu)

  const centerLabel = document.querySelector('#centerLabel');
  const centerValue = document.querySelector('#centerValue');
  const centerBadge = document.querySelector('#centerBadge');

  // Thẻ trụ cột bên phải
  const box = document.querySelector('#kpiPillars');
  box.innerHTML = PILLARS.map((p, i) => `
    <div class="kpi-pillar" data-index="${i}" tabindex="0">
      <div class="kpi-pillar__top">
        ${key(p.color, 'ring')}
        <div>
          <div class="kpi-pillar__name">${esc(p.name)}</div>
          <div class="kpi-pillar__ring">${esc(p.ring)} · trọng số ${p.weight}%</div>
        </div>
        <span class="kpi-pillar__val">${fmt.pct(p.pct)}</span>
      </div>
      <div class="cs-meter" style="--c:${p.color};--track:${alpha(p.color, 0.14)};--w:${p.pct}%"><span></span></div>
      <div class="kpi-pillar__foot">
        <span>${esc(p.actual)} · ${esc(p.target)}</span>
        <span class="cs-pill cs-pill--good">${esc(p.status)}</span>
      </div>
    </div>`).join('');
  const cards = [...box.querySelectorAll('.kpi-pillar')];

  const el = document.querySelector('#chart-main');
  const ringPaths = () => [...el.querySelectorAll('.apexcharts-radial-series path')];

  function highlight(index) {
    ringPaths().forEach((path, i) => { path.style.opacity = index === null || i === index ? '1' : '0.22'; });
    cards.forEach((c, i) => c.classList.toggle('is-active', i === index));
    if (index === null) {
      centerLabel.textContent = 'KPI tổng hợp';
      centerValue.textContent = fmt.pct(overall);
      centerBadge.innerHTML = ChartSystem.delta(fmt.signed(overall - PREV_QUARTER, 1, ' điểm'), 1, true);
    } else {
      const p = PILLARS[index];
      centerLabel.textContent = p.name;
      centerValue.textContent = fmt.pct(p.pct);
      centerBadge.innerHTML = `<span class="cs-pill cs-pill--good">${esc(p.status)}</span>`;
    }
  }

  const chart = new ApexCharts(el, apex({
    chart: {
      type: 'radialBar',
      height: 340,
      width: 340,
      sparkline: { enabled: true },
      animations: { speed: 800 },
      events: {
        mounted: () => {
          ringPaths().forEach((path, i) => {
            path.style.cursor = 'pointer';
            path.addEventListener('mouseenter', () => highlight(i));
            path.addEventListener('mouseleave', () => highlight(null));
          });
        }
      }
    },
    series: PILLARS.map((p) => p.pct),
    labels: PILLARS.map((p) => p.name),
    colors: PILLARS.map((p) => p.color),
    plotOptions: {
      radialBar: {
        startAngle: 0,
        endAngle: 360,
        hollow: { size: '40%', margin: 0, background: 'transparent' },
        track: { background: PILLARS.map((p) => alpha(p.color, 0.13)), strokeWidth: '100%', margin: 8 },
        dataLabels: { show: false }
      }
    },
    stroke: { lineCap: 'round' },
    tooltip: { enabled: false }
  }));
  chart.render();
  highlight(null);

  cards.forEach((c, i) => {
    c.addEventListener('mouseenter', () => highlight(i));
    c.addEventListener('mouseleave', () => highlight(null));
    c.addEventListener('focus', () => highlight(i));
    c.addEventListener('blur', () => highlight(null));
  });

  table(document.querySelector('#kpiTable'), {
    columns: [{ label: 'Trụ cột KPI' }, { label: 'Vị trí' }, { label: 'Tỷ lệ đạt', align: 'right' }, { label: 'Thực tế / chỉ tiêu' },
      { label: 'Trọng số', align: 'right' }, { label: 'Đóng góp', align: 'right', cls: 'strong' }],
    rows: PILLARS.map((p) => [
      `<span class="cs-cell-name">${key(p.color, 'ring')}${esc(p.name)}</span>`, esc(p.ring), fmt.pct(p.pct),
      `<span class="muted">${esc(p.actual)} · ${esc(p.target)}</span>`, p.weight + '%', fmt.num(p.pct * p.weight / 100, 1) + ' điểm'
    ]).concat([['<span class="strong">KPI tổng hợp</span>', '', '', '', '100%', `<span class="strong">${fmt.num(overall, 1)} điểm</span>`]])
  });
});
