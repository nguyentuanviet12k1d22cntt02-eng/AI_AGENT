/**
 * GIÁO TRÌNH AI-04 · CHƯƠNG 3: SKILL LÀ GÌ? — CÔNG CỤ RIÊNG CHO AI AGENT
 * Điều hướng 6 slide, Carousel < > cố định chiều cao, Lightbox, Copy 1-chạm, Checklist & Kịch bản Giảng viên
 */

document.addEventListener('DOMContentLoaded', () => {
  const hasGSAP = typeof gsap !== 'undefined';

  // ==========================================
  // 1. ĐIỀU HƯỚNG 6 SLIDES
  // ==========================================
  const totalSlides = 6;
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
      <h4>Slide 1: Mở Đầu Chương 3 (5 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Chốt bài toán nối tiếp từ Chương 2: quy chuẩn đã có, nhưng làm sao không phải gõ lại mỗi lần mở chat mới?</p>
      <div class="tele-checklist">
        <div><strong>1. Dẫn nhập:</strong> Nhắc lại cảm giác tháng sau làm lại báo cáo/hợp đồng phải gõ lại 6–8 dòng quy tắc.</div>
        <div><strong>2. Lộ trình 4 bước:</strong> Hiểu Skill là gì &rarr; Giải phẫu <code>SKILL.md</code> &rarr; Tư duy thiết kế Skill &rarr; Thực hành &amp; Đóng gói quy trình riêng.</div>
      </div>
    `,
    2: `
      <h4>Slide 2: Skill Là Gì? (15 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Học viên nắm công thức cốt lõi: <em>Não bộ (Brain) + Kỹ năng (Skills) = Hành động thực tế (Action)</em>.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Dùng hình minh họa trực quan: AI chat thông thường chỉ có Não bộ nên chỉ nói chuyện; gắn thêm hộp Kỹ năng (Skills/Tools + <code>SKILL.md</code>) thì Agent mới hành động thật trên máy.</div>
        <div><strong>Trang 2:</strong> So sánh 4 tiêu chí giữa <em>Gõ trực tiếp</em> vs <em>Dùng Skill</em> (gọi 1 câu ngắn, thiếu thì dừng lại hỏi, đồng nhất cho cả phòng).</div>
      </div>
    `,
    3: `
      <h4>Slide 3: Bên Trong Một Skill Có Gì? (15 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Hiểu cấu trúc thư mục Skill và vai trò quyết định của <code>description</code>.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Giải thích cây thư mục: <code>SKILL.md</code> (bắt buộc) + <code>templates/</code>, <code>examples/</code>, <code>reference/</code>.</div>
        <div><strong>Trang 2:</strong> Nhấn mạnh 2 vế của <code>description</code>: <em>"Dùng khi nào"</em> và <em>"Không dùng cho"</em> để tránh Agent chọn nhầm Skill.</div>
        <div><strong>Trang 3:</strong> Phân biệt Global Skill (cài 1 lần dùng mọi nơi) vs Project Skill (riêng 1 thư mục). Cho học viên tải/copy mẫu <code>SKILL_mau_van_ban.md</code>.</div>
      </div>
    `,
    4: `
      <h4>Slide 4: Tư Duy Thiết Kế Một Skill Chuẩn (15 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Học viên tự biết cách phân rã công việc hằng ngày thành 4 mảnh ghép để nhờ Agent viết thành Skill.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Hướng dẫn 4 câu hỏi vàng: <em>1. Khi nào dùng/không dùng? &rarr; 2. Thiếu gì thì dừng hỏi? &rarr; 3. Trình tự từng bước? &rarr; 4. Đầu ra &amp; tự kiểm?</em></div>
        <div><strong>Trang 2:</strong> Cho xem ví dụ phác thảo báo cáo bán hàng tháng và copy Prompt mẫu để biến tư duy thành file <code>SKILL.md</code>.</div>
      </div>
    `,
    5: `
      <h4>Slide 5: Thực Hành Cơ Chế "Dừng Lại Hỏi" (20 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Trải nghiệm sự khác biệt khi có Skill: Agent không tự bịa số liệu/thể thức mà dừng lại hỏi.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Chiếu ảnh so sánh: Không Skill (tự bịa số công văn, STK) vs Có Skill (bật hộp hỏi tương tác).</div>
        <div><strong>Trang 2:</strong> Cho học viên copy Prompt mẫu thực hành <code>van-ban-hanh-chinh</code> và lưu ý mẹo trả lời <code>"để trống, tôi điền sau"</code>.</div>
      </div>
    `,
    6: `
      <h4>Slide 6: Tự Đóng Gói Quy Trình Thành Skill (20 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Biết khi nào nên/chưa nên làm Skill và nắm quy trình 3 bước đóng gói + nâng cấp.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Cảnh báo quan trọng: <em>Đừng đóng gói cái sai</em> — phải chạy đúng ít nhất 1 lần rồi mới đóng gói.</div>
        <div><strong>Trang 2:</strong> Hướng dẫn quy trình 3 bước, Prompt đóng gói mẫu, cách duyệt quyền ghi vào Global Skills và rà Checklist tổng kết Chương 3.</div>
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
