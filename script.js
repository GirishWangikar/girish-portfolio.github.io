/* ══════════════════════════════════════════════════════════════
   PORTFOLIO — Girish Wangikar
   All interactive features, animations, and effects
   ══════════════════════════════════════════════════════════════ */

(function() {
  'use strict';

  /* ── LOADER ── */
  const loader = document.getElementById('loader');
  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => loader.classList.add('hidden'), 1400);
    });
    /* Fallback: hide loader after 4s even if load event is slow */
    setTimeout(() => loader.classList.add('hidden'), 4000);
  }

  /* ── PROGRESS BAR ── */
  const bar = document.getElementById('progress-bar');
  if (bar) {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (scrollTop / docHeight * 100) + '%';
    }, { passive: true });
  }

  /* ── NAV GLASS EFFECT ── */
  const navEl = document.getElementById('nav');
  if (navEl) {
    window.addEventListener('scroll', () => {
      navEl.classList.toggle('scrolled', window.scrollY > 30);
    }, { passive: true });
  }

  /* ── ACTIVE NAV LINK ── */
  const navLinks = document.querySelectorAll('.nav-links a[data-section]');
  const navIndicatorDot = document.querySelector('.nav-indicator-dot');
  if (navLinks.length) {
    const sections = document.querySelectorAll('section[id]:not(#hero)');
    const sectionNavLinks = Array.from(document.querySelectorAll('.nav-links a[data-section]'));
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(a => a.classList.remove('active'));
          const activeLink = document.querySelector(`.nav-links a[data-section="${entry.target.id}"]`);
          if (activeLink) {
            activeLink.classList.add('active');
            if (navIndicatorDot) {
              const idx = sectionNavLinks.indexOf(activeLink);
              const total = sectionNavLinks.length;
              if (idx >= 0 && total > 1) {
                const pct = (idx / (total - 1)) * 100;
                navIndicatorDot.style.top = pct + '%';
              }
            }
          }
        }
      });
    }, { rootMargin: '-38% 0px -55% 0px' });
    sections.forEach(s => navObserver.observe(s));
  }

  /* ── HAMBURGER MENU ── */
  const ham = document.getElementById('hamburger');
  const mob = document.getElementById('mobileMenu');
  if (ham && mob) {
    ham.addEventListener('click', () => {
      ham.classList.toggle('open');
      mob.classList.toggle('open');
    });
    window.closeMobile = function() {
      ham.classList.remove('open');
      mob.classList.remove('open');
    };
  }

  /* ════════════════════════════════════════════════════════════
     GSAP HERO ENTRANCE — ScrollTrigger-based, replays on re-entry
     ════════════════════════════════════════════════════════════ */
  function initHeroEntrance() {
    /* Graceful fallback if GSAP CDN failed */
    if (typeof gsap === 'undefined') {
      document.querySelectorAll('.hero-tag, .hero-word, .hero-role, .hero-desc, .hero-actions, .hero-social, .hero-stats, .hero-card-wrap')
        .forEach(el => { el.style.opacity = '1'; });
      initTyped();
      return;
    }

    /* Reduced motion — set visible immediately, no animation */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set('.hero-tag, .hero-word, .hero-role, .hero-desc, .hero-card-wrap, .hero-actions .magnetic-btn, .hero-social-link, .hero-stats', {
        opacity: 1, x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0
      });
      initTyped();
      return;
    }

    /* ── Query targets ── */
    const tag     = document.querySelector('.hero-tag');
    const words   = document.querySelectorAll('.hero-word');
    const role    = document.querySelector('.hero-role');
    const desc    = document.querySelector('.hero-desc');
    const ctas    = document.querySelectorAll('.hero-actions .magnetic-btn');
    const socials = document.querySelectorAll('.hero-social-link');
    const stats   = document.querySelector('.hero-stats');
    const card    = document.querySelector('.hero-card-wrap');

    if (!tag || !words.length) return;

    /* ── Set initial hidden states ── */
    function setHeroHidden() {
      gsap.set(tag,     { opacity: 0, y: -24, rotateX: 10 });
      gsap.set(words,   { opacity: 0, y: 52, rotateZ: -5, scale: 0.92 });
      gsap.set(role,    { opacity: 0, y: 16 });
      gsap.set(desc,    { opacity: 0, y: 24 });
      gsap.set(ctas,    { opacity: 0, y: 32, scale: 0.90 });
      gsap.set(socials, { opacity: 0, y: 18, rotateZ: -5 });
      gsap.set(stats,   { opacity: 0, y: 16 });
      if (card) gsap.set(card, { opacity: 0, x: 80, rotateY: -15, scale: 0.92 });
    }

    setHeroHidden();

    let typedStarted = false;

    /* ── Build timeline with ScrollTrigger so it replays on re-entry ── */
    const heroTl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: {
        trigger: '#hero',
        start: 'top 85%',
        toggleActions: 'play none none reset',
        onLeaveBack: () => {
          /* Reset typed text so it re-types on re-entry */
          typedStarted = false;
          const typedEl = document.getElementById('typed-role');
          if (typedEl) typedEl.textContent = '';
        }
      },
      onStart: () => {
        /* Clean transforms before magnetic/tilt handlers */
        ctas.forEach(btn => btn.style.removeProperty('transform'));
        if (card) card.style.removeProperty('transform');
      }
    });

    /* 1 — Hero tag */
    heroTl.to(tag, { opacity: 1, y: 0, rotateX: 0, duration: 0.4, ease: 'power2.out' }, 0);

    /* 2 — Hero name: faster, punchier word-level stagger */
    heroTl.to(words, { opacity: 1, y: 0, rotateZ: 0, scale: 1, duration: 0.55, stagger: 0.12, ease: 'power4.out' }, 0.1);

    /* 3 — Role appears, then typewriter begins (only once per visit) */
    heroTl.to(role, {
      opacity: 1, y: 0, duration: 0.35, ease: 'power2.out',
      onComplete: () => { if (!typedStarted) { typedStarted = true; initTyped(); } }
    }, 0.42);

    /* 4 — Description fades up */
    heroTl.to(desc, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0.5);

    /* 5 — CTA buttons: spring */
    heroTl.to(ctas, { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.1, ease: 'back.out(1.7)' }, 0.56);

    /* 6 — Social icons: ripple cascade */
    heroTl.to(socials, { opacity: 1, y: 0, rotateZ: 0, duration: 0.38, stagger: 0.05, ease: 'power2.out' }, 0.65);

    /* 7 — Stats */
    heroTl.to(stats, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 0.7);

    /* 8 — Code card: 3D slide-in */
    if (card) {
      heroTl.to(card, {
        opacity: 1, x: 0, rotateY: 0, scale: 1,
        duration: 0.9, ease: 'power3.out',
        transformPerspective: 1200
      }, 0.12);
    }
  }

  /* ════════════════════════════════════════════════════════════
     COUNTER ANIMATION — stats count up on scroll into view
     ════════════════════════════════════════════════════════════ */
  function initCounters() {
    const statNums = document.querySelectorAll('.stat-num');
    if (!statNums.length) return;

    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.dataset.counted) {
          entry.target.dataset.counted = 'true';
          const fullText = entry.target.textContent;
          const numMatch = fullText.match(/(\d+)/);
          if (!numMatch) return;
          const target = parseInt(numMatch[0]);
          const suffix = fullText.replace(numMatch[0], '');
          const duration = 1200;
          const start = performance.now();

          function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            /* Ease-out cubic */
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * target);
            entry.target.textContent = current + suffix;
            if (progress < 1) requestAnimationFrame(update);
          }
          requestAnimationFrame(update);
        }
      });
    }, { threshold: 0.5 });

    statNums.forEach(el => counterObserver.observe(el));
  }
  initCounters();

  /* ════════════════════════════════════════════════════════════
     TYPED ROLE ANIMATION
     ════════════════════════════════════════════════════════════ */
  function initTyped() {
    const typedEl = document.getElementById('typed-role');
    if (!typedEl) return;

    const roles = ['Agentic AI Engineer', 'ML Platform Builder', 'Data Scientist', 'AI Systems Architect'];
    let rIdx = 0, cIdx = 0, deleting = false;

    function typeRole() {
      const cur = roles[rIdx];
      typedEl.textContent = deleting ? cur.slice(0, --cIdx) : cur.slice(0, ++cIdx);

      if (!deleting && cIdx === cur.length) {
        deleting = true;
        setTimeout(typeRole, 1900);
        return;
      }
      if (deleting && cIdx === 0) {
        deleting = false;
        rIdx = (rIdx + 1) % roles.length;
        setTimeout(typeRole, 320);
        return;
      }
      setTimeout(typeRole, deleting ? 42 : 78);
    }
    typeRole();
  }

  /* ════════════════════════════════════════════════════════════
     PROJECT CARD MOUSE GLOW
     ════════════════════════════════════════════════════════════ */
  function initCardGlow() {
    document.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
  }
  initCardGlow();

  /* ════════════════════════════════════════════════════════════
     3D TILT CARDS — perspective transform on mouse hover
     ════════════════════════════════════════════════════════════ */
  function initTiltCards() {
    const cards = document.querySelectorAll('.tilt-card');
    if (!cards.length) return;

    cards.forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const centerX = r.width / 2;
        const centerY = r.height / 2;
        const maxTilt = 8;
        const tiltX = ((y - centerY) / centerY) * maxTilt;
        const tiltY = ((x - centerX) / centerX) * -maxTilt;
        card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

        /* Shine follows cursor */
        const shine = card.querySelector('.tilt-shine');
        if (shine) {
          shine.style.background = `radial-gradient(circle at ${(x / r.width) * 100}% ${(y / r.height) * 100}%, rgba(56,189,248,.08), transparent 60%)`;
          shine.style.opacity = '1';
        }
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(800px) rotateX(0) rotateY(0)';
        const shine = card.querySelector('.tilt-shine');
        if (shine) shine.style.opacity = '0';
      });
    });
  }
  initTiltCards();

  /* ════════════════════════════════════════════════════════════
     MAGNETIC BUTTONS — buttons subtly follow cursor
     ════════════════════════════════════════════════════════════ */
  function initMagneticButtons() {
    const btns = document.querySelectorAll('.magnetic-btn');
    if (!btns.length) return;

    btns.forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        const strength = 0.25;
        btn.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }
  initMagneticButtons();

  /* ── PARALLAX removed — replaced by GSAP ScrollTrigger in section functions below ── */

  /* ── Text split removed — replaced by manual word-splitting in GSAP section functions ── */

  /* ════════════════════════════════════════════════════════════
     SMOOTH SCROLL — for anchor links
     ════════════════════════════════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ════════════════════════════════════════════════════════════
     CONTACT FORM — client-side validation + Formspree
     (GitHub Pages: submits to form[action] URL via fetch)
     ════════════════════════════════════════════════════════════ */
  function initContactForm() {
    const form = document.querySelector('.contact-form');
    if (!form) return;

    const status = document.createElement('div');
    status.className = 'form-status';
    form.appendChild(status);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name    = form.querySelector('#name')?.value.trim();
      const email   = form.querySelector('#email')?.value.trim();
      const subject = form.querySelector('#subject')?.value.trim();
      const message = form.querySelector('#message')?.value.trim();

      /* Client-side validation */
      if (!name || !email || !message) {
        status.textContent = 'Please fill in all required fields.';
        status.className = 'form-status error';
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = 'Please enter a valid email address.';
        status.className = 'form-status error';
        return;
      }

      const submitBtn   = form.querySelector('.form-submit');
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
      submitBtn.disabled  = true;

      try {
        /* Read endpoint from the form's action attribute (set in index.html) */
        const endpoint = form.getAttribute('action');
        const res = await fetch(endpoint, {
          method:  'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept':        'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            subject: subject || 'Portfolio Inquiry',
            message
          }),
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
          status.textContent = "Message sent! I'll get back to you soon.";
          status.className   = 'form-status success';
          form.reset();
        } else {
          /* Formspree surfaces errors under data.errors[].message */
          const errMsg = (data.errors && data.errors[0]?.message)
            || data.error
            || 'Failed to send message';
          throw new Error(errMsg);
        }
      } catch (err) {
        status.textContent = err.message || 'Something went wrong. Please try again.';
        status.className   = 'form-status error';
      } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled  = false;
      }
    });
  }

  /* ════════════════════════════════════════════════════════════
     GSAP SCROLLTRIGGER — section reveal animations (6 distinct patterns)
     ════════════════════════════════════════════════════════════ */

  /* ── 1. About — Split title reveal + stagger, replays on re-entry ── */
  function initAboutReveal() {
    const mm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const title = document.getElementById('about-title');
    const image = document.getElementById('about-image');
    const paras = document.querySelectorAll('#about .about-body > p');
    const facts = document.querySelector('#about .about-facts');
    const links = document.querySelector('#about .about-links');
    const cornerLines = document.querySelectorAll('.about-img-wrap .corner-line');
    if (!title) return;

    /* Reduced-motion bail */
    if (mm.matches) {
      gsap.set([title, image, [...paras], facts, links].flat(), { opacity: 1, y: 0, x: 0, scale: 1, clipPath: 'none' });
      cornerLines.forEach(el => el.classList.add('animated'));
      return;
    }

    /* ── Split title into word spans, preserving <em> tag (once only) ── */
    if (!title.dataset.split) {
      title.dataset.split = 'true';
      const html = title.innerHTML;
      title.innerHTML = '';
      const tokens = html.split(/(<em[^>]*>.*?<\/em>)/g);
      tokens.forEach(t => {
        if (t.startsWith('<em')) {
          const m = t.match(/<em[^>]*>(.*?)<\/em>/);
          if (m) {
            const em = document.createElement('em');
            em.style.cssText = 'color:var(--cyan);font-style:normal';
            m[1].split(/(\s+)/).forEach(w => {
              if (/^\s+$/.test(w)) { em.appendChild(document.createTextNode(w)); }
              else { const s = document.createElement('span'); s.className = 'about-title-word'; s.textContent = w; em.appendChild(s); }
            });
            title.appendChild(em);
          }
        } else {
          t.split(/(\s+)/).forEach(w => {
            if (/^\s+$/.test(w)) { title.appendChild(document.createTextNode(w)); }
            else { const s = document.createElement('span'); s.className = 'about-title-word'; s.textContent = w; title.appendChild(s); }
          });
        }
      });
    }

    const words = document.querySelectorAll('.about-title-word');

    /* Helper: reset all elements to hidden start state */
    function resetToHidden() {
      gsap.set(words, { opacity: 0, y: 24, rotateX: 12, transformOrigin: '50% 0%' });
      gsap.set(image, { opacity: 0, x: -60, clipPath: 'inset(0 100% 0 0)' });
      gsap.set([...paras, facts, links], { opacity: 0, y: 20 });
      cornerLines.forEach(el => el.classList.remove('animated'));
    }

    resetToHidden();

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#about',
        start: 'top 80%',
        toggleActions: 'play none none reset',
        onLeaveBack: () => resetToHidden()
      }
    });
    tl.to(words, { opacity: 1, y: 0, rotateX: 0, duration: 0.7, stagger: 0.05, ease: 'power3.out' })
      .to(image, { opacity: 1, x: 0, clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power3.out',
        onStart: () => { cornerLines.forEach(el => el.classList.add('animated')); }
      }, '-=0.3')
      .to(paras, { opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: 'power2.out' }, '-=0.4')
      .to(facts, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' })
      .to(links, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.1');
  }

  /* ── 2. Skills — Progressive grid activation (row-by-row wave) ── */
  function initSkillsReveal() {
    const mm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cards = gsap.utils.toArray('.skill-category');
    if (!cards.length) return;

    if (mm.matches) { gsap.set(cards, { opacity: 1, y: 0, scale: 1 }); return; }

    const row1 = cards.slice(0, 3);
    const row2 = cards.slice(3, 6);

    function resetCards() { gsap.set(cards, { opacity: 0, y: 40, scale: 0.95 }); }
    resetCards();

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#skills', start: 'top 78%',
        toggleActions: 'play none none reset',
        onLeaveBack: resetCards
      }
    });
    tl.to(row1, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.12, ease: 'power2.out' })
      .to(row2, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.12, ease: 'power2.out' }, 0.3);
  }

  /* ── 3. Projects — Alternating left/right stagger ── */
  function initProjectsReveal() {
    const mm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cards = gsap.utils.toArray('.project-card');
    if (!cards.length) return;

    if (mm.matches) { gsap.set(cards, { opacity: 1, x: 0, scale: 1 }); return; }

    function resetCards() {
      cards.forEach((card, i) => {
        gsap.set(card, { opacity: 0, x: i % 2 === 0 ? -40 : 40, scale: 0.95 });
      });
    }
    resetCards();

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#projects', start: 'top 78%',
        toggleActions: 'play none none reset',
        onLeaveBack: resetCards
      }
    });
    tl.to(cards, { opacity: 1, x: 0, scale: 1, duration: 0.55, stagger: 0.15, ease: 'power3.out' });
  }

  /* ── 4. Certifications — Sequential timeline slide-in ── */
  function initCertsReveal() {
    const mm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const items = gsap.utils.toArray('.cert-showcase-item');
    if (!items.length) return;

    if (mm.matches) { gsap.set(items, { opacity: 1, x: 0, scale: 1 }); return; }

    function resetItems() { gsap.set(items, { opacity: 0, x: -50, scale: 0.97 }); }
    resetItems();

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#certifications', start: 'top 80%',
        toggleActions: 'play none none reset',
        onLeaveBack: resetItems
      }
    });
    tl.to(items, { opacity: 1, x: 0, scale: 1, duration: 0.5, stagger: 0.12, ease: 'power2.out' });
  }

  /* ── 5. Writing — Reveal animation (replays on re-entry) ── */
  function initWritingReveal() {
    const mm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const left = document.querySelector('.writing-content');
    const right = document.querySelector('.writing-visual');
    if (!left || !right) return;

    if (mm.matches) { gsap.set([left, right], { opacity: 1, y: 0 }); return; }

    function resetWriting() {
      gsap.set(left,  { opacity: 0, x: -40 });
      gsap.set(right, { opacity: 0, x:  40 });
    }
    resetWriting();

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#writing', start: 'top 80%',
        toggleActions: 'play none none reset',
        onLeaveBack: resetWriting
      }
    });
    tl.to(left,  { opacity: 1, x: 0, duration: 0.6, ease: 'power2.out' })
      .to(right, { opacity: 1, x: 0, duration: 0.6, ease: 'power2.out' }, '-=0.4');
  }

  /* ── 6. Contact — Sequential fade + slide ── */
  function initContactReveal() {
    const mm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const eyebrow = document.querySelector('#contact .section-eyebrow');
    const title = document.querySelector('#contact .section-title');
    const sub = document.querySelector('#contact .section-sub');
    const info = document.querySelector('#contact .contact-info');
    const form = document.querySelector('#contact .contact-form');
    if (!eyebrow) return;

    if (mm.matches) { gsap.set([eyebrow, title, sub, info, form], { opacity: 1, y: 0, x: 0 }); return; }

    function resetContact() {
      gsap.set(eyebrow, { opacity: 0, y: -10 });
      gsap.set(title,   { opacity: 0, y: 24 });
      gsap.set(sub,     { opacity: 0, y: 20 });
      gsap.set(info,    { opacity: 0, x: -30 });
      gsap.set(form,    { opacity: 0, x: 30 });
    }
    resetContact();

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#contact', start: 'top 80%',
        toggleActions: 'play none none reset',
        onLeaveBack: resetContact
      }
    });
    tl.to(eyebrow, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' })
      .to(title, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' })
      .to(sub, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' })
      .to(info, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' }, '-=0.1')
      .to(form, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' }, '-=0.3');
  }

  /* ── Register all section reveals ── */
  gsap.registerPlugin(ScrollTrigger);
  initHeroEntrance();

  /* CHANGE 2 — Animate hero card top line 300ms after load */
  setTimeout(() => {
    const heroCard = document.querySelector('.hero-card');
    if (heroCard) heroCard.classList.add('card-line-animated');
  }, 300);

  /* CHANGE 3 — 3D parallax depth on scroll for hero */
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.to('.hero-name', {
      yPercent: -15,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
    gsap.to('.hero-card-wrap', {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  initAboutReveal();
  initSkillsReveal();
  initProjectsReveal();
  initCertsReveal();
  initWritingReveal();
  initContactReveal();
  ScrollTrigger.refresh();

  /* CHANGE 18 — Live Medium article feed */
  function initMediumFeed() {
    const feed = document.getElementById('mediumFeed');
    if (!feed) return;

    const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

    function formatDate(dateStr) {
      const d = new Date(dateStr);
      return MONTHS[d.getMonth()] + ' ' + d.getFullYear();
    }

    function estimateReadTime(content) {
      const words = content ? content.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length : 200;
      return Math.max(1, Math.ceil(words / 200));
    }

    function truncate(str, max) {
      if (!str) return '';
      return str.length > max ? str.slice(0, max).trimEnd() + '…' : str;
    }

    function buildCard(item) {
      const title = truncate(item.title || 'Untitled', 60);
      const date = formatDate(item.pubDate || item.published || '');
      const mins = estimateReadTime(item.content || item.description || '');
      const thumb = item.thumbnail || item.enclosure?.link || '';
      const link = item.link || item.guid || '#';

      const thumbHtml = thumb
        ? `<img class="mf-thumb" src="${thumb}" alt="" loading="lazy" onerror="this.parentNode.replaceChild(Object.assign(document.createElement('div'),{className:'mf-thumb-placeholder'}),this)">`
        : `<div class="mf-thumb-placeholder"><i class="fab fa-medium"></i></div>`;

      return `<a class="mf-card" href="${link}" target="_blank" rel="noopener noreferrer">
        ${thumbHtml}
        <div>
          <div class="mf-title">${title}</div>
          <div class="mf-meta">${date} &nbsp;·&nbsp; ${mins} min read</div>
        </div>
      </a>`;
    }

    fetch('https://api.rss2json.com/v1/api.json?rss_url=https://medium.com/feed/@girishwangikar&count=3')
      .then(r => r.json())
      .then(data => {
        const items = (data.items || []).slice(0, 3);
        if (!items.length) throw new Error('No articles');
        feed.innerHTML = items.map(buildCard).join('');
      })
      .catch(() => {
        feed.innerHTML = `<a class="mf-card" href="https://medium.com/@girishwangikar" target="_blank" rel="noopener noreferrer">
          <div class="mf-thumb-placeholder"><i class="fab fa-medium"></i></div>
          <div>
            <div class="mf-title">Read my articles on Medium</div>
            <div class="mf-meta">@girishwangikar</div>
          </div>
        </a>`;
      });
  }
  initMediumFeed();

  /* CHANGE 27 — Scroll to top button */
  (function() {
    const btn = document.getElementById('scrollTop');
    if (!btn) return;
    const threshold = window.innerHeight * 0.8;
    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > threshold);
    }, { passive: true });
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  })();

  /* ════════════════════════════════════════════════════════════
     STARFIELD — canvas-based, two layers
     ════════════════════════════════════════════════════════════ */
  function initStarfield() {
    const canvas = document.getElementById('starfield');
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    let W, H, stars, particles, rafId;

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }

    function rand(min, max) { return Math.random() * (max - min) + min; }

    function initStars() {
      /* Static twinkle stars */
      stars = Array.from({ length: 160 }, () => ({
        x:     rand(0, W),
        y:     rand(0, H),
        r:     rand(0.4, 1.3),
        alpha: rand(0.08, 0.3),
        speed: rand(0.0003, 0.0014),
        phase: rand(0, Math.PI * 2),
      }));

      /* Drifting cyan particles */
      particles = Array.from({ length: 16 }, () => ({
        x:     rand(0, W),
        y:     rand(0, H),
        r:     rand(1, 2.4),
        alpha: rand(0.04, 0.14),
        vx:    rand(-0.1, 0.1),
        vy:    rand(-0.06, 0.06),
        phase: rand(0, Math.PI * 2),
      }));
    }

    function draw(ts) {
      ctx.clearRect(0, 0, W, H);

      /* Stars */
      for (const s of stars) {
        const a = s.alpha * (0.5 + 0.5 * Math.sin(ts * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180,220,255,${a})`;
        ctx.fill();
      }

      /* Particles */
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -4) p.x = W + 4;
        if (p.x > W + 4) p.x = -4;
        if (p.y < -4) p.y = H + 4;
        if (p.y > H + 4) p.y = -4;

        const a = p.alpha * (0.6 + 0.4 * Math.sin(ts * 0.0004 + p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56,189,248,${a})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    resize();
    initStars();
    rafId = requestAnimationFrame(draw);

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        cancelAnimationFrame(rafId);
        resize();
        initStars();
        rafId = requestAnimationFrame(draw);
      }, 200);
    });
  }
  initStarfield();

})();