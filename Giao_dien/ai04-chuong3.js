/**
 * GIÁO TRÌNH AI-04 · CHƯƠNG 3: KIẾN TRÚC & TƯ DUY THIẾT KẾ AGENT SKILL CHUẨN
 * Điều hướng 6 slide, Carousel < > cố định chiều cao, Lightbox, Copy 1-chạm, Checklist & Kịch bản Giảng viên
 */

document.addEventListener('DOMContentLoaded', () => {
  const hasGSAP = typeof gsap !== 'undefined';

  // ==========================================
  // 1. ĐIỀU HƯỚNG 6 SLIDES
  // ==========================================
  const totalSlides = 7;
  let currentSlide = 1;
  let isAnimating = false;

  const slidePillsContainer = document.getElementById('slidePillsContainer');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const speakerDrawer = document.getElementById('speakerDrawer');
  const speakerNotesToggle = document.getElementById('speakerNotesToggle');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const drawerSlideTag = document.getElementById('drawerSlideTag');
  const drawerContent = document.getElementById('drawerContent');
  const fullscreenToggle = document.getElementById('fullscreenToggle');

  function initPills() {
    if (!slidePillsContainer) return;
    slidePillsContainer.innerHTML = '';
    for (let i = 1; i <= totalSlides; i++) {
      const pill = document.createElement('button');
      pill.className = `slide-pill ${i === currentSlide ? 'active' : ''}`;
      pill.textContent = i;
      pill.title = `Chuyển tới Slide ${i}`;
      pill.addEventListener('click', () => goToSlide(i));
      slidePillsContainer.appendChild(pill);
    }
  }

  function updateNavState() {
    if (prevBtn) {
      prevBtn.disabled = currentSlide === 1;
      prevBtn.style.opacity = currentSlide === 1 ? '0.35' : '1';
    }
    if (nextBtn) {
      nextBtn.disabled = currentSlide === totalSlides;
      nextBtn.style.opacity = currentSlide === totalSlides ? '0.35' : '1';
    }
  }

  function goToSlide(targetSlide) {
    if (targetSlide < 1 || targetSlide > totalSlides || targetSlide === currentSlide || isAnimating) {
      return;
    }

    const currentEl = document.getElementById(`slide-${currentSlide}`);
    const nextEl = document.getElementById(`slide-${targetSlide}`);
    const direction = targetSlide > currentSlide ? 1 : -1;

    if (!currentEl || !nextEl) return;
    isAnimating = true;

    if (slidePillsContainer) {
      const pills = slidePillsContainer.querySelectorAll('.slide-pill');
      pills.forEach((p, idx) => p.classList.toggle('active', idx + 1 === targetSlide));
    }

    currentSlide = targetSlide;
    updateNavState();
    updateSpeakerNotes(currentSlide);

    if (hasGSAP) {
      gsap.to(currentEl, {
        opacity: 0,
        x: -direction * 24,
        duration: 0.22,
        ease: 'power2.inOut',
        onComplete: () => {
          currentEl.classList.remove('active');
          gsap.set(currentEl, { clearProps: 'all' });

          nextEl.classList.add('active');
          gsap.fromTo(
            nextEl,
            { opacity: 0, x: direction * 24 },
            {
              opacity: 1,
              x: 0,
              duration: 0.3,
              ease: 'power2.out',
              onComplete: () => { isAnimating = false; }
            }
          );

          const fades = nextEl.querySelectorAll('.gsap-fade');
          if (fades.length) {
            gsap.fromTo(fades, { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.04, duration: 0.3 });
          }
          const staggers = nextEl.querySelectorAll('.gsap-stagger');
          if (staggers.length) {
            gsap.fromTo(staggers, { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.35 });
          }
        }
      });
    } else {
      currentEl.classList.remove('active');
      nextEl.classList.add('active');
      isAnimating = false;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

  document.querySelectorAll('[data-go-slide]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = parseInt(el.dataset.goSlide, 10);
      if (target >= 1 && target <= totalSlides) goToSlide(target);
    });
  });

  // ==========================================
  // 2. KỊCH BẢN GIẢNG VIÊN (6 SLIDES)
  // ==========================================
  const speakerNotesData = {
    1: `
      <h4>Slide 1: Mở Đầu — Kiến Trúc Meta-Tool (5 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Định vị lại tư duy: Skill không phải mẹo vặt hay code chạy ngầm, mà là kiến trúc bơm ngữ cảnh (Meta-Tool).</p>
      <div class="tele-checklist">
        <div><strong>1. Phóng to sơ đồ tổng thể:</strong> Cho học viên nhìn bức tranh lớn của Agent Skill trước khi đi vào chi tiết.</div>
        <div><strong>2. Lộ trình 5 phần:</strong> Bản chất Skill &rarr; Kiến trúc 3 Phase &rarr; Tách lớp 4 ngăn &rarr; Viết Trigger/Luật &rarr; Quy trình 5 bước kiểm thử.</div>
      </div>
    `,
    2: `
      <h4>Slide 2: Bản Chất Skill &amp; Phân Biệt Với Tools (15 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Nắm công thức <em>Não bộ + Kỹ năng = Hành động</em> và phân biệt Tool đơn lẻ với Skill.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Giải thích hình ảnh: ChatGPT/LLM chỉ có Não bộ; gắn thêm hộp Kỹ năng mới thành Agent biết hành động.</div>
        <div><strong>Trang 2:</strong> So sánh Traditional Tools (cái búa, cái cưa) vs Agent Skills (bản vẽ + quy trình phối hợp).</div>
      </div>
    `,
    3: `
      <h4>Slide 3: Kiến Trúc &amp; Vòng Đời 3 Phase (20 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Giải mã sơ đồ <em>Claude's Agent Skills: A Prompt-Based Meta-Tool Architecture</em>.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Phóng to sơ đồ và đi lần lượt 3 Phase: <em>Phase 1 Discovery</em> (chỉ đọc description) &rarr; <em>Phase 2 Context Modification</em> (bơm SKILL.md + cấp quyền) &rarr; <em>Phase 3 Execution</em>.</div>
        <div><strong>Trang 2:</strong> Rút ra 4 hệ quả thiết kế: tại sao <code>description</code> quan trọng nhất, tại sao <code>SKILL.md</code> phải ngắn, và tại sao phải tách <code>scripts/</code>.</div>
      </div>
    `,
    4: `
      <h4>Slide 4: Tách Lớp 4 Ngăn &amp; Progressive Disclosure (20 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Dạy nguyên tắc tiết kiệm Token và tách biệt Xác suất (LLM) vs Tất định (Script).</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Giải thích 4 ngăn: <code>SKILL.md</code> (gọn &lt; 200 dòng), <code>scripts/</code> (tính toán chính xác), <code>references/</code> (đọc khi cần), <code>assets/</code> (truyền path, tốn 0 Token).</div>
        <div><strong>Trang 2:</strong> Bảng phân định việc gì giao LLM, việc gì đẩy xuống <code>scripts/</code>.</div>
      </div>
    `,
    5: `
      <h4>Slide 5: Nghệ Thuật Viết <code>SKILL.md</code> Chuẩn (20 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Nắm 4 thành phần bắt buộc, tránh 4 Anti-Patterns và dùng Prompt mẫu thiết kế Skill.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Nhấn mạnh công thức viết <code>description</code> (Trigger + Anti-Trigger) và Stop Rules.</div>
        <div><strong>Trang 2:</strong> Cho học viên copy Prompt thiết kế chuẩn kiến trúc và tải file <code>SKILL_mau_chuan.md</code>.</div>
      </div>
    `,
    6: `
      <h4>Slide 6: Quy Trình 5 Bước &amp; Checklist Kiến Trúc (15 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Biết cách chạy thử, test 3 kịch bản và cải tiến Skill liên tục.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Nhắc nguyên tắc: chạy tay đúng 1 lần trước khi đóng gói, test đủ 3 kịch bản (chuẩn / thiếu / bẩn).</div>
        <div><strong>Trang 2:</strong> Rà lại Checklist 5 tiêu chí kiến trúc Skill chuẩn.</div>
      </div>
    `,
    7: `
      <h4>Slide 7: Thực Hành Đóng Gói &amp; Dùng Skill Tạo Dashboard (25 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Học viên hiểu nội dung bên trong bộ tài nguyên, cài gói Skill <code>enterprise-dashboard-builder</code> và chạy trên file Excel 12 tháng.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Tải gói Skill (.zip) + file Excel 12 tháng và copy Prompt 4 nhãn để chạy.</div>
        <div><strong>Trang 2:</strong> Điểm nhanh cấu trúc 6 sheet Excel (1.920 giao dịch, 8 CN, 80 NV, 40 ảnh SKU) và 4 ngăn gói Skill.</div>
        <div><strong>Trang 3:</strong> Đối chiếu cấu trúc 5 khối Dashboard và 4 tiêu chí chấm bài (30% / 25% / 25% / 20%).</div>
      </div>
    `
  };

  function updateSpeakerNotes(slideNum) {
    if (!drawerSlideTag || !drawerContent) return;
    drawerSlideTag.textContent = `Slide ${slideNum} / ${totalSlides}`;
    drawerContent.innerHTML = speakerNotesData[slideNum] || '<p>Đang cập nhật...</p>';
  }

  function toggleDrawer() {
    if (speakerDrawer) speakerDrawer.classList.toggle('active');
  }
  if (speakerNotesToggle) speakerNotesToggle.addEventListener('click', toggleDrawer);
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', toggleDrawer);

  // ==========================================
  // 3. STEP PAGER (< > HAI BÊN + CHẤM CHỈ BÁO)
  // ==========================================
  document.querySelectorAll('[data-step-pager]').forEach((pager) => {
    const items = pager.querySelectorAll('.step-pager-item');
    const prevStepBtn = pager.querySelector('.step-prev');
    const nextStepBtn = pager.querySelector('.step-next');
    let idx = 0;

    let dotsWrap = pager.querySelector('.step-pager-dots');
    if (!dotsWrap && items.length > 1) {
      dotsWrap = document.createElement('div');
      dotsWrap.className = 'step-pager-dots';
      items.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'step-pager-dot';
        dot.title = `Trang ${i + 1}`;
        dot.addEventListener('click', () => renderStep(i));
        dotsWrap.appendChild(dot);
      });
      pager.appendChild(dotsWrap);
    }
    const dots = dotsWrap ? dotsWrap.querySelectorAll('.step-pager-dot') : [];

    const renderStep = (newIdx) => {
      if (newIdx < 0 || newIdx >= items.length) return;
      idx = newIdx;
      items.forEach((it, i) => it.classList.toggle('active', i === idx));
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
      if (prevStepBtn) prevStepBtn.disabled = idx === 0;
      if (nextStepBtn) nextStepBtn.disabled = idx === items.length - 1;
    };

    if (prevStepBtn) prevStepBtn.addEventListener('click', () => renderStep(idx - 1));
    if (nextStepBtn) nextStepBtn.addEventListener('click', () => renderStep(idx + 1));
    renderStep(0);
  });

  // ==========================================
  // 4. LIGHTBOX PHÓNG TO ẢNH
  // ==========================================
  const imageLightbox = document.getElementById('imageLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');

  function openLightbox(src, caption) {
    if (!imageLightbox || !lightboxImg) return;
    lightboxImg.src = src;
    if (lightboxCaption) lightboxCaption.textContent = caption || 'Phóng to hình minh họa';
    imageLightbox.classList.add('active');
  }

  function closeLightbox() {
    if (imageLightbox) imageLightbox.classList.remove('active');
  }

  document.querySelectorAll('.zoomable-shot').forEach((frame) => {
    frame.addEventListener('click', () => {
      const img = frame.querySelector('img');
      if (!img) return;
      openLightbox(img.src, frame.dataset.caption || img.alt);
    });
  });

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (imageLightbox) {
    imageLightbox.addEventListener('click', (e) => {
      if (e.target === imageLightbox) closeLightbox();
    });
  }

  // ==========================================
  // 5. NÚT COPY PROMPT 1-CHẠM
  // ==========================================
  document.querySelectorAll('.btn-copy-oneclick').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.copyTarget;
      const sourceEl = document.getElementById(targetId);
      if (!sourceEl) return;

      const textToCopy = sourceEl.textContent.trim();
      const labelSpan = btn.querySelector('span');
      const originalText = labelSpan ? labelSpan.textContent : 'Sao chép';

      try {
        await navigator.clipboard.writeText(textToCopy);
        if (labelSpan) labelSpan.textContent = 'Đã sao chép!';
        btn.style.background = '#059669';
        setTimeout(() => {
          if (labelSpan) labelSpan.textContent = originalText;
          btn.style.background = '';
        }, 1800);
      } catch (err) {
        const range = document.createRange();
        range.selectNodeContents(sourceEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
  });

  // ==========================================
  // 6. CHECKLIST TƯƠNG TÁC (SLIDE 6)
  // ==========================================
  const checklist = document.getElementById('ch3Checklist');
  const checklistBadge = document.getElementById('checklistProgressBadge');
  if (checklist) {
    const checkboxes = checklist.querySelectorAll('input[type="checkbox"]');
    const refreshChecklist = () => {
      let doneCount = 0;
      checkboxes.forEach((cb) => {
        const row = cb.closest('.check-row-item');
        if (row) row.classList.toggle('checked', cb.checked);
        if (cb.checked) doneCount++;
      });
      if (checklistBadge) {
        checklistBadge.textContent = `${doneCount} / ${checkboxes.length} đã xong`;
      }
    };
    checkboxes.forEach((cb) => cb.addEventListener('change', refreshChecklist));
  }

  // ==========================================
  // 7. FULLSCREEN & PHÍM TẮT + DEEP LINK
  // ==========================================
  if (fullscreenToggle) {
    fullscreenToggle.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
        fullscreenToggle.innerHTML = '<i class="fa-solid fa-compress"></i>';
      } else if (document.exitFullscreen) {
        document.exitFullscreen();
        fullscreenToggle.innerHTML = '<i class="fa-solid fa-expand"></i>';
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.key === 'Escape') {
      closeLightbox();
      return;
    }
    switch (e.key) {
      case 'ArrowRight':
      case ' ':
      case 'PageDown':
        e.preventDefault();
        goToSlide(currentSlide + 1);
        break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        goToSlide(currentSlide - 1);
        break;
      case 's':
      case 'S':
        e.preventDefault();
        toggleDrawer();
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        if (fullscreenToggle) fullscreenToggle.click();
        break;
      default: {
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= totalSlides) goToSlide(num);
      }
    }
  });

  initPills();
  updateNavState();
  updateSpeakerNotes(1);

  const params = new URLSearchParams(window.location.search);
  const urlSlide = parseInt(params.get('slide'), 10);
  if (urlSlide >= 2 && urlSlide <= totalSlides) {
    document.getElementById('slide-1')?.classList.remove('active');
    document.getElementById(`slide-${urlSlide}`)?.classList.add('active');
    currentSlide = urlSlide;
    initPills();
    updateNavState();
    updateSpeakerNotes(urlSlide);
  }
  const urlPage = parseInt(params.get('page'), 10);
  if (urlPage >= 2) {
    const activeSlideEl = document.querySelector('.slide-page.active');
    const dot = activeSlideEl?.querySelectorAll('.step-pager-dot')?.[urlPage - 1];
    if (dot) dot.click();
  }
});
