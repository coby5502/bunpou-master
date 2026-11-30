import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useStore } from '../lib/store';

const tabs = [
  { to: '/', label: '홈', icon: '🏠', end: true },
  { to: '/quiz', label: '퀴즈', icon: '✏️' },
  { to: '/search', label: '검색', icon: '🔍' },
  { to: '/me', label: '마이', icon: '🍙' },
];

export function Layout() {
  const { progress } = useStore();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="logo">
            <span className="logo-mark">文</span>
            <span className="logo-text">
              ぶんぽう<b>MASTER</b>
            </span>
          </Link>
          <nav className="topnav">
            {tabs.map((t) => (
              <NavLink key={t.to} to={t.to} end={t.end} className="topnav-link">
                {t.label}
              </NavLink>
            ))}
          </nav>
          <div className="stat-chips">
            <span className="chip chip-fire" title="연속 학습일">
              🔥 {progress.streak.count}
            </span>
            <span className="chip chip-xp" title="경험치">
              ⭐ {progress.xp}
            </span>
          </div>
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <nav className="tabbar" aria-label="하단 메뉴">
        {tabs.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className="tab">
            <span className="tab-icon">{t.icon}</span>
            <span className="tab-label">{t.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
