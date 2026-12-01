import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useStore } from '../lib/store';
import { Icon, type IconName } from './Icon';

const tabs: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: '홈', icon: 'home', end: true },
  { to: '/quiz', label: '퀴즈', icon: 'quiz' },
  { to: '/search', label: '검색', icon: 'search' },
  { to: '/downloads', label: '자료', icon: 'file' },
  { to: '/me', label: '마이', icon: 'user' },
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
          <Link to="/" className="logo" aria-label="홈">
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
            <span className="chip" title="연속 학습일">
              <Icon name="flame" size={14} /> {progress.streak.count}일
            </span>
            <span className="chip" title="경험치">
              {progress.xp} XP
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
            <Icon name={t.icon} size={22} className="tab-icon" />
            <span className="tab-label">{t.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
