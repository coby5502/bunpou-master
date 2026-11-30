import { Link, useParams } from 'react-router-dom';
import { levelMap } from '../data';
import { useStore } from '../lib/store';
import { Jp } from '../lib/text';
import { levelProgress } from '../components/LevelCard';
import { NotFound } from './NotFound';

export function LevelPage() {
  const { levelId = '' } = useParams();
  const { progress } = useStore();
  const level = levelMap[levelId];
  if (!level) return <NotFound />;
  const p = levelProgress(level, progress.done);

  return (
    <div className="level-page">
      <Link to="/" className="back">
        ← 홈
      </Link>
      <section className="card level-hero" style={{ ['--accent' as string]: level.color }}>
        <div className="level-hero-emoji">{level.emoji}</div>
        <div className="grow">
          <div className="row gap center-v">
            <span className="tag">{level.badge}</span>
            {level.subtitle !== level.badge && <span className="jp muted">{level.subtitle}</span>}
          </div>
          <h1>{level.title}</h1>
          <p>{level.description}</p>
          <div className="hero-progress">
            <div className="progress">
              <div className="progress-bar" style={{ width: `${p.pct}%` }} />
            </div>
            <span>
              {p.n}/{p.total}
            </span>
          </div>
        </div>
      </section>

      <div className="row gap wrap actions">
        <Link to={`/quiz?level=${level.id}`} className="btn btn-primary">
          ✏️ 코스 종합 퀴즈
        </Link>
      </div>

      <ol className="lesson-list">
        {level.lessons.map((l, i) => {
          const done = !!progress.done[l.id];
          const best = progress.best[l.id];
          return (
            <li key={l.id}>
              <Link to={`/lesson/${l.id}`} className={`card lesson-row ${done ? 'done' : ''}`}>
                <span className="lesson-no" style={{ background: done ? level.color : undefined }}>
                  {done ? '✓' : i + 1}
                </span>
                <span className="lesson-main">
                  <span className="lesson-title">{l.title}</span>
                  <Jp text={l.pattern} className="lesson-pattern" />
                </span>
                {best !== undefined && <span className="best">{best}%</span>}
                {progress.bookmarks.includes(l.id) && <span className="star">★</span>}
                <span className="chev">›</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
