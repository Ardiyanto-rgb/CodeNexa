/**
 * materi.js
 * Sidebar navigation, interactive syllabus accordion & chapter switching for materi.html
 * CodeNexa | Informatika SMA Kelas X
 */

'use strict';

const VISITED_KEY = 'codenexa_visited_chapters';

function getVisitedChapters() {
  try {
    const raw = localStorage.getItem(VISITED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function markChapterVisited(idx) {
  if (typeof idx !== 'number' || idx < 0 || idx > 6) return;
  const visited = getVisitedChapters();
  if (!visited.includes(idx)) {
    visited.push(idx);
    try {
      localStorage.setItem(VISITED_KEY, JSON.stringify(visited));
    } catch (e) {
      // Abaikan jika storage tidak tersedia
    }
  }
  syncSyllabusProgress();
}

function syncSyllabusProgress() {
  const visited = getVisitedChapters();
  const count = visited.length;
  const pct = Math.round((count / 7) * 100);

  const textEl = document.getElementById('syllabus-progress-text');
  const fillEl = document.getElementById('syllabus-progress-fill');
  if (textEl) textEl.textContent = `${count}/7 dibuka`;
  if (fillEl) fillEl.style.width = `${pct}%`;

  document.querySelectorAll('.syllabus-item').forEach(item => {
    const ch = Number(item.dataset.ch);
    item.classList.toggle('is-visited', visited.includes(ch));
  });
}

/* ─── Accordion Silabus Tujuan Pembelajaran ─── */
function closeSyllabusPanel(item, trigger, panel) {
  item.classList.remove('is-open');
  trigger.setAttribute('aria-expanded', 'false');
  clearTimeout(panel._hideTimer);

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    panel.hidden = true;
    return;
  }

  panel._hideTimer = setTimeout(() => {
    if (!item.classList.contains('is-open')) {
      panel.hidden = true;
    }
  }, 320);
}

function openSyllabusPanel(item, trigger, panel) {
  clearTimeout(panel._hideTimer);
  panel.hidden = false;
  // Force reflow agar transisi grid-template-rows dari 0fr -> 1fr selalu berjalan mulus
  void panel.offsetHeight;
  item.classList.add('is-open');
  trigger.setAttribute('aria-expanded', 'true');
}

function toggleSyllabus(idx) {
  const items = document.querySelectorAll('.syllabus-item');
  items.forEach(item => {
    const itemCh = Number(item.dataset.ch);
    const trigger = item.querySelector('.syllabus-trigger');
    const panel = item.querySelector('.syllabus-panel');
    if (!trigger || !panel) return;

    if (itemCh === idx) {
      const willOpen = !item.classList.contains('is-open');
      if (willOpen) openSyllabusPanel(item, trigger, panel);
      else closeSyllabusPanel(item, trigger, panel);
    } else if (item.classList.contains('is-open')) {
      closeSyllabusPanel(item, trigger, panel);
    }
  });
}

/* ─── Sidebar Mobile ─── */
function syncSidebarToggleUI(isOpen) {
  const toggleBtn = document.getElementById('sidebar-toggle');
  if (!toggleBtn) return;
  toggleBtn.classList.toggle('is-open', isOpen);
  toggleBtn.setAttribute('aria-expanded', String(isOpen));
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  if (!sidebar || !overlay) return;
  const isOpen = sidebar.classList.toggle('open');
  overlay.classList.toggle('show', isOpen);
  syncSidebarToggleUI(isOpen);
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.remove('show');
  syncSidebarToggleUI(false);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const sidebar = document.getElementById('sidebar');
    if (sidebar && sidebar.classList.contains('open')) {
      closeSidebar();
    }
  }
});

/* ─── Chapter Navigation ─── */
let chapterSwitchTimer = null;

function activateChapterImmediate(idx) {
  document.querySelectorAll('.chapter').forEach(c => {
    c.classList.remove('active', 'is-leaving');
  });
  document.querySelectorAll('.sidebar-item').forEach(b => b.classList.remove('active'));

  const chapter = document.getElementById('ch' + idx);
  const sideBtn = document.querySelector(`.sidebar-item[data-ch="${idx}"]`);

  if (chapter) chapter.classList.add('active');
  if (sideBtn) sideBtn.classList.add('active');

  if (typeof idx === 'number') {
    markChapterVisited(idx);
  } else {
    syncSyllabusProgress();
  }
}

function showChapter(idx, immediate = false) {
  const targetChapter = document.getElementById('ch' + idx);
  const currentActive = document.querySelector('.chapter.active');

  clearTimeout(chapterSwitchTimer);

  // Perbarui highlight sidebar segera agar klik terasa responsif
  document.querySelectorAll('.sidebar-item').forEach(b => b.classList.remove('active'));
  const sideBtn = document.querySelector(`.sidebar-item[data-ch="${idx}"]`);
  if (sideBtn) sideBtn.classList.add('active');

  closeSidebar();

  if (currentActive && currentActive === targetChapter) {
    currentActive.classList.remove('is-leaving');
    scrollToTop();
    return;
  }

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (immediate || !currentActive || prefersReduced) {
    activateChapterImmediate(idx);
    if (!immediate) scrollToTop();
    return;
  }

  currentActive.classList.add('is-leaving');
  scrollToTop();

  chapterSwitchTimer = setTimeout(() => {
    activateChapterImmediate(idx);
  }, 160);
}

/* ─── Init on DOM ready ─── */
document.addEventListener('DOMContentLoaded', () => {
  // Read hash from URL (e.g. materi.html#tujuan, materi.html#bab1)
  const hashMap = {
    '#tujuan': 'tujuan',
    '#bab1': 0, '#bab2': 1, '#bab3': 2,
    '#bab4': 3, '#bab5': 4, '#bab6': 5, '#bab7': 6
  };
  const startIdx = hashMap[window.location.hash] ?? 'tujuan';
  showChapter(startIdx, true);
  syncSyllabusProgress();
});
