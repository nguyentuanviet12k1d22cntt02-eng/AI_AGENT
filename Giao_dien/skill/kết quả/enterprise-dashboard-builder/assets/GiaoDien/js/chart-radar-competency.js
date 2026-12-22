/**
 * chart-radar-competency.js — Năng lực 6 chiều: thực tế so với chuẩn HĐQT (radar)
 * Nét: thực tế 2px liền + tô 12% (không phát sáng, không nền chấm bi); chuẩn 1,5px nét đứt
 * trung tính, không tô. Kích thước radar tự co theo khung (bỏ size cố định gây cắt nhãn);
 * nhãn đỉnh chỉ ghi tên chiều; ẩn nhãn trục Y ở tâm. Tương tác hai chiều radar ↔ danh sách.
 */
ChartSystem.ready(() => {
  const { COLORS, fmt, apex, tooltip, legend, delta, esc, table, focusSeries } = ChartSystem;

  const DIMS = [
    { name: 'Năng suất (KPI)', actual: 92, target: 85, plan: ['good', 'Vượt tiến độ 8,2%'] },
    { name: 'Chất lượng dịch vụ', actual: 94, target: 88, plan: ['good', 'CSAT 4,7/5'] },
    { name: 'Tốc độ giao hàng', actual: 87, target: 82, plan: ['good', 'SLA hoàn tất 99,2%'] },
    { name: 'Đổi mới & sáng tạo', actual: 79, target: 85, plan: ['warn', 'Ưu tiên R&D quý tới'] },
    { name: 'Hợp tác đội ngũ', actual: 91, target: 85, plan: ['good', 'Phối hợp liên phòng tốt'] },
    { name: 'Kiểm soát chi phí', actual: 88, target: 82, plan: ['good', 'Tiết kiệm 4,2% OPEX'] }
  ];
  const avg = (k) => DIMS.reduce((a, d) => a + d[k], 0) / DIMS.length;
  const overall = avg('actual');
  const overallTarget = avg('target');

  const SERIES = [
    { name: 'Thực tế', color: COLORS.accent, kind: 'area' },
    { name: 'Chuẩn HĐQT', color: COLORS.target, kind: 'dash' }
  ];

  const el = document.querySelector('#chart-main');
  const list = document.querySelector('#dimensionList');

  // Màn hẹp: nhãn đỉnh xuống 2 dòng (mảng) để chừa chỗ cho bán kính radar
  const narrow = el.clientWidth < 520;
  const labelOf = (name) => {
    if (!narrow) return name;
    const words = name.split(' ');
    const cut = Math.ceil(words.length / 2);
    return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
  };
  const radarSize = narrow
    ? Math.max(70, el.clientWidth / 2 - 80)
    : Math.max(110, Math.min(el.clientWidth / 2 - 140, 440 / 2 - 56));

  // Làm nổi một chiều trên radar (chấm + nhãn) và trong danh sách
  function focusDim(index) {
    const markers = [...el.querySelectorAll('.apexcharts-series-markers .apexcharts-marker')];
    markers.forEach((m) => m.classList.toggle('is-focus', index !== null && Number(m.getAttribute('rel')) === index));
    el.querySelectorAll('text').forEach((t) => {
      // nhãn có thể bị tách 2 dòng (tspan) trên màn hẹp → so khớp sau khi bỏ khoảng trắng
      const txt = t.textContent.replace(/\s+/g, '');
      const i = DIMS.findIndex((d) => d.name.replace(/\s+/g, '') === txt);
      if (i >= 0) t.classList.toggle('is-focus', i === index);
    });
    list.querySelectorAll('.dim-row').forEach((r, i) => r.classList.toggle('is-active', i === index));
  }

  const chart = new ApexCharts(el, apex({
    chart: {
      type: 'radar',
      height: narrow ? 330 : 440,
      events: {
        dataPointMouseEnter: (e, ctx, cfg) => focusDim(cfg.dataPointIndex),
        dataPointMouseLeave: () => focusDim(null)
      }
    },
    series: [
      { name: SERIES[0].name, data: DIMS.map((d) => d.actual) },
      { name: SERIES[1].name, data: DIMS.map((d) => d.target) }
    ],
    colors: SERIES.map((s) => s.color),
    stroke: { width: [2, 1.5], dashArray: [0, 5], curve: 'straight' },
    fill: { opacity: [0.12, 0] },
    markers: { size: [4, 0], colors: ['#FFFFFF'], strokeColors: [COLORS.accent], strokeWidth: 2, hover: { size: 6 } },
    plotOptions: {
      radar: {
        // Bán kính tính theo khung, chừa ~140px mỗi bên cho nhãn đỉnh (ApexCharts 8.7 cần size
        // tường minh khi stroke.width là mảng, nếu không lưới radar bị NaN)
        size: radarSize,
        polygons: {
          strokeColors: '#E3E8EF',
          strokeWidth: 1,
          connectorColors: '#E3E8EF',
          fill: { colors: ['#FFFFFF', '#FAFBFD'] }
        }
      }
    },
    yaxis: { min: 50, max: 100, tickAmount: 5, show: false },
    xaxis: {
      categories: DIMS.map((d) => labelOf(d.name)),
      labels: { style: { colors: Array(DIMS.length).fill(COLORS.ink2), fontSize: '12.5px', fontWeight: 600 } }
    },
    tooltip: {
      shared: false,
      intersect: true,
      custom: ({ dataPointIndex: i }) => {
        const d = DIMS[i];
        return tooltip({
          title: d.name,
          rows: [
            { color: COLORS.accent, kind: 'line', name: 'Thực tế', value: d.actual + ' / 100' },
            { color: COLORS.target, kind: 'dash', name: 'Chuẩn HĐQT', value: d.target + ' / 100', muted: true }
          ],
          foot: `Chênh lệch <b>${fmt.signed(d.actual - d.target, 0, ' điểm')}</b>`
        });
      }
    }
  }));
  chart.render();

  legend(document.querySelector('#radarLegend'), SERIES.map((s) => ({ name: s.name, color: s.color, kind: s.kind })), {
    onHover: (i) => focusSeries(el, i, SERIES.length),
    onToggle: (i) => chart.toggleSeries(SERIES[i].name)
  });

  // Thẻ điểm tổng hợp
  document.querySelector('#overallScore').textContent = fmt.num(overall, 1);
  document.querySelector('#overallMeta').innerHTML =
    delta(fmt.signed(overall - overallTarget, 1, ' điểm'), 1, true) +
    `<span>so với chuẩn ${fmt.num(overallTarget, 1)} · ${DIMS.filter((d) => d.actual >= d.target).length}/${DIMS.length} chiều đạt</span>`;

  // Danh sách đối chiếu
  list.innerHTML = DIMS.map((d, i) => {
    const diff = d.actual - d.target;
    return `
      <div class="cs-row dim-row" data-index="${i}" tabindex="0">
        <span class="dim-row__name">${esc(d.name)}</span>
        <span class="dim-row__vals"><b>${d.actual}</b> / ${d.target}</span>
        ${delta(fmt.signed(diff, 0), diff >= 0 ? 1 : -1, diff >= 0)}
      </div>`;
  }).join('');
  list.querySelectorAll('.dim-row').forEach((row, i) => {
    row.addEventListener('mouseenter', () => focusDim(i));
    row.addEventListener('mouseleave', () => focusDim(null));
    row.addEventListener('focus', () => focusDim(i));
    row.addEventListener('blur', () => focusDim(null));
  });

  table(document.querySelector('#radarTable'), {
    columns: [{ label: 'Chiều năng lực' }, { label: 'Thực tế', align: 'right', cls: 'strong' }, { label: 'Chuẩn HĐQT', align: 'right' },
      { label: 'Chênh lệch', align: 'right' }, { label: 'Trạng thái & kế hoạch' }],
    rows: DIMS.map((d) => {
      const diff = d.actual - d.target;
      return [esc(d.name), d.actual + ' / 100', d.target + ' / 100',
        `<span class="${diff >= 0 ? 'good' : 'bad'}">${fmt.signed(diff, 1)}</span>`,
        `<span class="cs-pill cs-pill--${d.plan[0]}">${esc(d.plan[1])}</span>`];
    })
  });
});
