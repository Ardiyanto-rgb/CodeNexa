/**
 * app.js
 * Shared utilities — navbar, active link, smooth page transitions
 * CodeNexa | Informatika SMA Kelas X
 */

'use strict';

/* ─── Navbar Mobile Toggle ─── */
function toggleNav() {
  const navLinks = document.getElementById('nav-links');
  const toggle   = document.getElementById('menu-toggle');
  if (!navLinks) return;
  const isOpen = navLinks.classList.toggle('open');
  if (toggle) toggle.setAttribute('aria-expanded', isOpen);
}

/* Close nav when clicking outside */
document.addEventListener('click', (e) => {
  const navLinks = document.getElementById('nav-links');
  const toggle   = document.getElementById('menu-toggle');
  if (!navLinks || !toggle) return;
  if (!navLinks.contains(e.target) && !toggle.contains(e.target)) {
    navLinks.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
});

/* ─── Mark active nav link based on current page ─── */
(function markActiveNavLink() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .bottom-nav-item').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (
      (page === 'index.html'  && href.includes('index'))  ||
      (page === 'materi.html' && href.includes('materi')) ||
      (page === 'kuis.html'   && href.includes('kuis'))   ||
      (page === 'game.html'   && href.includes('game'))
    ) {
      link.classList.add('active');
    }
    if (page === '' && href.includes('index')) link.classList.add('active');
  });
})();

/* ─── Smooth Page Transition saat klik navigasi internal ─── */
(function initSmoothTransitions() {
  let isNavigating = false;
  let navTimer = null;

  // Pastikan state bersih jika user kembali via tombol Back (bfcache)
  window.addEventListener('pageshow', () => {
    isNavigating = false;
    clearTimeout(navTimer);
    document.body.classList.remove('page-leaving');
  });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (link.target && link.target !== '_self') return;
    if (link.hasAttribute('download')) return;

    const href = link.getAttribute('href');
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('javascript:')
    ) return;

    let targetUrl;
    try {
      targetUrl = new URL(href, window.location.href);
    } catch (_) {
      return;
    }

    if (targetUrl.origin !== window.location.origin) return;

    // Cek apakah mengarah ke halaman yang sama persis
    if (targetUrl.pathname === window.location.pathname && targetUrl.hash === window.location.hash) {
      return;
    }

    e.preventDefault();
    if (isNavigating) return;
    isNavigating = true;

    // Beri efek aktif instan pada nav-link / bottom-nav agar terasa responsif
    if (link.classList.contains('bottom-nav-item')) {
      document.querySelectorAll('.bottom-nav-item').forEach(el => el.classList.remove('active'));
      link.classList.add('active');
    } else if (link.classList.contains('nav-link')) {
      document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
      link.classList.add('active');
    }

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      window.location.href = href;
      return;
    }

    document.body.classList.add('page-leaving');
    navTimer = setTimeout(() => {
      window.location.href = href;
    }, 200);
  });
})();

/* ─── Smooth scroll to top on chapter change ─── */
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ─── Interaksi Maskot Sonic di Beranda ─── */
(function initSonicMascot() {
  const btn = document.getElementById('sonic-mascot-btn');
  const bubble = document.getElementById('sonic-bubble');
  if (!btn || !bubble) return;

  const messages = [
    'Ayo mulai ngoding! ⚡',
    'Siap taklukkan 7 Bab? 👍',
    'Pahami logika, baru kode!',
    'Coba Kuis & Mini Game yuk!'
  ];
  let idx = 0;
  let hideTimer = null;

  btn.addEventListener('click', () => {
    idx = (idx + 1) % messages.length;
    bubble.textContent = messages[idx];

    btn.classList.remove('is-hopping');
    void btn.offsetWidth;
    btn.classList.add('is-hopping', 'show-bubble');

    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      btn.classList.remove('show-bubble');
    }, 2400);
  });

  btn.addEventListener('animationend', () => {
    btn.classList.remove('is-hopping');
  });
})();
