/**
 * chart-branch-ranking.js — Xếp hạng doanh số chi nhánh (thanh ngang)
 * Một chuỗi → một màu cho mọi thanh (chiều dài đã nói thứ hạng, không tô nhạt dần);
 * thanh dày ≤ 24px, bo 4px ở đầu dữ liệu, gốc vuông; số đặt ở cuối thanh;
 * đường trung bình làm mốc so sánh.
 */
ChartSystem.ready(() => {
  const { COLORS, fmt, apex, tooltip, stats, dataView, esc } = ChartSystem;
  const B = EnterpriseDataset.branches;
  const rows = B.names.map((name, i) => ({ name, value: B.revenues[i] })).sort((a, b) => b.value - a.value);
  const total = rows.reduce((s, r) => s + r.value, 0);
  const avg = total / rows.length;

  const el = document.querySelector('#chart-main');
  const chart = new ApexCharts(el, apex({
    chart: { type: 'bar', height: 380 },
    series: [{ name: 'Doanh số', data: rows.map((r) => r.value) }],
    colors: [COLORS.accent],
    fill: { opacity: 1 },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: '42%',
        borderRadius: 4,
        borderRadiusApplication: 'end',
        dataLabels: { position: 'top' }
      }
    },
    dataLabels: {
      enabled: true,
      textAnchor: 'start',
      offsetX: 14,
      formatter: (v) => fmt.num(v),
      style: { fontSize: '12.5px', fontWeight: 700, colors: [COLORS.ink] }
    },
    xaxis: {
      categories: rows.map((r) => r.name),
      min: 0,
      max: 12000,
      tickAmount: 6,
      crosshairs: { show: false },
      labels: { formatter: (v) => fmt.num(Number(v)) }
    },
    yaxis: {
      labels: {
        maxWidth: 200,
        style: { colors: COLORS.ink2, fontSize: '13px', fontWeight: 600 },
        formatter: (v) => {
          const rank = rows.findIndex((r) => r.name === v);
          // khoảng trắng EN (U+2002) không bị SVG gộp lại như dấu cách thường
          return rank >= 0 ? `${rank + 1}  ${v}` : v;
        }
      }
    },
    grid: {
      xaxis: { lines: { show: true } },
      yaxis: { lines: { show: false } },
      padding: { top: 0, right: 24 }
    },
    states: { hover: { filter: { type: 'darken', value: 0.9 } } },
    annotations: {
      xaxis: [{
        x: avg,
        borderColor: COLORS.target,
        strokeDashArray: 5,
        opacity: 0.9,
        label: {
          text: 'Trung bình ' + fmt.num(Math.round(avg)),
          orientation: 'horizontal',
          position: 'top',
          offsetY: -6,
          borderWidth: 0,
          style: { background: '#FFFFFF', color: COLORS.ink2, fontSize: '12px', fontWeight: 600, padding: { left: 6, right: 6, top: 2, bottom: 2 } }
        }
      }]
    },
    tooltip: {
      intersect: false,
      custom: ({ dataPointIndex: i }) => {
        const r = rows[i];
        return tooltip({
          title: `Hạng ${i + 1} · ${r.name}`,
          rows: [
            { color: COLORS.accent, kind: 'square', name: 'Doanh số', value: fmt.trieu(r.value) },
            { color: COLORS.target, kind: 'dash', name: 'So với trung bình', value: fmt.signed((r.value / avg - 1) * 100, 1, '%'), muted: true }
          ],
          foot: `Chiếm <b>${fmt.pct(r.value / total * 100)}</b> tổng doanh số`
        });
      }
    }
  }));
  chart.render();

  const top2 = rows[0].value + rows[1].value;
  stats(document.querySelector('#branchStats'), [
    { label: 'Tổng doanh số', value: fmt.tyTuTrieu(total, 2) + ' ₫', note: rows.length + ' chi nhánh' },
    { label: 'Hai chi nhánh dẫn đầu', value: fmt.pct(top2 / total * 100), note: rows[0].name + ' và ' + rows[1].name },
    { label: 'Trung bình mỗi chi nhánh', value: fmt.trieu(Math.round(avg)), note: rows.filter((r) => r.value > avg).length + ' chi nhánh trên mức này' },
    { label: 'Cao nhất so với thấp nhất', value: fmt.auto(rows[0].value / rows[rows.length - 1].value, 1) + ' lần', note: rows[rows.length - 1].name + ' xếp cuối' }
  ]);

  dataView(document.querySelector('#branchTable'), {
    columns: [{ label: 'Hạng', align: 'center' }, { label: 'Chi nhánh' }, { label: 'Doanh số (triệu đồng)', align: 'right', cls: 'strong' },
      { label: 'Tỷ trọng', align: 'right' }, { label: 'So với trung bình', align: 'right' }],
    rows: rows.map((r, i) => [String(i + 1), esc(r.name), fmt.num(r.value), fmt.pct(r.value / total * 100),
      `<span class="${r.value >= avg ? 'good' : 'bad'}">${fmt.signed((r.value / avg - 1) * 100, 1, '%')}</span>`])
  });
});
