/**
 * chart-pie-3d.js — Cơ cấu doanh thu 5 phân khúc (Highcharts 3D pie)
 * Sửa lỗi cũ: CDN code.highcharts.com trả 403 → trang trắng; nhãn hiển thị bằng Helvetica/Arial;
 * bảng màu tông đất lạc hệ thống; bóng nền tách rời 70px; khối pie nhỏ trong khung lớn.
 * Nay: thư viện ghim trên jsDelivr; font Plus Jakarta Sans; bảng màu phân loại của hệ thống;
 * khối chiếm ~80% khung; chữ nhãn dùng mực trung tính (không mang màu dữ liệu).
 * "Tự xoay" quay quanh trục như bàn xoay (startAngle) thay vì lắc ngang góc beta.
 */
ChartSystem.ready(() => {
  const { COLORS, FONT, fmt, esc, textOn, table } = ChartSystem;
  const P = EnterpriseDataset.pie3DData;
  const SHORT = { standard: 'Tiêu chuẩn', trial: 'Trải nghiệm mới', enterprise: 'Doanh nghiệp', direct: 'Trực tiếp', vip: 'VIP' };
  const SEGS = P.segments.map((s) => ({
    ...s,
    short: SHORT[s.id] || s.name,
    growthNum: parseFloat(s.growth),
    marginNum: parseFloat(s.margin),
    text: textOn(s.color)
  }));
  const maxPct = Math.max(...SEGS.map((s) => s.percentage));
  let selected = Math.max(0, SEGS.findIndex((s) => s.sliced));

  const view = { alpha: 50, angle: 0, depth: 36 };

  Highcharts.setOptions({ lang: { decimalPoint: ',', thousandsSep: '.' } });

  const chart = Highcharts.chart('pie3DContainer', {
    chart: {
      type: 'pie',
      backgroundColor: 'transparent',
      height: 400,
      spacing: [16, 8, 8, 8],
      style: { fontFamily: FONT },
      options3d: { enabled: true, alpha: view.alpha, beta: 0, depth: view.depth, viewDistance: 25 }
    },
    title: { text: null },
    credits: { enabled: false },
    accessibility: { enabled: false },
    // Không dùng tooltip nổi (che khối 3D) → số liệu hiện ở dải thông tin cố định dưới biểu đồ
    tooltip: { enabled: false },
    plotOptions: {
      pie: {
        size: '70%',
        center: ['50%', '45%'],
        depth: view.depth,
        startAngle: view.angle,
        allowPointSelect: true,
        cursor: 'pointer',
        slicedOffset: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.7)',
        states: { hover: { brightness: 0.06 }, inactive: { opacity: 0.45 } },
        dataLabels: {
          enabled: true,
          distance: 18,
          connectorColor: '#CBD5E1',
          connectorWidth: 1,
          connectorPadding: 4,
          style: { fontSize: '12.5px', fontWeight: '600', color: COLORS.ink2, textOutline: 'none' },
          formatter() {
            return `${esc(SEGS[this.point.index].short)} <span style="font-weight:700;color:${COLORS.ink}">${fmt.pct(this.point.percentage, 0)}</span>`;
          }
        },
        point: {
          events: {
            select() { markSelected(this.index); },
            mouseOver() { markHover(this.index); },
            mouseOut() { markHover(null); }
          }
        }
      }
    },
    series: [{
      name: 'Doanh thu',
      data: SEGS.map((s, i) => ({ name: s.name, y: s.percentage, color: s.color, sliced: i === selected, selected: i === selected }))
    }],
    // Màn hẹp: bỏ nhãn ngoài (dải thông tin và danh sách đã có đủ số), cho khối to hơn
    responsive: {
      rules: [{
        condition: { maxWidth: 520 },
        chartOptions: { chart: { height: 340 }, plotOptions: { pie: { size: '88%', center: ['50%', '48%'], dataLabels: { enabled: false } } } }
      }]
    }
  });

  /* ---------- Danh sách & bảng ---------- */
  const list = document.querySelector('#segmentList');
  list.innerHTML = SEGS.map((s, i) => `
    <div class="cs-row seg3d-row" data-index="${i}" tabindex="0">
      <span class="seg3d-icon" style="--c:${s.color};--t:${s.text}"><i data-lucide="${esc(s.icon)}"></i></span>
      <span class="seg3d-name">${esc(s.name)}</span>
      <span class="seg3d-pct">${fmt.pct(s.percentage, 0)}</span>
      <span class="seg3d-sub">${esc(s.code)} · ${esc(s.desc)}</span>
      <span class="seg3d-val">${fmt.vndShort(s.value)}</span>
    </div>`).join('');
  if (window.lucide) window.lucide.createIcons();
  const rows = [...list.querySelectorAll('.seg3d-row')];

  // Dải thông tin dưới biểu đồ: phân khúc đang rê chuột, nếu không thì phân khúc đang chọn
  const readout = document.querySelector('#pie3dReadout');
  function showReadout(index) {
    const s = SEGS[index];
    readout.innerHTML = `
      <span class="pie3d-readout__swatch" style="--c:${s.color}"></span>
      <div class="pie3d-readout__name"><strong>${esc(s.name)}</strong><span>${esc(s.code)}${index === selected ? ' · đang chọn' : ''}</span></div>
      <div class="pie3d-readout__fact"><span>Tỷ trọng</span><b>${fmt.pct(s.percentage)}</b></div>
      <div class="pie3d-readout__fact"><span>Doanh thu</span><b>${fmt.vndShort(s.value)}</b></div>
      <div class="pie3d-readout__fact"><span>Biên lợi nhuận</span><b>${fmt.pct(s.marginNum)}</b></div>
      <div class="pie3d-readout__fact"><span>Tăng trưởng</span><b class="good">${fmt.signed(s.growthNum, 1, '%')}</b></div>`;
  }
  function markHover(index) {
    rows.forEach((r, i) => r.classList.toggle('is-active', i === index));
    showReadout(index === null ? selected : index);
  }
  function markSelected(index) {
    selected = index;
    rows.forEach((r, i) => r.classList.toggle('is-selected', i === index));
    document.querySelectorAll('#pie3dTable tbody tr').forEach((r, i) => r.classList.toggle('is-active', i === index));
    showReadout(index);
  }
  rows.forEach((row, i) => {
    const point = () => chart.series[0].points[i];
    row.addEventListener('mouseenter', () => { point().onMouseOver(); markHover(i); });
    row.addEventListener('mouseleave', () => { point().onMouseOut(); markHover(null); });
    row.addEventListener('click', () => { point().select(true, false); point().slice(true); chart.series[0].points.forEach((p, k) => { if (k !== i) p.slice(false); }); markSelected(i); });
  });

  const total = SEGS.reduce((a, s) => a + s.value, 0);
  const wMargin = SEGS.reduce((a, s) => a + s.value * s.marginNum, 0) / total;
  const wGrowth = SEGS.reduce((a, s) => a + s.value * s.growthNum, 0) / total;
  document.querySelector('#pie3dSummary').innerHTML = [
    ['Tổng doanh thu', fmt.vndShort(total), SEGS.length + ' phân khúc'],
    ['Biên lợi nhuận', fmt.pct(wMargin), 'theo doanh thu'],
    ['Tăng trưởng', fmt.signed(wGrowth, 1, '%'), 'so với cùng kỳ']
  ].map(([l, v, n]) => `<div class="pie3d-summary__item"><div class="pie3d-summary__label">${esc(l)}</div><div class="pie3d-summary__val">${esc(v)}</div><div class="pie3d-summary__note">${esc(n)}</div></div>`).join('');

  table(document.querySelector('#pie3dTable'), {
    columns: [{ label: 'Phân khúc', cls: 'nowrap' }, { label: 'Mã', cls: 'nowrap' }, { label: 'Tỷ trọng', align: 'right' }, { label: 'Doanh thu', align: 'right', cls: 'strong' },
      { label: 'Tăng trưởng', align: 'right' }, { label: 'Biên lợi nhuận', align: 'right' }, { label: 'Định hướng khai thác' }],
    rows: SEGS.map((s) => [
      `<span class="cs-cell-name">${ChartSystem.key(s.color, 'square')}${esc(s.name)}</span>`, `<span class="muted">${esc(s.code)}</span>`,
      fmt.pct(s.percentage), fmt.vnd(s.value), `<span class="good">${fmt.signed(s.growthNum, 1, '%')}</span>`, fmt.pct(s.marginNum),
      `<span class="muted">${esc(s.desc)}</span>`
    ])
  });
  markSelected(selected);

  /* ---------- Điều khiển góc nhìn ---------- */
  const sAlpha = document.querySelector('#sliderAlpha');
  const sAngle = document.querySelector('#sliderAngle');
  const sDepth = document.querySelector('#sliderDepth');
  const vAlpha = document.querySelector('#valAlpha');
  const vAngle = document.querySelector('#valAngle');
  const vDepth = document.querySelector('#valDepth');

  function apply(redraw = true) {
    sAlpha.value = view.alpha;
    sAngle.value = Math.round(view.angle);
    sDepth.value = view.depth;
    vAlpha.textContent = view.alpha + '°';
    vAngle.textContent = Math.round(view.angle) + '°';
    vDepth.textContent = view.depth + ' px';
    if (!redraw) return;
    chart.update({
      chart: { options3d: { alpha: view.alpha, depth: view.depth } },
      plotOptions: { pie: { depth: view.depth, startAngle: view.angle } }
    }, true, false, false);
  }
  sAlpha.addEventListener('input', () => { view.alpha = Number(sAlpha.value); apply(); });
  sAngle.addEventListener('input', () => { view.angle = Number(sAngle.value); apply(); });
  sDepth.addEventListener('input', () => { view.depth = Number(sDepth.value); apply(); });
  apply(false);

  // Tự xoay như bàn xoay
  const btnSpin = document.querySelector('#btnSpin');
  let raf = null;
  let last = 0;
  function spin(t) {
    if (t - last > 33) {
      view.angle = (view.angle + 1.2) % 360;
      apply();
      last = t;
    }
    raf = requestAnimationFrame(spin);
  }
  btnSpin.addEventListener('click', () => {
    const on = btnSpin.getAttribute('aria-pressed') !== 'true';
    btnSpin.setAttribute('aria-pressed', String(on));
    btnSpin.querySelector('span').textContent = on ? 'Dừng xoay' : 'Tự xoay';
    if (on) raf = requestAnimationFrame(spin);
    else cancelAnimationFrame(raf);
  });

  // Kéo chuột: ngang → góc xoay, dọc → độ nghiêng
  const box = document.querySelector('#pie3DContainer');
  let drag = null;
  box.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, angle: view.angle, alpha: view.alpha, moved: false };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;   // chưa kéo → để cú bấm chọn khối hoạt động
    drag.moved = true;
    box.classList.add('is-dragging');
    view.angle = ((drag.angle + dx * 0.6) % 360 + 360) % 360;
    view.alpha = Math.min(70, Math.max(25, Math.round(drag.alpha - dy * 0.25)));
    apply();
  });
  window.addEventListener('pointerup', () => {
    drag = null;
    box.classList.remove('is-dragging');
  });
});
