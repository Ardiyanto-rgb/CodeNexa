import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import BackgroundAccents from '../components/BackgroundAccents';
import '../styles/welcome.css';

const MASCOT_MESSAGES = [
  'Ayo mulai ngoding! ⚡',
  'Siap taklukkan 7 Bab? 👍',
  'Pahami logika, baru kode!',
  'Coba Kuis & Mini Game yuk!'
];

const MARQUEE_ITEMS = [
  'Materi Terstruktur',
  '7 Bab Kurikulum',
  'Praktik Kode',
  'Kuis Interaktif',
  'Mini Game'
];

export default function HomePage() {
  const [msgIdx, setMsgIdx] = useState(0);
  const [isHopping, setIsHopping] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const hideTimerRef = useRef(null);

  useEffect(() => {
    document.title = 'CodeNexa | Platform Pembelajaran Pemrograman';
    document.body.classList.add('welcome-body');
    return () => {
      document.body.classList.remove('welcome-body');
      clearTimeout(hideTimerRef.current);
    };
  }, []);

  const handleMascotClick = () => {
    setMsgIdx((prev) => (prev + 1) % MASCOT_MESSAGES.length);
    setIsHopping(false);
    setShowBubble(true);
    requestAnimationFrame(() => {
      setIsHopping(true);
    });

    clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setShowBubble(false);
    }, 2400);
  };

  return (
    <>
      <BackgroundAccents variant="welcome" />

      <header className="navbar-wrapper">
        <nav className="navbar floating-navbar" aria-label="Identitas Platform">
          <Link to="/" className="nav-logo" aria-label="CodeNexa Beranda">
            <img src="/img/logo.png" alt="Logo CodeNexa" className="logo-img" />
            <span className="logo-text">
              Code<span className="logo-accent">Nexa</span>
            </span>
          </Link>
          <div className="nav-actions">
            <span className="nav-univ-logo" title="Universitas Nurul Huda">
              <img src="/img/logo-unuha.png" alt="Logo Universitas Nurul Huda" />
            </span>
          </div>
        </nav>
      </header>

      <main className="hero-main">
        <section className="hero-container">
          <div className="hero-content">
            <h1 className="hero-title">
              <span className="title-line">Belajar</span>
              <span className="title-line title-highlight">Pemrograman</span>
              <span className="title-line">Aplikasi &amp; Web</span>
            </h1>

            <p className="hero-subtitle">
              Algoritma, HTML, CSS, hingga JavaScript dalam materi terstruktur, kuis interaktif, dan mini game.
            </p>

            <div className="hero-cta-wrapper">
              <Link to="/materi#tujuan" className="btn-start-learning" id="btn-mulai-belajar">
                Mulai Belajar
              </Link>
              <Link to="/kuis" className="btn-secondary-link">
                Coba Kuis
              </Link>
            </div>

            <div className="category-marquee" aria-label="Fitur Pembelajaran">
              <div className="marquee-track">
                {[0, 1].map((dup) => (
                  <div className="marquee-group" key={dup} aria-hidden={dup === 1 ? 'true' : undefined}>
                    {MARQUEE_ITEMS.map((item) => (
                      <span key={`${dup}-${item}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 'inherit' }}>
                        <span className="marquee-item">{item}</span>
                        <span className="marquee-sep" aria-hidden="true">/</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-visual-stage">
              <img
                src="/img/hero-laptop-transparent.png"
                alt="Ilustrasi Laptop Pemrograman dengan buku HTML, CSS, dan JavaScript"
                className="hero-illustration-img"
                loading="eager"
              />
              <button
                type="button"
                className={`sonic-mascot-wrap${isHopping ? ' is-hopping' : ''}${showBubble ? ' show-bubble' : ''}`}
                id="sonic-mascot-btn"
                aria-label="Maskot Sonic CodeNexa, klik untuk pesan semangat belajar"
                onClick={handleMascotClick}
                onAnimationEnd={() => setIsHopping(false)}
              >
                <span className="sonic-bubble" id="sonic-bubble" role="status" aria-live="polite">
                  {MASCOT_MESSAGES[msgIdx]}
                </span>
                <span className="sonic-glow" aria-hidden="true" />
                <img
                  src="/img/sonic-mascot.png"
                  alt="Maskot Sonic memberi jempol"
                  className="sonic-mascot-img"
                  loading="eager"
                />
                <span className="sonic-shadow" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="simple-landing-footer">
        <p className="credit-name">
          Dikembangkan oleh <strong>Meilana Ardiyanto</strong>
        </p>
        <p className="credit-meta">
          <span>NIM 2483207048</span>
          <span className="credit-dot" aria-hidden="true" />
          <span>Pendidikan Teknologi Informasi</span>
        </p>
      </footer>
    </>
  );
}
