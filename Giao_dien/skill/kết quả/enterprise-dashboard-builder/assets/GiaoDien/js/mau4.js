/**
 * mau4.js — Sunny Amber Admin Dashboard (Mẫu 4)
 * Controller: Data Statistic Line, Data Company Grouped Bars, Activity Progress,
 * Product Comparison Dual Bars, Range Switchers & Create New Product Modal
 */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  /* ---------------- 1. DATA STATISTIC LINE CHART ---------------- */
  const STAT_SERIES = {
    '7d': {
      cats: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      data: [155, 325, 240, 415, 245, 300, 120],
      peakX: 'Wednesday',
      peakY: 240
    },
    '30d': {
      cats: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'],
      data: [210, 290, 380, 310, 460, 410, 520],
      peakX: 'W5',
      peakY: 460
    },
    '12m': {
      cats: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dec'],
      data: [180, 260, 340, 390, 480, 510, 565],
      peakX: 'Sep',
      peakY: 480
    }
  };

  const statChart = new ApexCharts(document.querySelector('#m4DataStatisticChart'), {
    series: [{ name: 'Revenue ($)', data: STAT_SERIES['7d'].data }],
    chart: {
      type: 'line',
      height: 235,
      toolbar: { show: false },
      fontFamily: 'inherit',
      zoom: { enabled: false }
    },
    colors: ['#FBBF24'],
    stroke: { curve: 'straight', width: 2.5 },
    markers: {
      size: 5,
      colors: ['#FBBF24'],
      strokeColors: '#FFFFFF',
      strokeWidth: 2,
      hover: { size: 7 }
    },
    xaxis: {
      categories: STAT_SERIES['7d'].cats,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: '#475569', fontSize: '11.5px', fontWeight: 600 } }
    },
    yaxis: {
      min: 0,
      max: 600,
      tickAmount: 6,
      labels: { show: false }
    },
    grid: {
      borderColor: '#F1F5F9',
      strokeDashArray: 4,
      xaxis: { lines: { show: false } }
    },
    annotations: {
      points: [
        {
          x: 'Wednesday',
          y: 240,
          marker: { size: 6, fillColor: '#F59E0B', strokeColor: '#FFFFFF', strokeWidth: 2 },
          label: {
            borderColor: '#334155',
            offsetY: -12,
            style: {
              color: '#FFFFFF',
              background: '#334155',
              fontSize: '11px',
              fontWeight: 800,
              padding: { left: 10, right: 10, top: 4, bottom: 4 }
            },
            text: '$ 240'
          }
        }
      ]
    },
    tooltip: {
      theme: 'dark',
      y: { formatter: (v) => `$ ${v}` }
    }
  });
  statChart.render();

  /* ---------------- 2. DATA COMPANY GROUPED BAR CHART ---------------- */
  const COMPANY_DATASETS = {
    '12m': {
      customers: '6,392',
      revenue: '$800',
      orders: '530',
      cats: ['2020', '2021', '2022', '2023', '2024', '2025'],
      s1: [76, 165, 168, 62, 166, 224],
      s2: [118, 72, 212, 82, 140, 122]
    },
    '30d': {
      customers: '2,180',
      revenue: '$340',
      orders: '195',
      cats: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'],
      s1: [95, 140, 185, 120, 195, 210],
      s2: [110, 105, 160, 145, 175, 190]
    },
    '7d': {
      customers: '642',
      revenue: '$112',
      orders: '68',
      cats: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      s1: [60, 115, 148, 92, 165, 182],
      s2: [85, 98, 132, 128, 152, 140]
    }
  };

  const companyChart = new ApexCharts(document.querySelector('#m4DataCompanyChart'), {
    series: [
      { name: 'Chi Phí', data: COMPANY_DATASETS['12m'].s1 },
      { name: 'Tăng Trưởng', data: COMPANY_DATASETS['12m'].s2 }
    ],
    chart: {
      type: 'bar',
      height: 170,
      toolbar: { show: false },
      fontFamily: 'inherit'
    },
    colors: ['#FB929E', '#84CC16'],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '48%',
        borderRadius: 4,
        borderRadiusApplication: 'end'
      }
    },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 3, colors: ['transparent'] },
    xaxis: {
      categories: COMPANY_DATASETS['12m'].cats,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: '#64748B', fontSize: '10.5px', fontWeight: 700 } }
    },
    yaxis: {
      min: 0,
      max: 250,
      tickAmount: 5,
      labels: { style: { colors: '#64748B', fontSize: '10px', fontWeight: 600 } }
    },
    grid: {
      borderColor: '#F1F5F9',
      strokeDashArray: 3
    },
    legend: { show: false },
    tooltip: {
      theme: 'dark',
      y: { formatter: (v) => `${v} Đơn vị` }
    }
  });
  companyChart.render();

  /* ---------------- 3. ACTIVITY INFORMATION PROGRESS BARS ---------------- */
  let activityItems = [
    { name: 'Product A', pct: 65, pillBg: '#16A34A', barBg: '#BEF264' },
    { name: 'Product B', pct: 40, pillBg: '#334155', barBg: '#CBD5E1' },
    { name: 'Product C', pct: 55, pillBg: '#F43F5E', barBg: '#F472B6' }
  ];

  const renderActivity = () => {
    const listEl = document.getElementById('m4ActivityList');
    if (!listEl) return;
    listEl.innerHTML = activityItems.map((item) => `
      <div class="m4-act-item">
        <div class="m4-act-top">
          <span class="m4-act-pill" style="background: ${item.pillBg};">${item.name}</span>
          <span class="m4-act-pct">${item.pct.toFixed(2)}%</span>
        </div>
        <div class="m4-act-track">
          <div class="m4-act-fill" style="width: ${item.pct}%; background: ${item.barBg};"></div>
        </div>
      </div>
    `).join('');
  };
  renderActivity();

  /* ---------------- 4. PRODUCT COMPARISON DUAL WEEKLY BARS ---------------- */
  const COMP_DATASETS = {
    '7d': {
      pink: [32, 58, 124, 24, 88, 58, 146],
      green: [96, 56, 34, 26, 108, 128, 64],
      metrics: [
        { tag: 'Data A', name: 'Product A', val: '290', color: '#EA580C' },
        { tag: 'Data B', name: 'Product B', val: '1.100', color: '#65A30D' },
        { tag: 'Data C', name: 'Product C', val: '4.210', color: '#65A30D' },
        { tag: 'Data A', name: 'Product A', val: '590', color: '#65A30D' },
        { tag: 'Data B', name: 'Product B', val: '50', color: '#EF4444' },
        { tag: 'Data C', name: 'Product C', val: '4.210', color: '#65A30D' }
      ]
    },
    '30d': {
      pink: [48, 72, 110, 56, 98, 84, 134],
      green: [82, 68, 54, 42, 116, 122, 90],
      metrics: [
        { tag: 'Data A', name: 'Product A', val: '1.240', color: '#EA580C' },
        { tag: 'Data B', name: 'Product B', val: '3.480', color: '#65A30D' },
        { tag: 'Data C', name: 'Product C', val: '9.850', color: '#65A30D' },
        { tag: 'Data A', name: 'Product A', val: '2.190', color: '#65A30D' },
        { tag: 'Data B', name: 'Product B', val: '410', color: '#EF4444' },
        { tag: 'Data C', name: 'Product C', val: '11.420', color: '#65A30D' }
      ]
    },
    '12m': {
      pink: [68, 92, 136, 74, 118, 102, 148],
      green: [110, 88, 72, 64, 128, 140, 104],
      metrics: [
        { tag: 'Data A', name: 'Product A', val: '14.2K', color: '#EA580C' },
        { tag: 'Data B', name: 'Product B', val: '28.9K', color: '#65A30D' },
        { tag: 'Data C', name: 'Product C', val: '64.5K', color: '#65A30D' },
        { tag: 'Data A', name: 'Product A', val: '18.4K', color: '#65A30D' },
        { tag: 'Data B', name: 'Product B', val: '3.2K', color: '#EF4444' },
        { tag: 'Data C', name: 'Product C', val: '72.1K', color: '#65A30D' }
      ]
    }
  };

  const makeCompChart = (sel, data, palette) => {
    const chart = new ApexCharts(document.querySelector(sel), {
      series: [{ name: 'Sản Lượng', data }],
      chart: {
        type: 'bar',
        height: 165,
        toolbar: { show: false },
        fontFamily: 'inherit'
      },
      colors: palette,
      plotOptions: {
        bar: {
          distributed: true,
          columnWidth: '58%',
          borderRadius: 4,
          borderRadiusApplication: 'end'
        }
      },
      dataLabels: { enabled: false },
      xaxis: {
        categories: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: { style: { colors: '#1E293B', fontSize: '11px', fontWeight: 800 } }
      },
      yaxis: { show: false, max: 160 },
      grid: { show: false, padding: { left: 2, right: 2, top: -10, bottom: -6 } },
      legend: { show: false },
      tooltip: {
        theme: 'dark',
        y: { formatter: (v) => `${v} Đơn` }
      }
    });
    chart.render();
    return chart;
  };

  const pinkColors = ['#FDA4AF', '#FDA4AF', '#FB566B', '#FDA4AF', '#FDA4AF', '#FDA4AF', '#FB566B'];
  const greenColors = ['#84CC16', '#D9F99D', '#D9F99D', '#84CC16', '#D9F99D', '#84CC16', '#D9F99D'];

  const pinkChart = makeCompChart('#m4CompPinkChart', COMP_DATASETS['7d'].pink, pinkColors);
  const greenChart = makeCompChart('#m4CompGreenChart', COMP_DATASETS['7d'].green, greenColors);

  const renderCompMetrics = (metrics) => {
    const el = document.getElementById('m4CompMetrics');
    if (!el) return;
    el.innerHTML = metrics.map((m) => `
      <div class="m4-comp-metric">
        <span class="m4-cm-tag">${m.tag}</span>
        <span class="m4-cm-name">${m.name}</span>
        <strong class="m4-cm-val" style="color: ${m.color};">${m.val}</strong>
      </div>
    `).join('');
  };
  renderCompMetrics(COMP_DATASETS['7d'].metrics);

  /* ---------------- 5. RANGE SWITCHERS ---------------- */
  document.querySelectorAll('.m4-range-bar').forEach((bar) => {
    const target = bar.dataset.chart;
    bar.querySelectorAll('.m4-range-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        bar.querySelectorAll('.m4-range-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const r = btn.dataset.range;

        if (target === 'statistic') {
          const s = STAT_SERIES[r];
          statChart.updateOptions({
            xaxis: { categories: s.cats },
            annotations: {
              points: [
                {
                  x: s.peakX,
                  y: s.peakY,
                  marker: { size: 6, fillColor: '#F59E0B', strokeColor: '#FFFFFF', strokeWidth: 2 },
                  label: {
                    borderColor: '#334155',
                    offsetY: -12,
                    style: { color: '#FFFFFF', background: '#334155', fontSize: '11px', fontWeight: 800 },
                    text: `$ ${s.peakY}`
                  }
                }
              ]
            }
          });
          statChart.updateSeries([{ name: 'Revenue ($)', data: s.data }]);
        } else if (target === 'company') {
          const c = COMPANY_DATASETS[r];
          document.getElementById('m4KpiCustomers').textContent = c.customers;
          document.getElementById('m4KpiRevenue').textContent = c.revenue;
          document.getElementById('m4KpiOrders').textContent = c.orders;
          companyChart.updateOptions({ xaxis: { categories: c.cats } });
          companyChart.updateSeries([
            { name: 'Chi Phí', data: c.s1 },
            { name: 'Tăng Trưởng', data: c.s2 }
          ]);
        } else if (target === 'activity') {
          const factor = r === '12m' ? 12 : r === '30d' ? 5 : 0;
          activityItems = activityItems.map((it, idx) => ({
            ...it,
            pct: Math.min(98, [65, 40, 55, 78][idx % 4] + factor)
          }));
          renderActivity();
        } else if (target === 'comparison') {
          const cmp = COMP_DATASETS[r];
          pinkChart.updateSeries([{ name: 'Sản Lượng', data: cmp.pink }]);
          greenChart.updateSeries([{ name: 'Sản Lượng', data: cmp.green }]);
          renderCompMetrics(cmp.metrics);
        }
      });
    });
  });

  /* ---------------- 6. SIDEBAR NAV, SEARCH, THEME & NEW PRODUCT MODAL ---------------- */
  document.querySelectorAll('.m4-nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.m4-nav-item').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const searchInp = document.getElementById('m4SearchInput');
  if (searchInp) {
    searchInp.addEventListener('input', () => {
      const q = searchInp.value.trim().toLowerCase();
      document.querySelectorAll('[data-search-key]').forEach((card) => {
        if (!q) {
          card.classList.remove('is-dimmed');
        } else {
          const match = card.dataset.searchKey.includes(q);
          card.classList.toggle('is-dimmed', !match);
        }
      });
    });
  }

  const themeBtn = document.getElementById('m4BtnThemeToggle');
  const themeLbl = document.getElementById('m4ThemeLabel');
  if (themeBtn && themeLbl) {
    themeBtn.addEventListener('click', () => {
      const dark = document.body.classList.toggle('is-warm-dark');
      themeLbl.textContent = dark ? 'Warm Dark' : 'Light Theme';
    });
  }

  const prodDlg = document.getElementById('m4ProductDialog');
  const btnNewProd = document.getElementById('m4BtnNewProduct');
  const btnQuickAdd = document.getElementById('m4BtnQuickAdd');
  const btnCloseProd = document.getElementById('m4DialogClose');
  const btnCancelProd = document.getElementById('m4BtnCancelProd');
  const prodForm = document.getElementById('m4ProductForm');

  const openProdModal = () => {
    if (prodDlg) prodDlg.showModal();
  };
  if (btnNewProd) btnNewProd.addEventListener('click', openProdModal);
  if (btnQuickAdd) btnQuickAdd.addEventListener('click', openProdModal);
  if (btnCloseProd) btnCloseProd.addEventListener('click', () => prodDlg.close());
  if (btnCancelProd) btnCancelProd.addEventListener('click', () => prodDlg.close());
  if (prodDlg) {
    prodDlg.addEventListener('click', (e) => {
      if (e.target === prodDlg) prodDlg.close();
    });
  }
  if (prodForm) {
    prodForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('m4ProdName').value.trim() || 'Product D';
      const pct = Math.max(5, Math.min(100, Number(document.getElementById('m4ProdPct').value) || 75));
      activityItems.push({
        name,
        pct,
        pillBg: '#F59E0B',
        barBg: '#FDE047'
      });
      renderActivity();
      prodDlg.close();
    });
  }
});
