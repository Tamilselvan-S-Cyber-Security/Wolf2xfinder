/* =====================================================================
   Wolf2XFinder - Modern UI scripts
   ===================================================================== */

/* ---------- Utility: clipboard ---------- */
function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text);
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  return Promise.resolve();
}

/* ---------- Toast notifications ---------- */
function ensureToastHost() {
  let host = document.getElementById('w2x-toast-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'w2x-toast-host';
    host.className = 'toast-host';
    document.body.appendChild(host);
  }
  return host;
}
function showToast(message, type = 'success', timeout = 1800) {
  const host = ensureToastHost();
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.innerHTML = `<span class="toast-icon"></span><span class="toast-msg">${message}</span>`;
  host.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 300);
  }, timeout);
}

/* ---------- Copy buttons ---------- */
function initCopyButtons() {
  document.querySelectorAll('[data-copy-target]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-copy-target');
      const el = document.getElementById(id);
      if (!el) return;
      const text = el.innerText || '';
      try {
        await copyToClipboard(text.trim());
        const old = btn.innerText;
        btn.innerText = 'Copied';
        btn.classList.add('copy-success');
        showToast('Copied to clipboard', 'success');
        setTimeout(() => {
          btn.innerText = old;
          btn.classList.remove('copy-success');
        }, 1100);
      } catch (e) {
        showToast('Copy failed', 'error');
      }
    });
  });
}

/* ---------- Smooth anchors ---------- */
function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href.length < 2) return;
      const el = document.querySelector(href);
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.pushState(null, '', href);
    });
  });
}

/* ---------- Hero panel tilt (desktop only) ---------- */
function initHeroTilt() {
  const panel = document.querySelector('.panel');
  if (!panel) return;
  const mediaReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const isTouch = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;
  if (isTouch || (mediaReduce && mediaReduce.matches)) return;

  function onMove(e) {
    const r = panel.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const rx = (py - 0.5) * -6;
    const ry = (px - 0.5) * 8;
    panel.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  }
  function onLeave() {
    panel.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg)';
  }
  panel.addEventListener('mousemove', onMove, { passive: true });
  panel.addEventListener('mouseleave', onLeave);
}

/* ---------- Mobile menu ---------- */
function initMobileMenu() {
  const header = document.querySelector('.header-inner');
  if (!header) return;
  const isTouch = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;

  const menuBtn = document.createElement('button');
  menuBtn.className = 'mobile-menu-btn';
  menuBtn.innerHTML = '<i class="fas fa-bars"></i>';
  menuBtn.setAttribute('aria-label', 'Toggle navigation menu');
  menuBtn.setAttribute('aria-expanded', 'false');

  const nav = header.querySelector('.nav');
  if (!nav) return;
  nav.classList.add('nav-mobile');
  header.appendChild(menuBtn);

  function toggleMenu() {
    const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', !expanded);
    nav.classList.toggle('nav-open');
    menuBtn.innerHTML = expanded ? '<i class="fas fa-bars"></i>' : '<i class="fas fa-times"></i>';
  }

  menuBtn.addEventListener('click', toggleMenu);

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (nav.classList.contains('nav-open')) toggleMenu();
    });
  });

  if (isTouch) {
    document.addEventListener('touchstart', (e) => {
      if (!header.contains(e.target) && nav.classList.contains('nav-open')) toggleMenu();
    }, { passive: true });
  }
}

/* ---------- Scroll-aware header ---------- */
function initScrollHeader() {
  const header = document.querySelector('.header');
  if (!header) return;
  let lastScrollY = window.scrollY;
  let ticking = false;

  function updateHeader() {
    const currentScrollY = window.scrollY;
    const scrollDelta = currentScrollY - lastScrollY;
    if (currentScrollY > 30) header.classList.add('header-scrolled');
    else header.classList.remove('header-scrolled');

    if (scrollDelta > 10 && currentScrollY > 200) header.classList.add('header-hidden');
    else if (scrollDelta < -5) header.classList.remove('header-hidden');

    lastScrollY = currentScrollY;
    ticking = false;
  }
  function onScroll() {
    if (!ticking) { window.requestAnimationFrame(updateHeader); ticking = true; }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  updateHeader();
}

/* ---------- Scroll progress bar ---------- */
function initScrollProgress() {
  let bar = document.getElementById('w2x-scroll-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'w2x-scroll-progress';
    bar.className = 'scroll-progress';
    bar.innerHTML = '<div class="scroll-progress-fill"></div>';
    document.body.prepend(bar);
  }
  const fill = bar.querySelector('.scroll-progress-fill');
  function update() {
    const h = document.documentElement;
    const scrolled = h.scrollTop;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (scrolled / max) * 100 : 0;
    fill.style.width = pct + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* ---------- Force dark mode (light mode removed) ---------- */
function initThemeToggle() {
  const root = document.documentElement;
  root.setAttribute('data-theme', 'dark');
  try { localStorage.setItem('w2x-theme', 'dark'); } catch (e) {}
  const existing = document.getElementById('w2x-theme-toggle');
  if (existing) existing.remove();
}

/* ---------- Back-to-top button ---------- */
function initBackToTop() {
  let btn = document.getElementById('w2x-back-top');
  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'w2x-back-top';
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    document.body.appendChild(btn);
  }
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  function toggle() {
    if (window.scrollY > 400) btn.classList.add('show');
    else btn.classList.remove('show');
  }
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
}

/* ---------- Reveal-on-scroll animations ---------- */
function initReveal() {
  const targets = document.querySelectorAll('.card, .step, .qa, .kv, .badge, .panel, .stat, .scan-type-card, .format-card, .step-card, .requirement-item, .os-item, .payload-category, .template-card, .example-card, .report-section, .timeline-item');
  if (!('IntersectionObserver' in window)) {
    targets.forEach(t => t.classList.add('revealed'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.setProperty('--reveal-delay', `${Math.min(i % 6, 5) * 60}ms`);
    io.observe(el);
  });
}

/* ---------- Animated stats counters ---------- */
function initStatCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  const animate = (el) => {
    const target = parseFloat(el.getAttribute('data-count')) || 0;
    const decimals = (el.getAttribute('data-count-decimals') || '0') | 0;
    const suffix = el.getAttribute('data-count-suffix') || '';
    const duration = 1400;
    const start = performance.now();
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = (target * eased).toFixed(decimals);
      el.textContent = v + suffix;
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  };
  if (!('IntersectionObserver' in window)) { counters.forEach(animate); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); }
    });
  }, { threshold: 0.4 });
  counters.forEach(c => io.observe(c));
}

/* ---------- Typed terminal animation ---------- */
function initTypedTerminal() {
  const target = document.querySelector('[data-typed]');
  if (!target) return;
  const lines = (target.getAttribute('data-typed') || '').split('||');
  const speed = parseInt(target.getAttribute('data-typed-speed') || '14', 10);
  let li = 0, ci = 0;
  const cursor = '<span class="term-cursor">▌</span>';
  function tick() {
    if (li >= lines.length) {
      target.innerHTML = lines.join('\n') + cursor;
      return;
    }
    const cur = lines.slice(0, li).join('\n') + (li > 0 ? '\n' : '') + lines[li].slice(0, ci);
    target.innerHTML = cur + cursor;
    ci++;
    if (ci > lines[li].length) { li++; ci = 0; setTimeout(tick, 220); }
    else setTimeout(tick, speed);
  }
  const io = ('IntersectionObserver' in window)
    ? new IntersectionObserver((es) => {
        es.forEach(e => { if (e.isIntersecting) { tick(); io.disconnect(); } });
      }, { threshold: 0.3 })
    : null;
  if (io) io.observe(target); else tick();
}

/* ---------- Quick search (filter cards / commands) ---------- */
function initSearch() {
  const input = document.getElementById('w2x-search');
  if (!input) return;
  const cards = Array.from(document.querySelectorAll('main .card'));
  const empty = document.getElementById('w2x-search-empty');

  function applyFilter(q) {
    q = q.trim().toLowerCase();
    let shown = 0;
    cards.forEach(card => {
      if (!q) {
        card.classList.remove('search-hidden', 'search-match');
        shown++;
        return;
      }
      const text = card.innerText.toLowerCase();
      if (text.indexOf(q) !== -1) {
        card.classList.remove('search-hidden');
        card.classList.add('search-match');
        shown++;
      } else {
        card.classList.add('search-hidden');
        card.classList.remove('search-match');
      }
    });
    if (empty) empty.style.display = (q && shown === 0) ? 'block' : 'none';
  }

  input.addEventListener('input', (e) => applyFilter(e.target.value));

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      input.focus();
      input.select();
    }
    if (e.key === 'Escape' && document.activeElement === input) {
      input.value = '';
      applyFilter('');
      input.blur();
    }
  });
}

/* ---------- Particle / cursor halo (subtle, performance-friendly) ---------- */
function initCursorHalo() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('ontouchstart' in window) return;
  const halo = document.createElement('div');
  halo.className = 'cursor-halo';
  document.body.appendChild(halo);
  let x = -100, y = -100, tx = -100, ty = -100;
  document.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });
  function loop() {
    x += (tx - x) * 0.18;
    y += (ty - y) * 0.18;
    halo.style.transform = `translate(${x}px, ${y}px)`;
    requestAnimationFrame(loop);
  }
  loop();
}

/* ---------- Active nav highlight ---------- */
function initActiveNav() {
  const file = (location.pathname.split('/').pop() || 'main.html').toLowerCase();
  document.querySelectorAll('.nav a').forEach(a => {
    const href = (a.getAttribute('href') || '').toLowerCase();
    if (!href || href.startsWith('#')) return;
    const base = href.split('#')[0];
    if (base === file || (file === '' && base === 'main.html')) {
      a.classList.add('active');
    }
  });
}

/* ---------- Init all ---------- */
function bootW2X() {
  initThemeToggle();
  initScrollProgress();
  initCopyButtons();
  initSmoothAnchors();
  initHeroTilt();
  initMobileMenu();
  initScrollHeader();
  initBackToTop();
  initReveal();
  initStatCounters();
  initTypedTerminal();
  initSearch();
  initCursorHalo();
  initActiveNav();
  ensureToastHost();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootW2X);
} else {
  bootW2X();
}
