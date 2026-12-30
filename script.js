/* ==========================================================================
   A. ARCHANA — TYPOGRAPHY REVEALS, SCROLL STORYTELLING & INTERACTIONS
   Features:
   - Smooth word-by-word heading reveals (GSAP ScrollTrigger)
   - Dynamic typing cycle
   - Sticky header, active scrollspy & right elevation rail
   - Mobile drawer menu with keyboard Escape support
   - Lightweight 3D tilt hover on skill tiles (desktop only)
   - Project details modal with focus restoration
   - Contact form validation (aria-invalid) + honest static demo notice
   - Circular SVG back-to-top progress & safe DOM toast notifications
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice =
    window.matchMedia && window.matchMedia('(hover: none)').matches;

  // 1. Dynamic Footer Year
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2. Smooth Word-by-Word Heading Splitter
  function splitIntoWords(el) {
    const text = el.textContent.trim();
    if (!text) return [];
    const words = text.split(/\s+/);
    const inners = [];
    el.replaceChildren();
    words.forEach((word, index) => {
      const mask = document.createElement('span');
      mask.className = 'word-mask';
      const inner = document.createElement('span');
      inner.className = 'word-inner';
      inner.textContent = word;
      mask.appendChild(inner);
      el.appendChild(mask);
      if (index < words.length - 1) {
        el.appendChild(document.createTextNode(' '));
      }
      inners.push(inner);
    });
    return inners;
  }

  // 3. GSAP Word-by-Word & Section Reveal Animations
  if (!prefersReducedMotion && window.gsap && window.ScrollTrigger) {
    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    document.querySelectorAll('.word-reveal').forEach((heading) => {
      const isHero = Boolean(heading.closest('#home'));

      if (isHero) {
        const lines = heading.querySelectorAll('.hero-title-line');
        const targets = lines.length ? lines : splitIntoWords(heading);
        gsap.from(targets, {
          yPercent: 105,
          opacity: 0,
          duration: 0.92,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        });
      } else {
        const words = splitIntoWords(heading);
        gsap.from(words, {
          yPercent: 110,
          opacity: 0,
          duration: 0.78,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: heading,
            start: 'top 86%',
            once: true
          }
        });
      }
    });

    gsap.from('.hero-anim', {
      y: 20,
      opacity: 0,
      duration: 0.72,
      stagger: 0.07,
      delay: 0.14,
      ease: 'power2.out',
      clearProps: 'transform,opacity'
    });

    // Separate wrapper entrance fade for portrait so it NEVER conflicts with scroll scrub
    const heroFigure = document.querySelector('.hero-figure');
    if (heroFigure) {
      gsap.from(heroFigure, {
        y: 24,
        opacity: 0,
        duration: 0.85,
        delay: 0.22,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      });
    }

    // Smooth bidirectional scroll animations (fromTo + guaranteed restore at top)
    const heroCopy = document.querySelector('.hero-copy');
    const heroFigScroll = document.querySelector('.hero-figure-scroll');
    const heroBottom = document.querySelector('.hero-bottom-bar');

    if (heroCopy) {
      gsap.fromTo(
        heroCopy,
        { y: 0, opacity: 1 },
        {
          y: -44,
          opacity: 0.16,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: '#home',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.4,
            onLeaveBack: () => gsap.set(heroCopy, { y: 0, opacity: 1 })
          }
        }
      );
    }

    if (heroFigScroll) {
      gsap.fromTo(
        heroFigScroll,
        { y: 0, opacity: 1 },
        {
          y: -28,
          opacity: 0.18,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: '#home',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.4,
            onLeaveBack: () => gsap.set(heroFigScroll, { y: 0, opacity: 1 })
          }
        }
      );
    }

    if (heroBottom) {
      gsap.fromTo(
        heroBottom,
        { y: 0, opacity: 1 },
        {
          y: 20,
          opacity: 0,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: '#home',
            start: 'top top',
            end: '48% top',
            scrub: 0.35,
            onLeaveBack: () => gsap.set(heroBottom, { y: 0, opacity: 1 })
          }
        }
      );
    }

    // Extra safety: guarantee portrait & copy stay 100% visible when at top of page
    window.addEventListener(
      'scroll',
      () => {
        const sy = window.pageYOffset || document.documentElement.scrollTop;
        if (sy <= 6) {
          if (heroFigScroll) gsap.set(heroFigScroll, { y: 0, opacity: 1 });
          if (heroCopy) gsap.set(heroCopy, { y: 0, opacity: 1 });
          if (heroBottom) gsap.set(heroBottom, { y: 0, opacity: 1 });
        }
      },
      { passive: true }
    );

    // Subtle scroll-linked lift on Achievement Mountain trophy
    const trophyStage = document.getElementById('trophy-stage');
    if (trophyStage) {
      gsap.fromTo(
        trophyStage,
        { y: 26 },
        {
          y: -26,
          ease: 'none',
          scrollTrigger: {
            trigger: '#achievements',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.45
          }
        }
      );
    }

    document.querySelectorAll('.reveal-up').forEach((el) => {
      gsap.from(el, {
        y: 30,
        opacity: 0,
        duration: 0.78,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });

    // Subtle scroll-linked depth & progress HUD for PROJECT UNIVERSE worlds
    const universeWorlds = document.querySelectorAll('.universe-world');
    const hudCount = document.getElementById('universe-count');
    const hudFill = document.getElementById('universe-fill');
    const hudName = document.getElementById('universe-active-name');
    const totalWorlds = universeWorlds.length;

    universeWorlds.forEach((world) => {
      const idx = Number(world.getAttribute('data-world-index')) || 1;
      const name = world.getAttribute('data-world-name') || '';

      window.ScrollTrigger.create({
        trigger: world,
        start: 'top 55%',
        end: 'bottom 45%',
        onEnter: updateHud,
        onEnterBack: updateHud
      });

      function updateHud() {
        if (hudCount) hudCount.textContent = `${String(idx).padStart(2, '0')} / ${String(totalWorlds).padStart(2, '0')}`;
        if (hudFill) hudFill.style.width = `${(idx / totalWorlds) * 100}%`;
        if (hudName) hudName.textContent = name;
      }

      const screen = world.querySelector('.universe-screen');
      if (screen) {
        gsap.fromTo(
          screen,
          { y: 36 },
          {
            y: -28,
            ease: 'none',
            scrollTrigger: {
              trigger: world,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.4
            }
          }
        );
      }

      const ghostNum = world.querySelector('.world-ghost-num');
      if (ghostNum) {
        gsap.fromTo(
          ghostNum,
          { y: 24, opacity: 0.45 },
          {
            y: -18,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: world,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5
            }
          }
        );
      }
    });
  }

  // 4. Typing Effect
  const typingElement = document.getElementById('typing-text');
  const roles = [
    'Aspiring Software Engineer',
    'C & Java Learner',
    'Clean Web Builder',
    '2nd-Year CSE Student @ SXCCE'
  ];

  let roleIndex = 0;
  let charIndex = roles[0].length;
  let isDeleting = true;

  function typeText() {
    if (!typingElement) return;
    const currentRole = roles[roleIndex];
    let delay;

    if (isDeleting) {
      typingElement.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
      delay = 44;
    } else {
      typingElement.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
      delay = 82;
    }

    if (!isDeleting && charIndex === currentRole.length) {
      delay = 2200;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 360;
    }

    setTimeout(typeText, delay);
  }

  if (typingElement && !prefersReducedMotion) {
    setTimeout(typeText, 2200);
  }

  // 5. Header, Scrollspy, Elevation Rail & Back to Top
  const header = document.getElementById('header');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-menu .nav-link');
  const drawerLinks = document.querySelectorAll('.drawer-menu .drawer-link');
  const railDots = document.querySelectorAll('.rail-dot');
  const railProgress = document.getElementById('rail-progress');
  const backToTopBtn = document.getElementById('back-to-top');
  const progressFill = document.getElementById('progress-fill');

  let circumference = 0;
  if (progressFill) {
    const r = progressFill.r.baseVal.value;
    circumference = 2 * Math.PI * r;
    progressFill.style.strokeDasharray = `${circumference} ${circumference}`;
    progressFill.style.strokeDashoffset = circumference;
  }

  function handleScroll() {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(Math.max(scrollY / maxScroll, 0), 1);

    if (header) header.classList.toggle('scrolled', scrollY > 40);
    if (railProgress) railProgress.style.height = `${pct * 100}%`;
    if (typeof window.updateAlpineScrollProgress === 'function') {
      window.updateAlpineScrollProgress(pct);
    }

    let activeId = 'home';
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24 && sections.length > 0) {
      activeId = sections[sections.length - 1].getAttribute('id');
    } else {
      sections.forEach((sec) => {
        if (scrollY >= sec.offsetTop - 160 && scrollY < sec.offsetTop + sec.offsetHeight - 160) {
          activeId = sec.getAttribute('id');
        }
      });
    }

    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`));
    drawerLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`));
    railDots.forEach((d) => d.classList.toggle('active', d.getAttribute('data-section') === activeId));

    if (backToTopBtn) backToTopBtn.classList.toggle('visible', scrollY > 360);
    if (progressFill && circumference) {
      progressFill.style.strokeDashoffset = circumference - pct * circumference;
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // 6. Mobile Drawer
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('drawer-close');
  const backdrop = document.getElementById('backdrop');

  function openDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('open');
    if (backdrop) backdrop.classList.add('open');
    if (navToggle) {
      navToggle.classList.add('open');
      navToggle.setAttribute('aria-expanded', 'true');
    }
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
    if (navToggle) {
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
    document.body.style.overflow = '';
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      if (mobileDrawer && mobileDrawer.classList.contains('open')) closeDrawer();
      else openDrawer();
    });
  }
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);
  drawerLinks.forEach((l) => l.addEventListener('click', closeDrawer));

  // 7. Gentle 3D Tilt + Pointer Glare Sheen on Skill Tiles & Project Mockups (Desktop)
  if (!isTouchDevice && !prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const x = px - 0.5;
        const y = py - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-4px)`;
        card.style.setProperty(
          '--tile-glare',
          `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(56, 189, 248, 0.2), transparent 62%)`
        );
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });

    document.querySelectorAll('.universe-screen').forEach((stage) => {
      const shell = stage.querySelector('.screen-shell');
      if (!shell) return;
      stage.addEventListener('pointermove', (e) => {
        const rect = stage.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        shell.style.transform = `perspective(1200px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
      });
      stage.addEventListener('pointerleave', () => {
        shell.style.transform = '';
      });
    });
  }

  // 8. Project Details Modal
  const projectModal = document.getElementById('project-modal');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalGithubLink = document.getElementById('modal-github-link');
  const modalClose = document.getElementById('modal-close');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  const projectData = {
    attendance: {
      category: 'Mini Hackathon Idea',
      title: 'Smart Attendance Tracker',
      github: 'https://github.com/archana-tech07',
      html: `
        <p><strong>Smart Attendance Tracker</strong> is a mini hackathon project idea designed to reduce manual attendance work, discourage proxy entries, and improve accuracy.</p>
        <h4>What It Solves</h4>
        <ul>
          <li>Saves classroom time lost to calling out long roll lists.</li>
          <li>Adds simple checks to discourage marking attendance for absent friends.</li>
          <li>Pitched during the SXCCE college mini hackathon.</li>
        </ul>
        <h4>Planned Tools</h4>
        <p><span class="badge-pill">Concept Design</span><span class="badge-pill">Java / C Logic</span><span class="badge-pill">Web UI</span></p>
      `
    }
  };

  let lastFocus = null;

  function openModal(id) {
    const data = projectData[id];
    if (!data || !projectModal) return;
    lastFocus = document.activeElement;
    if (modalCategory) modalCategory.textContent = data.category;
    if (modalTitle) modalTitle.textContent = data.title;
    if (modalBody) modalBody.innerHTML = data.html;
    if (modalGithubLink) modalGithubLink.href = data.github;
    projectModal.classList.add('open');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!projectModal) return;
    projectModal.classList.remove('open');
    projectModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
      lastFocus = null;
    }
  }

  document.querySelectorAll('.project-modal-trigger').forEach((btn) => {
    btn.addEventListener('click', (e) => openModal(e.currentTarget.getAttribute('data-project')));
  });
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (mobileDrawer && mobileDrawer.classList.contains('open')) closeDrawer();
      if (projectModal && projectModal.classList.contains('open')) closeModal();
    }
  });

  // 9. Safe Toast Helper
  const toast = document.getElementById('toast-notification');
  let toastTimer;

  function showToast(msg, icon = 'fa-circle-check') {
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.replaceChildren();
    const i = document.createElement('i');
    i.className = `fa-solid ${icon}`;
    i.setAttribute('aria-hidden', 'true');
    const s = document.createElement('span');
    s.textContent = msg;
    toast.append(i, s);
    toast.classList.add('show');
    toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
  }

  // 10. Contact Form Validation
  const contactForm = document.getElementById('contact-form');
  const successToast = document.getElementById('form-success-toast');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const messageInput = document.getElementById('message');

      function check(el, ok) {
        if (!el) return;
        el.closest('.form-group').classList.toggle('has-error', !ok);
        el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      }

      const okName = Boolean(nameInput && nameInput.value.trim());
      const okEmail = Boolean(emailInput && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim()));
      const okMsg = Boolean(messageInput && messageInput.value.trim());

      check(nameInput, okName);
      check(emailInput, okEmail);
      check(messageInput, okMsg);

      if (okName && okEmail && okMsg) {
        const btn = document.getElementById('form-submit-btn');
        const prev = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Checking...';

        setTimeout(() => {
          btn.disabled = false;
          btn.innerHTML = prev;
          if (successToast) successToast.style.display = 'flex';
          showToast('Message checked! (Demo mode — connect a mail service to send)', 'fa-circle-check');
          contactForm.reset();
          [nameInput, emailInput, messageInput].forEach((el) => el && el.removeAttribute('aria-invalid'));
          setTimeout(() => {
            if (successToast) successToast.style.display = 'none';
          }, 6000);
        }, 420);
      }
    });

    ['name', 'email', 'message'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => {
          el.closest('.form-group').classList.remove('has-error');
          el.setAttribute('aria-invalid', 'false');
        });
      }
    });
  }

  // 11. Resume Download Toast
  document.querySelectorAll('.resume-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast("Downloading A. Archana's Resume (PDF)...", 'fa-file-arrow-down');
    });
  });
});
