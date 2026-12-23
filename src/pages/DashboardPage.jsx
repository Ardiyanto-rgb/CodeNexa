import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BackgroundAccents from '../components/BackgroundAccents';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BottomNav from '../components/BottomNav';
import {
  CHAPTERS,
  QUIZZES,
  exportReportJSON,
  getSummary,
  resetAllProgress,
  saveProfile,
  toggleChapterVisited
} from '../data/store';
import '../styles/dashboard.css';

function formatTimestamp(iso) {
  if (!iso) return 'Belum ada data';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Baru saja';
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return 'Baru saja';
  }
}

function getGradeMeta(grade) {
  if (grade === null || grade === undefined) {
    return { label: 'Belum', cls: 'none' };
  }
  if (grade >= 75) return { label: 'Tuntas', cls: 'pass' };
  if (grade >= 60) return { label: 'Cukup', cls: 'mid' };
  return { label: 'Perlu Latihan', cls: 'low' };
}

export default function DashboardPage() {
  const [summary, setSummary] = useState(() => getSummary());
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftClass, setDraftClass] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);

  useEffect(() => {
    document.title = 'Dashboard Siswa — CodeNexa';
  }, []);

  const refresh = () => setSummary(getSummary());

  const handleOpenEdit = () => {
    if (!isEditingProfile) {
      setDraftName(summary.profile.name);
      setDraftClass(summary.profile.kelas);
    }
    setIsEditingProfile((prev) => !prev);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    saveProfile(draftName, draftClass);
    setIsEditingProfile(false);
    refresh();
  };

  const handleToggleChapter = (idx) => {
    toggleChapterVisited(idx);
    refresh();
  };

  const handleExportJSON = () => {
    const json = exportReportJSON();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-codenexa-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleResetConfirm = () => {
    resetAllProgress();
    setShowResetModal(false);
    refresh();
  };

  const matPct = Math.round((summary.visited.length / summary.chaptersTotal) * 100);
  const quizPct = Math.round((summary.quizzesCompleted / summary.quizzesTotal) * 100);
  const snipCount = summary.playground.snippets.length;
  const g = summary.gameRecords;
  const memText = g.memory.bestTurns !== null ? `${g.memory.bestTurns} langkah · ${g.memory.bestSeconds}d` : 'Belum ada';
  const hasDraft = Boolean(summary.playground.current);
  const lastUpdated = hasDraft ? formatTimestamp(summary.playground.current.updatedAt) : null;

  return (
    <>
      <BackgroundAccents />
      <Navbar />

      <main className="dashboard-page">
        <section className="dash-hero-card" aria-labelledby="dash-student-name">
          <div className="dash-hero-left">
            <div className="dash-kicker">Dashboard Siswa &middot; Progres &amp; Nilai</div>
            <div className="dash-title-row">
              <h1 id="dash-student-name">Halo, {summary.profile.name}</h1>
              <span className="dash-class-pill" id="dash-student-class">
                {summary.profile.kelas}
              </span>
              <button type="button" className="dash-edit-btn" id="btn-edit-profile" onClick={handleOpenEdit}>
                Edit Profil
              </button>
            </div>
            <p className="dash-lead">
              Pantau pencapaian bab materi, rekap nilai evaluasi yang tersimpan otomatis, dan rekor mini game kamu.
            </p>
          </div>

          <div className="dash-hero-right">
            <span className="dash-level-badge" id="dash-level-badge">
              Level: {summary.level}
            </span>
            <div className="dash-overall-wrap">
              <div className="dash-overall-meta">
                <span>Progres Keseluruhan</span>
                <strong id="dash-overall-pct">{summary.overallPct}%</strong>
              </div>
              <div className="dash-progress-track">
                <div className="dash-progress-fill" id="dash-overall-fill" style={{ width: `${summary.overallPct}%` }} />
              </div>
            </div>
          </div>
        </section>

        {isEditingProfile && (
          <form className="profile-editor" id="profile-editor" onSubmit={handleSaveProfile}>
            <div className="profile-field">
              <label htmlFor="input-student-name">Nama Siswa</label>
              <input
                type="text"
                id="input-student-name"
                maxLength={40}
                placeholder="Masukkan nama lengkap"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="profile-field">
              <label htmlFor="input-student-class">Kelas / Rombel</label>
              <input
                type="text"
                id="input-student-class"
                maxLength={24}
                placeholder="Contoh: X IPA 1"
                value={draftClass}
                onChange={(e) => setDraftClass(e.target.value)}
                required
              />
            </div>
            <div className="profile-editor-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setIsEditingProfile(false)}>
                Batal
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Simpan Profil
              </button>
            </div>
          </form>
        )}

        <section className="kpi-grid" aria-label="Ringkasan Statistik Belajar">
          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Materi Dibaca</span>
              <span className="kpi-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                </svg>
              </span>
            </div>
            <div className="kpi-value">{summary.visited.length} / {summary.chaptersTotal}</div>
            <div className="kpi-sub">{matPct}% bab telah dipelajari</div>
            <div className="kpi-bar"><div className="kpi-bar-fill" style={{ width: `${matPct}%` }} /></div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Kuis Selesai</span>
              <span className="kpi-icon green" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              </span>
            </div>
            <div className="kpi-value">{summary.quizzesCompleted} / {summary.quizzesTotal}</div>
            <div className="kpi-sub">{quizPct}% evaluasi terselesaikan</div>
            <div className="kpi-bar"><div className="kpi-bar-fill green" style={{ width: `${quizPct}%` }} /></div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Rata-rata Nilai</span>
              <span className="kpi-icon indigo" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20V10" />
                  <path d="M18 20V4" />
                  <path d="M6 20v-4" />
                </svg>
              </span>
            </div>
            <div className="kpi-value">{summary.avgGrade !== null ? summary.avgGrade : '-'}</div>
            <div className="kpi-sub">
              {summary.bestQuizGrade !== null
                ? `Nilai terbaik: ${summary.bestQuizGrade}`
                : 'Kerjakan kuis untuk melihat nilai'}
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Rekor &amp; Praktik</span>
              <span className="kpi-icon amber" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </span>
            </div>
            <div className="kpi-value">{g.bug.bestScore || 0} pts</div>
            <div className="kpi-sub">
              {snipCount > 0
                ? `Rekor Bug · ${snipCount} kode tersimpan`
                : 'Rekor Basmi Bug · Playground siap'}
            </div>
          </article>
        </section>

        <div className="dash-grid">
          <div className="dash-col">
            <section className="dash-panel" aria-labelledby="h2-rekap-nilai">
              <div className="panel-header">
                <div className="panel-title-group">
                  <h2 id="h2-rekap-nilai">Rekap &amp; Penyimpanan Nilai Kuis</h2>
                  <p>Nilai terakhir dan skor terbaik tersimpan otomatis per bab.</p>
                </div>
                <Link className="panel-link" to="/kuis">Semua Kuis</Link>
              </div>
              <div className="grade-list">
                {QUIZZES.map((item) => {
                  const res = summary.quizResults[item.key];
                  const isDone = Boolean(res && res.completed);
                  const lastGrade = isDone ? res.grade : null;
                  const bestGrade = isDone ? res.bestGrade ?? res.grade : null;
                  const meta = getGradeMeta(lastGrade);
                  const subText = isDone
                    ? `${res.score}/${res.total} benar · ${res.attempts || 1}x percobaan`
                    : '10 soal pilihan ganda';
                  return (
                    <div key={item.key} className="grade-row" data-theme={item.theme}>
                      <span className="grade-code">{item.code}</span>
                      <div className="grade-info">
                        <div className="grade-name">{item.title}</div>
                        <div className="grade-meta">{subText}</div>
                      </div>
                      <span className={`status-pill ${meta.cls}`}>{meta.label}</span>
                      <div className="grade-scores">
                        <span className="grade-main">{isDone ? lastGrade : '-'}</span>
                        <span className="grade-best">{isDone ? `Terbaik: ${bestGrade}` : 'Belum ada'}</span>
                      </div>
                      <Link className="row-action-btn" to={`/kuis?bab=${encodeURIComponent(item.key)}`}>
                        {isDone ? 'Ulangi' : 'Mulai'}
                      </Link>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="dash-panel" aria-labelledby="h2-riwayat">
              <div className="panel-header">
                <div className="panel-title-group">
                  <h2 id="h2-riwayat">Riwayat Pengerjaan Terbaru</h2>
                  <p>Catatan waktu dan hasil evaluasi kuis terakhir.</p>
                </div>
              </div>
              <div className="history-list">
                {summary.quizHistory.length === 0 ? (
                  <div className="empty-state">
                    Belum ada riwayat nilai tersimpan. Selesaikan satu sesi kuis untuk mencatat riwayat pengerjaan.
                  </div>
                ) : (
                  summary.quizHistory.slice(0, 6).map((entry, idx) => {
                    const meta = getGradeMeta(entry.grade);
                    return (
                      <div key={`${entry.key}-${entry.timestamp}-${idx}`} className="history-item">
                        <div className="history-left">
                          <div className="history-title">{entry.title}</div>
                          <div className="history-time">{formatTimestamp(entry.timestamp)}</div>
                        </div>
                        <div className="history-score">
                          <span className="history-fraction">{entry.score}/{entry.total}</span>
                          <span className={`status-pill ${meta.cls}`}>Nilai {entry.grade}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          <div className="dash-col">
            <section className="dash-panel" aria-labelledby="h2-progres-materi">
              <div className="panel-header">
                <div className="panel-title-group">
                  <h2 id="h2-progres-materi">Progres Materi (7 Bab)</h2>
                  <p>Klik bab untuk menandai selesai atau lanjut membaca.</p>
                </div>
                <Link className="panel-link" to="/materi">Buka Materi</Link>
              </div>
              <div className="chapter-progress-list">
                {CHAPTERS.map((ch) => {
                  const isDone = summary.visited.includes(ch.idx);
                  return (
                    <div key={ch.idx} className={`chapter-prog-item${isDone ? ' is-done' : ''}`}>
                      <button
                        type="button"
                        className="chapter-check-btn"
                        aria-pressed={isDone}
                        title={isDone ? 'Tandai belum dibaca' : 'Tandai selesai dibaca'}
                        onClick={() => handleToggleChapter(ch.idx)}
                      >
                        <span className="chapter-checkbox" aria-hidden="true">
                          {isDone && (
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </span>
                        <span className="chapter-prog-text">
                          <span className="chapter-prog-title">Bab {ch.idx + 1}: {ch.title}</span>
                          <span className="chapter-prog-sub">{isDone ? 'Sudah dipelajari' : 'Belum dibuka'}</span>
                        </span>
                      </button>
                      <Link className="row-action-btn" to={`/materi${ch.hash}`}>Buka</Link>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="dash-panel" aria-labelledby="h2-rekor-game">
              <div className="panel-header">
                <div className="panel-title-group">
                  <h2 id="h2-rekor-game">Rekor Mini Game</h2>
                  <p>Pencapaian terbaik di Arena Game Mini.</p>
                </div>
                <Link className="panel-link" to="/game">Main Game</Link>
              </div>
              <div className="game-record-list">
                <div className="game-record-item">
                  <div>
                    <div className="game-record-name">Basmi Bug</div>
                    <div className="game-record-sub">{g.bug.plays > 0 ? `${g.bug.plays}x dimainkan` : 'Latihan refleks bug kode'}</div>
                  </div>
                  <span className="game-record-val">{g.bug.bestScore} poin</span>
                </div>
                <div className="game-record-item">
                  <div>
                    <div className="game-record-name">Memory Match</div>
                    <div className="game-record-sub">{g.memory.wins > 0 ? `${g.memory.wins}x selesai` : 'Mencocokkan pasangan sintaks'}</div>
                  </div>
                  <span className="game-record-val">{memText}</span>
                </div>
                <div className="game-record-item">
                  <div>
                    <div className="game-record-name">Tebak Kilat</div>
                    <div className="game-record-sub">{g.speed.plays > 0 ? `${g.speed.plays}x dimainkan` : 'Kuis cepat logika kode'}</div>
                  </div>
                  <span className="game-record-val">{g.speed.bestScore} poin</span>
                </div>
              </div>
            </section>

            <section className="dash-panel" aria-labelledby="h2-playground-draft">
              <div className="panel-header">
                <div className="panel-title-group">
                  <h2 id="h2-playground-draft">Playground Coding</h2>
                  <p>Lanjutkan eksperimen kode HTML, CSS &amp; JavaScript kamu.</p>
                </div>
              </div>
              <div className="playground-draft-box">
                <div className="playground-draft-info">
                  <strong>
                    {snipCount > 0
                      ? `${snipCount} Proyek Kode Tersimpan`
                      : hasDraft
                        ? 'Draf Kode Aktif Tersedia'
                        : 'Belum Ada Kode Tersimpan'}
                  </strong>
                  <span>
                    {lastUpdated
                      ? `Terakhir diubah: ${lastUpdated}`
                      : 'Coba tulis HTML, CSS & JS langsung di Playground.'}
                  </span>
                </div>
                <Link className="btn btn-primary btn-sm" to="/playground">Buka Playground</Link>
              </div>
            </section>
          </div>
        </div>

        <section className="dash-tools-bar" aria-label="Kelola Data Progres">
          <div className="dash-tools-info">
            <strong>Penyimpanan Lokal Aktif</strong> &mdash; Seluruh progres dan nilai tersimpan aman di perangkat ini.
          </div>
          <div className="dash-tools-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
              Cetak Laporan
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleExportJSON}>
              Unduh Data (.json)
            </button>
            <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setShowResetModal(true)}>
              Reset Progres
            </button>
          </div>
        </section>
      </main>

      {showResetModal && (
        <div
          className="dash-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowResetModal(false);
          }}
        >
          <div className="dash-modal">
            <h3 id="reset-modal-title">Reset Semua Progres Belajar?</h3>
            <p>
              Tindakan ini akan menghapus catatan bab terbaca, seluruh nilai kuis, rekor mini game, dan kode yang tersimpan di perangkat ini.
            </p>
            <div className="dash-modal-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowResetModal(false)}>
                Batal
              </button>
              <button type="button" className="btn btn-danger-outline btn-sm" onClick={handleResetConfirm}>
                Ya, Hapus Semua
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <BottomNav />
    </>
  );
}
