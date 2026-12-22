/**
 * templates.js — Thư Viện Mẫu Giao Diện Dashboard & Biểu Đồ
 * Hiển thị danh sách mẫu, lọc theo phong cách và mở giao diện mẫu tương ứng khi người dùng chọn.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Tránh lồng nhiều thanh điều hướng khi bấm Thư Viện Mẫu từ bên trong iframe
  if (window.self !== window.top) {
    try {
      window.top.location.href = window.location.href;
      return;
    } catch (_) {
      // Bỏ qua nếu khác origin
    }
  }

  const TEMPLATES = [
    {
      id: 'mau1',
      shortName: 'Mẫu 1: Dark Neon',
      title: 'TechPulse Dark Cyber Neon (Mẫu 1)',
      category: 'dark',
      tag: 'DARK CYBER • EVENT ANALYTICS',
      tagClass: 'tpl-tag--neon',
      url: 'mau2.html',
      swatches: ['#0B0E17', '#131826', '#FF2E93', '#00F2FE'],
      desc: 'Giao diện Dark Obsidian rực rỡ sắc Hồng Neon và Xanh Cyan với biểu đồ dòng chảy sự kiện (Event Timeline), bảng xếp hạng Session và Phễu chuyển đổi.',
      chips: ['Dual-Stream Spline', 'Top Sessions', 'Registration Funnel'],
      previewHtml: `
        <div class="tpl-preview-box tpl-mock-dark">
          <div class="tpl-preview-overlay">
            <span class="tpl-overlay-pill"><i data-lucide="eye"></i>Xem Giao Diện Mẫu 1</span>
          </div>
          <div class="mock-d-shell">
            <div class="mock-d-head">
              <div class="mock-d-title"></div>
              <div class="mock-d-pills">
                <div class="mock-d-pill"></div>
                <div class="mock-d-pill"></div>
                <div class="mock-d-pill"></div>
              </div>
            </div>
            <div class="mock-d-wave">
              <svg viewBox="0 0 240 60" preserveAspectRatio="none">
                <path d="M0,52 C30,45 45,14 70,18 C95,22 115,48 145,14 C175,18 195,42 240,26 L240,60 L0,60 Z" fill="rgba(255,46,147,0.35)" stroke="#FF2E93" stroke-width="2" />
                <path d="M0,55 C35,50 55,30 85,34 C115,38 140,52 175,28 C205,34 220,46 240,42" fill="none" stroke="#00F2FE" stroke-width="1.8" />
              </svg>
            </div>
            <div class="mock-d-row">
              <div class="mock-d-panel">
                <div class="mock-d-hbar" style="width: 92%;"></div>
                <div class="mock-d-hbar" style="width: 78%;"></div>
                <div class="mock-d-hbar" style="width: 64%;"></div>
              </div>
              <div class="mock-d-panel">
                <div class="mock-d-hbar cyan" style="width: 84%;"></div>
                <div class="mock-d-hbar cyan" style="width: 56%;"></div>
                <div class="mock-d-hbar" style="width: 70%;"></div>
              </div>
            </div>
          </div>
        </div>`
    },
    {
      id: 'mau2',
      shortName: 'Mẫu 2: Aqua FinTech',
      title: 'Aqua FinTech Analytics (Mẫu 2)',
      category: 'fintech',
      tag: 'ICE BLUE • REAL-TIME FINTECH',
      tagClass: 'tpl-tag--aqua',
      url: 'mau3.html',
      swatches: ['#E6EFFA', '#3CD88A', '#29C7D9', '#4C84F6'],
      desc: 'Thiết kế tài chính xanh băng tươi sáng với đồng hồ vòng cung Horseshoe Ratio, thẻ Wallet tương tác, biểu đồ Spread Radar 4 trục và thống kê năm.',
      chips: ['Horseshoe Gauge', 'Wallet & Sparklines', 'Spread Radar'],
      previewHtml: `
        <div class="tpl-preview-box tpl-mock-fintech">
          <div class="tpl-preview-overlay">
            <span class="tpl-overlay-pill"><i data-lucide="eye"></i>Xem Giao Diện Mẫu 2</span>
          </div>
          <div class="mock-f-shell">
            <div class="mock-f-top">
              <div class="mock-f-hero">
                <div class="mock-f-arc"></div>
                <div class="mock-f-bars">
                  <span style="height: 45%; background: #3CD88A;"></span>
                  <span style="height: 85%; background: #29C7D9;"></span>
                  <span style="height: 65%; background: #4C84F6;"></span>
                  <span style="height: 55%; background: #3CD88A;"></span>
                  <span style="height: 92%; background: #29C7D9;"></span>
                </div>
                <div class="mock-f-bars" style="flex-direction: column; justify-content: center; gap: 5px;">
                  <span style="width: 100%; height: 6px; border-radius: 4px; background: #4C84F6; flex: none;"></span>
                  <span style="width: 65%; height: 6px; border-radius: 4px; background: #29C7D9; flex: none;"></span>
                  <span style="width: 82%; height: 6px; border-radius: 4px; background: #3CD88A; flex: none;"></span>
                </div>
              </div>
              <div class="mock-f-wallet">
                <div style="padding: 8px; display: flex; flex-direction: column; justify-content: center; gap: 6px;">
                  <span style="width: 45%; height: 6px; border-radius: 3px; background: #CBD5E1;"></span>
                  <span style="width: 82%; height: 9px; border-radius: 4px; background: #1E293B;"></span>
                </div>
                <div class="mock-f-wrail"></div>
              </div>
            </div>
            <div class="mock-f-bot">
              <span class="mock-f-col" style="height: 75%;"></span>
              <span class="mock-f-col" style="height: 92%;"></span>
              <span class="mock-f-col" style="height: 58%;"></span>
              <span class="mock-f-col" style="height: 80%;"></span>
              <span class="mock-f-col" style="height: 95%;"></span>
              <span class="mock-f-col" style="height: 72%;"></span>
              <span class="mock-f-col" style="height: 60%;"></span>
              <span class="mock-f-col" style="height: 84%;"></span>
            </div>
          </div>
        </div>`
    },
    {
      id: 'mau3',
      shortName: 'Mẫu 3: Sunny Amber',
      title: 'Sunny Amber Admin (Mẫu 3)',
      category: 'amber',
      tag: 'SUNNY AMBER • ADMIN SUITE',
      tagClass: 'tpl-tag--amber',
      url: 'mau4.html',
      swatches: ['#FACC15', '#F59E0B', '#FB7185', '#84CC16'],
      desc: 'Bảng điều khiển sắc vàng cam rực rỡ với Sidebar gradient ấm áp, thanh header dạng pill nổi, thang đo $0–$600, tiến độ Product A/B/C và so sánh tuần.',
      chips: ['Amber Pill Header', 'Data Statistic Line', 'Product Comparison'],
      previewHtml: `
        <div class="tpl-preview-box tpl-mock-amber">
          <div class="tpl-preview-overlay">
            <span class="tpl-overlay-pill"><i data-lucide="eye"></i>Xem Giao Diện Mẫu 3</span>
          </div>
          <div class="mock-a-shell">
            <div class="mock-a-side">
              <div class="mock-a-logo"></div>
              <div class="mock-a-navdot"></div>
              <div class="mock-a-navdot"></div>
              <div class="mock-a-navdot"></div>
              <div class="mock-a-navdot"></div>
            </div>
            <div class="mock-a-main">
              <div class="mock-a-pillbar">
                <div class="mock-a-search"></div>
              </div>
              <div class="mock-a-grid">
                <div class="mock-a-card">
                  <svg viewBox="0 0 120 45" preserveAspectRatio="none" style="width:100%;height:42px;">
                    <polyline points="4,36 24,18 46,28 68,10 90,26 116,32" fill="none" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  <div class="mock-a-bars" style="height:26px;flex-direction:column;gap:4px;">
                    <i style="width:72%;height:6px;background:#A3E635;border-radius:4px;"></i>
                    <i style="width:55%;height:6px;background:#F472B6;border-radius:4px;"></i>
                  </div>
                </div>
                <div class="mock-a-card">
                  <div class="mock-a-kpis"><span></span><span></span><span></span></div>
                  <div class="mock-a-bars">
                    <i style="height:50%;background:#FB7185;"></i>
                    <i style="height:82%;background:#84CC16;"></i>
                    <i style="height:66%;background:#FB7185;"></i>
                    <i style="height:90%;background:#84CC16;"></i>
                    <i style="height:62%;background:#FB7185;"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>`
    },
    {
      id: 'mau4',
      shortName: 'Mẫu 4: Prism Curated',
      title: 'Prism Executive Studio (Mẫu 4)',
      category: 'curated',
      tag: 'CURATED BI • LIQUID SIDEBAR',
      tagClass: 'tpl-tag--indigo',
      url: 'mau5.html',
      swatches: ['#312E81', '#4F46E5', '#10B981', '#F4F6FB'],
      desc: 'Dashboard thiết kế chọn lọc 5 biểu đồ cốt lõi (Doanh thu, KPI 3 vòng, Radar 6 chiều, OPEX Donut, Xếp hạng chi nhánh) kèm Sidebar đường cong Liquid ôm sát icon.',
      chips: ['Liquid Curve Sidebar', '5 Biểu Đồ Chọn Lọc', 'Executive Briefing'],
      previewHtml: `
        <div class="tpl-preview-box tpl-mock-light">
          <div class="tpl-preview-overlay">
            <span class="tpl-overlay-pill"><i data-lucide="eye"></i>Xem Giao Diện Mẫu 4</span>
          </div>
          <div class="mock-l-shell">
            <div class="mock-l-side">
              <div class="mock-l-logo"></div>
              <div class="mock-l-dot"></div>
              <div class="mock-l-line"></div>
              <div class="mock-l-line"></div>
              <div class="mock-l-line"></div>
            </div>
            <div class="mock-l-main">
              <div class="mock-l-kpis" style="grid-template-columns: 1.4fr 1fr 1fr;">
                <div class="mock-l-kpi" style="background: linear-gradient(135deg,#1E1B4B,#4338CA); border:none;"><i style="background:#34D399;"></i><b style="background:#A5B4FC;"></b></div>
                <div class="mock-l-kpi"><i></i><b></b></div>
                <div class="mock-l-kpi"><i></i><b></b></div>
              </div>
              <div class="mock-l-grid" style="grid-template-columns: 1.5fr 1fr;">
                <div class="mock-l-card">
                  <span class="mock-l-bar" style="height: 45%;"></span>
                  <span class="mock-l-bar" style="height: 68%;"></span>
                  <span class="mock-l-bar" style="height: 82%;"></span>
                  <span class="mock-l-bar" style="height: 94%; background:#10B981;"></span>
                </div>
                <div class="mock-l-card" style="align-items:center; justify-content:center;">
                  <span style="width:42px;height:42px;border-radius:50%;border:6px solid #4F46E5;border-right-color:#0D9488;border-bottom-color:#F59E0B;"></span>
                </div>
              </div>
            </div>
          </div>
        </div>`
    }
  ];

  const galleryView = document.getElementById('tplGalleryView');
  const stageView = document.getElementById('tplStageView');
  const gridEl = document.getElementById('tplGrid');
  const stageFrame = document.getElementById('tplStageFrame');
  const stageTitle = document.getElementById('tplStageTitle');
  const btnBackToList = document.getElementById('tplBtnBackToList');

  let activeFilter = 'all';

  const renderGrid = () => {
    const items = activeFilter === 'all'
      ? TEMPLATES
      : TEMPLATES.filter((t) => t.category === activeFilter);

    gridEl.innerHTML = items.map((t) => `
      <article class="tpl-card" data-id="${t.id}">
        ${t.previewHtml}
        <div class="tpl-card-body">
          <div class="tpl-card-meta">
            <span class="tpl-tag ${t.tagClass}">${t.tag}</span>
            <div class="tpl-swatches" title="Bảng màu chủ đạo">
              ${t.swatches.map((c) => `<span class="tpl-swatch" style="background: ${c};"></span>`).join('')}
            </div>
          </div>
          <h2 class="tpl-card-title">${t.title}</h2>
          <p class="tpl-card-desc">${t.desc}</p>
          <div class="tpl-chips">
            ${t.chips.map((c) => `<span class="tpl-chip">${c}</span>`).join('')}
          </div>
          <div class="tpl-card-actions">
            <button type="button" class="tpl-btn-select" data-open="${t.id}">
              <i data-lucide="layout-template"></i>
              <span>Chọn & Xem Giao Diện</span>
            </button>
          </div>
        </div>
      </article>
    `).join('');

    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    gridEl.querySelectorAll('.tpl-card').forEach((card) => {
      card.addEventListener('click', () => {
        openTemplateStage(card.dataset.id);
      });
    });
  };

  const openTemplateStage = (id, pushUrl = true) => {
    const tpl = TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;

    galleryView.classList.add('is-hidden');
    stageView.classList.remove('is-hidden');

    stageTitle.textContent = tpl.title;
    stageFrame.src = tpl.url;

    if (pushUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set('sample', tpl.id);
      window.history.replaceState({}, '', url);
    }

    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  };

  const closeTemplateStage = () => {
    stageView.classList.add('is-hidden');
    galleryView.classList.remove('is-hidden');
    stageFrame.src = 'about:blank';

    const url = new URL(window.location.href);
    url.searchParams.delete('sample');
    window.history.replaceState({}, '', url);
  };

  // Bộ lọc danh sách mẫu
  document.querySelectorAll('#tplFilterPills .tpl-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#tplFilterPills .tpl-filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderGrid();
    });
  });

  // Quay lại danh sách mẫu
  if (btnBackToList) {
    btnBackToList.addEventListener('click', closeTemplateStage);
  }

  renderGrid();

  // Nếu URL có ?sample=mau2 hoặc ?sample=mau3 thì mở thẳng giao diện mẫu đó
  const initSample = new URLSearchParams(window.location.search).get('sample');
  if (initSample && TEMPLATES.some((t) => t.id === initSample)) {
    openTemplateStage(initSample, false);
  }
});
