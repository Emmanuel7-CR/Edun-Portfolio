/* ============================================================
   EDUN JEWEL — main.js
   All JavaScript functionality
   ============================================================ */

'use strict';

// ============================================================
// UTILS
// ============================================================

const $ = (selector, ctx = document) => ctx.querySelector(selector);
const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];

// ============================================================
// NAVBAR — scroll behavior & active state
// ============================================================

function initNavbar() {
  const navbar = $('.navbar');
  if (!navbar) return;

  // Scroll class
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    updateBackToTop();
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Active link highlight
  const navLinks = $$('.navbar-nav a');
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// ============================================================
// MOBILE MENU
// ============================================================

function initMobileMenu() {
  const hamburger = $('.hamburger');
  const mobileMenu = $('.mobile-menu');
  const closeBtn = $('.mobile-menu-close');

  if (!hamburger || !mobileMenu) return;

  const open = () => {
    mobileMenu.style.display = 'flex';
    requestAnimationFrame(() => mobileMenu.classList.add('open'));
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!mobileMenu.classList.contains('open')) {
        mobileMenu.style.display = 'none';
      }
    }, 300);
  };

  hamburger.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  $$('.mobile-menu a').forEach(a => a.addEventListener('click', close));

  // Close on backdrop
  mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) close();
  });
}

// ============================================================
// SCROLL REVEAL
// ============================================================

function initScrollReveal() {
  const revealElements = $$('.reveal');
  if (!revealElements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -60px 0px'
  });

  revealElements.forEach(el => observer.observe(el));
}

// ============================================================
// BACK TO TOP
// ============================================================

function initBackToTop() {
  const btn = $('.back-to-top');
  if (!btn) return;

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function updateBackToTop() {
  const btn = $('.back-to-top');
  if (!btn) return;
  btn.classList.toggle('visible', window.scrollY > 400);
}

// ============================================================
// PORTFOLIO FILTER
// ============================================================

function initPortfolioFilter() {
  const filterBtns = $$('.filter-btn');
  const portfolioItems = $$('.portfolio-item');

  if (!filterBtns.length || !portfolioItems.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update active state
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Filter items with stagger animation
      portfolioItems.forEach((item, i) => {
        const category = item.dataset.category;
        const show = filter === 'all' || category === filter;

        if (show) {
          item.classList.remove('hidden');
          item.style.opacity = '0';
          item.style.transform = 'translateY(20px)';
          setTimeout(() => {
            item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
          }, i * 60);
        } else {
          item.style.opacity = '0';
          item.style.transform = 'translateY(10px)';
          setTimeout(() => {
            item.classList.add('hidden');
          }, 300);
        }
      });
    });
  });
}

// ============================================================
// FAQ ACCORDION
// ============================================================

function initFAQ() {
  const faqItems = $$('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    if (!question || !answer) return;

    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all
      faqItems.forEach(fi => {
        fi.classList.remove('open');
        const ans = fi.querySelector('.faq-answer');
        if (ans) ans.style.maxHeight = '0';
      });

      // Toggle clicked
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
}

// ============================================================
// HERO COUNTER ANIMATION
// ============================================================

function animateCounters() {
  const counters = $$('.counter');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1800;
      const start = performance.now();

      const easeOut = (t) => 1 - Math.pow(1 - t, 3);

      const update = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        el.textContent = Math.floor(easeOut(progress) * target) + suffix;
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = target + suffix;
      };

      requestAnimationFrame(update);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

// ============================================================
// CASE STUDY TOC — active section tracking
// ============================================================

function initCaseTOC() {
  const tocLinks = $$('.case-toc-link');
  const sections = $$('.case-content section[id]');

  if (!tocLinks.length || !sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        tocLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.4, rootMargin: '-80px 0px -60% 0px' });

  sections.forEach(s => observer.observe(s));

  // Smooth scroll
  tocLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = $(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ============================================================
// CONTACT FORM
// ============================================================

function initContactForm() {
  const form = $('.contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const btn = form.querySelector('.form-submit');
    const originalText = btn.innerHTML;

    // Simulate submission
    btn.disabled = true;
    btn.innerHTML = `<span>Sending...</span>`;

    setTimeout(() => {
      btn.innerHTML = `<span>✓ Message Sent!</span>`;
      btn.style.background = '#4CAF50';

      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalText;
        btn.style.background = '';
        form.reset();
      }, 3000);
    }, 1500);
  });
}

// ============================================================
// PARALLAX SUBTLE (Hero)
// ============================================================

function initHeroParallax() {
  const heroBg = $('.hero-bg-img');
  if (!heroBg) return;

  const onScroll = () => {
    const scrollY = window.scrollY;
    if (scrollY < window.innerHeight) {
      heroBg.style.transform = `translateY(${scrollY * 0.2}px)`;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}

// ============================================================
// CARD TILT EFFECT (subtle)
// ============================================================

function initCardTilt() {
  const cards = $$('.work-card, .service-card, .portfolio-item');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * -6;
      card.style.transform = `perspective(800px) rotateY(${x}deg) rotateX(${y}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ============================================================
// CURSOR GLOW (desktop only)
// ============================================================

function initCursorGlow() {
  if (window.innerWidth < 1024) return;

  const cursor = document.createElement('div');
  cursor.className = 'cursor-glow';
  cursor.style.cssText = `
    position: fixed;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(80,201,206,0.04) 0%, transparent 70%);
    pointer-events: none;
    z-index: 999;
    transform: translate(-50%, -50%);
    transition: opacity 0.3s;
    will-change: left, top;
  `;
  document.body.appendChild(cursor);

  let curX = 0, curY = 0;
  let posX = 0, posY = 0;

  document.addEventListener('mousemove', (e) => {
    curX = e.clientX;
    curY = e.clientY;
  });

  const animateCursor = () => {
    posX += (curX - posX) * 0.1;
    posY += (curY - posY) * 0.1;
    cursor.style.left = posX + 'px';
    cursor.style.top = posY + 'px';
    requestAnimationFrame(animateCursor);
  };

  animateCursor();
}

// ============================================================
// MARQUEE — duplicate items for seamless loop
// ============================================================

function initMarquee() {
  const tracks = $$('.marquee-track');
  tracks.forEach(track => {
    // Items are already duplicated in HTML for seamless loop
    // Add hover pause
    const section = track.closest('.marquee-section');
    if (section) {
      section.addEventListener('mouseenter', () => track.style.animationPlayState = 'paused');
      section.addEventListener('mouseleave', () => track.style.animationPlayState = 'running');
    }
  });
}

// ============================================================
// TYPED TEXT EFFECT (hero)
// ============================================================

function initTyped() {
  const el = $('.typed-text');
  if (!el) return;

  const words = ['Brand Identity', 'Visual Stories', 'Premium Designs', 'Iconic Brands'];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const type = () => {
    const currentWord = words[wordIndex];

    if (isDeleting) {
      el.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
    } else {
      el.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
    }

    if (!isDeleting && charIndex === currentWord.length) {
      isDeleting = true;
      setTimeout(type, 1800);
      return;
    }

    if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
    }

    setTimeout(type, isDeleting ? 60 : 100);
  };

  type();
}

// ============================================================
// INIT ALL
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initScrollReveal();
  initBackToTop();
  initPortfolioFilter();
  initFAQ();
  animateCounters();
  initCaseTOC();
  initContactForm();
  initHeroParallax();
  initMarquee();
  initTyped();
  initCursorGlow();
  // Tilt only on non-touch devices
  if (!('ontouchstart' in window)) initCardTilt();
});

// Also trigger on load for any lazy-loaded content
window.addEventListener('load', () => {
  initScrollReveal();
});
