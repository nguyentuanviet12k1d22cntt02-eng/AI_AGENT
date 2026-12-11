/**
 * GIÁO TRÌNH AI-04 · CHƯƠNG 2: THIẾT LẬP & ĐIỀU KHIỂN AGENT HIỆU QUẢ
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
      <h4>Slide 1: Mở Đầu Chương 2 (5 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Chuyển trọng tâm từ "gõ lệnh đơn lẻ" sang "chuẩn bị môi trường và cách điều khiển Agent bài bản".</p>
      <div class="tele-checklist">
        <div><strong>1. Dẫn nhập:</strong> Chương 1 đã biết cài và chạy 1 việc. Chương 2 giải quyết câu hỏi: vì sao dùng lâu Agent hay quên, tự sửa nhầm file hoặc bịa số liệu?</div>
        <div><strong>2. Lộ trình 4 phần:</strong> Ngữ cảnh &rarr; 4 lỗi hay gặp &rarr; Thư mục chuẩn 00–99 &rarr; 5 chiêu điều khiển.</div>
      </div>
    `,
    2: `
      <h4>Slide 2: Học Phần 2 — Kỹ Thuật Nền Tảng (20 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Học viên hiểu cơ chế bàn ngữ cảnh, hiện tượng quên ở giữa và bản chất xác suất.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Dùng hình chiếc bàn làm việc: để giấy tờ cũ bừa bộn thì Agent bỏ sót thông tin ở giữa (<em>Lost in the Middle</em>) và bị nhiễu ngữ cảnh (<em>Context Rot</em>).</div>
        <div><strong>Trang 2:</strong> Phân biệt bộ nhớ ngắn hạn (chat — đóng là mất) vs dài hạn (file quy chuẩn lưu trên máy).</div>
        <div><strong>Trang 3:</strong> Giải thích vì sao chạy 2 lần ra 2 kiểu trình bày khác nhau, từ đó thấy phải viết quy chuẩn cố định.</div>
      </div>
    `,
    3: `
      <h4>Slide 3: Học Phần 3 — 4 Lỗi Hay Gặp Của Agent (15 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Điểm mặt 4 "tật" thật ngoài đời để học viên không bị bất ngờ hay tin mù quáng.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Chiếu ảnh 4 lỗi: <em>Doom Loop</em> (sửa A hỏng B), <em>Goal Drift</em> (quên quy tắc đầu), <em>False Done</em> (báo xong nhưng sót) và <em>Over-stepping</em> (sửa đè file gốc).</div>
        <div><strong>Trang 2:</strong> Cho học viên nhận diện xem bản thân từng gặp lỗi nào khi chat AI trước đây.</div>
      </div>
    `,
    4: `
      <h4>Slide 4: Học Phần 4 (1) — Thiết Kế Thư Mục Chuẩn 00–99 (20 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Chuyển từ "lưu để mình nhớ" sang "bàn giao tủ hồ sơ 5 ngăn cho trợ lý đọc ngay".</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Giới thiệu 5 ngăn <code>00_MO_TA.txt</code>, <code>01_TaiLieu_Chuan/</code>, <code>02_DuLieu_CanXuLy/</code>, <code>03_KetQua_DauRa/</code>, <code>99_LuuTru_DaXong/</code>.</div>
        <div><strong>Trang 2:</strong> Nhấn mạnh quy tắc đặt tên <code>YYYY-MM-DD_Ten_File</code> (loại bỏ <code>final_cuoi_cung_2.docx</code>) và đóng gói riêng từng phòng ban.</div>
        <div><strong>Trang 3:</strong> Cho học viên tải hoặc copy mẫu <code>00_MO_TA.txt</code>.</div>
      </div>
    `,
    5: `
      <h4>Slide 5: Học Phần 4 (2) — Chuẩn Hóa Dữ Liệu &amp; Thực Hành Tại Lớp (30 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Phân biệt bảng Excel dữ liệu thô vs báo cáo, và thực hành dọn bộ 16 file nghiệp vụ bán hàng thật (4 phòng ban · Excel + Word).</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Chỉ rõ vì sao nên dùng <code>.txt</code> viết luật và tại sao Excel đầu vào tuyệt đối không được Merge Cells hay để dòng trống xen giữa.</div>
        <div><strong>Trang 2:</strong> Cho cả lớp tải <code>Bai_Tap_Nghiep_Vu_Ban_Hang_An_Khang.zip</code>, phân loại 16 file vào 5 ngăn, dọn file Excel đơn hàng, đặt <code>00_MO_TA.txt</code> rồi chạy 1 câu lệnh để Agent vừa lập bảng lương/hoa hồng Excel vừa soạn công văn nhắc nợ Word <code>.docx</code>.</div>
      </div>
    `,
    6: `
      <h4>Slide 6: Học Phần 5 — 5 Chiêu Điều Khiển Agent &amp; Tổng Kết (20 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Nắm vững 5 kỹ thuật kiểm soát trước, trong và sau khi Agent thực thi.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Điểm qua 5 chiêu: <em>Plan First</em>, <em>Handover.txt</em>, <em>Checkpoints</em>, <em>Bảng tự đối chiếu tổng</em>, và <em>Dừng sau 2 lần sai hỏi 3 nguyên nhân gốc</em>.</div>
        <div><strong>Trang 2:</strong> Cho học viên copy bộ 4 câu lệnh mẫu và tải <code>Handover.txt</code>.</div>
        <div><strong>Trang 3:</strong> Rà lại Checklist 5 mục Chương 2 trước khi sang Chương 3 (Đóng gói quy trình thành Skill).</div>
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
  const checklist = document.getElementById('ch2Checklist');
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
