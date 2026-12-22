/**
 * chart-expense-donut.js — Cơ cấu chi phí vận hành (Chart.js doughnut)
 * Nét: khe 2px màu nền giữa các cung, bo 4px; khi rê chuột cung nhô 8px nhưng GIỮ NGUYÊN màu
 * (Chart.js mặc định tự làm đậm màu → lệch với chấm chú giải); các cung khác mờ còn 25%.
 * Nhóm "khác" mang màu xám lùi về sau. Tương tác hai chiều: vành ↔ danh sách.
 */
ChartSystem.ready(() => {
  const { COLORS, CAT, fmt, alpha, key, esc, table } = ChartSystem;
  const TOTAL = 16120000000;

  const ITEMS = [
    { name: 'Lương & chế độ nhân sự', pct: 42, color: CAT[0], status: ['good', 'Trong định mức'] },
    { name: 'Marketing & quảng cáo', pct: 22, color: CAT[1], status: ['good', 'ROI tích cực 3,8×'] },
    { name: 'Cơ sở vật chất & thuê văn phòng', pct: 14, color: CAT[2], status: ['neutral', 'Cố định theo hợp đồng'] },
    { name: 'Hạ tầng công nghệ & cloud', pct: 12, color: CAT[3], status: ['good', 'Giảm 8% chi phí'] },
    { name: 'Chi phí vận hành khác', pct: 10, color: COLORS.context, status: ['good', 'Tiết kiệm 120 triệu'] }
  ].map((it) => ({ ...it, value: TOTAL * it.pct / 100 }));
  const BASE = ITEMS.map((it) => it.color);

  const centerLabel = document.querySelector('#centerLabel');
  const centerValue = document.querySelector('#centerValue');
  const centerSub = document.querySelector('#centerSub');

  // Danh sách hạng mục (phản chiếu thứ tự cung, bắt đầu từ 12 giờ theo chiều kim đồng hồ)
  const list = document.querySelector('#expenseList');
  list.innerHTML = ITEMS.map((it, i) => `
    <div class="cs-row expense-row" data-index="${i}" tabindex="0">
      ${key(it.color, 'square')}
      <span class="expense-row__name">${esc(it.name)}</span>
      <span class="expense-row__val">${fmt.vndShort(it.value)}</span>
      <span class="expense-row__share">${fmt.pct(it.pct)}</span>
    </div>`).join('');
  const rows = [...list.querySelectorAll('.expense-row')];

  const chart = new Chart(document.querySelector('#donutCanvas'), {
    type: 'doughnut',
    data: {
      labels: ITEMS.map((it) => it.name),
      datasets: [{
        data: ITEMS.map((it) => it.pct),
        backgroundColor: [...BASE],
        hoverBackgroundColor: [...BASE],
        borderColor: '#FFFFFF',
        hoverBorderColor: '#FFFFFF',
        borderWidth: 2,
        borderRadius: 4,
        spacing: 0,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      layout: { padding: 10 },
      animation: { animateRotate: true, animateScale: false, duration: 700, easing: 'easeOutQuart' },
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      onHover: (evt, active) => {
        evt.native.target.style.cursor = active.length ? 'pointer' : 'default';
        highlight(active.length ? active[0].index : null);
      }
    }
  });

  let current = null;
  function highlight(index) {
    if (index === current) return;
    current = index;
    const ds = chart.data.datasets[0];
    const colors = ITEMS.map((it, i) => (index === null || i === index ? it.color : alpha(it.color, 0.22)));
    ds.backgroundColor = colors;
    ds.hoverBackgroundColor = colors;
    chart.update('none');
    rows.forEach((r, i) => r.classList.toggle('is-active', i === index));

    if (index === null) {
      centerLabel.textContent = 'Tổng ngân sách';
      centerValue.textContent = fmt.vndShort(TOTAL);
      centerSub.textContent = ITEMS.length + ' nhóm chi phí';
    } else {
      const it = ITEMS[index];
      centerLabel.textContent = it.name;
      centerValue.textContent = fmt.vndShort(it.value);
      centerSub.textContent = fmt.pct(it.pct) + ' ngân sách';
    }
  }

  // Danh sách → vành
  rows.forEach((row, i) => {
    const on = () => { chart.setActiveElements([{ datasetIndex: 0, index: i }]); highlight(i); };
    const off = () => { chart.setActiveElements([]); highlight(null); };
    row.addEventListener('mouseenter', on);
    row.addEventListener('mouseleave', off);
    row.addEventListener('focus', on);
    row.addEventListener('blur', off);
  });
  document.querySelector('#donutCanvas').addEventListener('mouseleave', () => highlight(null));

  table(document.querySelector('#expenseTable'), {
    columns: [{ label: 'Hạng mục chi phí' }, { label: 'Tỷ trọng', align: 'right' }, { label: 'Giá trị ước tính', align: 'right', cls: 'strong' }, { label: 'Đánh giá kiểm soát' }],
    rows: ITEMS.map((it) => [
      `<span class="cs-cell-name">${key(it.color, 'square')}${esc(it.name)}</span>`,
      fmt.pct(it.pct),
      fmt.vnd(it.value),
      `<span class="cs-pill cs-pill--${it.status[0]}">${esc(it.status[1])}</span>`
    ]).concat([['<span class="strong">Tổng cộng</span>', '100,0%', `<span class="strong">${fmt.vnd(TOTAL)}</span>`, '']])
  });
});
