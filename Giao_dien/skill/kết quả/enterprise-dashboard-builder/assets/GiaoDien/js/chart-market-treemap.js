/**
 * chart-market-treemap.js — Quy mô 8 mảng thị trường (treemap)
 * Màu: dải tuần tự một sắc độ theo thứ hạng (lớn nhất đậm nhất), không trộn 8 màu cầu vồng;
 * khe 3px màu nền giữa các ô; cỡ chữ cố định (không tự co còn 7px);
 * chữ trong ô tự đổi trắng/đen theo độ sáng nền.
 */
ChartSystem.ready(() => {
  const { COLORS, SEQ8, fmt, apex, tooltip, stats, dataView, textOn, esc } = ChartSystem;
  const T = [...EnterpriseDataset.marketTreemap].sort((a, b) => b.y - a.y);
  const total = T.reduce((a, t) => a + t.y, 0);
  T.forEach((t, i) => {
    t.rank = i + 1;
    t.share = t.y / total * 100;
    t.color = SEQ8[SEQ8.length - 1 - i];
    t.text = textOn(t.color);
  });

  const el = document.querySelector('#chart-main');

  // Nhãn HTML căn trái-trên trong từng ô: tên (dòng 1) + doanh thu · tỷ trọng (dòng 2);
  // chữ trắng/đen theo độ sáng ô; ô quá nhỏ thì bỏ nhãn (giá trị vẫn có trong tooltip và bảng)
  function placeLabels() {
    let layer = el.querySelector('.tm-labels');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'tm-labels';
      el.appendChild(layer);
    }
    layer.innerHTML = '';
    const box = el.getBoundingClientRect();
    el.querySelectorAll('.apexcharts-treemap-rect').forEach((rect, i) => {
      const fill = (rect.getAttribute('fill') || '').toLowerCase();
      const t = T.find((x) => x.color.toLowerCase() === fill) || T[i];
      const r = rect.getBoundingClientRect();
      if (!t || r.width < 72 || r.height < 40) return;
      const d = document.createElement('div');
      d.className = 'tm-label' + (r.height < 70 ? ' is-compact' : '');
      d.style.left = (r.left - box.left) + 'px';
      d.style.top = (r.top - box.top) + 'px';
      d.style.width = r.width + 'px';
      d.style.height = r.height + 'px';
      d.style.color = t.text;
      d.innerHTML = `<span class="tm-label__name">${esc(t.x)}</span><span class="tm-label__val">${fmt.num(t.y)} tỷ · ${fmt.pct(t.share)}</span>`;
      layer.appendChild(d);
    });
  }

  const chart = new ApexCharts(el, apex({
    chart: { type: 'treemap', height: 440, events: { mounted: placeLabels, updated: placeLabels, animationEnd: placeLabels } },
    series: [{ name: 'Doanh thu', data: T.map((t) => ({ x: t.x, y: t.y, fillColor: t.color })) }],
    colors: T.map((t) => t.color),
    plotOptions: {
      treemap: {
        distributed: true,
        enableShades: false,
        borderRadius: 6,
        useFillColorAsStroke: false
      }
    },
    stroke: { width: 3, colors: ['#FFFFFF'] },
    dataLabels: { enabled: false },
    states: { hover: { filter: { type: 'darken', value: 0.9 } } },
    tooltip: {
      custom: ({ dataPointIndex: i }) => {
        const t = T[i];
        return tooltip({
          title: `Hạng ${t.rank} · ${t.x}`,
          rows: [
            { color: t.color, kind: 'square', name: 'Doanh thu', value: fmt.num(t.y) + ' tỷ' },
            { color: t.color, kind: 'square', name: 'Tỷ trọng', value: fmt.pct(t.share), muted: true }
          ],
          foot: `Trên tổng <b>${fmt.num(total)} tỷ</b> của 8 mảng`
        });
      }
    }
  }));
  chart.render();

  const top3 = T.slice(0, 3).reduce((a, t) => a + t.share, 0);
  stats(document.querySelector('#treemapStats'), [
    { label: 'Tổng quy mô thị trường', value: fmt.num(total) + ' tỷ ₫', note: T.length + ' mảng kinh doanh' },
    { label: 'Mảng lớn nhất', value: fmt.pct(T[0].share), note: T[0].x + ' · ' + fmt.num(T[0].y) + ' tỷ ₫' },
    { label: 'Ba mảng dẫn đầu', value: fmt.pct(top3), note: 'hơn một nửa tổng quy mô' },
    { label: 'Mảng nhỏ nhất', value: fmt.pct(T[T.length - 1].share), note: T[T.length - 1].x }
  ]);

  dataView(document.querySelector('#treemapTable'), {
    columns: [{ label: 'Hạng', align: 'center' }, { label: 'Mảng thị trường' }, { label: 'Doanh thu (tỷ đồng)', align: 'right', cls: 'strong' }, { label: 'Tỷ trọng', align: 'right' }],
    rows: T.map((t) => [String(t.rank), `<span class="cs-cell-name">${ChartSystem.key(t.color, 'square')}${esc(t.x)}</span>`, fmt.num(t.y), fmt.pct(t.share)])
  });
});
