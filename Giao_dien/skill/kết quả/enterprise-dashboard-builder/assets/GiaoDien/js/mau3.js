/**
 * mau3.js — Aqua FinTech Analytics Dashboard (Mẫu 3)
 * Điều khiển toàn bộ biểu đồ, Live Stream, Wallet Editor, Radar Spread & Percentile Rings
 */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  const COLORS = {
    mint: '#3CD88A',
    cyan: '#29C7D9',
    blue: '#4C84F6',
    blueDeep: '#2563EB',
    red: '#EF5350',
    ink: '#1E293B',
    muted: '#8494A8',
    grid: '#EEF4FC'
  };

  const DATASETS = {
    '2026': {
      ratioPct: 76,
      ratioSub: 15,
      walletUsd: 2650567234,
      lossesUsd: 1567345654,
      incomeUsd: 1789756234,
      last3Months: [
        { name: 'Spread', data: [42, 52, 34] },
        { name: 'Loss', data: [90, 98, 72] },
        { name: 'Income', data: [62, 74, 54] }
      ],
      liveBars: [
        { label: 40, val: 92, color: COLORS.blue },
        { label: 50, val: 42, color: COLORS.cyan },
        { label: 30, val: 76, color: COLORS.mint },
        { label: 40, val: 64, color: COLORS.blue }
      ],
      miniTiles: [
        { val: 14, name: 'Main', color: COLORS.mint },
        { val: 19, name: 'Copy', color: COLORS.blue },
        { val: 23, name: 'Code', color: COLORS.cyan },
        { val: 12, name: 'Total', color: COLORS.blue }
      ],
      liveMinutes: [
        [24, 34, 62, 36, 52, 86, 50, 68, 42, 76, 38, 60, 44, 74, 40, 56, 34],
        [40, 48, 34, 56, 44, 38, 62, 46, 70, 52, 66, 48, 62, 52, 68, 60, 48],
        [20, 26, 42, 28, 38, 48, 32, 44, 52, 38, 46, 36, 42, 34, 48, 42, 30],
        [6, 10, 8, 16, 10, 14, 8, 12, 6, 10, 8, 14, 8, 10, 12, 8, 6]
      ],
      annualStacked: [
        { name: 'Loss', data: [14, 22, 10, 18, 12, 10, 14, 8, 14, 10, 16, 12] },
        { name: 'Spread', data: [42, 44, 26, 40, 48, 38, 34, 32, 44, 38, 34, 26] },
        { name: 'Income', data: [34, 38, 36, 36, 44, 42, 26, 46, 38, 28, 36, 34] }
      ],
      yearPills: [
        { val: 43, color: COLORS.mint },
        { val: 86, color: COLORS.cyan },
        { val: 61, color: COLORS.blue }
      ],
      yearCapsules: [
        { val: 45, color: COLORS.mint },
        { val: 83, color: COLORS.cyan },
        { val: 67, color: COLORS.blue }
      ]
    },
    '2025': {
      ratioPct: 68,
      ratioSub: 11,
      walletUsd: 2140320890,
      lossesUsd: 1320180400,
      incomeUsd: 1495210500,
      last3Months: [
        { name: 'Spread', data: [35, 44, 30] },
        { name: 'Loss', data: [76, 84, 65] },
        { name: 'Income', data: [54, 62, 48] }
      ],
      liveBars: [
        { label: 35, val: 78, color: COLORS.blue },
        { label: 42, val: 54, color: COLORS.cyan },
        { label: 28, val: 68, color: COLORS.mint },
        { label: 38, val: 58, color: COLORS.blue }
      ],
      miniTiles: [
        { val: 11, name: 'Main', color: COLORS.mint },
        { val: 16, name: 'Copy', color: COLORS.blue },
        { val: 20, name: 'Code', color: COLORS.cyan },
        { val: 10, name: 'Total', color: COLORS.blue }
      ],
      liveMinutes: [
        [20, 28, 52, 30, 44, 72, 42, 58, 38, 64, 34, 52, 38, 62, 36, 48, 28],
        [34, 42, 30, 48, 38, 32, 54, 40, 62, 46, 56, 42, 54, 46, 58, 52, 42],
        [16, 22, 36, 24, 32, 40, 26, 38, 44, 32, 40, 30, 36, 28, 40, 35, 24],
        [5, 8, 7, 12, 8, 11, 6, 10, 5, 9, 7, 11, 7, 8, 10, 6, 5]
      ],
      annualStacked: [
        { name: 'Loss', data: [12, 18, 9, 14, 10, 9, 12, 8, 12, 9, 14, 10] },
        { name: 'Spread', data: [36, 38, 24, 34, 42, 32, 30, 28, 38, 32, 30, 24] },
        { name: 'Income', data: [28, 32, 30, 32, 38, 36, 24, 38, 32, 24, 32, 28] }
      ],
      yearPills: [
        { val: 38, color: COLORS.mint },
        { val: 74, color: COLORS.cyan },
        { val: 55, color: COLORS.blue }
      ],
      yearCapsules: [
        { val: 39, color: COLORS.mint },
        { val: 74, color: COLORS.cyan },
        { val: 61, color: COLORS.blue }
      ]
    }
  };

  let activePeriod = '2026';
  let currencyMode = 'USD';
  let customWalletUsd = null;
  let isLiveActive = true;
  let liveTimer = null;

  const formatSpacedMoney = (usd) => {
    if (currencyMode === 'VND') {
      const ty = (usd * 25400) / 1e12;
      return `${ty.toFixed(2).replace('.', ',')} Nghìn Tỷ ₫`;
    }
    const str = Math.round(usd).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return `$ ${str}`;
  };

  /* ---------------- 1. HORSESHOE RATIO GAUGE ---------------- */
  const updateHorseshoe = (pct, sub) => {
    const arc = document.getElementById('m3RatioArc');
    const accent = document.getElementById('m3RatioAccent');
    const valEl = document.getElementById('m3RatioVal');
    const subEl = document.getElementById('m3RatioSub');
    if (!arc || !valEl) return;

    const len = arc.getTotalLength();
    arc.style.strokeDasharray = `${len}`;
    arc.style.strokeDashoffset = `${len * (1 - pct / 100)}`;

    if (accent) {
      const aLen = accent.getTotalLength();
      accent.style.strokeDasharray = `${aLen}`;
      accent.style.strokeDashoffset = `${aLen * (1 - Math.min(1, pct / 85))}`;
    }

    valEl.textContent = `${pct}%`;
    if (subEl) subEl.textContent = `${sub}%`;
  };

  /* ---------------- 2. LAST 3 MONTH GROUPED BAR ---------------- */
  const last3Chart = new ApexCharts(document.querySelector('#m3Last3MonthChart'), {
    series: DATASETS['2026'].last3Months,
    chart: {
      type: 'bar',
      height: 215,
      toolbar: { show: false },
      fontFamily: 'inherit',
      sparkline: { enabled: false }
    },
    colors: [COLORS.mint, COLORS.cyan, COLORS.blue],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '52%',
        borderRadius: 5,
        borderRadiusApplication: 'end'
      }
    },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 3, colors: ['transparent'] },
    xaxis: {
      categories: ['Jan', 'Feb', 'Mar'],
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: COLORS.ink, fontSize: '12px', fontWeight: 700 } }
    },
    yaxis: { show: false, max: 110 },
    grid: { show: false, padding: { left: 0, right: 0, top: -10, bottom: -6 } },
    legend: { show: false },
    tooltip: {
      theme: 'dark',
      y: { formatter: (v) => `${v} Triệu USD` }
    }
  });
  last3Chart.render();

  /* ---------------- 3. LIVE BARS + 4 MINI TILES ---------------- */
  const renderLiveBarsAndTiles = (data) => {
    const barsEl = document.getElementById('m3LiveBarsList');
    const tilesEl = document.getElementById('m3MiniTilesGrid');
    if (barsEl) {
      barsEl.innerHTML = data.liveBars.map((b) => `
        <div class="m3-hbar-item">
          <span class="m3-hbar-num">${b.label}</span>
          <div class="m3-hbar-track">
            <div class="m3-hbar-fill" style="width: ${b.val}%; background: ${b.color};"></div>
          </div>
        </div>
      `).join('');
    }
    if (tilesEl) {
      tilesEl.innerHTML = data.miniTiles.map((t) => `
        <div class="m3-mini-tile" title="${t.name}: ${t.val}">
          <div class="m3-tile-box" style="background: ${t.color};">${t.val}</div>
          <span class="m3-tile-label">${t.name}</span>
        </div>
      `).join('');
    }
  };

  /* ---------------- 4. WALLET, LOSSES & INCOME SPARKLINES ---------------- */
  const makeSparkline = (sel, data, color) => {
    const chart = new ApexCharts(document.querySelector(sel), {
      series: [{ data }],
      chart: {
        type: 'line',
        height: 48,
        width: 112,
        sparkline: { enabled: true },
        animations: { enabled: true, speed: 500 }
      },
      colors: [color],
      stroke: { width: 2.2, curve: 'straight' },
      tooltip: {
        fixed: { enabled: false },
        x: { show: false },
        y: { title: { formatter: () => '' }, formatter: (v) => `$ ${v}M` }
      }
    });
    chart.render();
    return chart;
  };

  makeSparkline('#m3LossesSpark', [42, 46, 38, 41, 29, 34, 44, 41, 47, 45], COLORS.red);
  makeSparkline('#m3IncomeSpark', [18, 24, 21, 30, 28, 36, 48, 35, 42, 38], COLORS.cyan);

  const updateMoneyCards = (data) => {
    const walletUsd = customWalletUsd !== null ? customWalletUsd : data.walletUsd;
    document.getElementById('m3WalletBalance').textContent = formatSpacedMoney(walletUsd);
    document.getElementById('m3LossesAmount').textContent = formatSpacedMoney(data.lossesUsd);
    document.getElementById('m3IncomeAmount').textContent = formatSpacedMoney(data.incomeUsd);
  };

  /* ---------------- 5. LIVE INFORMATION MULTI-LAYER SPLINE AREA ---------------- */
  const minuteLabels = ['0', '10', '20', '30', '40', '50', '60', '70', '80', '90', '100', '110', '120', '130', '140', '150', '160'];
  const liveAreaChart = new ApexCharts(document.querySelector('#m3LiveAreaChart'), {
    series: [
      { name: 'Aqua Stream', data: DATASETS['2026'].liveMinutes[0] },
      { name: 'Sky Volume', data: DATASETS['2026'].liveMinutes[1] },
      { name: 'Core Flow', data: DATASETS['2026'].liveMinutes[2] },
      { name: 'Base Pulse', data: DATASETS['2026'].liveMinutes[3] }
    ],
    chart: {
      type: 'area',
      height: 220,
      toolbar: { show: false },
      fontFamily: 'inherit',
      zoom: { enabled: false }
    },
    colors: [COLORS.cyan, COLORS.blue, COLORS.blueDeep, COLORS.mint],
    stroke: { curve: 'smooth', width: [0, 0, 0, 0] },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 0.2,
        opacityFrom: 0.82,
        opacityTo: 0.52,
        stops: [0, 100]
      }
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: minuteLabels,
      tickAmount: 8,
      axisBorder: { show: true, color: '#DCE7F5' },
      axisTicks: { show: false },
      labels: {
        style: { colors: COLORS.ink, fontSize: '10.5px', fontWeight: 700 },
        formatter: (v) => (Number(v) % 20 === 0 ? v : '')
      }
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 2,
      labels: {
        style: { colors: COLORS.ink, fontSize: '10.5px', fontWeight: 700 },
        formatter: (v) => `${Math.round(v)}%`
      }
    },
    grid: {
      borderColor: '#EDF3FC',
      strokeDashArray: 0,
      xaxis: { lines: { show: true } },
      yaxis: { lines: { show: true } }
    },
    legend: { show: false },
    tooltip: {
      theme: 'dark',
      shared: true,
      x: { formatter: (v) => `Phút ${minuteLabels[v - 1] || v}` },
      y: { formatter: (v) => `${v}%` }
    }
  });
  liveAreaChart.render();

  /* ---------------- 6. SPREAD 4-AXIS DIAMOND RADAR ---------------- */
  const radarEl = document.querySelector('#m3SpreadRadarChart');
  const radarRadius = Math.max(58, Math.min(radarEl ? radarEl.clientWidth : 200, 195) / 2 - 26);

  const spreadRadarChart = new ApexCharts(radarEl, {
    series: [
      { name: 'Aqua Zone', data: [76, 84, 72, 68] },
      { name: 'Blue Spread', data: [64, 74, 82, 58] },
      { name: 'Mint Core', data: [72, 62, 74, 78] },
      { name: 'Expected Spread', data: [70, 68, 76, 56] }
    ],
    chart: {
      type: 'radar',
      height: 205,
      toolbar: { show: false },
      fontFamily: 'inherit'
    },
    colors: [COLORS.cyan, COLORS.blue, COLORS.mint, COLORS.red],
    stroke: { width: [0, 0, 0, 2], curve: 'straight' },
    fill: { opacity: [0.55, 0.55, 0.65, 0] },
    markers: { size: 0 },
    plotOptions: {
      radar: {
        size: radarRadius,
        polygons: {
          strokeColors: '#CBD5E1',
          strokeWidth: 1,
          connectorColors: '#CBD5E1',
          fill: { colors: ['#FFFFFF', '#F8FBFF'] }
        }
      }
    },
    yaxis: { min: 0, max: 100, tickAmount: 4, show: false },
    xaxis: {
      categories: ['100%', '50%', '25%', '0%'],
      labels: {
        style: {
          colors: [COLORS.ink, COLORS.ink, COLORS.ink, COLORS.ink],
          fontSize: '10px',
          fontWeight: 700
        }
      }
    },
    legend: { show: false },
    tooltip: {
      theme: 'dark',
      y: { formatter: (v) => `${v}%` }
    }
  });
  spreadRadarChart.render();

  /* ---------------- 7. PERCENTILE VERTICAL BARS + 4 MINI DONUT RINGS ---------------- */
  const renderPercentile = () => {
    const barsEl = document.getElementById('m3PercentileBars');
    const ringsEl = document.getElementById('m3PercentileRings');

    const vBars = [
      { pct: 42, color: COLORS.cyan },
      { pct: 83, color: COLORS.mint },
      { pct: 64, color: COLORS.blue }
    ];
    if (barsEl) {
      barsEl.innerHTML = vBars.map((b) => `
        <div class="m3-vbar-unit" title="${b.pct}%">
          <div class="m3-vbar-track">
            <div class="m3-vbar-fill" style="height: ${b.pct}%; background: ${b.color};"></div>
          </div>
          <span class="m3-vbar-lbl">${b.pct}%</span>
        </div>
      `).join('');
    }

    const rings = [
      { pct: 33, dir: 'up', c1: COLORS.mint, c2: COLORS.cyan },
      { pct: 76, dir: 'down', c1: COLORS.blue, c2: COLORS.cyan },
      { pct: 65, dir: 'down', c1: COLORS.cyan, c2: COLORS.mint },
      { pct: 46, dir: 'up', c1: COLORS.mint, c2: COLORS.cyan }
    ];
    if (ringsEl) {
      const r = 38;
      const circ = 2 * Math.PI * r;
      ringsEl.innerHTML = rings.map((rg, idx) => {
        const dash = circ * (rg.pct / 100);
        const triClass = rg.dir === 'up' ? 'm3-tri-up' : 'm3-tri-down';
        const triChar = rg.dir === 'up' ? '▲' : '▼';
        return `
          <div class="m3-ring-tile" title="Percentile ${rg.pct}%">
            <svg class="m3-ring-svg" viewBox="0 0 96 96">
              <defs>
                <linearGradient id="m3RingGrad${idx}" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="${rg.c1}" />
                  <stop offset="100%" stop-color="${rg.c2}" />
                </linearGradient>
              </defs>
              <circle cx="48" cy="48" r="${r}" fill="none" stroke="#EDF3FC" stroke-width="6.5" />
              <circle cx="48" cy="48" r="${r}" fill="none" stroke="url(#m3RingGrad${idx})" stroke-width="6.5"
                stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}" />
            </svg>
            <div class="m3-ring-center">
              <span class="m3-tri ${triClass}">${triChar}</span>
              <span>${rg.pct}%</span>
            </div>
          </div>
        `;
      }).join('');
    }
  };
  renderPercentile();

  /* ---------------- 8. ANNUAL INFORMATION (12-MONTH STACKED) & STATS PANEL ---------------- */
  const annualChart = new ApexCharts(document.querySelector('#m3AnnualStackedChart'), {
    series: DATASETS['2026'].annualStacked,
    chart: {
      type: 'bar',
      height: 215,
      stacked: true,
      toolbar: { show: false },
      fontFamily: 'inherit'
    },
    colors: [COLORS.mint, COLORS.cyan, COLORS.blue],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '34%',
        borderRadius: 4,
        borderRadiusApplication: 'end'
      }
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: COLORS.ink, fontSize: '11.5px', fontWeight: 700 } }
    },
    yaxis: {
      min: 0,
      max: 110,
      tickAmount: 4,
      labels: {
        style: { colors: COLORS.muted, fontSize: '10px', fontWeight: 700 },
        formatter: (v) => (v <= 100 ? Math.round(v) : '')
      }
    },
    grid: {
      borderColor: '#F1F6FD',
      strokeDashArray: 0
    },
    legend: { show: false },
    tooltip: {
      theme: 'dark',
      shared: true,
      intersect: false,
      y: { formatter: (v) => `${v} Triệu USD` }
    }
  });
  annualChart.render();

  const renderIncomeStatsPanel = (data) => {
    const pillsEl = document.getElementById('m3YearPills');
    const capsEl = document.getElementById('m3YearCapsules');
    if (pillsEl) {
      pillsEl.innerHTML = data.yearPills.map((p) => `
        <div class="m3-stat-pill" style="background: ${p.color};">${p.val}</div>
      `).join('');
    }
    if (capsEl) {
      capsEl.innerHTML = data.yearCapsules.map((c) => `
        <div class="m3-cap-track" title="${c.val}%">
          <div class="m3-cap-fill" style="height: ${c.val}%; background: ${c.color};">
            <span class="m3-cap-pct">${c.val}%</span>
          </div>
        </div>
      `).join('');
    }
  };

  /* ---------------- 9. APPLY DATASET & INTERACTIVITY ---------------- */
  const applyPeriodDataset = (period) => {
    activePeriod = period;
    const d = DATASETS[period];
    updateHorseshoe(d.ratioPct, d.ratioSub);
    last3Chart.updateSeries(d.last3Months);
    renderLiveBarsAndTiles(d);
    updateMoneyCards(d);
    liveAreaChart.updateSeries([
      { name: 'Aqua Stream', data: d.liveMinutes[0] },
      { name: 'Sky Volume', data: d.liveMinutes[1] },
      { name: 'Core Flow', data: d.liveMinutes[2] },
      { name: 'Base Pulse', data: d.liveMinutes[3] }
    ]);
    annualChart.updateSeries(d.annualStacked);
    renderIncomeStatsPanel(d);
  };

  applyPeriodDataset('2026');

  // Chuyển năm 2026 / 2025
  document.querySelectorAll('.m3-period-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.m3-period-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyPeriodDataset(btn.dataset.period);
    });
  });

  // Live Stream Simulation
  const startLiveStream = () => {
    clearInterval(liveTimer);
    liveTimer = setInterval(() => {
      if (!isLiveActive) return;
      const d = DATASETS[activePeriod];
      const jitterBars = d.liveBars.map((b) => ({
        ...b,
        val: Math.max(22, Math.min(96, b.val + Math.round((Math.random() - 0.5) * 14)))
      }));
      renderLiveBarsAndTiles({ ...d, liveBars: jitterBars });
    }, 2400);
  };
  startLiveStream();

  const liveToggleBtn = document.getElementById('m3LiveToggle');
  const liveLabel = document.getElementById('m3LiveLabel');
  if (liveToggleBtn) {
    liveToggleBtn.addEventListener('click', () => {
      isLiveActive = !isLiveActive;
      liveToggleBtn.classList.toggle('is-active', isLiveActive);
      liveLabel.textContent = isLiveActive ? 'Live Stream: Đang Bật' : 'Live Stream: Tạm Dừng';
    });
  }

  // Toggle series on Income Statistics Legend
  document.querySelectorAll('#m3StatsLegend .m3-legend-item').forEach((item) => {
    item.addEventListener('click', () => {
      const seriesMap = ['Spread', 'Loss', 'Income'];
      const idx = Number(item.dataset.series);
      item.classList.toggle('is-muted');
      annualChart.toggleSeries(seriesMap[idx]);
    });
  });

  // Wallet Currency Switch & Edit Dialog
  const btnCurrency = document.getElementById('m3BtnWalletCurrency');
  if (btnCurrency) {
    btnCurrency.addEventListener('click', () => {
      currencyMode = currencyMode === 'USD' ? 'VND' : 'USD';
      updateMoneyCards(DATASETS[activePeriod]);
    });
  }

  const walletDlg = document.getElementById('m3WalletDialog');
  const btnEditWallet = document.getElementById('m3BtnEditWallet');
  const btnCloseDlg = document.getElementById('m3DialogClose');
  const walletForm = document.getElementById('m3WalletForm');
  const inputWallet = document.getElementById('m3InputWallet');
  const btnResetWallet = document.getElementById('m3BtnResetWallet');

  if (walletDlg && btnEditWallet) {
    btnEditWallet.addEventListener('click', () => {
      inputWallet.value = customWalletUsd !== null ? customWalletUsd : DATASETS[activePeriod].walletUsd;
      walletDlg.showModal();
    });
    btnCloseDlg.addEventListener('click', () => walletDlg.close());
    walletDlg.addEventListener('click', (e) => {
      if (e.target === walletDlg) walletDlg.close();
    });
    btnResetWallet.addEventListener('click', () => {
      customWalletUsd = null;
      updateMoneyCards(DATASETS[activePeriod]);
      walletDlg.close();
    });
    walletForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = Number(inputWallet.value);
      if (!Number.isNaN(val) && val >= 0) {
        customWalletUsd = val;
        updateMoneyCards(DATASETS[activePeriod]);
      }
      walletDlg.close();
    });
  }
});
