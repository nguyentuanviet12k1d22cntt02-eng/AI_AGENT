/**
 * chart-activity-heatmap.js — Bản đồ nhiệt tải xử lý hồ sơ (ngày × khung giờ)
 * Màu: 5 bậc tuần tự MỘT sắc độ chàm, tắt enableShades để ô khớp đúng chú giải;
 * khe 3px màu nền giữa các ô; chữ trong ô tự đổi trắng/đen theo độ sáng nền.
 */
ChartSystem.ready(() => {
  const { COLORS, HEAT5, fmt, apex, tooltip, legend, stats, dataView, textOn, esc } = ChartSystem;
  const H = EnterpriseDataset.heatmap;               // dòng đầu (Chủ nhật) nằm dưới cùng
  const SLOTS = ['08:00–10:00', '10:00–12:00', '13:00–15:00', '15:00–17:00', '17:00–19:00'];
  const SLOT_SHORT = ['8–10h', '10–12h', '13–15h', '15–17h', '17–19h'];
  const BINS = [
    { from: 0, to: 29, name: 'Dưới 30', level: 'Thấp' },
    { from: 30, to: 59, name: '30–59', level: 'Trung bình' },
    { from: 60, to: 79, name: '60–79', level: 'Khá cao' },
    { from: 80, to: 89, name: '80–89', level: 'Cao' },
    { from: 90, to: 1000, name: 'Từ 90', level: 'Cao điểm' }
  ].map((b, i) => ({ ...b, color: HEAT5[i] }));
  const binOf = (v) => BINS.find((b) => v >= b.from && v <= b.to) || BINS[BINS.length - 1];

  const el = document.querySelector('#chart-main');

  // Chữ trong ô: trắng trên ô đậm, gần-đen trên ô sáng
  function paintLabels() {
    el.querySelectorAll('.apexcharts-datalabel, .apexcharts-data-labels text').forEach((t) => {
      const v = parseFloat(t.textContent);
      if (!Number.isNaN(v)) t.setAttribute('fill', textOn(binOf(v).color));
    });
  }

  const chart = new ApexCharts(el, apex({
    chart: { type: 'heatmap', height: 430, events: { mounted: paintLabels, updated: paintLabels } },
    series: H,
    colors: [COLORS.accent],
    plotOptions: {
      heatmap: {
        radius: 6,
        enableShades: false,
        colorScale: { ranges: BINS.map((b) => ({ from: b.from, to: b.to, color: b.color, name: b.name })) }
      }
    },
    stroke: { width: 3, colors: ['#FFFFFF'] },
    dataLabels: { enabled: true, style: { fontSize: '13px', fontWeight: 600, colors: [COLORS.ink] } },
    xaxis: {
      categories: SLOTS,
      axisBorder: { show: false },
      crosshairs: { show: false },
      labels: { style: { colors: COLORS.ink3, fontSize: '12px', fontWeight: 600 } }
    },
    yaxis: { labels: { style: { colors: COLORS.ink2, fontSize: '13px', fontWeight: 600 } } },
    grid: { show: false, padding: { top: 0, right: 4, left: 4 } },
    states: { hover: { filter: { type: 'darken', value: 0.88 } } },
    tooltip: {
      custom: ({ seriesIndex: s, dataPointIndex: i }) => {
        const v = H[s].data[i];
        const b = binOf(v);
        return tooltip({
          title: `${H[s].name} · ${SLOTS[i]}`,
          rows: [{ color: b.color, kind: 'square', name: 'Hồ sơ xử lý', value: fmt.num(v) }],
          foot: `Mức tải <b>${b.level}</b>`
        });
      }
    }
  }));
  chart.render();

  // Chú giải thang màu: rê chuột lên một mức → chỉ giữ các ô thuộc mức đó
  function focusBin(index) {
    const keep = (v) => index === null || binOf(v) === BINS[index];
    el.querySelectorAll('.apexcharts-heatmap-rect').forEach((r) => {
      const v = parseFloat(r.getAttribute('val'));
      r.style.opacity = Number.isNaN(v) || keep(v) ? '' : '0.12';
    });
    el.querySelectorAll('.apexcharts-datalabel, .apexcharts-data-labels text').forEach((t) => {
      const v = parseFloat(t.textContent);
      t.style.opacity = Number.isNaN(v) || keep(v) ? '' : '0.15';
    });
  }
  legend(document.querySelector('#heatLegend'), BINS.map((b) => ({ name: b.name, color: b.color, kind: 'square' })), {
    onHover: focusBin,
    onToggle: () => {}
  }).forEach((btn) => btn.removeAttribute('aria-pressed'));

  // Số liệu tổng hợp
  const days = [...H].reverse();                       // thứ Hai → Chủ nhật
  const dayTotals = days.map((d) => ({ name: d.name, total: d.data.reduce((a, b) => a + b, 0) }));
  const grand = dayTotals.reduce((a, d) => a + d.total, 0);
  const slotTotals = SLOTS.map((s, i) => ({ name: s, total: H.reduce((a, d) => a + d.data[i], 0) }));
  const busiestDay = dayTotals.reduce((a, b) => (b.total > a.total ? b : a));
  const busiestSlot = slotTotals.reduce((a, b) => (b.total > a.total ? b : a));
  const weekend = dayTotals.filter((d) => /Bảy|Nhật/i.test(d.name)).reduce((a, d) => a + d.total, 0);
  const peak = Math.max(...H.flatMap((d) => d.data));
  const peakCells = days.flatMap((d) => d.data.map((v, i) => (v === peak ? `${d.name} ${SLOT_SHORT[i]}` : null))).filter(Boolean);

  stats(document.querySelector('#heatStats'), [
    { label: 'Ngày bận nhất', value: busiestDay.name, note: fmt.num(busiestDay.total) + ' hồ sơ trong ngày' },
    { label: 'Khung giờ bận nhất', value: busiestSlot.name, note: fmt.num(busiestSlot.total) + ' hồ sơ cả tuần' },
    { label: 'Ô cao điểm', value: fmt.num(peak) + ' hồ sơ', note: peakCells.join(' · ') },
    { label: 'Cuối tuần chiếm', value: fmt.pct(weekend / grand * 100), note: 'trên ' + fmt.num(grand) + ' hồ sơ mỗi tuần' }
  ]);

  dataView(document.querySelector('#heatTable'), {
    columns: [{ label: 'Ngày' }].concat(SLOTS.map((s) => ({ label: s, align: 'right' })), [{ label: 'Cả ngày', align: 'right', cls: 'strong' }]),
    rows: days.map((d) => [esc(d.name)].concat(d.data.map((v) => fmt.num(v)), [fmt.num(d.data.reduce((a, b) => a + b, 0))]))
  });
});
