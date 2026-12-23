import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BackgroundAccents from '../components/BackgroundAccents';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BottomNav from '../components/BottomNav';
import { ALL_QUESTIONS, QUIZ_CATALOG, QUIZ_DATA } from '../data/quizData';
import { getQuizResults, recordQuizAttempt } from '../data/store';
import '../styles/kuis.css';

const LABELS = ['A', 'B', 'C', 'D'];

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

export default function QuizPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [results, setResults] = useState(() => getQuizResults());
  const [activeQuiz, setActiveQuiz] = useState(null); // { item, questions, pool }
  const [answers, setAnswers] = useState([]); // array of selected option indices or null
  const [sessionKey, setSessionKey] = useState(0);
  const completionRef = useRef(null);

  useEffect(() => {
    document.title = 'Kuis Interaktif — CodeNexa';
  }, []);

  const startQuiz = (key, updateUrl = false) => {
    const item = QUIZ_CATALOG.find((c) => c.key === key) || QUIZ_CATALOG[0];
    const pool = key === 'gabungan' ? ALL_QUESTIONS : QUIZ_DATA[key] || ALL_QUESTIONS;
    const picked = pickRandomQuestions(pool, 10);
    setActiveQuiz({ item, pool, questions: picked });
    setAnswers(new Array(picked.length).fill(null));
    setSessionKey((k) => k + 1);
    if (updateUrl) {
      setSearchParams({ bab: key }, { replace: true });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const babParam = searchParams.get('bab');
    if (babParam && QUIZ_CATALOG.some((c) => c.key === babParam)) {
      startQuiz(babParam, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const backToCatalog = () => {
    setActiveQuiz(null);
    setResults(getQuizResults());
    setSearchParams({}, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetNew = () => {
    if (!activeQuiz) return;
    const picked = pickRandomQuestions(activeQuiz.pool, 10);
    setActiveQuiz({ ...activeQuiz, questions: picked });
    setAnswers(new Array(picked.length).fill(null));
    setSessionKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const retrySame = () => {
    if (!activeQuiz) return;
    setAnswers(new Array(activeQuiz.questions.length).fill(null));
    setSessionKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnswer = (qi, selectedOpt) => {
    if (!activeQuiz || answers[qi] !== null) return;
    const nextAnswers = [...answers];
    nextAnswers[qi] = selectedOpt;
    setAnswers(nextAnswers);

    const answeredCount = nextAnswers.filter((a) => a !== null).length;
    if (answeredCount === activeQuiz.questions.length) {
      const score = nextAnswers.reduce(
        (acc, sel, idx) => (sel === activeQuiz.questions[idx].ans ? acc + 1 : acc),
        0
      );
      const total = activeQuiz.questions.length;
      const grade = Math.round((score / total) * 100);
      recordQuizAttempt(activeQuiz.item.key, activeQuiz.item.title, score, total, grade);
      setResults(getQuizResults());
      setTimeout(() => {
        completionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 120);
    }
  };

  const completedKeys = QUIZ_CATALOG.filter((item) => results[item.key] && results[item.key].completed);
  const completedCount = completedKeys.length;
  const catalogAvg =
    completedCount > 0
      ? Math.round(
          completedKeys.reduce((acc, item) => acc + (results[item.key].grade || 0), 0) / completedCount
        )
      : null;

  const answeredCount = activeQuiz ? answers.filter((a) => a !== null).length : 0;
  const totalQuestions = activeQuiz ? activeQuiz.questions.length : 10;
  const scoreVal = activeQuiz
    ? answers.reduce((acc, sel, idx) => (sel === activeQuiz.questions[idx].ans ? acc + 1 : acc), 0)
    : 0;
  const gradeVal = Math.round((scoreVal / totalQuestions) * 100);
  const isCompleted = activeQuiz && answeredCount === totalQuestions;

  return (
    <>
      <BackgroundAccents />
      <Navbar />

      <main className="kuis-page">
        {!activeQuiz ? (
          <section id="quiz-catalog-view" className="quiz-view-entering">
            <header className="kuis-page-header">
              <div className="kuis-kicker">Evaluasi &middot; Pilihan Ganda</div>
              <h1>Kuis Pemrograman</h1>
              <p className="kuis-lead">
                Pilih bab yang ingin diuji, lalu klik Mulai untuk mengerjakan 10 soal pilihan ganda.
              </p>

              <div className="stats-strip">
                <div className="stat-item">
                  <span className="stat-label">Kuis Selesai</span>
                  <span className="stat-value">
                    {completedCount} / {QUIZ_CATALOG.length}
                  </span>
                </div>
                <span className="stat-divider" aria-hidden="true" />
                <div className="stat-item">
                  <span className="stat-label">Rata-rata Nilai</span>
                  <span className="stat-value stat-accent">{catalogAvg !== null ? catalogAvg : '-'}</span>
                </div>
              </div>
            </header>

            <div className="quiz-catalog-list">
              {QUIZ_CATALOG.map((item) => {
                const res = results[item.key];
                const isDone = Boolean(res && res.completed);
                const gradeClass = isDone
                  ? res.grade >= 80
                    ? 'grade-high'
                    : res.grade >= 60
                      ? 'grade-mid'
                      : 'grade-low'
                  : '';

                return (
                  <article key={item.key} className={`quiz-card${isDone ? ' is-done' : ''}`} data-theme={item.theme}>
                    <div className="qcard-left">
                      <span className="qcard-num">{item.code}</span>
                      <div className="qcard-info">
                        <h2 className="qcard-title">{item.title}</h2>
                        <p className="qcard-sub">{item.sub}</p>
                        {isDone ? (
                          <div className={`qcard-status ${gradeClass}`}>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                            <span>Selesai &middot; Nilai {res.grade}</span>
                          </div>
                        ) : (
                          <div className="qcard-meta">10 Soal Pilihan Ganda</div>
                        )}
                      </div>
                    </div>
                    <button type="button" className="qcard-start-btn" onClick={() => startQuiz(item.key, true)}>
                      {isDone ? 'Ulangi' : 'Mulai'}
                    </button>
                  </article>
                );
              })}
            </div>

            <div className="quiz-bottom-nav">
              <Link className="quiz-nav-link" to="/materi">Kembali ke Materi</Link>
              <Link className="btn btn-primary btn-sm" to="/game">Main Mini Game</Link>
            </div>
          </section>
        ) : (
          <section id="quiz-session-view" className="quiz-view-entering">
            <div className="session-topbar">
              <button type="button" className="session-back-btn" onClick={backToCatalog}>
                Daftar Kuis
              </button>
              <div className="stats-strip session-stats">
                <div className="stat-item">
                  <span className="stat-label">Dijawab</span>
                  <span className="stat-value">
                    {answeredCount} / {totalQuestions}
                  </span>
                </div>
                <span className="stat-divider" aria-hidden="true" />
                <div className="stat-item">
                  <span className="stat-label">Benar</span>
                  <span className="stat-value">
                    {scoreVal} / {totalQuestions}
                  </span>
                </div>
                <span className="stat-divider" aria-hidden="true" />
                <div className="stat-item">
                  <span className="stat-label">Nilai</span>
                  <span className="stat-value stat-accent">{gradeVal}</span>
                </div>
              </div>
            </div>

            <div className="progress-bar-container session-progress">
              <div
                className="progress-bar-fill"
                style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
              />
            </div>

            <div key={sessionKey} className="quiz-block quiz-view-entering">
              <div className="quiz-block-header">
                <div>
                  <div className="quiz-block-title">{activeQuiz.item.title}</div>
                  <div className="quiz-block-subtitle">
                    {totalQuestions} soal acak &middot; pilih satu jawaban terbaik
                  </div>
                </div>
                <div className="quiz-meta">
                  <span className="quiz-block-badge">
                    {answeredCount} / {totalQuestions}
                  </span>
                  <button type="button" className="quiz-mini-action" onClick={resetNew} title="Acak soal baru">
                    Acak Soal
                  </button>
                </div>
              </div>

              <div className="questions-list">
                {activeQuiz.questions.map((q, qi) => {
                  const selected = answers[qi];
                  const isAnswered = selected !== null;
                  const isCorrect = selected === q.ans;
                  return (
                    <div key={qi} className="question-item" id={`qi-${qi}`}>
                      <div className="question-text">
                        <span className="question-num">{qi + 1}.</span> {q.q}
                      </div>
                      <div className="options-grid">
                        {q.opts.map((opt, oi) => {
                          let cls = 'opt-btn';
                          if (isAnswered) {
                            cls += ' disabled';
                            if (oi === q.ans) cls += ' correct';
                            else if (oi === selected && !isCorrect) cls += ' wrong';
                          }
                          return (
                            <button
                              key={oi}
                              type="button"
                              className={cls}
                              onClick={() => handleAnswer(qi, oi)}
                              aria-label={`Pilihan ${LABELS[oi]}: ${opt}`}
                            >
                              <span className="opt-label">{LABELS[oi]}</span>
                              <span className="opt-text">{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                      {isAnswered && (
                        <div className={`feedback-box show ${isCorrect ? 'correct' : 'wrong'}`}>
                          {isCorrect ? (
                            <>
                              <strong>Benar.</strong> {q.exp}
                            </>
                          ) : (
                            <>
                              <strong>Kurang tepat.</strong> Jawaban yang benar adalah{' '}
                              <strong>{LABELS[q.ans]}</strong>. {q.exp}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {isCompleted && (
                <div className="completion-card is-visible" ref={completionRef}>
                  <div className="completion-kicker">Kuis Selesai</div>
                  <div className="completion-grade">{gradeVal}</div>
                  <h3 className="completion-title">
                    {gradeVal >= 85
                      ? 'Sangat Baik'
                      : gradeVal >= 70
                        ? 'Cukup Baik'
                        : 'Perlu Latihan Lagi'}
                  </h3>
                  <p className="completion-desc">
                    {gradeVal >= 85
                      ? 'Kamu telah menguasai materi ini dengan sangat baik.'
                      : gradeVal >= 70
                        ? 'Pemahamanmu sudah baik. Terus tingkatkan dengan latihan rutin.'
                        : 'Pelajari kembali materi terkait lalu coba kerjakan ulang.'}
                  </p>
                  <div className="completion-score-meta">
                    {scoreVal} dari {totalQuestions} soal dijawab benar
                  </div>
                  <div className="completion-actions">
                    <button type="button" className="btn btn-primary btn-sm" onClick={backToCatalog}>
                      Kembali ke Daftar Kuis
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={resetNew}>
                      Acak Soal Baru
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={retrySame}>
                      Ulangi Kuis Ini
                    </button>
                  </div>
                </div>
              )}

              <div className="block-actions">
                <button type="button" className="btn btn-outline btn-sm" onClick={backToCatalog}>
                  Kembali ke Daftar Kuis
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={resetNew}>
                  Acak Soal Baru
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
      <BottomNav />
    </>
  );
}
