import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/materi', label: 'Materi' },
  { to: '/playground', label: 'Playground' },
  { to: '/kuis', label: 'Kuis' },
  { to: '/game', label: 'Game' }
];

export default function Navbar({ showSidebarToggle = false, sidebarOpen = false, onToggleSidebar }) {
  const [navOpen, setNavOpen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setNavOpen(false);
      }
    }
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  return (
    <nav className="navbar" ref={navRef}>
      <Link to="/" className="nav-logo" aria-label="CodeNexa Beranda">
        <img src="/img/logo.png" alt="Logo CodeNexa" className="logo-img" />
        <span className="logo-text">
          Code<span className="logo-accent">Nexa</span>
        </span>
      </Link>

      <div className={`nav-links${navOpen ? ' open' : ''}`} id="nav-links">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            onClick={() => setNavOpen(false)}
          >
            {item.label}
          </NavLink>
        ))}
      </div>

      {showSidebarToggle ? (
        <div className="nav-btn-group">
          <button
            type="button"
            className="menu-toggle"
            id="menu-toggle"
            onClick={() => setNavOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={navOpen}
          >
            ☰
          </button>
          <button
            type="button"
            className={`menu-toggle${sidebarOpen ? ' is-open' : ''}`}
            id="sidebar-toggle"
            onClick={onToggleSidebar}
            aria-label="Buka menu bab"
            aria-expanded={sidebarOpen}
          >
            ☰ Bab
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="menu-toggle"
          id="menu-toggle"
          onClick={() => setNavOpen((prev) => !prev)}
          aria-label="Toggle menu"
          aria-expanded={navOpen}
        >
          ☰
        </button>
      )}
    </nav>
  );
}
