import { Link } from 'react-router-dom';
import type { Level } from '../types';
import { useStore } from '../lib/store';

export function levelProgress(level: Level, done: Record<string, number>) {
  const n = level.lessons.filter((l) => done[l.id]).length;
  return { n, total: level.lessons.length, pct: level.lessons.length ? Math.round((n / level.lessons.length) * 100) : 0 };
}

export function LevelBadge({ level, size = 'md' }: { level: Level; size?: 'md' | 'lg' }) {
  return (
    <span className={`level-badge ${size}`} style={{ ['--accent' as string]: level.color }}>
      {level.badge}
    </span>
  );
}

export function LevelCard({ level }: { level: Level }) {
  const { progress } = useStore();
  const p = levelProgress(level, progress.done);
  return (
    <Link to={`/level/${level.id}`} className="card level-card" style={{ ['--accent' as string]: level.color }}>
      <div className="level-card-top">
        <LevelBadge level={level} />
        <span className="level-count">
          {p.n}/{p.total}
        </span>
      </div>
      <div className="level-title">{level.title}</div>
      {level.subtitle !== level.badge && <div className="level-sub jp">{level.subtitle}</div>}
      <p className="level-desc">{level.description}</p>
      <div className="progress small">
        <div className="progress-bar" style={{ width: `${p.pct}%` }} />
      </div>
    </Link>
  );
}
