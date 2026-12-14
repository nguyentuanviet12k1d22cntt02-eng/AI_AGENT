/**
 * GIÁO TRÌNH AI-04 · CHƯƠNG 1: LÀM QUEN VỚI AI AGENT
 * Điều hướng 6 slide thực hành, Sub-tabs, Lightbox phóng to ảnh, Copy 1-chạm, Checklist & Kịch bản Giảng viên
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
              onComplete: () => {
                isAnimating = false;
              }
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

  const btnJumpToSlide2 = document.getElementById('btnJumpToSlide2');
  if (btnJumpToSlide2) {
    btnJumpToSlide2.addEventListener('click', () => goToSlide(2));
  }
  document.querySelectorAll('[data-go-slide]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = parseInt(el.dataset.goSlide, 10);
      if (target >= 1 && target <= totalSlides) goToSlide(target);
    });
  });

  // ==========================================
  // 2. KỊCH BẢN SƯ PHẠM GIẢNG VIÊN (6 SLIDES)
  // ==========================================
  const speakerNotesData = {
    1: `
      <h4>Slide 1: Mở Đầu &amp; Lộ Trình Chương 1 (5 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Giúp học viên nắm bức tranh tổng thể Chương 1 (gồm 6 slide thực hành, ưu tiên thao tác trực tiếp).</p>
      <div class="tele-checklist">
        <div><strong>1. Đặt kỳ vọng:</strong> Không học lý thuyết dài dòng — kết thúc Chương 1, mỗi học viên phải tự cài Antigravity, tạo thư mục chuẩn và chạy xong file báo cáo Word từ Excel.</div>
        <div><strong>2. Dẫn nhập sang Slide 2:</strong> Chuyển sang Slide 2 để học viên thấy rõ sự khác biệt giữa AI Chatbot và AI Agent.</div>
      </div>
    `,
    2: `
      <h4>Slide 2: [Bài 01] Sự Khác Biệt Cốt Lõi — AI Trình Duyệt vs AI Agent (10 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Khắc sâu sự chuyển dịch vai trò từ "Người làm tay copy–paste" sang "Người quản lý giao việc 1 lần".</p>
      <div class="tele-checklist">
        <div><strong>1. Chiếu sơ đồ lớn:</strong> Nhấp vào sơ đồ mới ở trên cùng để phóng to toàn màn hình. Chỉ rõ bên trái (4 bước thủ công lặp 50 lần) vs bên phải (1 lệnh &rarr; Agent tự chạy 3 bước nối tiếp).</div>
        <div><strong>2. Câu hỏi gợi mở:</strong> "Ai đã từng copy từng đoạn Excel dán vào ChatGPT rồi copy kết quả dán ngược ra Word? Nếu phải làm 50 hợp đồng lao động thì sao?"</div>
        <div><strong>3. Chốt nguyên tắc chọn công cụ:</strong> Hỏi nhanh kiến thức &rarr; dùng AI trình duyệt. Đọc/ghi file thật, xử lý nhiều bước &rarr; giao cho AI Agent.</div>
      </div>
    `,
    3: `
      <h4>Slide 3: [Gộp Bài 02 + 03] Cài Antigravity &amp; Tạo Thư Mục Làm Việc (25 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Cả lớp cài xong, đăng nhập được và mở đúng thư mục <code>AI-VAN-PHONG</code> trên Desktop.</p>
      <div class="tele-checklist">
        <div><strong>1. Cảnh báo tải nhầm (Phần A):</strong> Bấm sang tab Phần A, zoom ảnh 1A &amp; 1B. Nhắc cả lớp <strong>bỏ qua Antigravity 2.0</strong> ở đầu trang, kéo xuống tải đúng <code>Antigravity IDE (Standalone)</code>.</div>
        <div><strong>2. Quy tắc đặt tên thư mục (Phần B):</strong> Chuyển sang tab Phần B. Bắt buộc đặt tên <code>AI-VAN-PHONG</code> — viết hoa, không dấu, gạch ngang, nằm ngoài Desktop để dễ tìm và an toàn dữ liệu riêng.</div>
        <div><strong>3. Kiểm tra cả lớp:</strong> Đi dạo quanh lớp/nhắc check 3 dấu hiệu: tiêu đề có chữ <code>AI-VAN-PHONG - Antigravity IDE</code>, Explorer có tên thư mục, khung phải có ô <code>Ask anything</code>.</div>
      </div>
    `,
    4: `
      <h4>Slide 4: [Bài 04] Thực Hành Giao Việc Đầu Tiên (30 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Học viên tự chuyển file Excel vào thư mục làm việc, chạy lệnh 4 nhãn và nghiệm thu file Word <code>bao-cao-nhan-su.docx</code>.</p>
      <div class="tele-checklist">
        <div><strong>1. Bước 1–3 (Chuyển file):</strong> Cho học viên tải <code>Data thong tin nhan su.xlsx</code> ngay nút xanh trên slide, Cut/Paste từ Downloads sang <code>AI-VAN-PHONG</code>. Nhắc mẹo bấm chuột phải <code>Refresh</code> nếu Explorer chưa hiện.</div>
        <div><strong>2. Thực nghiệm đối chứng (Bước 4):</strong> Chuyển sang tab Bước 4–5. Giải thích vì sao câu <em>"Đọc file Excel rồi cho tôi biết thông tin nhân sự"</em> bị lỗi (đọc nhầm sang sheet <em>Quyết định tăng lương</em> và không tạo file).</div>
        <div><strong>3. Nghiệm thu con số (Bước 5):</strong> Cho học viên copy lệnh 4 nhãn, chờ 1–2 phút, mở file <code>bao-cao-nhan-su.docx</code> bằng Word và đọc to đối chiếu: <strong>50 người, 37 nam, 13 nữ; 12T: 28, 24T: 9, 36T: 7, số 0: 6</strong>.</div>
      </div>
    `,
    5: `
      <h4>Slide 5: [Bài 05] Công Thức 4 Nhãn, Bàn Làm Việc &amp; Chọn Model (20 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Chuẩn hóa thói quen giao việc trong 4–8 dòng và biết bấm dấu <code>+</code> dọn ngữ cảnh.</p>
      <div class="tele-checklist">
        <div><strong>1. Giải thích 4 nhãn:</strong> Nhắc học viên phần mềm không bắt buộc gõ chữ VIỆC/NGUỒN/KẾT QUẢ/LƯU Ý, nhưng đây là khung tự kiểm cực hiệu quả để tránh quên tên file đầu ra.</div>
        <div><strong>2. Ví dụ "cái bàn làm việc":</strong> Giải thích Token và giới hạn bộ nhớ một cách bình dân — bàn đầy thì đồ cũ rơi ra ngoài. Xong một việc bấm ngay dấu <strong>+</strong> mở cuộc trò chuyện mới.</div>
        <div><strong>3. Chọn Model &amp; mức suy nghĩ:</strong> Việc quen, rõ quy tắc &rarr; chọn nhanh / Low để đỡ tốn lượt dùng. Việc phức tạp &rarr; chọn mạnh hơn / Medium hoặc High.</div>
      </div>
    `,
    6: `
      <h4>Slide 6: Tổng Kết Chương 1 &amp; Làm Thử Tại Lớp (10 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Rà soát checklist 5 bước và cho học viên tự chạy 1 lệnh độc lập trước khi kết thúc buổi.</p>
      <div class="tele-checklist">
        <div><strong>1. Tự đánh giá:</strong> Mời cả lớp tick vào 5 ô checklist trên màn hình để kiểm tra còn bước nào bị hổng không.</div>
        <div><strong>2. Làm thử 10 phút:</strong> Yêu cầu học viên bấm dấu <strong>+</strong> New Chat, tự viết lại lệnh 4 nhãn thống kê vị trí &amp; mức lương ra file <code>thong-ke-luong.docx</code> rồi mở Word kiểm tra tổng 50 người.</div>
        <div><strong>3. Dặn dò sang Chương 2:</strong> Giữ nguyên thư mục <code>AI-VAN-PHONG</code> để sang Chương 2 thiết lập môi trường và quy tắc dùng Agent hiệu quả.</div>
      </div>
    `,
    7: `
      <h4>Slide 7: Tự Tạo Bài Tập Thực Hành (15 phút)</h4>
      <p class="tele-lead"><strong>Mục tiêu:</strong> Hướng dẫn học viên/giảng viên tự dùng Agent sinh bộ dữ liệu giả lập + đề 4 nhãn + bảng đáp án đối chiếu.</p>
      <div class="tele-checklist">
        <div><strong>Trang 1:</strong> Giải thích quy trình 4 bước tạo bài tập và cho copy Prompt nhờ Agent tự sinh đề + dữ liệu sạch.</div>
        <div><strong>Trang 2:</strong> Cho học viên chọn 1 trong 3 đề mẫu (Nhân sự, Bán hàng, Tách file hàng loạt) để thực hành thêm trên máy.</div>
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
  // 3. SUB-TABS TRONG SLIDE 2 & SLIDE 3
  // ==========================================
  document.querySelectorAll('.lesson-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.dataset.tabGroup;
      const targetTab = btn.dataset.tab;
      if (!group || !targetTab) return;

      document.querySelectorAll(`.lesson-tab-btn[data-tab-group="${group}"]`).forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      document.querySelectorAll(`.lesson-tab-panel[data-tab-group="${group}"]`).forEach((panel) => {
        panel.classList.toggle('active', panel.dataset.panel === targetTab);
      });
    });
  });

  // ==========================================
  // 3B. STEP PAGER (2 NÚT < > HAI BÊN + CHẤM CHỈ BÁO)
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
        dot.title = `Bước ${i + 1}`;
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
  // 4. LIGHTBOX PHÓNG TO ẢNH THAO TÁC
  // ==========================================
  const imageLightbox = document.getElementById('imageLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');

  function openLightbox(src, caption) {
    if (!imageLightbox || !lightboxImg) return;
    lightboxImg.src = src;
    if (lightboxCaption) lightboxCaption.textContent = caption || 'Ảnh minh họa thao tác thực hành';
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
        btn.style.background = '#2563eb';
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
  const checklist = document.getElementById('ch1Checklist');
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
  // 7. FULLSCREEN & PHÍM TẮT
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

  const urlSlide = parseInt(new URLSearchParams(window.location.search).get('slide'), 10);
  if (urlSlide >= 2 && urlSlide <= totalSlides) {
    document.getElementById('slide-1')?.classList.remove('active');
    document.getElementById(`slide-${urlSlide}`)?.classList.add('active');
    currentSlide = urlSlide;
    initPills();
    updateNavState();
    updateSpeakerNotes(urlSlide);
  }
});
