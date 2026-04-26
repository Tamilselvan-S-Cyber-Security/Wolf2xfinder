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
        setTimeout(() => { btn.innerText = old; }, 900);
      } catch (e) {
      }
    });
  });
}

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

function initMobileMenu() {
  const header = document.querySelector('.header-inner');
  if (!header) return;

  const isTouch = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;

  const menuBtn = document.createElement('button');
  menuBtn.className = 'mobile-menu-btn';
  menuBtn.innerHTML = '☰';
  menuBtn.setAttribute('aria-label', 'Toggle navigation menu');
  menuBtn.setAttribute('aria-expanded', 'false');

  const nav = header.querySelector('.nav');
  if (!nav) return;

  nav.classList.add('nav-mobile');
  header.insertBefore(menuBtn, nav);

  function toggleMenu() {
    const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', !expanded);
    nav.classList.toggle('nav-open');
    menuBtn.innerHTML = expanded ? '☰' : '✕';
  }

  menuBtn.addEventListener('click', toggleMenu);

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (nav.classList.contains('nav-open')) {
        toggleMenu();
      }
    });
  });

  if (isTouch) {
    document.addEventListener('touchstart', (e) => {
      if (!header.contains(e.target) && nav.classList.contains('nav-open')) {
        toggleMenu();
      }
    }, { passive: true });
  }
}

function initScrollHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  let lastScrollY = window.scrollY;
  let ticking = false;

  function updateHeader() {
    const currentScrollY = window.scrollY;
    const scrollDelta = currentScrollY - lastScrollY;

    if (scrollDelta > 10 && currentScrollY > 100) {
      header.classList.add('header-hidden');
    } else if (scrollDelta < -5) {
      header.classList.remove('header-hidden');
    }

    lastScrollY = currentScrollY;
    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
}

initCopyButtons();
initSmoothAnchors();
initHeroTilt();
initMobileMenu();
initScrollHeader();
