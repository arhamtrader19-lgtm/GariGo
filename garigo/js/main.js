/**
 * GARIGO — Global JavaScript
 * Cursor, Scroll, Animations, Counters, Mobile Menu, Theme, FAQ
 */

import { initHyperspeed, initHeroCarScene } from './hyperspeed.js';

// ─── GSAP & ScrollTrigger ─────────────────────────────────
const GSAP_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js';
const ST_CDN   = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js';

// ─── DOM Ready ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initNavbar();
  initMobileMenu();
  initTheme();
  initScrollReveal();
  initCounters();
  initFAQ();
  initParticles();
  initPageTransition();

  // Only on home page
  if (document.getElementById('hyperspeed-canvas')) {
    initHyperspeed('hyperspeed-canvas');
  }
  if (document.getElementById('hero-car-canvas')) {
    initHeroCarScene('hero-car-canvas');
  }
  if (document.getElementById('bar-chart-demo')) {
    animateBarChart();
  }
});

// ─── Custom Cursor ─────────────────────────────────────────
function initCursor() {
  const dot  = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;
  let raf;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0';
    ring.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    dot.style.opacity  = '1';
    ring.style.opacity = '0.6';
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    raf = requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover detection
  document.querySelectorAll('a, button, [data-cursor], .nav-link, .feature-card, .glass-card, .btn').forEach(el => {
    el.addEventListener('mouseenter', () => {
      ring.classList.add('hovering');
      dot.style.width  = '4px';
      dot.style.height = '4px';
    });
    el.addEventListener('mouseleave', () => {
      ring.classList.remove('hovering');
      dot.style.width  = '8px';
      dot.style.height = '8px';
    });
  });
}

// ─── Navbar Scroll ────────────────────────────────────────
function initNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  let lastY = 0;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    // Hide on scroll down, show on scroll up
    if (y > lastY + 5 && y > 200) {
      nav.style.transform = 'translateY(-100%)';
    } else if (y < lastY - 5) {
      nav.style.transform = 'translateY(0)';
    }
    lastY = y;
  });
}

// ─── Mobile Menu ─────────────────────────────────────────
function initMobileMenu() {
  const toggle = document.getElementById('nav-hamburger');
  const menu   = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = toggle.classList.toggle('open');
    menu.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on link click
  menu.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('open');
      menu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// ─── Theme Toggle ─────────────────────────────────────────
function initTheme() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const html = document.documentElement;
  const saved = localStorage.getItem('garigo-theme') || 'dark';
  html.setAttribute('data-theme', saved);
  updateThemeIcon(btn, saved);

  btn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('garigo-theme', next);
    updateThemeIcon(btn, next);
  });
}

function updateThemeIcon(btn, theme) {
  btn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
  btn.title     = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
}

// ─── Scroll Reveal ────────────────────────────────────────
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  els.forEach(el => observer.observe(el));
}

// ─── Animated Counters ────────────────────────────────────
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

function animateCounter(el) {
  const target   = parseInt(el.getAttribute('data-count'));
  const suffix   = el.getAttribute('data-suffix') || '';
  const prefix   = el.getAttribute('data-prefix') || '';
  const duration = 2000;
  const start    = Date.now();
  const ease     = t => t < 0.5 ? 4*t*t*t : (t-1)*(2*t-2)*(2*t-2)+1;

  function update() {
    const elapsed  = Date.now() - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = ease(progress);
    const current  = Math.round(eased * target);
    el.textContent = prefix + formatNum(current) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  update();
}

function formatNum(n) {
  if (n >= 1000) return (n / 1000).toFixed(0) + 'K';
  return n.toString();
}

// ─── FAQ Accordion ────────────────────────────────────────
function initFAQ() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item   = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      // Close all
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

// ─── Particles ────────────────────────────────────────────
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = Array.from({length: 60}, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2 + 0.5,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    alpha: Math.random() * 0.5 + 0.1
  }));

  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 38, 38, ${p.alpha})`;
      ctx.fill();
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    });
    requestAnimationFrame(drawParticles);
  }
  drawParticles();

  window.addEventListener('resize', () => {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  });
}

// ─── Page Transition ──────────────────────────────────────
function initPageTransition() {
  const overlay = document.querySelector('.page-transition-overlay');
  if (!overlay) return;

  // Animate in on load
  overlay.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
  overlay.style.transformOrigin = 'right';
  overlay.style.transform = 'scaleX(1)';
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      overlay.style.transform = 'scaleX(0)';
    });
  });

  // Animate out on link click
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto') || href.startsWith('tel')) return;
    if (link.target === '_blank') return;

    link.addEventListener('click', e => {
      e.preventDefault();
      overlay.style.transformOrigin = 'left';
      overlay.style.transform = 'scaleX(1)';
      setTimeout(() => { window.location.href = href; }, 500);
    });
  });
}

// ─── Bar Chart Animation ──────────────────────────────────
function animateBarChart() {
  const bars = document.querySelectorAll('.bar[data-height]');
  bars.forEach((bar, i) => {
    setTimeout(() => {
      bar.style.height = bar.getAttribute('data-height') + '%';
    }, i * 100);
  });
}

// ─── Toast Notification ───────────────────────────────────
window.showToast = function(msg, icon = '🚗') {
  const container = document.querySelector('.toast-container') || (() => {
    const c = document.createElement('div');
    c.className = 'toast-container';
    document.body.appendChild(c);
    return c;
  })();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span style="font-size:1.2rem">${icon}</span><span>${msg}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toast-in 0.4s reverse';
    setTimeout(() => toast.remove(), 400);
  }, 3000);
};

// ─── Rating Stars Interactive ─────────────────────────────
document.querySelectorAll('.rating-interactive').forEach(container => {
  const stars = container.querySelectorAll('.rating-star');
  stars.forEach((star, i) => {
    star.addEventListener('click', () => {
      stars.forEach((s, j) => s.classList.toggle('filled', j <= i));
    });
    star.addEventListener('mouseenter', () => {
      stars.forEach((s, j) => s.classList.toggle('filled', j <= i));
    });
  });
  container.addEventListener('mouseleave', () => {
    const selected = parseInt(container.getAttribute('data-selected') || '-1');
    stars.forEach((s, j) => s.classList.toggle('filled', j <= selected));
  });
});

// ─── Smooth Scroll (native) ───────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ─── Booking Form Steps ───────────────────────────────────
window.goToStep = function(step) {
  document.querySelectorAll('.booking-step-panel').forEach((p, i) => {
    p.style.display = i + 1 === step ? 'block' : 'none';
  });
  document.querySelectorAll('.booking-step').forEach((s, i) => {
    s.classList.remove('active', 'done');
    if (i + 1 === step) s.classList.add('active');
    if (i + 1 < step)  s.classList.add('done');
  });
};

// ─── Number Animation on Scroll ──────────────────────────
const heroStats = document.querySelectorAll('.hero-stat-num[data-count]');
if (heroStats.length) {
  const heroObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        heroObserver.unobserve(entry.target);
      }
    });
  }, {threshold: 0.5});
  heroStats.forEach(el => heroObserver.observe(el));
}

// ─── GPS Map Animation ────────────────────────────────────
const mapDots = document.querySelectorAll('.map-dot');
if (mapDots.length) {
  mapDots.forEach((dot, i) => {
    setInterval(() => {
      const x = 20 + Math.random() * 60;
      const y = 20 + Math.random() * 60;
      dot.style.transition = 'left 2s ease, top 2s ease';
      dot.style.left = x + '%';
      dot.style.top  = y + '%';
    }, 3000 + i * 500);
  });
}

// ─── Active Nav Link ──────────────────────────────────────
const path = window.location.pathname;
document.querySelectorAll('.nav-link').forEach(link => {
  if (link.getAttribute('href') && path.includes(link.getAttribute('href'))) {
    link.classList.add('active');
  }
});
