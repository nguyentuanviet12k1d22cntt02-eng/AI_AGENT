/**
 * chart-department-sales.js — Doanh số 4 quý, chồng theo 4 khối kinh doanh
 * Nét: cột bo 4px CHỈ ở đỉnh chồng, gốc vuông; khe 2px màu nền giữa các tầng;
 * tổng quý in trên đỉnh; bảng màu phân loại theo thứ tự cố định.
 */
ChartSystem.ready(() => {
  const { COLORS, CAT, fmt, apex, tooltip, legend, stats, dataView, focusSeries } = ChartSystem;
  const D = EnterpriseDataset.departments;
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  const SERIES = D.series.map((s, i) => ({ name: s.name, data: s.data, color: CAT[i], total: sum(s.data) }));
  const totals = D.quarters.map((_, q) => sum(SERIES.map((s) => s.data[q])));
  const year = sum(totals);

  const el = document.querySelector('#chart-main');
  const chart = new ApexCharts(el, apex({
    chart: { type: 'bar', height: 400, stacked: true },
    series: SERIES.map((s) => ({ name: s.name, data: s.data })),
    colors: SERIES.map((s) => s.color),
    plotOptions: {
      bar: {
        columnWidth: '20%',
        borderRadius: 4,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'last',
        dataLabels: {
          total: {
            enabled: true,
            offsetY: -4,
            formatter: (v) => fmt.num(v),
            style: { fontSize: '13px', fontWeight: 700, color: COLORS.ink }
          }
        }
      }
    },
    stroke: { show: true, width: 2, colors: ['#FFFFFF'] },
    fill: { opacity: 1 },
    xaxis: { categories: D.quarters, crosshairs: { show: false }, labels: { style: { fontSize: '13px', fontWeight: 600, colors: COLORS.ink2 } } },
    yaxis: { min: 0, max: 12000, tickAmount: 4, labels: { formatter: (v) => fmt.num(v) } },
    grid: { padding: { top: 10 } },
    states: { hover: { filter: { type: 'darken', value: 0.92 } } },
    tooltip: {
      shared: true,
      intersect: false,
      custom: ({ dataPointIndex: q }) => tooltip({
        title: D.quarters[q] + ' · 2026',
        // đảo thứ tự để khớp vị trí các tầng từ trên xuống
        rows: [...SERIES].reverse().map((s) => ({ color: s.color, kind: 'square', name: s.name, value: fmt.trieu(s.data[q]) })),
        foot: `Tổng quý <b>${fmt.trieu(totals[q])}</b>` + (q > 0 ? ` · so với quý trước <b>${fmt.signed((totals[q] / totals[q - 1] - 1) * 100, 1, '%')}</b>` : '')
      })
    }
  }));
  chart.render();

  legend(document.querySelector('#deptLegend'), SERIES.map((s) => ({ name: s.name, color: s.color, kind: 'square', value: fmt.tyTuTrieu(s.total, 1) })), {
    onHover: (i) => focusSeries(el, i, SERIES.length),
    onToggle: (i) => chart.toggleSeries(SERIES[i].name)
  });

  const lead = SERIES.reduce((a, b) => (b.total > a.total ? b : a));
  const growth = SERIES.map((s) => ({ s, g: (s.data[3] / s.data[0] - 1) * 100 }));
  const fastest = growth.reduce((a, b) => (b.g > a.g ? b : a));
  stats(document.querySelector('#deptStats'), [
    { label: 'Tổng doanh số năm', value: fmt.tyTuTrieu(year, 1) + ' ₫', note: '4 khối, 4 quý' },
    { label: 'Quý 4 so với quý 1', value: fmt.signed((totals[3] / totals[0] - 1) * 100, 1, '%'), delta: { text: fmt.trieu(totals[3]), dir: 1, good: true }, note: 'tổng quý 4' },
    { label: 'Khối dẫn đầu', value: fmt.pct(lead.total / year * 100), note: lead.name + ' · ' + fmt.tyTuTrieu(lead.total, 1) + ' ₫' },
    { label: 'Tăng nhanh nhất', value: fmt.signed(fastest.g, 1, '%'), note: fastest.s.name + ', quý 4 so với quý 1' }
  ]);

  dataView(document.querySelector('#deptTable'), {
    columns: [{ label: 'Khối kinh doanh' }].concat(D.quarters.map((q) => ({ label: q, align: 'right' })), [
      { label: 'Cả năm', align: 'right', cls: 'strong' }, { label: 'Tỷ trọng', align: 'right' }, { label: 'Quý 4 so với quý 1', align: 'right' }
    ]),
    rows: SERIES.map((s) => [`<span class="cs-cell-name">${ChartSystem.key(s.color, 'square')}${ChartSystem.esc(s.name)}</span>`]
      .concat(s.data.map((v) => fmt.num(v)), [fmt.num(s.total), fmt.pct(s.total / year * 100), fmt.signed((s.data[3] / s.data[0] - 1) * 100, 1, '%')]))
      .concat([['<span class="strong">Tổng quý</span>'].concat(totals.map((v) => `<span class="strong">${fmt.num(v)}</span>`), [fmt.num(year), '100,0%', fmt.signed((totals[3] / totals[0] - 1) * 100, 1, '%')])])
  });
});
