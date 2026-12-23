import { useCallback, useEffect, useRef, useState } from 'react';
import { recordGameResult } from '../../data/store';
import { GameBGM, SoundFX } from '../../utils/sound';

const BASE_CARDS = [
  { id: 1, text: 'Searching', icon: '🔍' },
  { id: 1, text: 'Searching', icon: '🔍' },
  { id: 2, text: 'Coding', icon: '💻' },
  { id: 2, text: 'Coding', icon: '💻' },
  { id: 3, text: 'Web Browser', icon: '🌐' },
  { id: 3, text: 'Web Browser', icon: '🌐' },
  { id: 4, text: 'Function', icon: '⚙️' },
  { id: 4, text: 'Function', icon: '⚙️' },
  { id: 5, text: 'CSS Style', icon: '🎨' },
  { id: 5, text: 'CSS Style', icon: '🎨' },
  { id: 6, text: 'Variable', icon: '📦' },
  { id: 6, text: 'Variable', icon: '📦' },
  { id: 7, text: 'JavaScript', icon: '⚡' },
  { id: 7, text: 'JavaScript', icon: '⚡' },
  { id: 8, text: 'Security', icon: '🛡️' },
  { id: 8, text: 'Security', icon: '🛡️' }
];

function shuffleCards() {
  const arr = [...BASE_CARDS];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function MemoryGame({ onStatsChange }) {
  const [phase, setPhase] = useState('intro'); // 'intro' | 'playing' | 'won'
  const [cards, setCards] = useState([]);
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedIndices, setMatchedIndices] = useState([]);
  const [mismatchIndices, setMismatchIndices] = useState([]);
  const [turns, setTurns] = useState(0);
  const [seconds, setSeconds] = useState(0);

  const timerRef = useRef(null);
  const matchTimeoutRef = useRef(null);
  const mismatchTimeoutRef = useRef(null);
  const isLockedRef = useRef(false);
  const turnsRef = useRef(0);
  const secondsRef = useRef(0);

  const matchedPairs = matchedIndices.length / 2;

  useEffect(() => {
    onStatsChange({
      stat1: { label: 'Pasangan', value: `${matchedPairs} / 8`, highlight: true },
      stat2: { label: 'Waktu', value: `${seconds}s` },
      stat3: { label: 'Langkah', value: `${turns}` },
      stat4: { label: 'Target', value: '8 Pasang' }
    });
  }, [matchedPairs, seconds, turns, onStatsChange]);

  const clearTimers = useCallback(() => {
    clearInterval(timerRef.current);
    clearTimeout(matchTimeoutRef.current);
    clearTimeout(mismatchTimeoutRef.current);
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      GameBGM.stop();
    };
  }, [clearTimers]);

  const startGame = () => {
    clearTimers();
    isLockedRef.current = false;
    turnsRef.current = 0;
    secondsRef.current = 0;
    setCards(shuffleCards());
    setFlippedIndices([]);
    setMatchedIndices([]);
    setMismatchIndices([]);
    setTurns(0);
    setSeconds(0);
    setPhase('playing');
    GameBGM.start();

    timerRef.current = setInterval(() => {
      secondsRef.current += 1;
      setSeconds(secondsRef.current);
    }, 1000);
  };

  const handleFlip = (idx) => {
    if (phase !== 'playing' || isLockedRef.current) return;
    if (flippedIndices.includes(idx) || matchedIndices.includes(idx)) return;
    if (flippedIndices.length >= 2) return;

    SoundFX.play('flip');
    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      turnsRef.current += 1;
      setTurns(turnsRef.current);
      isLockedRef.current = true;

      const [i1, i2] = nextFlipped;
      if (cards[i1].id === cards[i2].id) {
        matchTimeoutRef.current = setTimeout(() => {
          SoundFX.play('match');
          setMatchedIndices((prev) => {
            const updated = [...prev, i1, i2];
            if (updated.length === BASE_CARDS.length) {
              clearInterval(timerRef.current);
              GameBGM.stop();
              SoundFX.play('win');
              recordGameResult('memory', {
                turns: turnsRef.current,
                seconds: secondsRef.current
              });
              setPhase('won');
            }
            return updated;
          });
          setFlippedIndices([]);
          isLockedRef.current = false;
        }, 350);
      } else {
        matchTimeoutRef.current = setTimeout(() => {
          setMismatchIndices([i1, i2]);
          mismatchTimeoutRef.current = setTimeout(() => {
            setMismatchIndices([]);
            setFlippedIndices([]);
            isLockedRef.current = false;
          }, 350);
        }, 500);
      }
    }
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleFlip(idx);
    }
  };

  return (
    <>
      <div className="memory-grid" id="memory-grid">
        {phase === 'intro'
          ? Array.from({ length: 16 }).map((_, idx) => (
              <div key={idx} className="memory-card preview-card" aria-hidden="true">
                <div className="card-face card-back">&lt;/&gt;</div>
              </div>
            ))
          : cards.map((card, idx) => {
              const isFlipped = flippedIndices.includes(idx) || matchedIndices.includes(idx);
              const isMatched = matchedIndices.includes(idx);
              const isMismatch = mismatchIndices.includes(idx);
              return (
                <div
                  key={idx}
                  className={`memory-card${isFlipped ? ' flipped' : ''}${isMatched ? ' matched' : ''}${isMismatch ? ' mismatch' : ''}`}
                  id={`mcard-${idx}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleFlip(idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  aria-label={`Kartu nomor ${idx + 1}`}
                >
                  <div className="card-face card-back">&lt;/&gt;</div>
                  <div className="card-face card-front">
                    <span className="card-icon" aria-hidden="true">{card.icon}</span>
                    <span className="card-text">{card.text}</span>
                  </div>
                </div>
              );
            })}
      </div>

      <div
        className={`game-overlay-modal${phase === 'playing' ? ' is-hidden' : ''}`}
        id="game-modal"
        aria-hidden={phase === 'playing'}
      >
        {phase === 'intro' ? (
          <>
            <div className="game-modal-icon">🃏</div>
            <h2 className="game-modal-title">Memory Match</h2>
            <p className="game-modal-desc">
              Buka kartu dan temukan pasangan gambar yang sama. Selesaikan semua 8 pasang dengan langkah paling sedikit!
            </p>
            <button type="button" className="btn-game-play" onClick={startGame}>
              ▶ Mulai Main
            </button>
          </>
        ) : (
          <>
            <div className="game-modal-icon">🎉</div>
            <h2 className="game-modal-title">Hebat! Semua Pasangan Ditemukan</h2>
            <div className="game-score-banner">
              {turns} Langkah &bull; Waktu: {seconds} Detik
            </div>
            <p className="game-modal-desc">Daya ingat visualmu luar biasa tajam!</p>
            <button type="button" className="btn-game-play" onClick={startGame}>
              🔄 Main Lagi
            </button>
          </>
        )}
      </div>
    </>
  );
}
