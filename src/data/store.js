/**
 * store.js
 * Unified Progress, Score Persistence, Student Profile & Export Manager
 * CodeNexa | Informatika SMA Kelas X
 */

export const KEYS = {
  VISITED_CHAPTERS: 'codenexa_visited_chapters',
  QUIZ_RESULTS: 'codenexa_quiz_results',
  QUIZ_HISTORY: 'codenexa_quiz_history',
  GAME_RECORDS: 'codenexa_game_records',
  BUG_HIGHSCORE: 'pk_bug_highscore',
  STUDENT_PROFILE: 'codenexa_student_profile',
  PLAYGROUND_CODE: 'codenexa_playground_saved'
};

export const CHAPTERS = [
  { idx: 0, num: '01', theme: 'ch0', title: 'Dasar Algoritma & Pemrograman', desc: 'Flowchart, pseudocode, variabel & kontrol logika', hash: '#bab1' },
  { idx: 1, num: '02', theme: 'ch1', title: 'Bagaimana Web Bekerja', desc: 'Client-server, HTTP/HTTPS, DNS, dan URL', hash: '#bab2' },
  { idx: 2, num: '03', theme: 'ch2', title: 'HTML: Struktur Halaman', desc: 'Tag dasar, semantik HTML, dan formulir', hash: '#bab3' },
  { idx: 3, num: '04', theme: 'ch3', title: 'CSS: Tampilan Halaman', desc: 'Selektor, Box Model, Flexbox, dan responsif', hash: '#bab4' },
  { idx: 4, num: '05', theme: 'ch4', title: 'JavaScript: Interaktivitas', desc: 'Variabel modern, manipulasi DOM, dan event', hash: '#bab5' },
  { idx: 5, num: '06', theme: 'ch5', title: 'Dari Web ke Aplikasi', desc: 'Jenis aplikasi, SDLC, REST API, dan Git', hash: '#bab6' },
  { idx: 6, num: '07', theme: 'ch6', title: 'Etika, Keamanan & Lisensi', desc: 'Keamanan web dasar, lisensi, dan etika digital', hash: '#bab7' }
];

export const QUIZZES = [
  { key: 'bab1', code: '01', theme: 'ch0', title: 'Dasar Algoritma & Pemrograman' },
  { key: 'bab2', code: '02', theme: 'ch1', title: 'Bagaimana Web Bekerja' },
  { key: 'bab3', code: '03', theme: 'ch2', title: 'HTML: Struktur Halaman Web' },
  { key: 'bab4', code: '04', theme: 'ch3', title: 'CSS: Tampilan & Tata Letak' },
  { key: 'bab5', code: '05', theme: 'ch4', title: 'JavaScript: Interaktivitas Web' },
  { key: 'bab6', code: '06', theme: 'ch5', title: 'Dari Web ke Aplikasi' },
  { key: 'bab7', code: '07', theme: 'ch6', title: 'Etika, Keamanan & Lisensi' },
  { key: 'gabungan', code: 'ALL', theme: 'all', title: 'Evaluasi Gabungan Semua Bab' }
];

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    return true;
  } catch {
    return false;
  }
}

/* ─── Student Profile ─── */
export function getProfile() {
  const def = { name: 'Siswa CodeNexa', kelas: 'Kelas X' };
  const saved = readJSON(KEYS.STUDENT_PROFILE, null);
  if (!saved || typeof saved !== 'object') return def;
  return {
    name: typeof saved.name === 'string' && saved.name.trim() ? saved.name.trim() : def.name,
    kelas: typeof saved.kelas === 'string' && saved.kelas.trim() ? saved.kelas.trim() : def.kelas
  };
}

export function saveProfile(name, kelas) {
  const cleanName = (name || '').trim().slice(0, 40) || 'Siswa CodeNexa';
  const cleanKelas = (kelas || '').trim().slice(0, 24) || 'Kelas X';
  const profile = { name: cleanName, kelas: cleanKelas };
  writeJSON(KEYS.STUDENT_PROFILE, profile);
  return profile;
}

/* ─── Visited Chapters ─── */
export function getVisitedChapters() {
  const arr = readJSON(KEYS.VISITED_CHAPTERS, []);
  if (!Array.isArray(arr)) return [];
  return [...new Set(arr.filter((n) => typeof n === 'number' && n >= 0 && n <= 6))];
}

export function markChapterVisited(idx) {
  if (typeof idx !== 'number' || idx < 0 || idx > 6) return getVisitedChapters();
  const visited = getVisitedChapters();
  if (!visited.includes(idx)) {
    visited.push(idx);
    visited.sort((a, b) => a - b);
    writeJSON(KEYS.VISITED_CHAPTERS, visited);
  }
  return visited;
}

export function toggleChapterVisited(idx) {
  if (typeof idx !== 'number' || idx < 0 || idx > 6) return getVisitedChapters();
  const visited = getVisitedChapters();
  const pos = visited.indexOf(idx);
  if (pos >= 0) visited.splice(pos, 1);
  else visited.push(idx);
  visited.sort((a, b) => a - b);
  writeJSON(KEYS.VISITED_CHAPTERS, visited);
  return visited;
}

/* ─── Quiz Results & History ─── */
export function getQuizResults() {
  const res = readJSON(KEYS.QUIZ_RESULTS, {});
  return res && typeof res === 'object' ? res : {};
}

export function getQuizHistory() {
  const hist = readJSON(KEYS.QUIZ_HISTORY, []);
  return Array.isArray(hist) ? hist : [];
}

export function recordQuizAttempt(babKey, title, score, total, grade) {
  const now = new Date().toISOString();
  const results = getQuizResults();
  const prev = results[babKey];
  results[babKey] = {
    score,
    total,
    grade,
    bestGrade: prev ? Math.max(prev.bestGrade || 0, grade) : grade,
    attempts: prev ? (prev.attempts || 1) + 1 : 1,
    updatedAt: now,
    completed: true
  };
  writeJSON(KEYS.QUIZ_RESULTS, results);

  const history = getQuizHistory();
  history.unshift({
    key: babKey,
    title: title || babKey,
    score,
    total,
    grade,
    timestamp: now
  });
  if (history.length > 30) history.length = 30;
  writeJSON(KEYS.QUIZ_HISTORY, history);
}

/* ─── Game Records ─── */
export function getGameRecords() {
  const saved = readJSON(KEYS.GAME_RECORDS, {});
  let bugBest = 0;
  try {
    bugBest = parseInt(localStorage.getItem(KEYS.BUG_HIGHSCORE) || '0', 10) || 0;
  } catch {
    bugBest = 0;
  }
  const bugSaved = saved.bug && typeof saved.bug === 'object' ? saved.bug : {};
  const memSaved = saved.memory && typeof saved.memory === 'object' ? saved.memory : {};
  const spdSaved = saved.speed && typeof saved.speed === 'object' ? saved.speed : {};

  return {
    bug: {
      bestScore: Math.max(bugBest, bugSaved.bestScore || 0),
      lastScore: bugSaved.lastScore ?? null,
      plays: bugSaved.plays || 0
    },
    memory: {
      bestTurns: memSaved.bestTurns ?? null,
      bestSeconds: memSaved.bestSeconds ?? null,
      wins: memSaved.wins || 0
    },
    speed: {
      bestScore: spdSaved.bestScore || 0,
      lastScore: spdSaved.lastScore ?? null,
      plays: spdSaved.plays || 0
    }
  };
}

export function recordGameResult(mode, payload) {
  const records = getGameRecords();
  if (mode === 'bug') {
    const score = Number(payload.score) || 0;
    records.bug.bestScore = Math.max(records.bug.bestScore || 0, score);
    records.bug.lastScore = score;
    records.bug.plays = (records.bug.plays || 0) + 1;
    try {
      localStorage.setItem(KEYS.BUG_HIGHSCORE, String(records.bug.bestScore));
    } catch {
      // ignore storage errors
    }
  } else if (mode === 'memory') {
    const turns = Number(payload.turns) || 0;
    const seconds = Number(payload.seconds) || 0;
    if (records.memory.bestTurns === null || turns < records.memory.bestTurns) {
      records.memory.bestTurns = turns;
    }
    if (records.memory.bestSeconds === null || seconds < records.memory.bestSeconds) {
      records.memory.bestSeconds = seconds;
    }
    records.memory.wins = (records.memory.wins || 0) + 1;
  } else if (mode === 'speed') {
    const score = Number(payload.score) || 0;
    records.speed.bestScore = Math.max(records.speed.bestScore || 0, score);
    records.speed.lastScore = score;
    records.speed.plays = (records.speed.plays || 0) + 1;
  }
  writeJSON(KEYS.GAME_RECORDS, records);
  return records;
}

/* ─── Playground Saved Code ─── */
export function getPlaygroundData() {
  const data = readJSON(KEYS.PLAYGROUND_CODE, null);
  if (!data || typeof data !== 'object') {
    return { current: null, snippets: [] };
  }
  return {
    current: data.current || null,
    snippets: Array.isArray(data.snippets) ? data.snippets : []
  };
}

export function savePlaygroundCurrent(codeObj) {
  const data = getPlaygroundData();
  data.current = {
    html: String(codeObj.html || ''),
    css: String(codeObj.css || ''),
    js: String(codeObj.js || ''),
    preset: String(codeObj.preset || 'custom'),
    updatedAt: new Date().toISOString()
  };
  writeJSON(KEYS.PLAYGROUND_CODE, data);
  return data;
}

export function savePlaygroundSnippet(title, codeObj) {
  const data = getPlaygroundData();
  const snippet = {
    id: 'snip_' + Date.now(),
    title: (title || '').trim().slice(0, 48) || 'Latihan Kode',
    html: String(codeObj.html || ''),
    css: String(codeObj.css || ''),
    js: String(codeObj.js || ''),
    updatedAt: new Date().toISOString()
  };
  data.snippets.unshift(snippet);
  if (data.snippets.length > 12) data.snippets.length = 12;
  data.current = {
    html: snippet.html,
    css: snippet.css,
    js: snippet.js,
    preset: 'custom',
    updatedAt: snippet.updatedAt
  };
  writeJSON(KEYS.PLAYGROUND_CODE, data);
  return snippet;
}

export function deletePlaygroundSnippet(id) {
  const data = getPlaygroundData();
  data.snippets = data.snippets.filter((s) => s.id !== id);
  writeJSON(KEYS.PLAYGROUND_CODE, data);
  return data.snippets;
}

/* ─── Aggregated Dashboard Summary ─── */
export function getSummary() {
  const profile = getProfile();
  const visited = getVisitedChapters();
  const quizResults = getQuizResults();
  const quizHistory = getQuizHistory();
  const gameRecords = getGameRecords();
  const playground = getPlaygroundData();

  const completedQuizzes = QUIZZES.filter((q) => quizResults[q.key] && quizResults[q.key].completed);
  const quizCount = completedQuizzes.length;

  let avgGrade = null;
  let bestQuizGrade = null;
  if (quizCount > 0) {
    const sum = completedQuizzes.reduce((acc, q) => acc + (quizResults[q.key].grade || 0), 0);
    avgGrade = Math.round(sum / quizCount);
    bestQuizGrade = Math.max(
      ...completedQuizzes.map((q) => quizResults[q.key].bestGrade ?? quizResults[q.key].grade ?? 0)
    );
  }

  const totalSteps = CHAPTERS.length + QUIZZES.length;
  const doneSteps = visited.length + quizCount;
  const overallPct = Math.round((doneSteps / totalSteps) * 100);

  let level = 'Pemula';
  if (overallPct >= 85) level = 'Master CodeNexa';
  else if (overallPct >= 55) level = 'Web Builder';
  else if (overallPct >= 20) level = 'Penjelajah Kode';

  return {
    profile,
    visited,
    chaptersTotal: CHAPTERS.length,
    quizResults,
    quizHistory,
    quizzesCompleted: quizCount,
    quizzesTotal: QUIZZES.length,
    avgGrade,
    bestQuizGrade,
    gameRecords,
    playground,
    overallPct,
    level
  };
}

/* ─── Export & Reset ─── */
export function exportReportJSON() {
  const summary = getSummary();
  return JSON.stringify(
    {
      platform: 'CodeNexa - Pemrograman Aplikasi & Web',
      exportedAt: new Date().toISOString(),
      ...summary
    },
    null,
    2
  );
}

export function resetAllProgress() {
  Object.values(KEYS).forEach((k) => {
    try {
      localStorage.removeItem(k);
    } catch {
      // ignore storage errors
    }
  });
}

export const CodeNexaStore = {
  KEYS,
  CHAPTERS,
  QUIZZES,
  getProfile,
  saveProfile,
  getVisitedChapters,
  markChapterVisited,
  toggleChapterVisited,
  getQuizResults,
  getQuizHistory,
  recordQuizAttempt,
  getGameRecords,
  recordGameResult,
  getPlaygroundData,
  savePlaygroundCurrent,
  savePlaygroundSnippet,
  deletePlaygroundSnippet,
  getSummary,
  exportReportJSON,
  resetAllProgress
};
