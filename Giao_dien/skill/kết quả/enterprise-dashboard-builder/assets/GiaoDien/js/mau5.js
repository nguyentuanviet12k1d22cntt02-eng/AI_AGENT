/**
 * mau5.js — Prism Executive Studio (Dashboard Thiết Kế Riêng)
 * Chọn lọc 5 biểu đồ trọng tâm từ EnterpriseDataset + Hiệu ứng Sidebar Liquid Curve
 */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  const D = EnterpriseDataset;
  const COLORS = {
    indigo: '#4F46E5',
    indigoSoft: '#EEF2FF',
    teal: '#0D9488',
    amber: '#F59E0B',
    rose: '#E11D48',
    sky: '#0EA5E9',
    slate: '#64748B',
    ink: '#0F172A',
    grid: '#E8ECF2'
  };

  /* =========================================================================
     1. SIDEBAR LIQUID CURVE TRANSITION (ÔM ICON & TRƯỢT MƯỢT 60FPS)
     ========================================================================= */
  const sidebarEl = document.querySelector('#sidebar');
  const sidebarContent = document.querySelector('#sidebar-content');
  const curveWrap = document.querySelector('#sidebar-curve-indicator');
  const curveSvg = document.querySelector('#sidebar-curve-svg');
  const curveFill = document.querySelector('#sidebar-curve-fill-path');
  const curveStroke = document.querySelector('#sidebar-curve-stroke-path');
  const toggleBtn = document.querySelector('#toggle-sidebar-btn');
  const navItems = Array.from(document.querySelectorAll('.sidebar .nav-item'));

  if (sidebarEl && sidebarContent && curveWrap && curveSvg && curveFill && curveStroke && navItems.length) {
    const FILLET = 18;
    let activeItem = document.querySelector('.sidebar .nav-item.active') || navItems[0];
    let currentTarget = activeItem;
    let morphRaf = null;

    navItems.forEach((item) => {
      const lbl = item.querySelector('.nav-label');
      if (lbl && !item.getAttribute('title')) {
        item.setAttribute('title', lbl.textContent.trim());
      }
    });

    const buildCurvePaths = (w, itemH) => {
      const h = itemH + FILLET * 2;
      const cy = h / 2;
      const noseX = 2;
      const noseW = 24;
      const joinRightX = Math.max(noseX + noseW, w - 24);

      const d = [
        `M ${w},0`,
        `C ${w},${(FILLET * 0.68).toFixed(1)} ${(w - 9).toFixed(1)},${FILLET} ${joinRightX.toFixed(1)},${FILLET}`,
        `L ${(noseX + noseW).toFixed(1)},${FILLET}`,
        `C ${(noseX + noseW * 0.38).toFixed(1)},${FILLET} ${noseX},${(cy - itemH * 0.34).toFixed(1)} ${noseX},${cy.toFixed(1)}`,
        `C ${noseX},${(cy + itemH * 0.34).toFixed(1)} ${(noseX + noseW * 0.38).toFixed(1)},${h - FILLET} ${(noseX + noseW).toFixed(1)},${h - FILLET}`,
        `L ${joinRightX.toFixed(1)},${h - FILLET}`,
        `C ${(w - 9).toFixed(1)},${h - FILLET} ${w},${(h - FILLET * 0.68).toFixed(1)} ${w},${h}`
      ].join(' ');

      return { d, h };
    };

    const syncCurveTo = (item, immediateTransform = false) => {
      if (!item) return;
      currentTarget = item;
      navItems.forEach((el) => el.classList.toggle('is-curve-target', el === item));

      const isCollapsed = sidebarEl.classList.contains('collapsed');
      const contentWidth = sidebarContent.clientWidth || (isCollapsed ? 72 : 260);
      const curveWidth = Math.max(48, isCollapsed ? contentWidth - 10 : contentWidth - 12);

      const contentRect = sidebarContent.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      const itemH = Math.max(36, Math.round(itemRect.height));
      const topY = Math.round(itemRect.top - contentRect.top + sidebarContent.scrollTop - FILLET);

      const { d, h } = buildCurvePaths(curveWidth, itemH);

      curveSvg.setAttribute('width', curveWidth);
      curveSvg.setAttribute('height', h);
      curveSvg.setAttribute('viewBox', `0 0 ${curveWidth} ${h}`);
      curveFill.setAttribute('d', `${d} L ${curveWidth + 2},${h} L ${curveWidth + 2},0 Z`);
      curveStroke.setAttribute('d', d);

      if (immediateTransform) curveWrap.classList.add('no-anim');
      curveWrap.style.width = `${curveWidth}px`;
      curveWrap.style.height = `${h}px`;
      curveWrap.style.transform = `translate3d(0, ${topY}px, 0)`;
      curveWrap.classList.add('is-visible');

      if (immediateTransform) {
        void curveWrap.offsetWidth;
        curveWrap.classList.remove('no-anim');
      } else {
        curveWrap.classList.add('is-gliding');
        clearTimeout(curveWrap._glideTimer);
        curveWrap._glideTimer = setTimeout(() => curveWrap.classList.remove('is-gliding'), 420);
      }
    };

    requestAnimationFrame(() => syncCurveTo(activeItem, true));

    navItems.forEach((item) => {
      item.addEventListener('mouseenter', () => syncCurveTo(item, false));
      item.addEventListener('focusin', () => syncCurveTo(item, false));
      item.addEventListener('click', (e) => {
        const secId = item.dataset.section;
        if (secId) {
          e.preventDefault();
          navItems.forEach((el) => el.classList.remove('active'));
          item.classList.add('active', 'is-clicking');
          activeItem = item;
          syncCurveTo(item, false);
          setTimeout(() => item.classList.remove('is-clicking'), 220);

          const targetSec = document.getElementById(secId);
          if (targetSec) {
            targetSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return;
        }

        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const href = item.getAttribute('href');
        if (!href) return;
        e.preventDefault();
        const targetWin = item.getAttribute('target') === '_top' ? window.top : window;
        setTimeout(() => {
          targetWin.location.href = href;
        }, 200);
      });
    });

    sidebarContent.addEventListener('mouseleave', () => syncCurveTo(activeItem, false));

    const runMorphLoop = (duration = 420) => {
      cancelAnimationFrame(morphRaf);
      const start = performance.now();
      const tick = (now) => {
        syncCurveTo(currentTarget, true);
        if (now - start < duration) {
          morphRaf = requestAnimationFrame(tick);
        }
      };
      morphRaf = requestAnimationFrame(tick);
    };

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const collapsed = sidebarEl.classList.toggle('collapsed');
        toggleBtn.setAttribute('title', collapsed ? 'Mở rộng menu' : 'Thu gọn menu');
        runMorphLoop(420);
      });
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => syncCurveTo(currentTarget, true));
      ro.observe(sidebarContent);
    } else {
      window.addEventListener('resize', () => syncCurveTo(currentTarget, true));
    }
  }

  /* =========================================================================
     2. BIỂU ĐỒ 1: XU HƯỚNG DOANH THU VS MỤC TIÊU (COMBO AREA + DASHED LINE)
     ========================================================================= */
  const PERIOD_CONFIG = {
    all: {
      slice: [0, 12],
      rev: '28,45',
      prof: '12,33',
      score: '88,5'
    },
    q4: {
      slice: [9, 12],
      rev: '10,50',
      prof: '4,62',
      score: '90,2'
    },
    q3: {
      slice: [6, 9],
      rev: '9,20',
      prof: '3,98',
      score: '87,4'
    }
  };

  const revChart = new ApexCharts(document.querySelector('#m5RevenueChart'), {
    series: [
      { name: 'Thực tế 2026', type: 'area', data: D.revenueActual },
      { name: 'Chỉ tiêu HĐQT', type: 'line', data: D.revenueTarget }
    ],
    chart: {
      type: 'line',
      height: 280,
      toolbar: { show: false },
      fontFamily: 'inherit',
      zoom: { enabled: false }
    },
    colors: [COLORS.indigo, COLORS.slate],
    stroke: { width: [2.8, 2], curve: 'smooth', dashArray: [0, 6] },
    fill: {
      type: ['gradient', 'solid'],
      gradient: { shadeIntensity: 0, opacityFrom: 0.25, opacityTo: 0.02, stops: [0, 95] }
    },
    markers: { size: [0, 0], hover: { size: 5 } },
    xaxis: {
      categories: D.months,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: COLORS.slate, fontSize: '12px', fontWeight: 600 } }
    },
    yaxis: {
      min: 0,
      max: 4200,
      tickAmount: 4,
      labels: {
        style: { colors: COLORS.slate, fontSize: '11.5px', fontWeight: 600 },
        formatter: (v) => v.toLocaleString('vi-VN')
      }
    },
    grid: { borderColor: COLORS.grid },
    legend: {
      position: 'top',
      horizontalAlign: 'left',
      fontSize: '12px',
      fontWeight: 600,
      labels: { colors: COLORS.ink }
    },
    tooltip: {
      theme: 'dark',
      shared: true,
      y: { formatter: (v) => `${v.toLocaleString('vi-VN')} Tr ₫` }
    }
  });
  revChart.render();

  document.querySelectorAll('#m5PeriodGroup .m5-period-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#m5PeriodGroup .m5-period-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const p = PERIOD_CONFIG[btn.dataset.period];
      const [s, e] = p.slice;

      document.getElementById('m5KpiRev').innerHTML = `${p.rev} <span>tỷ ₫</span>`;
      document.getElementById('m5KpiProf').innerHTML = `${p.prof} <span>tỷ ₫</span>`;
      document.getElementById('m5KpiScore').innerHTML = `${p.score} <span>/ 100</span>`;

      revChart.updateOptions({ xaxis: { categories: D.months.slice(s, e) } });
      revChart.updateSeries([
        { name: 'Thực tế 2026', type: 'area', data: D.revenueActual.slice(s, e) },
        { name: 'Chỉ tiêu HĐQT', type: 'line', data: D.revenueTarget.slice(s, e) }
      ]);
    });
  });

  /* =========================================================================
     3. BIỂU ĐỒ 2: RADIAL BAR KPI 3 TRỤ CỘT
     ========================================================================= */
  new ApexCharts(document.querySelector('#m5RadialChart'), {
    series: [88, 94, 91],
    labels: ['Doanh số', 'Hài lòng (CSAT)', 'Vận hành'],
    chart: {
      type: 'radialBar',
      height: 245,
      toolbar: { show: false },
      fontFamily: 'inherit'
    },
    colors: [COLORS.indigo, COLORS.teal, COLORS.amber],
    plotOptions: {
      radialBar: {
        hollow: { size: '40%' },
        track: { background: '#F1F5F9', strokeWidth: '100%', margin: 6 },
        dataLabels: {
          name: { fontSize: '12px', fontWeight: 600, color: COLORS.slate, offsetY: -6 },
          value: { fontSize: '20px', fontWeight: 800, color: COLORS.ink, offsetY: 4, formatter: (v) => `${v}%` },
          total: {
            show: true,
            label: 'KPI tổng hợp',
            fontSize: '11.5px',
            fontWeight: 600,
            color: COLORS.slate,
            formatter: () => '90,7%'
          }
        }
      }
    },
    stroke: { lineCap: 'round' }
  }).render();

  /* =========================================================================
     4. BIỂU ĐỒ 3: RADAR NĂNG LỰC 6 CHIỀU + DANH SÁCH ĐỐI CHIẾU TƯƠNG TÁC
     ========================================================================= */
  const DIMS = [
    { name: 'Năng suất (KPI)', actual: 92, target: 85 },
    { name: 'Chất lượng dịch vụ', actual: 94, target: 88 },
    { name: 'Tốc độ giao hàng', actual: 87, target: 82 },
    { name: 'Đổi mới & sáng tạo', actual: 79, target: 85 },
    { name: 'Hợp tác đội ngũ', actual: 91, target: 85 },
    { name: 'Kiểm soát chi phí', actual: 88, target: 82 }
  ];

  const radarContainer = document.querySelector('#m5RadarChart');
  const radarSize = Math.max(76, Math.min(radarContainer.clientWidth || 260, 250) / 2 - 42);

  new ApexCharts(radarContainer, {
    series: [
      { name: 'Thực tế', data: DIMS.map((d) => d.actual) },
      { name: 'Chuẩn HĐQT', data: DIMS.map((d) => d.target) }
    ],
    chart: {
      type: 'radar',
      height: 265,
      toolbar: { show: false },
      fontFamily: 'inherit'
    },
    colors: [COLORS.indigo, COLORS.slate],
    stroke: { width: [2.2, 1.5], dashArray: [0, 5], curve: 'straight' },
    fill: { opacity: [0.18, 0] },
    markers: { size: [3.5, 0], colors: ['#FFFFFF'], strokeColors: [COLORS.indigo], strokeWidth: 2 },
    plotOptions: {
      radar: {
        size: radarSize,
        polygons: {
          strokeColors: '#E2E8F0',
          strokeWidth: 1,
          connectorColors: '#CBD5E1',
          fill: { colors: ['#FFFFFF', '#F8FAFC'] }
        }
      }
    },
    yaxis: { min: 50, max: 100, tickAmount: 5, show: false },
    xaxis: {
      categories: ['Năng suất', 'Chất lượng', 'Tốc độ', 'Đổi mới', 'Hợp tác', 'Chi phí'],
      labels: { style: { colors: Array(6).fill('#334155'), fontSize: '11px', fontWeight: 700 } }
    },
    legend: { show: false },
    tooltip: { theme: 'dark' }
  }).render();

  const radarListEl = document.getElementById('m5RadarList');
  if (radarListEl) {
    radarListEl.innerHTML = DIMS.map((d, idx) => {
      const diff = d.actual - d.target;
      const isGood = diff >= 0;
      return `
        <div class="m5-dim-row" data-dim="${idx}">
          <div>
            <div class="m5-dim-name">${d.name}</div>
            <div class="m5-dim-score">Thực tế <strong>${d.actual}</strong> / Chuẩn ${d.target}</div>
          </div>
          <span class="m5-delta-pill ${isGood ? 'is-good' : 'is-warn'}">${isGood ? '+' + diff : diff}</span>
        </div>
      `;
    }).join('');
  }

  /* =========================================================================
     5. BIỂU ĐỒ 4: CƠ CẤU CHI PHÍ OPEX (DONUT + DANH SÁCH TƯƠNG TÁC)
     ========================================================================= */
  const OPEX_COLORS = [COLORS.indigo, COLORS.teal, COLORS.amber, COLORS.rose, '#94A3B8'];
  const donutChart = new ApexCharts(document.querySelector('#m5DonutChart'), {
    series: D.expenses.values,
    labels: D.expenses.labels,
    colors: OPEX_COLORS,
    chart: {
      type: 'donut',
      height: 255,
      toolbar: { show: false },
      fontFamily: 'inherit'
    },
    stroke: { width: 2.5, colors: ['#FFFFFF'] },
    dataLabels: { enabled: false },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: true,
            name: { fontSize: '11px', fontWeight: 600, color: COLORS.slate, offsetY: 16 },
            value: { fontSize: '20px', fontWeight: 800, color: COLORS.ink, offsetY: -12, formatter: (v) => `${v}%` },
            total: {
              show: true,
              label: 'Tổng OPEX',
              fontSize: '11px',
              fontWeight: 600,
              color: COLORS.slate,
              formatter: () => '16,12 tỷ ₫'
            }
          }
        }
      }
    },
    legend: { show: false },
    tooltip: {
      theme: 'dark',
      y: { formatter: (v) => `${v}% (${((16.12 * v) / 100).toFixed(2)} tỷ ₫)` }
    }
  });
  donutChart.render();

  const opexListEl = document.getElementById('m5OpexList');
  if (opexListEl) {
    opexListEl.innerHTML = D.expenses.labels.map((lbl, idx) => `
      <div class="m5-opex-row" data-opex="${idx}">
        <div class="m5-opex-left">
          <span class="m5-opex-dot" style="background: ${OPEX_COLORS[idx]};"></span>
          <span class="m5-opex-label">${lbl}</span>
        </div>
        <span class="m5-opex-val">${D.expenses.values[idx]}%</span>
      </div>
    `).join('');

    opexListEl.querySelectorAll('.m5-opex-row').forEach((row) => {
      row.addEventListener('click', () => {
        const idx = Number(row.dataset.opex);
        opexListEl.querySelectorAll('.m5-opex-row').forEach((r) => r.classList.remove('is-active'));
        row.classList.add('is-active');
        donutChart.toggleDataPointSelection(idx);
      });
    });
  }

  /* =========================================================================
     6. BIỂU ĐỒ 5: XẾP HẠNG CHI NHÁNH + DANH SÁCH HỢP ĐỒNG LỌC TỨC THÌ
     ========================================================================= */
  new ApexCharts(document.querySelector('#m5BranchBarChart'), {
    series: [{ name: 'Doanh số', data: D.branches.revenues }],
    chart: {
      type: 'bar',
      height: 260,
      toolbar: { show: false },
      fontFamily: 'inherit'
    },
    colors: ['#4F46E5', '#6366F1', '#818CF8', '#94A3B8', '#CBD5E1', '#CBD5E1'],
    plotOptions: {
      bar: {
        horizontal: true,
        distributed: true,
        barHeight: '56%',
        borderRadius: 6
      }
    },
    dataLabels: {
      enabled: true,
      style: { fontSize: '11px', fontWeight: 700, colors: ['#FFFFFF'] },
      formatter: (v) => `${(v / 1000).toFixed(2)} Tỷ`
    },
    xaxis: {
      categories: D.branches.names,
      axisBorder: { show: false },
      labels: { style: { colors: COLORS.slate, fontSize: '11px' }, formatter: (v) => `${(v / 1000).toFixed(1)}T` }
    },
    yaxis: {
      labels: { style: { colors: COLORS.ink, fontSize: '12px', fontWeight: 700 } }
    },
    grid: { borderColor: COLORS.grid },
    legend: { show: false },
    tooltip: {
      theme: 'dark',
      y: { formatter: (v) => `${(v / 1000).toFixed(2)} Tỷ VNĐ` }
    }
  }).render();

  const renderLedger = (keyword = '') => {
    const ledgerEl = document.getElementById('m5LedgerList');
    if (!ledgerEl) return;
    const q = keyword.trim().toLowerCase();
    const rows = D.tableRows
      .filter((r) => !q || r.customer.toLowerCase().includes(q) || r.id.toLowerCase().includes(q))
      .slice(0, 5);

    ledgerEl.innerHTML = rows.map((r) => {
      let pillClass = 'status-completed';
      if (r.status === 'Đang thực hiện' || r.status === 'Chờ duyệt') pillClass = 'status-pending';
      if (r.status === 'Trễ hạn') pillClass = 'status-cancelled';
      return `
        <div class="m5-ledger-row">
          <div class="m5-lr-info">
            <strong>${r.customer}</strong>
            <span>${r.id} • ${r.department}</span>
          </div>
          <div class="m5-lr-right">
            <span class="m5-lr-val">${formatVND(r.value, true)}</span>
            <span class="status-pill ${pillClass}">${r.status}</span>
          </div>
        </div>
      `;
    }).join('') || '<div class="m5-dim-score">Không tìm thấy hợp đồng phù hợp.</div>';
  };

  renderLedger();

  const ledgerSearch = document.getElementById('m5LedgerSearch');
  if (ledgerSearch) {
    ledgerSearch.addEventListener('input', () => renderLedger(ledgerSearch.value));
  }
});
