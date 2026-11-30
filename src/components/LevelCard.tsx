import { Link } from 'react-router-dom';
import type { Level } from '../types';
import { useStore } from '../lib/store';

export function levelProgress(level: Level, done: Record<string, number>) {
  const n = level.lessons.filter((l) => done[l.id]).length;
  return { n, total: level.lessons.length, pct: level.lessons.length ? Math.round((n / level.lessons.length) * 100) : 0 };
}

export function LevelCard({ level }: { level: Level }) {
  const { progress } = useStore();
  const p = levelProgress(level, progress.done);
  return (
    <Link to={`/level/${level.id}`} className="card level-card" style={{ ['--accent' as string]: level.color }}>
      <div className="level-card-top">
        <span className="level-emoji">{level.emoji}</span>
        <span className="tag">{level.badge}</span>
      </div>
      <div className="level-title">{level.title}</div>
      <div className="level-sub jp">{level.subtitle}</div>
      <p className="level-desc">{level.description}</p>
      <div className="level-foot">
        <div className="progress small">
          <div className="progress-bar" style={{ width: `${p.pct}%` }} />
        </div>
        <span className="level-count">
          {p.n}/{p.total}
        </span>
      </div>
    </Link>
  );
}
