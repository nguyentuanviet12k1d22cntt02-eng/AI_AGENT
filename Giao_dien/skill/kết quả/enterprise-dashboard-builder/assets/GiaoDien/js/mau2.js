/**
 * MAU 2: DARK CYBER NEON EVENT RECAP DASHBOARD (TECHPULSE '26)
 * Javascript Controller: Timeline Dual Spline, Donut Passes & Interactive Funnel
 */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // =========================================================================
  // 1. HERO TIMELINE: DUAL-STREAM SPLINE WITH NEON GLOW (APEXCHARTS)
  // =========================================================================
  const timelineHours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];
  const onsiteFootfall = [1800, 3200, 8800, 5400, 3200, 5600, 9200, 6500, 5200, 4800, 7800, 4200, 1500];
  const virtualStreamers = [1200, 2500, 4600, 4200, 3800, 4500, 5100, 4400, 3800, 3600, 4200, 3000, 1800];

  const timelineOptions = {
    series: [
      {
        name: 'On-Site Footfall',
        data: onsiteFootfall
      },
      {
        name: 'Virtual Streamers',
        data: virtualStreamers
      }
    ],
    chart: {
      type: 'area',
      height: 290,
      toolbar: { show: false },
      fontFamily: 'inherit',
      background: 'transparent',
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800
      },
      dropShadow: {
        enabled: true,
        top: 0,
        left: 0,
        blur: 10,
        opacity: 0.35,
        color: '#FF2E93'
      }
    },
    colors: ['#FF2E93', '#00F2FE'],
    stroke: {
      curve: 'smooth',
      width: [3.5, 2.5]
    },
    fill: {
      type: ['gradient', 'gradient'],
      gradient: {
        shadeIntensity: 1,
        opacityFrom: [0.55, 0.25],
        opacityTo: [0.03, 0.01],
        stops: [0, 95]
      }
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: timelineHours,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: { colors: '#64748B', fontWeight: 700, fontSize: '11px' }
      }
    },
    yaxis: {
      min: 0,
      max: 10000,
      tickAmount: 4,
      labels: {
        style: { colors: '#64748B', fontWeight: 700, fontSize: '11px' },
        formatter: val => (val / 1000) + 'K'
      }
    },
    grid: {
      borderColor: '#182033',
      strokeDashArray: 3,
      xaxis: { lines: { show: true } }
    },
    legend: { show: false },
    annotations: {
      xaxis: [
        {
          x: '10:00',
          strokeDashArray: 4,
          borderColor: 'rgba(255, 46, 147, 0.5)'
        },
        {
          x: '14:00',
          strokeDashArray: 4,
          borderColor: 'rgba(255, 46, 147, 0.5)'
        },
        {
          x: '18:00',
          strokeDashArray: 4,
          borderColor: 'rgba(0, 242, 254, 0.5)'
        }
      ],
      points: [
        {
          x: '10:00',
          y: 8800,
          marker: { size: 6, fillColor: '#FF2E93', strokeColor: '#FFFFFF', strokeWidth: 2 },
          label: {
            borderColor: '#FF2E93',
            offsetY: -8,
            style: { color: '#FFFFFF', background: '#FF2E93', fontSize: '10px', fontWeight: 800 },
            text: 'KEYNOTE 1 PEAK (8.8K)'
          }
        },
        {
          x: '12:00',
          y: 3200,
          marker: { size: 4, fillColor: '#94A3B8', strokeColor: '#131826', strokeWidth: 2 },
          label: {
            borderColor: '#2A354E',
            offsetY: -8,
            style: { color: '#94A3B8', background: '#1A2234', fontSize: '9px', fontWeight: 700 },
            text: 'LUNCH & EXPO'
          }
        },
        {
          x: '14:00',
          y: 9200,
          marker: { size: 6, fillColor: '#FF2E93', strokeColor: '#FFFFFF', strokeWidth: 2 },
          label: {
            borderColor: '#FF2E93',
            offsetY: -8,
            style: { color: '#FFFFFF', background: '#FF2E93', fontSize: '10px', fontWeight: 800 },
            text: 'KEYNOTE 2 PEAK (9.2K)'
          }
        },
        {
          x: '18:00',
          y: 7800,
          marker: { size: 6, fillColor: '#00F2FE', strokeColor: '#FFFFFF', strokeWidth: 2 },
          label: {
            borderColor: '#00F2FE',
            offsetY: -8,
            style: { color: '#0B0E17', background: '#00F2FE', fontSize: '10px', fontWeight: 800 },
            text: 'NETWORKING MIXER'
          }
        }
      ]
    },
    tooltip: {
      theme: 'dark',
      y: {
        formatter: val => val.toLocaleString('en-US') + ' attendees'
      }
    }
  };

  new ApexCharts(document.querySelector("#chartEventTimeline"), timelineOptions).render();

  // =========================================================================
  // 2. TOP SESSIONS BY ATTENDANCE (RANKING BARS)
  // =========================================================================
  const topSessions = [
    { title: 'DEMYSTIFYING AI AGENTS IN PROD', count: 4820, rating: '4.9 ★', pct: 100 },
    { title: 'SCALING KUBERNETES TO 10M QPS', count: 4210, rating: '4.8 ★', pct: 87.3 },
    { title: 'BUILDING RESILIENT SERVICES', count: 3950, rating: '4.9 ★', pct: 81.9 },
    { title: 'AI IN DEV WORKFLOWS \'26', count: 3410, rating: '4.7 ★', pct: 70.7 },
    { title: 'THE FUTURE OF WEBASSEMBLY', count: 2980, rating: '4.6 ★', pct: 61.8 }
  ];

  const sessionsList = document.getElementById('sessionsRankingList');
  sessionsList.innerHTML = topSessions.map((s, idx) => `
    <div class="session-item-row">
      <span class="session-idx-badge">${idx + 1}</span>
      <span class="session-name" title="${s.title}">${s.title}</span>
      <div class="session-bar-track">
        <div class="session-bar-fill" style="width: ${s.pct}%;"></div>
      </div>
      <span class="session-count-val">${s.count.toLocaleString('en-US')}</span>
      <span class="session-rating-pill">${s.rating}</span>
    </div>
  `).join('');

  // =========================================================================
  // 3. ATTENDEE MIX & PASS DONUT CHART
  // =========================================================================
  const passData = [
    { name: 'In-Person Pass', count: 5278, pct: 62, color: '#FF2E93' },
    { name: 'Virtual Pass', count: 2043, pct: 24, color: '#00F2FE' },
    { name: 'Sponsor & VIP', count: 681, pct: 8, color: '#FF8A00' },
    { name: 'Speaker & Press', count: 511, pct: 6, color: '#8B5CF6' }
  ];

  const donutOptions = {
    series: passData.map(p => p.count),
    labels: passData.map(p => p.name),
    colors: passData.map(p => p.color),
    chart: {
      type: 'donut',
      width: 170,
      height: 170,
      toolbar: { show: false }
    },
    plotOptions: {
      pie: {
        donut: {
          size: '76%',
          background: 'transparent'
        }
      }
    },
    stroke: {
      width: 2.5,
      colors: ['#131826']
    },
    dataLabels: { enabled: false },
    legend: { show: false },
    tooltip: {
      theme: 'dark',
      y: {
        formatter: (val, { seriesIndex }) => `${val.toLocaleString('en-US')} (${passData[seriesIndex].pct}%)`
      }
    }
  };

  new ApexCharts(document.querySelector("#chartAttendeeDonut"), donutOptions).render();

  // Donut legend
  const donutLegend = document.getElementById('donutPassLegend');
  donutLegend.innerHTML = passData.map(p => `
    <div class="donut-legend-row">
      <div class="donut-legend-left">
        <span class="donut-legend-dot" style="background: ${p.color}; box-shadow: 0 0 6px ${p.color};"></span>
        <span>${p.name}</span>
      </div>
      <span class="donut-legend-val">${p.count.toLocaleString('en-US')} (${p.pct}%)</span>
    </div>
  `).join('');

  // Attendee Roles
  const rolesData = [
    { name: 'Developers', pct: 42, colorClass: 'fill-cyan' },
    { name: 'System Architects', pct: 24, colorClass: 'fill-cyan' },
    { name: 'Engineering Leads', pct: 20, colorClass: 'fill-pink' },
    { name: 'Students & Research', pct: 14, colorClass: 'fill-purple' }
  ];

  const rolesList = document.getElementById('rolesProgressList');
  rolesList.innerHTML = rolesData.map(r => `
    <div class="role-item">
      <div class="role-top">
        <span>${r.name}</span>
        <span class="role-pct">${r.pct}%</span>
      </div>
      <div class="role-track">
        <div class="role-fill ${r.colorClass}" style="width: ${r.pct}%;"></div>
      </div>
    </div>
  `).join('');

  // =========================================================================
  // 4. REGISTRATION FUNNEL BARS
  // =========================================================================
  const funnelSteps = [
    { label: '10,200 REGISTERED', pct: '100%' },
    { label: '8,513 CHECKED IN', pct: '83.5%' },
    { label: '7,940 ATTENDED SESSION', pct: '77.8%' },
    { label: '6,820 VISITED EXPO', pct: '66.8%' }
  ];

  const funnelContainer = document.getElementById('funnelBarsContainer');
  funnelContainer.innerHTML = funnelSteps.map(f => `
    <div class="funnel-bar-item" style="width: ${f.pct};">
      <span>${f.label}</span>
      <span>${f.pct}</span>
    </div>
  `).join('');
});

