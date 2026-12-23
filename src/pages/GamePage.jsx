import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BackgroundAccents from '../components/BackgroundAccents';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BottomNav from '../components/BottomNav';
import BugSmasher from '../components/games/BugSmasher';
import MemoryGame from '../components/games/MemoryGame';
import SpeedCode from '../components/games/SpeedCode';
import { GameBGM, SoundFX } from '../utils/sound';
import '../styles/game.css';

const DEFAULT_STATS = {
  stat1: { label: 'Skor', value: '0', highlight: true },
  stat2: { label: 'Sisa Waktu', value: '30s' },
  stat3: { label: 'Combo', value: '0x' },
  stat4: { label: 'Rekor Terbaik', value: '0' }
};

export default function GamePage() {
  const [mode, setMode] = useState('bug');
  const [soundEnabled, setSoundEnabled] = useState(SoundFX.enabled);
  const [stats, setStats] = useState(DEFAULT_STATS);

  useEffect(() => {
    document.title = 'Arena Game Mini — CodeNexa';
    GameBGM.init();
    return () => {
      GameBGM.stop();
    };
  }, []);

  const handleStatsChange = useCallback((nextStats) => {
    setStats(nextStats);
  }, []);

  const handleToggleSound = () => {
    const enabled = SoundFX.toggle();
    setSoundEnabled(enabled);
  };

  const handleSelectMode = (nextMode) => {
    if (nextMode === mode) return;
    GameBGM.stop();
    setMode(nextMode);
  };

  return (
    <>
      <BackgroundAccents />
      <Navbar />

      <main className="game-page">
        <header className="game-header">
          <div className="game-kicker">Mini Game &middot; Latihan Interaktif</div>
          <h1>Arena Mini Game</h1>
          <p className="game-lead">
            Segarkan pikiran sekaligus asah refleks dan daya ingat seputar dasar pemrograman.
          </p>

          <div className="game-controls-bar">
            <div className="game-tabs" role="tablist" aria-label="Pilih Mode Game">
              <button
                type="button"
                className={`game-tab-btn${mode === 'bug' ? ' active' : ''}`}
                onClick={() => handleSelectMode('bug')}
              >
                Basmi Bug
              </button>
              <button
                type="button"
                className={`game-tab-btn${mode === 'memory' ? ' active' : ''}`}
                onClick={() => handleSelectMode('memory')}
              >
                Memory Match
              </button>
              <button
                type="button"
                className={`game-tab-btn${mode === 'speed' ? ' active' : ''}`}
                onClick={() => handleSelectMode('speed')}
              >
                Tebak Kilat
              </button>
            </div>

            <button
              type="button"
              className={`sound-toggle-btn${!soundEnabled ? ' is-muted' : ''}`}
              id="sound-toggle-btn"
              onClick={handleToggleSound}
              aria-label="Toggle suara efek game"
            >
              {soundEnabled ? 'Suara: Aktif' : 'Suara: Mati'}
            </button>
          </div>

          <div className="game-stats-row">
            <div className="game-stat-card">
              <span className="game-stat-label">{stats.stat1.label}</span>
              <span className={`game-stat-value${stats.stat1.highlight ? ' highlight' : ''}`}>
                {stats.stat1.value}
              </span>
            </div>
            <span className="game-stat-sep" aria-hidden="true" />
            <div className="game-stat-card">
              <span className="game-stat-label">{stats.stat2.label}</span>
              <span className="game-stat-value">{stats.stat2.value}</span>
            </div>
            <span className="game-stat-sep" aria-hidden="true" />
            <div className="game-stat-card">
              <span className="game-stat-label">{stats.stat3.label}</span>
              <span className="game-stat-value">{stats.stat3.value}</span>
            </div>
            <span className="game-stat-sep" aria-hidden="true" />
            <div className="game-stat-card">
              <span className="game-stat-label">{stats.stat4.label}</span>
              <span className="game-stat-value">{stats.stat4.value}</span>
            </div>
          </div>
        </header>

        <section key={mode} className="game-screen-wrapper is-entering" id="game-stage" aria-label="Area Permainan">
          {mode === 'bug' && <BugSmasher onStatsChange={handleStatsChange} />}
          {mode === 'memory' && <MemoryGame onStatsChange={handleStatsChange} />}
          {mode === 'speed' && <SpeedCode onStatsChange={handleStatsChange} />}
        </section>

        <div className="game-bottom-nav">
          <Link className="game-nav-link" to="/materi">Kembali ke Materi</Link>
          <Link className="btn btn-outline btn-sm" to="/kuis">Latihan Kuis</Link>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </>
  );
}
