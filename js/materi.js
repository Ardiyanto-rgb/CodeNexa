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
function toggleSyllabus(idx) {
  const items = document.querySelectorAll('.syllabus-item');
  items.forEach(item => {
    const itemCh = Number(item.dataset.ch);
    const trigger = item.querySelector('.syllabus-trigger');
    const panel = item.querySelector('.syllabus-panel');
    if (!trigger || !panel) return;

    if (itemCh === idx) {
      const willOpen = !item.classList.contains('is-open');
      item.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
      panel.hidden = !willOpen;
    } else {
      item.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      panel.hidden = true;
    }
  });
}

/* ─── Sidebar Mobile ─── */
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('overlay').classList.toggle('show');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
}

/* ─── Chapter Navigation ─── */
function showChapter(idx) {
  // Hide all chapters
  document.querySelectorAll('.chapter').forEach(c => c.classList.remove('active'));
  document.querySelectorAll('.sidebar-item').forEach(b => b.classList.remove('active'));

  // Show target chapter
  const chapter = document.getElementById('ch' + idx);
  const sideBtn = document.querySelector(`.sidebar-item[data-ch="${idx}"]`);

  if (chapter) chapter.classList.add('active');
  if (sideBtn) sideBtn.classList.add('active');

  if (typeof idx === 'number') {
    markChapterVisited(idx);
  } else {
    syncSyllabusProgress();
  }

  closeSidebar();
  scrollToTop();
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
  showChapter(startIdx);
  syncSyllabusProgress();
});
