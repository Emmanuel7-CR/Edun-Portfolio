/* ============================================================
   EDUN JEWEL — main.js
   Lightweight, performance-optimised interactions
   Removed: cursor glow rAF loop, card tilt mousemove,
            hero parallax, typed effect
   Kept:    navbar, mobile menu, scroll reveal, filters,
            FAQ, counters, case TOC, contact form, marquee
   ============================================================ */

'use strict';

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ----------------------------------------------------------
   NAVBAR — scroll + active link
---------------------------------------------------------- */
function initNavbar() {
  const navbar = $('.navbar');
  if (!navbar) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
        updateBackToTop();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  navbar.classList.toggle('scrolled', window.scrollY > 40);

  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  $$('.navbar-nav a').forEach(link => {
    if (link.getAttribute('href') === currentPath) link.classList.add('active');
  });
}

/* ----------------------------------------------------------
   MOBILE MENU
---------------------------------------------------------- */
function initMobileMenu() {
  const hamburger = $('.hamburger');
  const menu = $('.mobile-menu');
  const closeBtn = $('.mobile-menu-close');
  if (!hamburger || !menu) return;

  const open = () => {
    menu.style.display = 'flex';
    requestAnimationFrame(() => menu.classList.add('open'));
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    menu.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { if (!menu.classList.contains('open')) menu.style.display = 'none'; }, 280);
  };

  hamburger.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  $$('.mobile-menu a').forEach(a => a.addEventListener('click', close));
  menu.addEventListener('click', e => { if (e.target === menu) close(); });
}

/* ----------------------------------------------------------
   SCROLL REVEAL — simple, fast, no layout thrash
---------------------------------------------------------- */
function initScrollReveal() {
  const els = $$('.reveal');
  if (!els.length) return;

  // Immediately reveal anything already in view
  const reveal = (entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  };

  const obs = new IntersectionObserver(reveal, {
    threshold: 0.05,
    rootMargin: '0px 0px -40px 0px'
  });

  els.forEach(el => obs.observe(el));
}

/* ----------------------------------------------------------
   BACK TO TOP
---------------------------------------------------------- */
function initBackToTop() {
  const btn = $('.back-to-top');
  if (!btn) return;
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function updateBackToTop() {
  const btn = $('.back-to-top');
  if (btn) btn.classList.toggle('visible', window.scrollY > 400);
}

/* ----------------------------------------------------------
   PORTFOLIO FILTER — instant show/hide, simple fade
---------------------------------------------------------- */
function initPortfolioFilter() {
  const btns = $$('.filter-btn');
  const items = $$('.portfolio-item');
  if (!btns.length || !items.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      items.forEach(item => {
        const match = filter === 'all' || item.dataset.category === filter;
        if (match) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });
}

/* ----------------------------------------------------------
   FAQ ACCORDION
---------------------------------------------------------- */
function initFAQ() {
  $$('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-question');
    const a = item.querySelector('.faq-answer');
    if (!q || !a) return;

    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all
      $$('.faq-item').forEach(fi => {
        fi.classList.remove('open');
        const ans = fi.querySelector('.faq-answer');
        if (ans) ans.style.maxHeight = '0';
      });

      // Open clicked
      if (!isOpen) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });
}

/* ----------------------------------------------------------
   COUNTERS — fires once when visible
---------------------------------------------------------- */
function initCounters() {
  const counters = $$('.counter');
  if (!counters.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1200;
      const start = performance.now();
      const ease = t => 1 - Math.pow(1 - t, 3);

      const tick = now => {
        const p = Math.min((now - start) / duration, 1);
        el.textContent = Math.floor(ease(p) * target) + suffix;
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target + suffix;
      };

      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => obs.observe(c));
}

/* ----------------------------------------------------------
   CASE STUDY TOC
---------------------------------------------------------- */
function initCaseTOC() {
  const links = $$('.case-toc-link');
  const sections = $$('.case-content section[id]');
  if (!links.length || !sections.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
      }
    });
  }, { threshold: 0.4, rootMargin: '-80px 0px -60% 0px' });

  sections.forEach(s => obs.observe(s));

  links.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = $(link.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ----------------------------------------------------------
   CONTACT FORM — simulated submit
---------------------------------------------------------- */
function initContactForm() {
  const form = $('.contact-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('.form-submit');
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span>Sending…</span>';

    setTimeout(() => {
      btn.innerHTML = '<span>✓ Message Sent!</span>';
      btn.style.background = '#4CAF50';
      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = orig;
        btn.style.background = '';
        form.reset();
      }, 3000);
    }, 1200);
  });
}



/* ----------------------------------------------------------
   MARQUEE — CSS-driven, just handle pause on hover
---------------------------------------------------------- */
function initMarquee() {
  $$('.marquee-section').forEach(section => {
    const track = section.querySelector('.marquee-track');
    if (!track) return;
    section.addEventListener('mouseenter', () => track.style.animationPlayState = 'paused');
    section.addEventListener('mouseleave', () => track.style.animationPlayState = 'running');
  });
}

/* ----------------------------------------------------------
   DYNAMIC COPYRIGHT YEAR
---------------------------------------------------------- */
function initCopyrightYear() {
  const yearEl = $('#copyright-year');
  if (!yearEl) return;

  yearEl.textContent = new Date().getFullYear();
}

/* ----------------------------------------------------------
   INIT
---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initScrollReveal();
  initBackToTop();
  initPortfolioFilter();
  initFAQ();
  initCounters();
  initCaseTOC();
  initContactForm();
  initMarquee();
  initCopyrightYear();
});