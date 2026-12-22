/**
 * chart-system.js — HỆ THỐNG THIẾT KẾ BIỂU ĐỒ DÙNG CHUNG
 * ------------------------------------------------------------
 * 1. Token màu (đã kiểm định mù màu bằng validate_palette: CVD ΔE ≥ 16,6)
 * 2. Định dạng số chuẩn vi-VN duy nhất (dấu chấm hàng nghìn, dấu phẩy thập phân)
 * 3. Cấu hình nền cho ApexCharts (nét, lưới, chữ, hoạt ảnh, tắt toolbar)
 * 4. Thành phần HTML: tooltip, chú giải, thẻ số liệu, bảng số liệu
 * Nạp SAU thư viện biểu đồ và shared-data.js, TRƯỚC script của từng trang.
 */
(function (global) {
  'use strict';

  // Trang được nhúng trong cửa sổ chi tiết của trang tổng (?embed=1) → giao diện gọn, không viền khung
  if (/[?&]embed=1(&|$)/.test(global.location.search)) document.documentElement.classList.add('cs-embed');

  const FONT = "'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

  /* ---------------- 1. TOKEN MÀU ---------------- */
  const COLORS = {
    ink: '#0F172A',
    ink2: '#334155',
    ink3: '#64748B',
    ink4: '#94A3B8',
    surface: '#FFFFFF',
    sunken: '#F8FAFC',
    grid: '#E8ECF2',      // lưới: nét liền 1px, lùi về sau
    axis: '#CBD5E1',      // đường gốc của trục
    accent: '#4F46E5',
    accentSoft: '#EEF2FF',
    target: '#475569',    // đường mục tiêu / chuẩn: nét đứt, trung tính
    context: '#A3AFC2',   // chuỗi bối cảnh: cùng kỳ, "khác"
    good: '#047857',
    bad: '#BE123C',
    warn: '#B45309',
    critical: '#DC2626'   // ngưỡng vi phạm (SLA)
  };

  // Bảng màu phân loại: thứ tự CỐ ĐỊNH, gán lần lượt, không xoay vòng
  // chàm · mòng két · hổ phách · hồng đậm · xanh trời · cam · tím · lục
  const CAT = ['#4F46E5', '#0D9488', '#F59E0B', '#E11D48', '#0EA5E9', '#F97316', '#A855F7', '#16A34A'];

  // Dải thứ bậc 1 sắc độ chàm (OKLCH, ΔL ≥ 0,06, đầu sáng ≥ 2:1 trên nền trắng)
  const ORD6 = ['#96A2FE', '#7B84FF', '#6365F8', '#5150D8', '#403EB1', '#303085'];
  // Dải tuần tự 8 bậc (sáng → đậm) cho độ lớn
  const SEQ8 = ['#B9C3FF', '#A1ADFE', '#8B96FE', '#747CFF', '#6162F5', '#5150D8', '#4240B6', '#343391'];
  // Dải 5 bậc cho bản đồ nhiệt (bậc thấp nhất gần nền, vẫn thấy được ô)
  const HEAT5 = ['#E4E8FF', '#BFC8FE', '#8E9AFF', '#6264F7', '#4240B6'];

  /* ---------------- 2. TIỆN ÍCH MÀU & CHUỖI ---------------- */
  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
  }

  function alpha(hex, a) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrast(a, b) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }

  // Màu chữ đặt BÊN TRONG một mảng màu: trắng hoặc gần-đen theo độ sáng nền
  function textOn(fill) {
    return contrast(fill, '#FFFFFF') >= 3.6 ? '#FFFFFF' : COLORS.ink;
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  // Gộp sâu: object gộp đệ quy, mảng / giá trị đơn bị thay thế
  function merge(target, ...sources) {
    sources.forEach((src) => {
      if (!isPlainObject(src)) return;
      Object.keys(src).forEach((key) => {
        const sv = src[key];
        if (isPlainObject(sv)) {
          if (!isPlainObject(target[key])) target[key] = {};
          merge(target[key], sv);
        } else {
          target[key] = sv;
        }
      });
    });
    return target;
  }

  /* ---------------- 3. ĐỊNH DẠNG SỐ (vi-VN) ---------------- */
  const nfCache = {};
  function nf(min, max) {
    const k = min + ':' + max;
    if (!nfCache[k]) {
      nfCache[k] = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: min, maximumFractionDigits: max });
    }
    return nfCache[k];
  }

  const fmt = {
    num: (v, d = 0) => nf(d, d).format(v),
    // tối đa d chữ số thập phân, bỏ số 0 thừa
    auto: (v, d = 2) => nf(0, d).format(v),
    pct: (v, d = 1) => nf(d, d).format(v) + '%',
    // số có dấu, dùng dấu trừ chuẩn (U+2212)
    signed: (v, d = 1, unit = '') => (v > 0 ? '+' : v < 0 ? '−' : '') + nf(d, d).format(Math.abs(v)) + unit,
    trieu: (v) => nf(0, 0).format(v) + ' triệu',               // v tính bằng triệu đồng
    tyTuTrieu: (v, d = 2) => nf(0, d).format(v / 1000) + ' tỷ', // triệu → tỷ
    ty: (v, d = 2) => nf(0, d).format(v) + ' tỷ',               // v tính bằng tỷ đồng
    vnd: (v) => nf(0, 0).format(v) + ' ₫',                      // đồng, đầy đủ
    vndShort: (v) => {
      const a = Math.abs(v);
      if (a >= 1e9) return nf(0, 2).format(v / 1e9) + ' tỷ ₫';
      if (a >= 1e6) return nf(0, 2).format(v / 1e6) + ' tr ₫';
      return nf(0, 0).format(v) + ' ₫';
    },
    sec: (v, d = 2) => nf(d, d).format(v) + ' s'
  };

  /* ---------------- 4. CẤU HÌNH NỀN APEXCHARTS ---------------- */
  function apex(overrides) {
    const base = {
      chart: {
        fontFamily: FONT,
        foreColor: COLORS.ink3,
        toolbar: { show: false },
        zoom: { enabled: false },
        selection: { enabled: false },
        dropShadow: { enabled: false },
        parentHeightOffset: 0,
        redrawOnParentResize: true,
        animations: {
          enabled: true,
          speed: 550,
          animateGradually: { enabled: false },
          dynamicAnimation: { enabled: true, speed: 350 }
        }
      },
      grid: {
        borderColor: COLORS.grid,
        strokeDashArray: 0,
        xaxis: { lines: { show: false } },
        yaxis: { lines: { show: true } },
        padding: { top: 0, right: 12, bottom: 0, left: 8 }
      },
      xaxis: {
        axisBorder: { show: true, color: COLORS.axis, height: 1 },
        axisTicks: { show: false },
        tooltip: { enabled: false },
        crosshairs: {
          show: true,
          width: 1,
          position: 'back',
          opacity: 1,
          stroke: { color: '#CBD5E1', width: 1, dashArray: 0 },
          fill: { type: 'solid', color: '#CBD5E1' },
          dropShadow: { enabled: false }
        },
        labels: { style: { colors: COLORS.ink3, fontSize: '12px', fontWeight: 500 } }
      },
      yaxis: {
        labels: { style: { colors: COLORS.ink3, fontSize: '12px', fontWeight: 500 } }
      },
      legend: { show: false },
      dataLabels: { enabled: false },
      markers: { size: 0, strokeWidth: 2, strokeColors: '#FFFFFF', hover: { size: 5 } },
      stroke: { lineCap: 'round' },
      states: {
        hover: { filter: { type: 'none' } },
        active: { filter: { type: 'none' } }
      },
      tooltip: {
        theme: 'light',
        style: { fontFamily: FONT, fontSize: '12px' },
        marker: { show: false }
      }
    };
    return merge(base, overrides || {});
  }

  /* ---------------- 5. THÀNH PHẦN HTML ---------------- */
  const ICON = {
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7l10 10"/><path d="M17 8v9H8"/></svg>',
    flat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
    chevron: '<svg class="cs-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    table: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M12 3v18"/></svg>'
  };

  // Khóa màu: phản chiếu đúng hình dạng nét của chuỗi (line, dash, area, square…)
  function key(color, kind) {
    return `<span class="cs-key cs-key--${kind || 'square'}" style="--c:${color}"></span>`;
  }

  // Chip chênh lệch: hướng (mũi tên) + dấu + màu; good = chiều này là tốt
  function delta(text, direction, good) {
    const icon = direction > 0 ? ICON.up : direction < 0 ? ICON.down : ICON.flat;
    const tone = good === undefined ? 'is-neutral' : good ? 'is-good' : 'is-bad';
    return `<span class="cs-delta ${tone}">${icon}${esc(text)}</span>`;
  }

  /**
   * Tooltip: giá trị in đậm (ưu tiên), tên chuỗi lùi về màu phụ
   * rows: [{ color, kind: 'line'|'dash'|'area'|'square'|'circle', name, value, muted }]
   */
  function tooltip({ title, rows = [], foot }) {
    const body = rows.map((r) => `
      <div class="cs-tt__row${r.muted ? ' is-muted' : ''}">
        ${key(r.color, r.kind)}
        <span class="cs-tt__name">${esc(r.name)}</span>
        <span class="cs-tt__val">${esc(r.value)}</span>
      </div>`).join('');
    return `<div class="cs-tt">${title ? `<div class="cs-tt__title">${esc(title)}</div>` : ''}${body}${foot ? `<div class="cs-tt__foot">${foot}</div>` : ''}</div>`;
  }

  /**
   * Chú giải HTML có tương tác: rê chuột → làm nổi chuỗi; bấm → ẩn/hiện chuỗi
   * items: [{ name, color, kind, value }]
   */
  function legend(container, items, { onHover, onToggle, interactive = true } = {}) {
    if (!container) return [];
    container.classList.add('cs-legend');
    if (!interactive) container.classList.add('cs-legend--static');
    container.innerHTML = items.map((it, i) => `
      <button type="button" class="cs-legend__item" data-index="${i}" aria-pressed="true">
        ${key(it.color, it.kind)}
        <span>${esc(it.name)}</span>
        ${it.value !== undefined ? `<span class="cs-legend__val">${esc(it.value)}</span>` : ''}
      </button>`).join('');
    const buttons = [...container.querySelectorAll('.cs-legend__item')];
    if (interactive) {
      buttons.forEach((btn, i) => {
        btn.addEventListener('mouseenter', () => onHover && onHover(i));
        btn.addEventListener('mouseleave', () => onHover && onHover(null));
        btn.addEventListener('focus', () => onHover && onHover(i));
        btn.addEventListener('blur', () => onHover && onHover(null));
        btn.addEventListener('click', () => {
          const on = btn.getAttribute('aria-pressed') !== 'true';
          btn.setAttribute('aria-pressed', String(on));
          if (onToggle) onToggle(i, on);
        });
      });
    } else {
      buttons.forEach((btn) => { btn.tabIndex = -1; });
    }
    return buttons;
  }

  /**
   * Thẻ số liệu: nhãn (chữ thường) · giá trị · chip chênh lệch · ghi chú
   * items: [{ label, value, unit, delta: { text, dir, good }, note }]
   */
  function stats(container, items) {
    if (!container) return;
    container.classList.add('cs-stats');
    if (items.length === 3) container.classList.add('cs-stats--3');
    if (items.length === 2) container.classList.add('cs-stats--2');
    container.innerHTML = items.map((it) => `
      <div class="cs-stat">
        <div class="cs-stat__label">${esc(it.label)}</div>
        <div class="cs-stat__value">${esc(it.value)}${it.unit ? `<span class="cs-stat__unit">${esc(it.unit)}</span>` : ''}</div>
        ${(it.delta || it.note) ? `<div class="cs-stat__meta">${it.delta ? delta(it.delta.text, it.delta.dir, it.delta.good) : ''}${it.note ? `<span>${esc(it.note)}</span>` : ''}</div>` : ''}
      </div>`).join('');
  }

  /**
   * Bảng số liệu (bản tương đương truy cập được của biểu đồ)
   * columns: [{ label, align: 'left'|'right'|'center', cls }]; rows: mảng các mảng chuỗi HTML đã an toàn
   */
  function table(container, { columns, rows, rowAttrs }) {
    if (!container) return;
    const head = columns.map((c) => `<th${c.align === 'right' ? ' class="num"' : c.align === 'center' ? ' class="center"' : ''}>${esc(c.label)}</th>`).join('');
    const body = rows.map((r, ri) => `<tr${rowAttrs ? ' ' + rowAttrs(ri) : ''}>${r.map((cell, ci) => {
      const c = columns[ci] || {};
      const cls = [c.align === 'right' ? 'num' : c.align === 'center' ? 'center' : '', c.cls || ''].filter(Boolean).join(' ');
      return `<td${cls ? ` class="${cls}"` : ''}>${cell}</td>`;
    }).join('')}</tr>`).join('');
    container.innerHTML = `<div class="cs-table-wrap"><table class="cs-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  }

  // Khối <details> "Xem bảng số liệu" bên dưới biểu đồ
  function dataView(container, spec, label = 'Xem bảng số liệu') {
    if (!container) return;
    container.classList.add('cs-details');
    container.innerHTML = `<summary>${ICON.chevron}${ICON.table}<span>${esc(label)}</span></summary><div class="cs-dataview"></div>`;
    table(container.querySelector('.cs-dataview'), spec);
    const wrap = container.querySelector('.cs-dataview .cs-table-wrap');
    if (wrap) container.replaceChild(wrap, container.querySelector('.cs-dataview'));
  }

  /* ---------------- 6. LÀM NỔI / LÀM MỜ CHUỖI APEXCHARTS ---------------- */
  // Lấy các nhóm SVG thuộc chuỗi có realIndex = i (series, markers, data labels)
  function seriesGroups(chartEl, i) {
    const all = chartEl.querySelectorAll('.apexcharts-series, .apexcharts-series-markers-wrap, .apexcharts-datalabels');
    return [...all].filter((g) => String(g.getAttribute('data:realIndex')) === String(i));
  }

  function focusSeries(chartEl, index, count) {
    for (let i = 0; i < count; i++) {
      seriesGroups(chartEl, i).forEach((g) => g.classList.toggle('cs-dim', index !== null && i !== index));
    }
  }

  /* ---------------- 7. KHỞI ĐỘNG ---------------- */
  // Chờ DOM + font tải xong (đo chữ SVG chính xác), tối đa 1,5 giây
  function ready(fn) {
    const go = () => {
      if (global.lucide && typeof global.lucide.createIcons === 'function') global.lucide.createIcons();
      const fonts = document.fonts && document.fonts.ready
        ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))])
        : Promise.resolve();
      fonts.then(() => fn());
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
    else go();
  }

  /* ---------------- 8. ĐIỀU KHIỂN GÓC NHÌN 3D (Highcharts) ---------------- */
  /**
   * Gắn thanh trượt + kéo chuột cho một biểu đồ Highcharts 3D.
   * opts: { getChart, box, view: {alpha, beta, depth}, defaults, limits: {alpha:[min,max], beta:[min,max]},
   *         sliders: {alpha, beta, depth} (input), labels: {alpha, beta, depth} (phần tử hiển thị), reset (nút) }
   */
  function view3d(opts) {
    const { getChart, box, view, defaults, limits, sliders, labels, reset } = opts;
    const clamp = (v, [lo, hi]) => Math.max(lo, Math.min(hi, v));
    function apply(redraw = true) {
      ['alpha', 'beta', 'depth'].forEach((k) => {
        if (sliders[k]) sliders[k].value = view[k];
        if (labels[k]) labels[k].textContent = view[k] + (k === 'depth' ? ' px' : '°');
      });
      const chart = getChart();
      if (redraw && chart) chart.update({ chart: { options3d: { alpha: view.alpha, beta: view.beta, depth: view.depth } } }, true, false, false);
    }
    ['alpha', 'beta', 'depth'].forEach((k) => {
      if (sliders[k]) sliders[k].addEventListener('input', () => { view[k] = Number(sliders[k].value); apply(); });
    });
    if (reset) reset.addEventListener('click', () => { Object.assign(view, defaults); apply(); });
    let drag = null;
    box.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, alpha: view.alpha, beta: view.beta, moved: false }; });
    global.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;        // chưa kéo → để cú bấm hoạt động
      drag.moved = true;
      box.classList.add('is-dragging');
      view.beta = clamp(Math.round(drag.beta + dx * 0.25), limits.beta);
      view.alpha = clamp(Math.round(drag.alpha + dy * 0.15), limits.alpha);
      apply();
    });
    global.addEventListener('pointerup', () => { drag = null; box.classList.remove('is-dragging'); });
    apply(false);
    return { apply };
  }

  // Khung (frame) và trục chuẩn cho biểu đồ Highcharts 3D
  const FRAME3D = { bottom: { size: 1, color: '#E8ECF2' }, back: { size: 1, color: '#F3F5F9' }, side: { size: 1, color: '#F3F5F9' } };

  global.ChartSystem = {
    FONT, COLORS, CAT, ORD6, SEQ8, HEAT5, ICON,
    alpha, contrast, textOn, esc, merge, fmt, apex,
    key, delta, tooltip, legend, stats, table, dataView,
    seriesGroups, focusSeries, ready, view3d, FRAME3D
  };
})(window);
