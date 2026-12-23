import { useCallback, useEffect, useRef, useState } from 'react';
import { recordGameResult } from '../../data/store';
import { GameBGM, SoundFX } from '../../utils/sound';

const BASE_QUESTIONS = [
  { code: 'console.log(2 + "2")', q: 'Berapa output kode JavaScript di atas?', opts: ['"22"', '4', 'NaN', 'Error'], ans: 0 },
  { code: 'typeof true', q: 'Tipe data dari nilai tersebut adalah?', opts: ['string', 'boolean', 'undefined', 'object'], ans: 1 },
  { code: '10 > 5 && 3 < 1', q: 'Hasil evaluasi logika di atas adalah?', opts: ['true', 'false', 'undefined', 'null'], ans: 1 },
  { code: '<a href="link">', q: 'Fungsi utama elemen HTML ini adalah?', opts: ['Menampilkan teks tebal', 'Membuat tautan/link', 'Membuat form input', 'Memuat video'], ans: 1 },
  { code: 'display: flex', q: 'Dalam CSS, properti ini mengatur?', opts: ['Ukuran font teks', 'Tata letak elemen fleksibel', 'Warna latar belakang', 'Animasi berputar'], ans: 1 },
  { code: '[1, 2, 3].length', q: 'Berapa panjang array tersebut?', opts: ['2', '3', '4', 'undefined'], ans: 1 },
  { code: 'let x = 5; x += 3;', q: 'Berapa nilai x sekarang?', opts: ['8', '15', '53', '5'], ans: 0 },
  { code: 'Math.max(4, 9, 2)', q: 'Output fungsi matematika ini adalah?', opts: ['4', '2', '9', '15'], ans: 2 }
];

const QUESTION_DURATION = 7000;

function shuffleQuestions() {
  const arr = [...BASE_QUESTIONS];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function SpeedCode({ onStatsChange }) {
  const [phase, setPhase] = useState('intro'); // 'intro' | 'playing' | 'over'
  const [questions, setQuestions] = useState(BASE_QUESTIONS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timerPct, setTimerPct] = useState(100);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [revealed, setRevealed] = useState(false);

  const timerRef = useRef(null);
  const nextTimeoutRef = useRef(null);
  const startTimeRef = useRef(0);
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const currentIndexRef = useRef(0);
  const questionsRef = useRef(BASE_QUESTIONS);

  useEffect(() => {
    onStatsChange({
      stat1: { label: 'Skor', value: String(score), highlight: true },
      stat2: { label: 'Soal', value: `${Math.min(currentIndex, questions.length)} / ${questions.length}` },
      stat3: { label: 'Streak', value: `${streak}🔥` },
      stat4: { label: 'Mode', value: 'Kilat' }
    });
  }, [score, currentIndex, questions.length, streak, onStatsChange]);

  const clearTimers = useCallback(() => {
    clearInterval(timerRef.current);
    clearTimeout(nextTimeoutRef.current);
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      GameBGM.stop();
    };
  }, [clearTimers]);

  const finishGame = useCallback(() => {
    clearTimers();
    GameBGM.stop();
    SoundFX.play('win');
    recordGameResult('speed', { score: scoreRef.current });
    setPhase('over');
  }, [clearTimers]);

  const advanceQuestion = useCallback(
    (delay) => {
      nextTimeoutRef.current = setTimeout(() => {
        const nextIdx = currentIndexRef.current + 1;
        if (nextIdx >= questionsRef.current.length) {
          setCurrentIndex(questionsRef.current.length);
          finishGame();
          return;
        }
        currentIndexRef.current = nextIdx;
        setCurrentIndex(nextIdx);
        setSelectedOpt(null);
        setRevealed(false);
        setTimerPct(100);
        startTimeRef.current = Date.now();

        clearInterval(timerRef.current);
        timerRef.current = setInterval(() => {
          const elapsed = Date.now() - startTimeRef.current;
          const rem = Math.max(0, QUESTION_DURATION - elapsed);
          setTimerPct((rem / QUESTION_DURATION) * 100);
          if (rem <= 0) {
            clearInterval(timerRef.current);
            SoundFX.play('bomb');
            streakRef.current = 0;
            setStreak(0);
            setRevealed(true);
            advanceQuestion(900);
          }
        }, 50);
      }, delay);
    },
    [finishGame]
  );

  const startQuestionTimer = () => {
    clearInterval(timerRef.current);
    setTimerPct(100);
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const rem = Math.max(0, QUESTION_DURATION - elapsed);
      setTimerPct((rem / QUESTION_DURATION) * 100);
      if (rem <= 0) {
        clearInterval(timerRef.current);
        SoundFX.play('bomb');
        streakRef.current = 0;
        setStreak(0);
        setRevealed(true);
        advanceQuestion(900);
      }
    }, 50);
  };

  const startGame = () => {
    clearTimers();
    const shuffled = shuffleQuestions();
    questionsRef.current = shuffled;
    currentIndexRef.current = 0;
    scoreRef.current = 0;
    streakRef.current = 0;

    setQuestions(shuffled);
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
    setSelectedOpt(null);
    setRevealed(false);
    setPhase('playing');
    GameBGM.start();
    startQuestionTimer();
  };

  const handleAnswer = (optIdx) => {
    if (phase !== 'playing' || revealed) return;
    clearInterval(timerRef.current);

    const q = questions[currentIndex];
    const isCorrect = optIdx === q.ans;
    setSelectedOpt(optIdx);
    setRevealed(true);

    if (isCorrect) {
      SoundFX.play('match');
      scoreRef.current += 10 + streakRef.current * 2;
      streakRef.current += 1;
    } else {
      SoundFX.play('bomb');
      streakRef.current = 0;
    }
    setScore(scoreRef.current);
    setStreak(streakRef.current);

    advanceQuestion(800);
  };

  const currentQ = questions[currentIndex] || questions[0];

  return (
    <>
      <div className="speed-game-container">
        <div className="speed-timer-bar">
          <div
            className="speed-timer-fill"
            style={{
              width: `${timerPct}%`,
              backgroundColor: timerPct < 30 ? '#ef4444' : '#2563eb'
            }}
          />
        </div>
        <div key={`code-${currentIndex}`} className={`speed-snippet-box${phase === 'playing' ? ' speed-prompt-enter' : ''}`}>
          {phase === 'intro' ? '</>' : currentQ.code}
        </div>
        <div key={`q-${currentIndex}`} className={`speed-question-text${phase === 'playing' ? ' speed-prompt-enter' : ''}`}>
          {phase === 'intro' ? '...' : currentQ.q}
        </div>
        <div key={`opts-${currentIndex}`} className={`speed-options-grid${phase === 'playing' ? ' speed-prompt-enter' : ''}`}>
          {phase !== 'intro' &&
            currentQ.opts.map((opt, i) => {
              let cls = 'speed-opt-btn';
              if (revealed) {
                if (i === currentQ.ans) cls += ' correct';
                else if (i === selectedOpt) cls += ' wrong';
              }
              return (
                <button
                  key={i}
                  type="button"
                  className={cls}
                  disabled={revealed}
                  onClick={() => handleAnswer(i)}
                >
                  {opt}
                </button>
              );
            })}
        </div>
      </div>

      <div
        className={`game-overlay-modal${phase === 'playing' ? ' is-hidden' : ''}`}
        id="game-modal"
        aria-hidden={phase === 'playing'}
      >
        {phase === 'intro' ? (
          <>
            <div className="game-modal-icon">⚡</div>
            <h2 className="game-modal-title">Tebak Kilat Kode!</h2>
            <p className="game-modal-desc">
              Kamu hanya punya waktu <strong>7 detik</strong> per pertanyaan. Jawab cepat dan kumpulkan streak tertinggi!
            </p>
            <button type="button" className="btn-game-play" onClick={startGame}>
              ▶ Mulai Tebak Kilat
            </button>
          </>
        ) : (
          <>
            <div className="game-modal-icon">🏆</div>
            <h2 className="game-modal-title">Tebak Kilat Selesai!</h2>
            <div className="game-score-banner">Total Skor: {score} Poin</div>
            <p className="game-modal-desc">
              Refleks kode kamu sangat responsif! Mau coba tantangan berikutnya?
            </p>
            <button type="button" className="btn-game-play" onClick={startGame}>
              🔄 Main Lagi
            </button>
          </>
        )}
      </div>
    </>
  );
}
