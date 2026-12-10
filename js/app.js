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
  // Pastikan state bersih jika user kembali via tombol Back (bfcache)
  window.addEventListener('pageshow', () => {
    document.body.classList.remove('page-leaving');
  });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (link.target && link.target !== '_self') return;

    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('http')) return;

    // Cek apakah mengarah ke halaman yang sama persis
    const targetUrl = new URL(href, window.location.href);
    if (targetUrl.pathname === window.location.pathname && targetUrl.hash === window.location.hash) {
      return;
    }

    e.preventDefault();

    // Beri efek aktif instan jika klik item bottom-nav
    if (link.classList.contains('bottom-nav-item')) {
      document.querySelectorAll('.bottom-nav-item').forEach(el => el.classList.remove('active'));
      link.classList.add('active');
    }

    document.body.classList.add('page-leaving');
    setTimeout(() => {
      window.location.href = href;
    }, 180);
  });
})();

/* ─── Smooth scroll to top on chapter change ─── */
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
