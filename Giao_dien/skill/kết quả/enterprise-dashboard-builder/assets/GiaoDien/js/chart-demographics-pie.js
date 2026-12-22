/**
 * chart-demographics-pie.js — Cơ cấu 6 nhóm tuổi (tròn tách lát · vành khuyên · thanh ngang)
 * Màu: dải thứ bậc 1 sắc độ chàm (trẻ → già: sáng → đậm) thay cho 6 màu cầu vồng.
 * Tách lát THẬT: dịch lát được chọn 12px theo đường phân giác (ApexCharts không có explode).
 * Chữ trong lát trắng/đen theo độ sáng nền, không đổ bóng đen. Thanh trong danh sách tỷ lệ
 * đúng theo dữ liệu (so với nhóm lớn nhất), không nhân hệ số tùy ý.
 * Chế độ "Polar area" cũ bị thay bằng "Thanh ngang": polar phóng đại chênh lệch (diện tích ∝ bán kính²).
 */
ChartSystem.ready(() => {
  const { COLORS, fmt, apex, tooltip, key, esc, textOn, table, focusSeries } = ChartSystem;
  const D = EnterpriseDataset.demographics;
  const CATS = D.categories.map((c) => ({ ...c, text: textOn(c.color) }));
  const maxPct = Math.max(...CATS.map((c) => c.percentage));
  const EXPLODE = 12;

  let mode = 'pie';
  let selected = Math.max(0, CATS.findIndex((c) => c.isExploded));
  let chart = null;

  const el = document.querySelector('#chart-main');
  const list = document.querySelector('#segmentList');

  /* ---------- Tách lát theo đường phân giác ---------- */
  function applyExplode() {
    const slices = [...el.querySelectorAll('.apexcharts-pie-area')];
    const labels = [...el.querySelectorAll('.apexcharts-pie-label')];
    slices.forEach((s) => s.classList.remove('is-exploded'));
    labels.forEach((l) => l.classList.remove('is-exploded'));
    if (mode !== 'pie' || !slices[selected]) return;
    const before = CATS.slice(0, selected).reduce((a, c) => a + c.percentage, 0);
    const mid = ((before + CATS[selected].percentage / 2) / 100) * 2 * Math.PI;   // 0 = 12 giờ, theo chiều kim đồng hồ
    const dx = (Math.sin(mid) * EXPLODE).toFixed(2) + 'px';
    const dy = (-Math.cos(mid) * EXPLODE).toFixed(2) + 'px';
    [slices[selected], labels.find((l) => l.textContent === fmt.pct(CATS[selected].percentage))].forEach((n) => {
      if (!n) return;
      n.style.setProperty('--dx', dx);
      n.style.setProperty('--dy', dy);
      n.classList.add('is-exploded');
    });
  }

  // Chữ trong lát: trắng trên lát đậm, gần-đen trên lát sáng
  function paintLabels() {
    el.querySelectorAll('.apexcharts-pie-label').forEach((t) => {
      const c = CATS.find((x) => fmt.pct(x.percentage) === t.textContent);
      if (c) t.setAttribute('fill', c.text);
    });
  }

  function afterDraw() {
    paintLabels();
    applyExplode();
  }

  /* ---------- Cấu hình theo chế độ ---------- */
  function options() {
    const tip = ({ seriesIndex, dataPointIndex }) => {
      const c = CATS[mode === 'bar' ? dataPointIndex : seriesIndex];
      return tooltip({
        title: `${c.label} · ${c.group}`,
        rows: [
          { color: c.color, kind: 'square', name: 'Tỷ trọng', value: fmt.pct(c.percentage, 2) },
          { color: c.color, kind: 'square', name: 'Số khách hàng', value: fmt.num(c.count), muted: true },
          { color: c.color, kind: 'square', name: 'ARPU', value: fmt.vndShort(c.arpu), muted: true }
        ],
        foot: esc(c.tag)
      });
    };
    const events = {
      mounted: afterDraw,
      updated: afterDraw,
      animationEnd: afterDraw,
      dataPointSelection: (e, ctx, cfg) => select(cfg.dataPointIndex),
      dataPointMouseEnter: (e, ctx, cfg) => hover(cfg.dataPointIndex),
      dataPointMouseLeave: () => hover(null)
    };

    if (mode === 'bar') {
      return apex({
        chart: { type: 'bar', height: 380, events },
        series: [{ name: 'Tỷ trọng', data: CATS.map((c) => c.percentage) }],
        colors: CATS.map((c) => c.color),
        fill: { opacity: 1 },
        plotOptions: { bar: { horizontal: true, distributed: true, barHeight: '46%', borderRadius: 4, borderRadiusApplication: 'end', dataLabels: { position: 'top' } } },
        dataLabels: { enabled: true, textAnchor: 'start', offsetX: 12, formatter: (v) => fmt.pct(v), style: { fontSize: '12.5px', fontWeight: 700, colors: [COLORS.ink] } },
        xaxis: { categories: CATS.map((c) => c.label), min: 0, max: 30, tickAmount: 6, crosshairs: { show: false }, labels: { formatter: (v) => fmt.num(Number(v)) + '%' } },
        yaxis: { labels: { style: { colors: COLORS.ink2, fontSize: '13px', fontWeight: 600 } } },
        grid: { xaxis: { lines: { show: true } }, yaxis: { lines: { show: false } }, padding: { right: 24 } },
        states: { hover: { filter: { type: 'darken', value: 0.9 } } },
        tooltip: { custom: tip }
      });
    }

    return apex({
      chart: { type: mode, height: 380, events },
      series: CATS.map((c) => c.percentage),
      labels: CATS.map((c) => c.label),
      colors: CATS.map((c) => c.color),
      stroke: { show: true, width: 2, colors: ['#FFFFFF'] },
      fill: { opacity: 1 },
      plotOptions: {
        pie: {
          expandOnClick: false,
          customScale: 0.94,
          dataLabels: { offset: mode === 'pie' ? -10 : 0, minAngleToShowLabel: 12 },
          donut: {
            size: '64%',
            labels: {
              show: mode === 'donut',                  // chữ tổng ở tâm chỉ dành cho vành khuyên
              name: { show: true, fontSize: '12.5px', fontWeight: 600, color: COLORS.ink3, offsetY: 18 },
              value: { show: true, fontSize: '26px', fontWeight: 700, color: COLORS.ink, offsetY: -14, formatter: (v) => fmt.pct(Number(v)) },
              total: { show: true, label: 'khách hàng', fontSize: '12.5px', fontWeight: 600, color: COLORS.ink3, formatter: () => fmt.num(D.totalUsers) }
            }
          }
        }
      },
      dataLabels: {
        enabled: mode === 'pie',
        formatter: (v) => fmt.pct(v),
        style: { fontSize: '12.5px', fontWeight: 700, colors: ['#FFFFFF'] },
        dropShadow: { enabled: false }
      },
      states: { hover: { filter: { type: 'none' } }, active: { filter: { type: 'none' } } },
      tooltip: { custom: tip, fillSeriesColor: false }
    });
  }

  function draw() {
    if (chart) chart.destroy();
    chart = new ApexCharts(el, options());
    chart.render();
  }

  /* ---------- Chọn & rê chuột ---------- */
  function hover(index) {
    if (mode === 'bar') {
      el.querySelectorAll('.apexcharts-bar-area').forEach((b, i) => { b.style.opacity = index === null || i === index ? '' : '0.25'; });
    } else {
      focusSeries(el, index, CATS.length);
    }
    list.querySelectorAll('.seg-row').forEach((r, i) => r.classList.toggle('is-active', i === index));
  }

  function select(index) {
    if (index === undefined || index < 0) return;
    selected = index;
    applyExplode();
    renderSelected();
    list.querySelectorAll('.seg-row').forEach((r, i) => r.classList.toggle('is-selected', i === index));
    document.querySelectorAll('#demoTable tbody tr').forEach((r, i) => r.classList.toggle('is-active', i === index));
  }

  function renderSelected() {
    const c = CATS[selected];
    document.querySelector('#selectedCard').innerHTML = `
      <span class="demo-selected__swatch" style="--c:${c.color}"></span>
      <div>
        <div class="demo-selected__name">${esc(c.label)} · ${esc(c.group)}</div>
        <div class="demo-selected__sub">${esc(c.tag)}</div>
      </div>
      <div class="demo-selected__val">${fmt.pct(c.percentage)}</div>
      <div class="demo-selected__facts">
        <span>Số khách hàng <b>${fmt.num(c.count)}</b></span>
        <span>ARPU <b>${fmt.vndShort(c.arpu)}</b></span>
        <span>Vòng đời <b>${fmt.num(c.ltv, 1)} năm</b></span>
      </div>`;
  }

  /* ---------- Bảng điều khiển bên phải ---------- */
  const topArpu = CATS.reduce((a, b) => (b.arpu > a.arpu ? b : a));
  document.querySelector('#demoSummary').innerHTML = [
    ['Tổng khách hàng', fmt.num(D.totalUsers), 'đã định danh'],
    ['Tuổi bình quân', fmt.auto(D.averageAge, 1) + ' tuổi', 'độ lệch chuẩn ±' + fmt.auto(D.ageStdDev, 1)],
    ['ARPU cao nhất', fmt.vndShort(topArpu.arpu), 'nhóm ' + topArpu.label]
  ].map(([l, v, n]) => `<div class="demo-summary__item"><div class="demo-summary__label">${esc(l)}</div><div class="demo-summary__val">${esc(v)}</div><div class="demo-summary__note">${esc(n)}</div></div>`).join('');

  list.innerHTML = CATS.map((c, i) => `
    <div class="cs-row seg-row" data-index="${i}" tabindex="0">
      <div class="seg-row__top">
        ${key(c.color, 'square')}
        <span class="seg-row__name">${esc(c.label)}<span class="seg-row__group">${esc(c.group)}</span></span>
        <span class="seg-row__pct">${fmt.pct(c.percentage)}</span>
      </div>
      <div class="seg-row__bottom">
        <div class="cs-meter" style="--c:${c.color};--w:${(c.percentage / maxPct * 100).toFixed(1)}%"><span></span></div>
        <span class="seg-row__count">${fmt.num(c.count)} khách</span>
      </div>
    </div>`).join('');
  list.querySelectorAll('.seg-row').forEach((row, i) => {
    row.addEventListener('mouseenter', () => hover(i));
    row.addEventListener('mouseleave', () => hover(null));
    row.addEventListener('click', () => select(i));
    row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); } });
  });

  table(document.querySelector('#demoTable'), {
    columns: [{ label: 'Nhóm tuổi' }, { label: 'Phân khúc' }, { label: 'Tỷ trọng', align: 'right' }, { label: 'Số khách hàng', align: 'right' },
      { label: 'ARPU', align: 'right', cls: 'strong' }, { label: 'Vòng đời', align: 'right' }, { label: 'Định hướng tiếp thị' }],
    rows: CATS.map((c) => [
      `<span class="cs-cell-name">${key(c.color, 'square')}${esc(c.label)}</span>`, esc(c.group), fmt.pct(c.percentage, 2),
      fmt.num(c.count), fmt.vnd(c.arpu), fmt.num(c.ltv, 1) + ' năm', `<span class="muted">${esc(c.strategy)}</span>`
    ])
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
  select(selected);
});
