/**
 * quiz.js
 * Quiz Engine — Katalog Card per Bab, Sesi 10 Soal & Simpan Nilai
 * CodeNexa | Informatika SMA Kelas X
 */

'use strict';

const QUIZ_RESULTS_KEY = 'codenexa_quiz_results';

/* ─── Daftar Katalog Kuis (Bab 1–7 + Evaluasi Gabungan) ─── */
const QUIZ_CATALOG = [
  { key: 'bab1',     code: '01', theme: 'ch0', title: 'Dasar Algoritma & Pemrograman', sub: 'Flowchart, pseudocode, variabel & kontrol logika' },
  { key: 'bab2',     code: '02', theme: 'ch1', title: 'Bagaimana Web Bekerja',         sub: 'Client-server, HTTP/HTTPS, DNS, dan URL' },
  { key: 'bab3',     code: '03', theme: 'ch2', title: 'HTML: Struktur Halaman Web',    sub: 'Tag dasar, semantik HTML, dan formulir' },
  { key: 'bab4',     code: '04', theme: 'ch3', title: 'CSS: Tampilan & Tata Letak',    sub: 'Selektor, Box Model, Flexbox, dan responsif' },
  { key: 'bab5',     code: '05', theme: 'ch4', title: 'JavaScript: Interaktivitas Web', sub: 'Variabel modern, manipulasi DOM, dan event' },
  { key: 'bab6',     code: '06', theme: 'ch5', title: 'Dari Web ke Aplikasi',          sub: 'Jenis aplikasi, SDLC, REST API, dan Git' },
  { key: 'bab7',     code: '07', theme: 'ch6', title: 'Etika, Keamanan & Lisensi',     sub: 'Keamanan web dasar, lisensi, dan etika digital' },
  { key: 'gabungan', code: 'ALL', theme: 'all', title: 'Evaluasi Gabungan Semua Bab',  sub: '10 soal acak dari seluruh 70 bank soal' }
];

/* ─── Helper Escape HTML agar tag kode di soal/opsi tampil utuh ─── */
function escapeQuizHTML(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ─── Helper Penyimpanan Hasil Kuis ─── */
function getQuizResults() {
  try {
    const raw = localStorage.getItem(QUIZ_RESULTS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveQuizResult(babKey, score, total, grade) {
  const results = getQuizResults();
  const prev = results[babKey];
  results[babKey] = {
    score,
    total,
    grade,
    bestGrade: prev ? Math.max(prev.bestGrade || 0, grade) : grade,
    completed: true
  };
  try {
    localStorage.setItem(QUIZ_RESULTS_KEY, JSON.stringify(results));
  } catch (e) {
    // Abaikan jika storage tidak tersedia
  }
}

/* ─── Helper Acak Array ─── */
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandomQuestions(pool, count = 10) {
  return shuffleArray(pool).slice(0, Math.min(count, pool.length));
}

/* ─── Kelas QuizSession (10 Soal) ─── */
class QuizSession {
  constructor({ containerId, pool, count = 10, title, babKey }) {
    this.containerId = containerId;
    this.pool        = pool;
    this.count       = count;
    this.title       = title;
    this.babKey      = babKey;
    this.questions   = pickRandomQuestions(pool, count);
    this.answered    = [];
    this.score       = 0;
    this.render();
  }

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    this.answered = new Array(this.questions.length).fill(false);
    this.score    = 0;

    const LABELS = ['A', 'B', 'C', 'D'];

    const questionsHtml = this.questions.map((q, qi) => {
      const optsHtml = q.opts.map((opt, oi) => {
        const safeOpt = escapeQuizHTML(opt);
        return `
        <button
          class="opt-btn"
          id="opt-${qi}-${oi}"
          onclick="ActiveQuiz.answer(${qi}, ${oi})"
          aria-label="Pilihan ${LABELS[oi]}: ${safeOpt}"
        >
          <span class="opt-label">${LABELS[oi]}</span>
          <span class="opt-text">${safeOpt}</span>
        </button>
      `;
      }).join('');

      return `
        <div class="question-item" id="qi-${qi}">
          <div class="question-text">
            <span class="question-num">${qi + 1}.</span> ${escapeQuizHTML(q.q)}
          </div>
          <div class="options-grid">${optsHtml}</div>
          <div class="feedback-box" id="fb-${qi}"></div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="quiz-block">
        <div class="quiz-block-header">
          <div>
            <div class="quiz-block-title">${escapeQuizHTML(this.title)}</div>
            <div class="quiz-block-subtitle">${this.questions.length} soal acak &middot; pilih satu jawaban terbaik</div>
          </div>
          <div class="quiz-meta">
            <span class="quiz-block-badge" id="counter-badge">0 / ${this.questions.length}</span>
            <button type="button" class="quiz-mini-action" onclick="ActiveQuiz.resetNew()" title="Acak soal baru">
              Acak Soal
            </button>
          </div>
        </div>

        <div class="questions-list">
          ${questionsHtml}
        </div>

        <!-- Completion Card (Muncul setelah seluruh soal dijawab) -->
        <div class="completion-card" id="completion-card" style="display:none;">
          <div class="completion-kicker">Kuis Selesai</div>
          <div class="completion-grade" id="comp-grade">0</div>
          <h3 class="completion-title" id="comp-title">Hasil Evaluasi</h3>
          <p class="completion-desc" id="comp-desc">Kamu telah menyelesaikan seluruh soal.</p>
          <div class="completion-score-meta" id="comp-score">0 dari 10 soal dijawab benar</div>
          <div class="completion-actions">
            <button type="button" class="btn btn-primary btn-sm" onclick="ActiveQuiz.backToCatalog()">
              Kembali ke Daftar Kuis
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="ActiveQuiz.resetNew()">
              Acak Soal Baru
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="ActiveQuiz.retrySame()">
              Ulangi Kuis Ini
            </button>
          </div>
        </div>

        <!-- Actions Bawah -->
        <div class="block-actions">
          <button type="button" class="btn btn-outline btn-sm" onclick="ActiveQuiz.backToCatalog()">
            Kembali ke Daftar Kuis
          </button>
          <button type="button" class="btn btn-outline btn-sm" onclick="ActiveQuiz.resetNew()">
            Acak Soal Baru
          </button>
        </div>
      </div>
    `;

    this.updateStatsUI();
  }

  handleAnswer(qi, selected) {
    if (this.answered[qi]) return;
    this.answered[qi] = true;

    const q         = this.questions[qi];
    const isCorrect = selected === q.ans;
    const LABELS    = ['A', 'B', 'C', 'D'];

    q.opts.forEach((_, oi) => {
      const btn = document.getElementById(`opt-${qi}-${oi}`);
      if (!btn) return;
      btn.classList.add('disabled');
      if (oi === q.ans) btn.classList.add('correct');
      else if (oi === selected && !isCorrect) btn.classList.add('wrong');
    });

    const fb = document.getElementById(`fb-${qi}`);
    if (fb) {
      const safeExp = escapeQuizHTML(q.exp);
      fb.className = `feedback-box show ${isCorrect ? 'correct' : 'wrong'}`;
      fb.innerHTML = isCorrect
        ? `<strong>Benar.</strong> ${safeExp}`
        : `<strong>Kurang tepat.</strong> Jawaban yang benar adalah <strong>${LABELS[q.ans]}</strong>. ${safeExp}`;
    }

    if (isCorrect) this.score++;

    this.updateStatsUI();

    const answeredCount = this.answered.filter(Boolean).length;
    if (answeredCount === this.questions.length) {
      this.showCompletion();
    }
  }

  updateStatsUI() {
    const answeredCount = this.answered.filter(Boolean).length;
    const total         = this.questions.length;
    const scoreVal      = this.score;
    const finalGrade    = Math.round((scoreVal / total) * 100);

    const badge = document.getElementById('counter-badge');
    if (badge) badge.textContent = `${answeredCount} / ${total}`;

    const statAnswered = document.getElementById('stat-answered');
    const statScore    = document.getElementById('stat-score');
    const statGrade    = document.getElementById('stat-grade');
    const statProgress = document.getElementById('progress-fill');

    if (statAnswered) statAnswered.textContent = `${answeredCount} / ${total}`;
    if (statScore)    statScore.textContent    = `${scoreVal} / ${total}`;
    if (statGrade)    statGrade.textContent    = `${finalGrade}`;

    if (statProgress) {
      statProgress.style.width = `${(answeredCount / total) * 100}%`;
    }
  }

  showCompletion() {
    const card = document.getElementById('completion-card');
    if (!card) return;

    const total      = this.questions.length;
    const finalGrade = Math.round((this.score / total) * 100);

    // Simpan hasil kuis agar tampil di card katalog
    saveQuizResult(this.babKey, this.score, total, finalGrade);

    const gradeEl = document.getElementById('comp-grade');
    const titleEl = document.getElementById('comp-title');
    const descEl  = document.getElementById('comp-desc');
    const scoreEl = document.getElementById('comp-score');

    if (gradeEl) gradeEl.textContent = `${finalGrade}`;
    if (scoreEl) scoreEl.textContent = `${this.score} dari ${total} soal dijawab benar`;

    if (finalGrade >= 85) {
      if (titleEl) titleEl.textContent = 'Sangat Baik';
      if (descEl)  descEl.textContent  = 'Kamu telah menguasai materi ini dengan sangat baik.';
    } else if (finalGrade >= 70) {
      if (titleEl) titleEl.textContent = 'Cukup Baik';
      if (descEl)  descEl.textContent  = 'Pemahamanmu sudah baik. Terus tingkatkan dengan latihan rutin.';
    } else {
      if (titleEl) titleEl.textContent = 'Perlu Latihan Lagi';
      if (descEl)  descEl.textContent  = 'Pelajari kembali materi terkait lalu coba kerjakan ulang.';
    }

    card.style.display = 'block';
    card.classList.remove('is-visible');
    void card.offsetWidth;
    card.classList.add('is-visible');
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  refreshWithTransition(beforeRender) {
    const block = document.querySelector(`#${this.containerId} .quiz-block`);
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!block || prefersReduced) {
      beforeRender();
      this.render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    block.classList.add('is-refreshing');
    setTimeout(() => {
      beforeRender();
      this.render();
      const newBlock = document.querySelector(`#${this.containerId} .quiz-block`);
      if (newBlock) newBlock.classList.add('quiz-view-entering');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 160);
  }

  resetNew() {
    this.refreshWithTransition(() => {
      this.questions = pickRandomQuestions(this.pool, this.count);
    });
  }

  retrySame() {
    this.refreshWithTransition(() => {});
  }
}

/* ─── Controller Katalog & Sesi Kuis ─── */
let currentQuizSession = null;
let quizViewTimer = null;

function switchQuizView(fromEl, toEl, onBeforeShow) {
  clearTimeout(quizViewTimer);
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const showTarget = () => {
    if (fromEl) {
      fromEl.classList.remove('quiz-view-leaving', 'quiz-view-entering');
      fromEl.hidden = true;
    }
    if (typeof onBeforeShow === 'function') onBeforeShow();
    if (toEl) {
      toEl.hidden = false;
      toEl.classList.remove('quiz-view-leaving', 'quiz-view-entering');
      void toEl.offsetWidth;
      toEl.classList.add('quiz-view-entering');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!fromEl || fromEl.hidden || prefersReduced) {
    showTarget();
    return;
  }

  fromEl.classList.remove('quiz-view-entering');
  fromEl.classList.add('quiz-view-leaving');
  quizViewTimer = setTimeout(showTarget, 160);
}

const ActiveQuiz = {
  renderCatalog() {
    const listEl = document.getElementById('quiz-catalog-list');
    if (!listEl) return;

    const results = getQuizResults();
    const completedKeys = QUIZ_CATALOG.filter(item => results[item.key] && results[item.key].completed);
    const completedCount = completedKeys.length;

    const completedEl = document.getElementById('catalog-completed');
    const avgEl = document.getElementById('catalog-avg');
    if (completedEl) completedEl.textContent = `${completedCount} / ${QUIZ_CATALOG.length}`;

    if (avgEl) {
      if (completedCount > 0) {
        const sum = completedKeys.reduce((acc, item) => acc + (results[item.key].grade || 0), 0);
        avgEl.textContent = `${Math.round(sum / completedCount)}`;
      } else {
        avgEl.textContent = '-';
      }
    }

    listEl.innerHTML = QUIZ_CATALOG.map(item => {
      const res = results[item.key];
      const isDone = Boolean(res && res.completed);
      const gradeClass = isDone
        ? (res.grade >= 80 ? 'grade-high' : res.grade >= 60 ? 'grade-mid' : 'grade-low')
        : '';

      const statusHtml = isDone
        ? `
          <div class="qcard-status ${gradeClass}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
            <span>Selesai &middot; Nilai ${res.grade}</span>
          </div>
        `
        : `<div class="qcard-meta">10 Soal Pilihan Ganda</div>`;

      return `
        <article class="quiz-card ${isDone ? 'is-done' : ''}" data-theme="${item.theme}">
          <div class="qcard-left">
            <span class="qcard-num">${item.code}</span>
            <div class="qcard-info">
              <h2 class="qcard-title">${escapeQuizHTML(item.title)}</h2>
              <p class="qcard-sub">${escapeQuizHTML(item.sub)}</p>
              ${statusHtml}
            </div>
          </div>
          <button type="button" class="qcard-start-btn" onclick="ActiveQuiz.start('${item.key}')">
            ${isDone ? 'Ulangi' : 'Mulai'}
          </button>
        </article>
      `;
    }).join('');
  },

  start(key) {
    const item = QUIZ_CATALOG.find(c => c.key === key) || QUIZ_CATALOG[0];
    const pool = key === 'gabungan' ? ALL_QUESTIONS : (QUIZ_DATA[key] || ALL_QUESTIONS);

    const catalogView = document.getElementById('quiz-catalog-view');
    const sessionView = document.getElementById('quiz-session-view');

    switchQuizView(catalogView, sessionView, () => {
      currentQuizSession = new QuizSession({
        containerId: 'quiz-active-block',
        pool: pool,
        count: 10,
        title: item.title,
        babKey: key
      });
    });
  },

  backToCatalog() {
    const catalogView = document.getElementById('quiz-catalog-view');
    const sessionView = document.getElementById('quiz-session-view');

    switchQuizView(sessionView, catalogView, () => {
      this.renderCatalog();
    });
  },

  answer(qi, selected) {
    if (currentQuizSession) {
      currentQuizSession.handleAnswer(qi, selected);
    }
  },

  resetNew() {
    if (currentQuizSession) {
      currentQuizSession.resetNew();
    }
  },

  retrySame() {
    if (currentQuizSession) {
      currentQuizSession.retrySame();
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  ActiveQuiz.renderCatalog();
});
