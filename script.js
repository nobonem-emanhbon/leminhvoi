/**
 * CV Lê Minh Da Voi — Lightweight Vanilla JS
 * - IntersectionObserver for scroll reveal & peek-in elephants (zero heavy libs)
 * - Scroll-tracking mini elephant along the top reading rail (rAF + transform only)
 * - Active section navbar highlight & accessible mobile menu
 * - Optional quick-edit mode for the 2 Featured Commitment Cards (localStorage)
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'lmdv_cv_commitments_v1';

  /* ------------------------------------------------------------------------
     1. INTERSECTION OBSERVER — Scroll Reveal & Peek-In Corner Elephants
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal-up, [data-reveal]');
    if (!targets.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.12,
      }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     2. SCROLL-TRACKING MINI ELEPHANT & PROGRESS RAIL (60fps transform only)
     ------------------------------------------------------------------------ */
  function initScrollElephant() {
    const progressBar = document.getElementById('scroll-progress-bar');
    const runner = document.getElementById('scroll-elephant-runner');
    const rail = document.getElementById('scroll-tracker-rail');
    const backToTop = document.getElementById('back-to-top-btn');
    if (!progressBar || !runner || !rail) return;

    let ticking = false;
    let bobPhase = 0;

    function updatePosition() {
      ticking = false;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;

      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;

      const railWidth = rail.clientWidth;
      const runnerWidth = 34;
      const maxX = Math.max(0, railWidth - runnerWidth - 8);
      const x = ratio * maxX;
      bobPhase = Math.sin(window.scrollY * 0.05) * 1.8;

      runner.style.transform = `translate3d(${x.toFixed(1)}px, ${bobPhase.toFixed(1)}px, 0)`;

      if (backToTop) {
        if (window.scrollY > 480) {
          backToTop.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-4');
          backToTop.classList.add('opacity-100', 'translate-y-0');
        } else {
          backToTop.classList.add('opacity-0', 'pointer-events-none', 'translate-y-4');
          backToTop.classList.remove('opacity-100', 'translate-y-0');
        }
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updatePosition);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updatePosition();
  }

  /* ------------------------------------------------------------------------
     3. ACTIVE NAVIGATION LINK HIGHLIGHTING
     ------------------------------------------------------------------------ */
  function initActiveNav() {
    const navLinks = document.querySelectorAll('[data-nav-link]');
    const sections = Array.from(navLinks)
      .map((link) => {
        const id = link.getAttribute('href')?.replace('#', '');
        return id ? document.getElementById(id) : null;
      })
      .filter(Boolean);

    if (!sections.length || !('IntersectionObserver' in window)) return;

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = entry.target.id;
            navLinks.forEach((link) => {
              const isMatch = link.getAttribute('href') === `#${activeId}`;
              link.setAttribute('aria-current', isMatch ? 'true' : 'false');
              if (isMatch) {
                link.classList.add('bg-forest-800', 'text-cream-50');
                link.classList.remove('text-ink-700', 'hover:bg-forest-100');
              } else {
                link.classList.remove('bg-forest-800', 'text-cream-50');
                link.classList.add('text-ink-700', 'hover:bg-forest-100');
              }
            });
          }
        });
      },
      {
        rootMargin: '-28% 0px -58% 0px',
        threshold: 0.01,
      }
    );

    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     4. ACCESSIBLE MOBILE NAVIGATION DRAWER
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-nav-drawer');
    if (!btn || !drawer) return;

    function toggle(open) {
      const nextState = typeof open === 'boolean' ? open : drawer.classList.contains('hidden');
      drawer.classList.toggle('hidden', !nextState);
      btn.setAttribute('aria-expanded', String(nextState));
    }

    btn.addEventListener('click', () => toggle());
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggle(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.classList.contains('hidden')) {
        toggle(false);
        btn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. MOTION TOGGLE (Pause / Resume Nature & Elephant Animations)
     ------------------------------------------------------------------------ */
  function initMotionToggle() {
    const toggleBtn = document.getElementById('motion-toggle-btn');
    const toggleLabel = document.getElementById('motion-toggle-label');
    if (!toggleBtn) return;

    let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (paused) {
      document.body.classList.add('motion-paused');
      toggleBtn.setAttribute('aria-pressed', 'true');
      if (toggleLabel) toggleLabel.textContent = 'Bật gió & voi';
    }

    toggleBtn.addEventListener('click', () => {
      paused = !paused;
      document.body.classList.toggle('motion-paused', paused);
      toggleBtn.setAttribute('aria-pressed', String(paused));
      if (toggleLabel) {
        toggleLabel.textContent = paused ? 'Bật chuyển động' : 'Tạm dừng gió';
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. QUICK-EDIT MODE FOR THE 2 FEATURED COMMITMENTS (Optional Helper)
     ------------------------------------------------------------------------ */
  function initCommitmentEditor() {
    const editBtn = document.getElementById('toggle-edit-commitments');
    const editLabel = document.getElementById('toggle-edit-label');
    const resetBtn = document.getElementById('reset-commitments-btn');
    const statusToast = document.getElementById('commitment-edit-status');
    const editableNodes = document.querySelectorAll('[data-commitment-field]');

    if (!editBtn || !editableNodes.length) return;

    // Store initial defaults for easy reset
    const defaults = {};
    editableNodes.forEach((node) => {
      const key = node.getAttribute('data-commitment-field');
      defaults[key] = node.textContent.trim();
    });

    // Load previously saved custom commitments if any
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY);
      if (savedRaw) {
        const saved = JSON.parse(savedRaw);
        editableNodes.forEach((node) => {
          const key = node.getAttribute('data-commitment-field');
          if (saved[key]) {
            node.textContent = saved[key];
          }
        });
      }
    } catch (_) {
      // Ignore storage errors in restricted environments
    }

    let isEditing = false;

    function saveAll() {
      const payload = {};
      editableNodes.forEach((node) => {
        const key = node.getAttribute('data-commitment-field');
        payload[key] = node.textContent.trim();
      });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (_) {
        // Ignore storage errors
      }
    }

    function showStatus(message) {
      if (!statusToast) return;
      statusToast.textContent = message;
      statusToast.classList.remove('hidden');
      window.clearTimeout(showStatus._timer);
      showStatus._timer = window.setTimeout(() => {
        if (!isEditing) statusToast.classList.add('hidden');
      }, 3200);
    }

    editBtn.addEventListener('click', () => {
      isEditing = !isEditing;
      editableNodes.forEach((node) => {
        node.setAttribute('contenteditable', String(isEditing));
        node.classList.toggle('commitment-editable', isEditing);
      });

      editBtn.setAttribute('aria-pressed', String(isEditing));
      if (resetBtn) resetBtn.classList.toggle('hidden', !isEditing);

      if (isEditing) {
        if (editLabel) editLabel.textContent = 'Lưu Bản Cam Kết';
        editBtn.classList.add('bg-ochre-600', 'text-white', 'border-ochre-600');
        editBtn.classList.remove('bg-cream-50', 'text-earth-800', 'border-earth-200');
        showStatus('Đang bật chế độ sửa nhanh: bấm trực tiếp vào tiêu đề hoặc điều khoản để tự chỉnh sửa.');
      } else {
        saveAll();
        if (editLabel) editLabel.textContent = 'Tự sửa nhanh 2 Bản Cam Kết';
        editBtn.classList.remove('bg-ochre-600', 'text-white', 'border-ochre-600');
        editBtn.classList.add('bg-cream-50', 'text-earth-800', 'border-earth-200');
        showStatus('Đã lưu thay đổi Bản Cam Kết trên trình duyệt của bạn.');
      }
    });

    editableNodes.forEach((node) => {
      node.addEventListener('input', () => {
        if (isEditing) saveAll();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        editableNodes.forEach((node) => {
          const key = node.getAttribute('data-commitment-field');
          if (defaults[key]) node.textContent = defaults[key];
        });
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (_) {
          // Ignore storage errors
        }
        showStatus('Đã khôi phục nội dung mẫu ban đầu.');
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. PRINT / SAVE PDF ACTION & BACK TO TOP
     ------------------------------------------------------------------------ */
  function initUtilityActions() {
    document.querySelectorAll('[data-print-cv]').forEach((btn) => {
      btn.addEventListener('click', () => window.print());
    });

    const backBtn = document.getElementById('back-to-top-btn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ------------------------------------------------------------------------
     BOOTSTRAP
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initScrollReveal();
    initScrollElephant();
    initActiveNav();
    initMobileMenu();
    initMotionToggle();
    initCommitmentEditor();
    initUtilityActions();
  });
})();
