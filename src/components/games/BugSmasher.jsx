import { useCallback, useEffect, useRef, useState } from 'react';
import { getGameRecords, recordGameResult } from '../../data/store';
import { GameBGM, SoundFX } from '../../utils/sound';

const TOTAL_HOLES = 9;
const GAME_DURATION = 30;

export default function BugSmasher({ onStatsChange }) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [combo, setCombo] = useState(0);
  const [highScore, setHighScore] = useState(() => getGameRecords().bug.bestScore || 0);
  const [phase, setPhase] = useState('intro'); // 'intro' | 'playing' | 'over'
  const [activeHole, setActiveHole] = useState(null); // { idx, char, type }
  const [whackedHole, setWhackedHole] = useState(null);
  const [particles, setParticles] = useState([]);

  const timerRef = useRef(null);
  const peepRef = useRef(null);
  const particleIdRef = useRef(0);
  const isPlayingRef = useRef(false);
  const lastHoleRef = useRef(null);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);

  useEffect(() => {
    onStatsChange({
      stat1: { label: 'Skor', value: String(score), highlight: true },
      stat2: { label: 'Sisa Waktu', value: `${timeLeft}s` },
      stat3: { label: 'Combo', value: `${combo}x` },
      stat4: { label: 'Rekor Terbaik', value: String(highScore) }
    });
  }, [score, timeLeft, combo, highScore, onStatsChange]);

  const clearTimers = useCallback(() => {
    clearInterval(timerRef.current);
    clearTimeout(peepRef.current);
  }, []);

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      clearTimers();
      GameBGM.stop();
    };
  }, [clearTimers]);

  const pickRandomHole = () => {
    let idx = Math.floor(Math.random() * TOTAL_HOLES);
    if (idx === lastHoleRef.current) {
      idx = (idx + 1 + Math.floor(Math.random() * (TOTAL_HOLES - 1))) % TOTAL_HOLES;
    }
    lastHoleRef.current = idx;
    return idx;
  };

  const peep = useCallback(() => {
    if (!isPlayingRef.current) return;
    const idx = pickRandomHole();
    const rand = Math.random();
    let char = '🐞';
    let type = 'normal';

    if (rand < 0.18) {
      char = '💣';
      type = 'bomb';
    } else if (rand < 0.35) {
      char = '⭐';
      type = 'gold';
    } else if (rand < 0.65) {
      char = '🪳';
      type = 'normal';
    }

    setActiveHole({ idx, char, type });
    setWhackedHole(null);

    const peepTime = Math.floor(Math.random() * 500) + 650;
    peepRef.current = setTimeout(() => {
      setActiveHole(null);
      if (isPlayingRef.current) peep();
    }, peepTime);
  }, []);

  const endGame = useCallback(() => {
    isPlayingRef.current = false;
    clearTimers();
    GameBGM.stop();
    setActiveHole(null);
    setWhackedHole(null);

    const finalScore = scoreRef.current;
    const records = recordGameResult('bug', { score: finalScore });
    setHighScore(records.bug.bestScore || 0);
    setPhase('over');
    SoundFX.play('win');
  }, [clearTimers]);

  const startGame = () => {
    clearTimers();
    scoreRef.current = 0;
    comboRef.current = 0;
    isPlayingRef.current = true;
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setCombo(0);
    setActiveHole(null);
    setWhackedHole(null);
    setParticles([]);
    setPhase('playing');
    GameBGM.start();

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          endGame();
          return 0;
        }
        return next;
      });
    }, 1000);

    peep();
  };

  const spawnParticle = (holeIdx, text, isNeg = false) => {
    const id = ++particleIdRef.current;
    setParticles((prev) => [...prev, { id, holeIdx, text, isNeg }]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 600);
  };

  const whack = (idx) => {
    if (!isPlayingRef.current) return;
    if (!activeHole || activeHole.idx !== idx || whackedHole === idx) return;

    const { type } = activeHole;
    setWhackedHole(idx);
    setActiveHole(null);

    clearTimeout(peepRef.current);
    peepRef.current = setTimeout(() => {
      setWhackedHole(null);
      if (isPlayingRef.current) peep();
    }, 280);

    let pts = 10;
    if (type === 'bomb') {
      pts = -20;
      comboRef.current = 0;
      SoundFX.play('bomb');
      spawnParticle(idx, '-20 💣', true);
    } else if (type === 'gold') {
      comboRef.current += 1;
      pts = 25 + (comboRef.current > 2 ? 10 : 0);
      SoundFX.play('match');
      spawnParticle(idx, `+${pts} ⭐`, false);
    } else {
      comboRef.current += 1;
      pts = 10 + (comboRef.current > 3 ? 5 : 0);
      SoundFX.play('hit');
      spawnParticle(idx, `+${pts}`, false);
    }

    scoreRef.current = Math.max(0, scoreRef.current + pts);
    setCombo(comboRef.current);
    setScore(scoreRef.current);
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      whack(idx);
    }
  };

  return (
    <>
      <div className="bug-game-container">
        <div className="bug-grid" id="bug-grid">
          {Array.from({ length: TOTAL_HOLES }).map((_, i) => {
            const isUp = activeHole && activeHole.idx === i;
            const isWhacked = whackedHole === i;
            return (
              <div
                key={i}
                className={`bug-hole${isUp ? ' up' : ''}${isWhacked ? ' whacked' : ''}`}
                id={`hole-${i}`}
                role="button"
                tabIndex={0}
                onClick={() => whack(i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                aria-label={`Lubang bug ${i + 1}`}
              >
                <div className="bug-character" id={`bug-${i}`}>
                  {isUp ? activeHole.char : '🐞'}
                </div>
                {particles
                  .filter((p) => p.holeIdx === i)
                  .map((p) => (
                    <div
                      key={p.id}
                      className={`float-point${p.isNeg ? ' neg' : ''}`}
                      style={{ left: '40%', top: '25%' }}
                    >
                      {p.text}
                    </div>
                  ))}
              </div>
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
            <div className="game-modal-icon">🐞</div>
            <h2 className="game-modal-title">Basmi Bug Kode!</h2>
            <p className="game-modal-desc">
              Terminal diserang bug! Tangkap bug sebanyak mungkin dalam waktu 30 detik. Hindari bom 💣 yang mengurangi skor!
            </p>
            <button type="button" className="btn-game-play" onClick={startGame}>
              ▶ Mulai Main (30 Detik)
            </button>
          </>
        ) : (
          <>
            <div className="game-modal-icon">🏆</div>
            <h2 className="game-modal-title">Waktu Habis!</h2>
            <div className="game-score-banner">Skor Kamu: {score} Poin</div>
            <p className="game-modal-desc">
              {score >= 120
                ? 'Gila keren banget! Kamu programmer pembasmi bug sejati!'
                : score >= 60
                  ? 'Mantap! Bug-bug berhasil dibersihkan dengan baik!'
                  : 'Bagus! Terus latih refleksmu membasmi bug kode.'}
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
