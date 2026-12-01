/**
 * CV Web — Lê Minh Da Voi (Fire & Electric Lightning Storm Edition)
 * Pure Vanilla JS: IntersectionObserver reveals, off-screen animation guard,
 * rising glowing embers, 60fps scroll elephant, quick commitment editor & a11y.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'cv-le-minh-da-voi-commitments-v2';

  /* ========================================================================
     1. Toast Notification Helper
     ======================================================================== */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('cv-toast');
    const toastText = document.getElementById('cv-toast-text');
    if (!toast || !toastText) return;

    toastText.textContent = message;
    toast.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none');
    toast.classList.add('opacity-100', 'translate-y-0');

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
    }, 3200);
  }

  /* ========================================================================
     2. Rising Glowing Fire Embers & Blue Electric Sparks Across the Page
     ======================================================================== */
  function initRisingEmbers() {
    const container = document.getElementById('ambient-embers');
    if (!container) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const fragment = document.createDocumentFragment();
    const count = 24;

    for (let i = 0; i < count; i += 1) {
      const spark = document.createElement('span');
      const isBlueSpark = i % 4 === 0;
      const size = 2.5 + ((i * 7) % 5);
      const leftPct = (i * 100) / count + ((i * 13) % 5) - 2;
      const duration = 6.2 + ((i * 1.37) % 6.5);
      const delay = -((i * 1.9) % 10);
      const drift = (i % 2 === 0 ? 1 : -1) * (18 + ((i * 9) % 38));

      spark.className = 'ember-particle';
      spark.style.width = `${size}px`;
      spark.style.height = `${size}px`;
      spark.style.left = `${Math.max(1, Math.min(99, leftPct)).toFixed(1)}%`;
      spark.style.setProperty('--ember-dur', `${duration.toFixed(2)}s`);
      spark.style.setProperty('--ember-delay', `${delay.toFixed(2)}s`);
      spark.style.setProperty('--ember-drift', `${drift}px`);

      if (isBlueSpark) {
        spark.style.background = 'radial-gradient(circle, #E0F7FF 0%, #38BDF8 55%, transparent 100%)';
        spark.style.boxShadow = '0 0 10px 2px rgba(56, 189, 248, 0.85)';
      } else {
        spark.style.background = 'radial-gradient(circle, #FFF7C2 0%, #FF8C00 58%, transparent 100%)';
        spark.style.boxShadow = '0 0 10px 2px rgba(255, 115, 0, 0.85)';
      }

      fragment.appendChild(spark);
    }

    container.appendChild(fragment);
  }

  /* ========================================================================
     3. Scroll-Reveal & Corner Looming Fierce Elephants (IntersectionObserver)
     ======================================================================== */
  function initScrollReveals() {
    const targets = document.querySelectorAll(
      '.reveal-up, .peek-elephant-tr, .peek-elephant-tl, .skill-bar-track'
    );

    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    targets.forEach((el) => revealObserver.observe(el));
  }

  /* ========================================================================
     4. Auto-Pause Off-Screen Continuous Animations (60fps & Battery Saver)
     ======================================================================== */
  function initOffscreenAnimationGuard() {
    const animatedZones = document.querySelectorAll('[data-continuous-anim]');
    if (!('IntersectionObserver' in window) || !animatedZones.length) return;

    const pauseObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('offscreen-paused', !entry.isIntersecting);
        });
      },
      { rootMargin: '120px 0px 120px 0px' }
    );

    animatedZones.forEach((zone) => pauseObserver.observe(zone));
  }

  /* ========================================================================
     5. Scroll-Tracking Fierce Bull Elephant Runner (GPU transform only)
     ======================================================================== */
  function initScrollElephant() {
    const track = document.getElementById('scroll-track');
    const fill = document.getElementById('scroll-track-fill');
    const runner = document.getElementById('scroll-elephant');
    if (!track || !fill || !runner) return;

    let ticking = false;
    let stopTrotTimer = null;

    function updateProgress() {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;

      const trackWidth = track.clientWidth;
      const runnerWidth = runner.clientWidth || 32;
      const maxX = Math.max(0, trackWidth - runnerWidth);
      const currentX = ratio * maxX;

      fill.style.transform = `scaleX(${ratio.toFixed(4)})`;
      runner.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;

      ticking = false;
    }

    function onScroll() {
      runner.classList.add('elephant-step');
      window.clearTimeout(stopTrotTimer);
      stopTrotTimer = window.setTimeout(() => {
        runner.classList.remove('elephant-step');
      }, 220);

      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => window.requestAnimationFrame(updateProgress), {
      passive: true,
    });
    updateProgress();
  }

  /* ========================================================================
     6. Active Navigation Highlight on Scroll
     ======================================================================== */
  function initActiveNavHighlight() {
    const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
    if (!navLinks.length || !('IntersectionObserver' in window)) return;

    const sectionMap = new Map();
    navLinks.forEach((link) => {
      const id = link.getAttribute('href')?.replace('#', '');
      const section = id ? document.getElementById(id) : null;
      if (section) sectionMap.set(section, id);
    });

    function setActive(activeId) {
      navLinks.forEach((link) => {
        const isMatch = link.getAttribute('href') === `#${activeId}`;
        link.setAttribute('aria-current', isMatch ? 'location' : 'false');
        link.classList.toggle('bg-flame-500/20', isMatch);
        link.classList.toggle('text-flame-200', isMatch);
        link.classList.toggle('font-semibold', isMatch);
        link.classList.toggle('text-ash-200', !isMatch);
      });
    }

    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const id = sectionMap.get(visible[0].target);
          if (id) setActive(id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sectionMap.forEach((_, section) => navObserver.observe(section));
  }

  /* ========================================================================
     7. Mobile Menu Drawer Toggle
     ======================================================================== */
  function initMobileNav() {
    const toggleBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const iconOpen = document.getElementById('menu-icon-open');
    const iconClose = document.getElementById('menu-icon-close');
    if (!toggleBtn || !mobileMenu) return;

    function closeMenu() {
      toggleBtn.setAttribute('aria-expanded', 'false');
      mobileMenu.classList.add('hidden');
      iconOpen?.classList.remove('hidden');
      iconClose?.classList.add('hidden');
    }

    toggleBtn.addEventListener('click', () => {
      const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
      } else {
        toggleBtn.setAttribute('aria-expanded', 'true');
        mobileMenu.classList.remove('hidden');
        iconOpen?.classList.add('hidden');
        iconClose?.classList.remove('hidden');
      }
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        toggleBtn.focus();
      }
    });
  }

  /* ========================================================================
     8. Quick Inline Editing for the 2 Featured Commitment Cards
     ======================================================================== */
  function initCommitmentEditor() {
    const editBtn = document.getElementById('toggle-edit-commitments');
    const resetBtn = document.getElementById('reset-commitments');
    const editLabel = document.getElementById('edit-commitments-label');
    const editables = Array.from(document.querySelectorAll('.commitment-editable'));
    if (!editBtn || !editables.length) return;

    const defaults = {};
    editables.forEach((el) => {
      const key = el.getAttribute('data-edit-key');
      if (key) defaults[key] = el.innerHTML;
    });

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        editables.forEach((el) => {
          const key = el.getAttribute('data-edit-key');
          if (key && typeof saved[key] === 'string') {
            el.textContent = saved[key];
          }
        });
      }
    } catch {
      // Ignore storage restrictions
    }

    let isEditing = false;

    function saveEdits() {
      const payload = {};
      editables.forEach((el) => {
        const key = el.getAttribute('data-edit-key');
        if (key) payload[key] = el.textContent;
      });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage restrictions
      }
    }

    editBtn.addEventListener('click', () => {
      isEditing = !isEditing;
      editBtn.setAttribute('aria-pressed', String(isEditing));

      editables.forEach((el) => {
        el.setAttribute('contenteditable', isEditing ? 'true' : 'false');
        el.setAttribute('spellcheck', isEditing ? 'true' : 'false');
      });

      if (isEditing) {
        if (editLabel) editLabel.textContent = 'Lưu Bản Cam Kết';
        editBtn.classList.add('bg-flame-500', 'text-obsidian-950', 'border-flame-400');
        editBtn.classList.remove('bg-obsidian-800', 'text-flame-200', 'border-flame-500/40');
        resetBtn?.classList.remove('hidden');
        showToast('Đang ở chế độ sửa trực tiếp — bấm vào nội dung trong 2 Bản Cam Kết để chỉnh sửa.');
        editables[0]?.focus();
      } else {
        saveEdits();
        if (editLabel) editLabel.textContent = 'Sửa nhanh nội dung';
        editBtn.classList.remove('bg-flame-500', 'text-obsidian-950', 'border-flame-400');
        editBtn.classList.add('bg-obsidian-800', 'text-flame-200', 'border-flame-500/40');
        resetBtn?.classList.add('hidden');
        showToast('Đã lưu nội dung 2 Bản Cam Kết vào trình duyệt!');
      }
    });

    resetBtn?.addEventListener('click', () => {
      editables.forEach((el) => {
        const key = el.getAttribute('data-edit-key');
        if (key && defaults[key] !== undefined) {
          el.innerHTML = defaults[key];
        }
      });
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
      showToast('Đã khôi phục nội dung mẫu ban đầu cho 2 Bản Cam Kết.');
    });
  }

  /* ========================================================================
     9. Utility Controls, Thunder-Surge Avatar & Footer War Elephant
     ======================================================================== */
  function initUtilityControls() {
    const motionBtn = document.getElementById('toggle-motion-btn');
    const motionLabel = document.getElementById('toggle-motion-label');
    if (motionBtn) {
      motionBtn.addEventListener('click', () => {
        const paused = document.documentElement.classList.toggle('motion-paused');
        motionBtn.setAttribute('aria-pressed', String(paused));
        if (motionLabel) {
          motionLabel.textContent = paused ? 'Bật lửa & sét' : 'Tĩnh lặng';
        }
        showToast(
          paused
            ? 'Đã tạm dừng sấm sét, lửa cháy và đàn voi để tập trung đọc CV.'
            : 'Đã kích hoạt lại hỏa diễm, lôi đình và đàn chiến tượng!'
        );
      });
    }

    const printBtn = document.getElementById('print-cv-btn');
    printBtn?.addEventListener('click', () => window.print());

    document.querySelectorAll('[data-copy-text]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const value = btn.getAttribute('data-copy-text');
        const label = btn.getAttribute('data-copy-label') || 'thông tin';
        if (!value) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(value);
          }
          showToast(`Đã sao chép ${label}: ${value}`);
        } catch {
          showToast(`${label}: ${value}`);
        }
      });
    });

    // Click avatar to trigger an electric lightning surge!
    const avatarTrigger = document.getElementById('hero-avatar-aura');
    if (avatarTrigger) {
      avatarTrigger.addEventListener('click', () => {
        const arcs = avatarTrigger.querySelectorAll('.lightning-arc, .lightning-arc-delayed');
        arcs.forEach((arc) => {
          arc.classList.remove('thunder-surge');
          void arc.getBoundingClientRect();
          arc.classList.add('thunder-surge');
        });
        showToast('SỨC MẠNH LÔI HỎA KÍCH HOẠT — LÊ MINH DA VOI!');
      });
    }

    // Playful & fierce footer highland war elephant thunder-roar
    const footerElephantBtn = document.getElementById('footer-elephant-btn');
    const speechBubble = document.getElementById('footer-elephant-bubble');
    if (footerElephantBtn && speechBubble) {
      const greetings = [
        'SẤM RỀN HỎA NỘ! Lê Minh Da Voi sẵn sàng càn quét mọi thử thách!',
        'Mắt rực tia sét, thân bọc hào quang lửa — deadline khó đến mấy cũng tan chảy!',
        'Chiến tượng Tây Nguyên đã đóng dấu cam kết: đã nhận việc là cháy hết mình tới cùng!',
      ];
      let idx = 0;
      let bubbleTimer = null;

      footerElephantBtn.addEventListener('click', () => {
        speechBubble.textContent = greetings[idx % greetings.length];
        idx += 1;
        speechBubble.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
        speechBubble.classList.add('opacity-100', 'translate-y-0');

        const bolts = footerElephantBtn.querySelectorAll('.footer-bolt');
        bolts.forEach((b) => {
          b.classList.remove('thunder-surge');
          void b.getBoundingClientRect();
          b.classList.add('thunder-surge');
        });

        window.clearTimeout(bubbleTimer);
        bubbleTimer = window.setTimeout(() => {
          speechBubble.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
          speechBubble.classList.remove('opacity-100', 'translate-y-0');
        }, 4200);
      });
    }
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initRisingEmbers();
    initScrollReveals();
    initOffscreenAnimationGuard();
    initScrollElephant();
    initActiveNavHighlight();
    initMobileNav();
    initCommitmentEditor();
    initUtilityControls();
  });
})();
