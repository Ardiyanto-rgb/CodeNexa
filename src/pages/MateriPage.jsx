import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BackgroundAccents from '../components/BackgroundAccents';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BottomNav from '../components/BottomNav';
import ChapterContent from '../components/materi/ChapterContent';
import { CHAPTER_HASH_MAP, SYLLABUS_ITEMS } from '../data/materiData';
import { getVisitedChapters, markChapterVisited } from '../data/store';
import '../styles/materi.css';

const INDEX_TO_HASH = {
  tujuan: '#tujuan',
  0: '#bab1',
  1: '#bab2',
  2: '#bab3',
  3: '#bab4',
  4: '#bab5',
  5: '#bab6',
  6: '#bab7'
};

export default function MateriPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const resolveChapter = useCallback(
    (hash) => (hash && Object.hasOwn(CHAPTER_HASH_MAP, hash) ? CHAPTER_HASH_MAP[hash] : 'tujuan'),
    []
  );

  const [activeChapter, setActiveChapter] = useState(() => resolveChapter(location.hash));
  const [visited, setVisited] = useState(() => getVisitedChapters());
  const [openSyllabus, setOpenSyllabus] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.title = 'Materi — CodeNexa';
  }, []);

  useEffect(() => {
    const ch = resolveChapter(location.hash);
    setActiveChapter(ch);
    if (typeof ch === 'number') {
      setVisited(markChapterVisited(ch));
    } else {
      setVisited(getVisitedChapters());
    }
  }, [location.hash, resolveChapter]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 768) setSidebarOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const showChapter = (idx) => {
    setSidebarOpen(false);
    setActiveChapter(idx);
    if (typeof idx === 'number') {
      setVisited(markChapterVisited(idx));
    } else {
      setVisited(getVisitedChapters());
    }
    const targetHash = INDEX_TO_HASH[idx] || '#tujuan';
    navigate(`/materi${targetHash}`, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSyllabus = (idx) => {
    setOpenSyllabus((prev) => (prev === idx ? null : idx));
  };

  const visitedCount = visited.length;
  const visitedPct = Math.round((visitedCount / 7) * 100);

  return (
    <>
      <BackgroundAccents />
      <Navbar
        showSidebarToggle
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />

      <div className={`overlay${sidebarOpen ? ' show' : ''}`} onClick={() => setSidebarOpen(false)} />

      <div className="layout">
        <aside className={`sidebar${sidebarOpen ? ' open' : ''}`} id="sidebar" aria-label="Navigasi bab">
          <div className="sidebar-section-title">Kurikulum</div>

          <button
            type="button"
            className={`sidebar-item${activeChapter === 'tujuan' ? ' active' : ''}`}
            onClick={() => showChapter('tujuan')}
          >
            <span className="item-num" style={{ background: '#2563eb', color: '#fff', fontSize: '0.68rem', fontWeight: 700 }}>
              TP
            </span>
            Tujuan Pembelajaran
          </button>

          <div className="sidebar-divider" />
          <div className="sidebar-section-title">Daftar Bab</div>

          {SYLLABUS_ITEMS.map((item) => (
            <button
              key={item.idx}
              type="button"
              className={`sidebar-item${activeChapter === item.idx ? ' active' : ''}`}
              onClick={() => showChapter(item.idx)}
            >
              <span className="item-num">{item.idx + 1}</span> {item.title}
            </button>
          ))}

          <div className="sidebar-divider" />
          <div className="sidebar-section-title">Latihan &amp; Hiburan</div>
          <Link className="sidebar-item" to="/kuis" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            <span className="item-num" style={{ background: 'var(--accent)', color: '#fff', fontSize: '0.68rem', fontWeight: 700 }}>
              K
            </span>
            Kuis Interaktif
          </Link>
          <Link className="sidebar-item" to="/game" style={{ color: '#2563eb', fontWeight: 600 }}>
            <span className="item-num" style={{ background: '#2563eb', color: '#fff', fontSize: '0.68rem', fontWeight: 700 }}>
              G
            </span>
            Mini Game Seru
          </Link>
        </aside>

        <main className="main-content" id="main-content">
          {activeChapter === 'tujuan' ? (
            <article className="chapter active" id="chtujuan" aria-labelledby="h1-tujuan">
              <header className="syllabus-header">
                <div className="syllabus-kicker">Informatika SMA Kelas X &middot; Kurikulum Merdeka</div>
                <h1 id="h1-tujuan">Tujuan Pembelajaran</h1>
                <p className="syllabus-lead">
                  Pilih bab untuk melihat sasaran kompetensi, atau langsung buka materinya.
                </p>
                <div className="syllabus-meta-bar">
                  <div className="syllabus-meta-tags">
                    <span>7 Bab</span>
                    <span className="meta-sep" aria-hidden="true">&middot;</span>
                    <span>Praktik Kode</span>
                    <span className="meta-sep" aria-hidden="true">&middot;</span>
                    <span>Kuis &amp; Game</span>
                  </div>
                  <div className="syllabus-progress" aria-live="polite">
                    <span>{visitedCount}/7 dibuka</span>
                    <span className="syllabus-progress-track">
                      <span className="syllabus-progress-fill" style={{ width: `${visitedPct}%` }} />
                    </span>
                  </div>
                </div>
              </header>

              <div className="syllabus-list">
                {SYLLABUS_ITEMS.map((item) => {
                  const isOpen = openSyllabus === item.idx;
                  const isVisited = visited.includes(item.idx);
                  return (
                    <div
                      key={item.idx}
                      className={`syllabus-item${isOpen ? ' is-open' : ''}${isVisited ? ' is-visited' : ''}`}
                      data-ch={item.idx}
                    >
                      <div className="syllabus-row">
                        <button
                          type="button"
                          className="syllabus-trigger"
                          aria-expanded={isOpen}
                          aria-controls={`syl-panel-${item.idx}`}
                          onClick={() => toggleSyllabus(item.idx)}
                        >
                          <span className="syl-num">{item.num}</span>
                          <span className="syl-info">
                            <span className="syl-title">{item.title}</span>
                            <span className="syl-sub">{item.sub}</span>
                          </span>
                          <span className="syl-chevron" aria-hidden="true">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="6 9 12 15 18 9" />
                            </svg>
                          </span>
                        </button>
                        <button
                          type="button"
                          className="syl-open-btn"
                          title={`Buka Bab ${item.idx + 1}`}
                          onClick={() => showChapter(item.idx)}
                        >
                          Buka
                        </button>
                      </div>
                      <div className="syllabus-panel" id={`syl-panel-${item.idx}`} hidden={!isOpen}>
                        <div className="syllabus-panel-inner">
                          <div className="syl-panel-label">Sasaran Pembelajaran</div>
                          <ul className="syl-targets">
                            {item.targets.map((target, tIdx) => (
                              <li key={tIdx} dangerouslySetInnerHTML={{ __html: target }} />
                            ))}
                          </ul>
                          <button type="button" className="syl-cta" onClick={() => showChapter(item.idx)}>
                            Mulai Pelajari Bab {item.idx + 1}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="syllabus-footer-action">
                <button type="button" className="btn btn-primary" onClick={() => showChapter(0)}>
                  Mulai Bab 1
                </button>
                <Link className="syllabus-quiz-link" to="/kuis">
                  Langsung ke Kuis
                </Link>
              </div>
            </article>
          ) : (
            <ChapterContent chapterIdx={activeChapter} onNavigate={showChapter} />
          )}
        </main>
      </div>

      <Footer />
      <BottomNav />
    </>
  );
}
