import { Link } from 'react-router-dom';
import { allLessons, lessonMap, levels } from '../data';
import { useStore } from '../lib/store';
import { Mascot } from '../components/Mascot';
import { levelProgress } from '../components/LevelCard';
import { Jp } from '../lib/text';

export function MePage() {
  const { progress, settings, setSettings, reset } = useStore();
  const doneCount = Object.keys(progress.done).length;
  const rank =
    progress.xp >= 5000 ? '文法の神 👑' : progress.xp >= 2000 ? '師範 🥋' : progress.xp >= 800 ? '中級者 🍡' : progress.xp >= 200 ? '見習い 🌱' : 'たまご 🥚';

  return (
    <div className="me-page">
      <section className="card hero small-hero">
        <div className="hero-mascot">
          <Mascot mood="happy" size={90} />
        </div>
        <div className="hero-text">
          <span className="hero-kicker">현재 등급</span>
          <h1 className="jp">{rank}</h1>
        </div>
      </section>

      <div className="stats">
        <div className="card stat" style={{ ['--accent' as string]: 'var(--mint)' }}>
          <b>{doneCount}</b>
          <span>완료 / {allLessons.length}</span>
        </div>
        <div className="card stat" style={{ ['--accent' as string]: 'var(--yellow)' }}>
          <b>{progress.xp}</b>
          <span>XP</span>
        </div>
        <div className="card stat" style={{ ['--accent' as string]: 'var(--orange)' }}>
          <b>{progress.streak.count}</b>
          <span>연속 학습일</span>
        </div>
        <Link to="/quiz" className="card stat" style={{ ['--accent' as string]: 'var(--red)' }}>
          <b>{progress.wrong.length}</b>
          <span>오답 노트 →</span>
        </Link>
      </div>

      <h2 className="section-title">코스별 진도</h2>
      <div className="card">
        {levels.map((l) => {
          const p = levelProgress(l, progress.done);
          return (
            <Link to={`/level/${l.id}`} key={l.id} className="bar-row">
              <span className="bar-label">
                {l.emoji} {l.title}
              </span>
              <div className="progress small grow" style={{ ['--accent' as string]: l.color }}>
                <div className="progress-bar" style={{ width: `${p.pct}%` }} />
              </div>
              <span className="bar-pct">{p.pct}%</span>
            </Link>
          );
        })}
      </div>

      <h2 className="section-title">★ 북마크</h2>
      {progress.bookmarks.length ? (
        <ul className="lesson-list">
          {progress.bookmarks
            .map((id) => lessonMap[id])
            .filter(Boolean)
            .map(({ lesson, level }) => (
              <li key={lesson.id}>
                <Link to={`/lesson/${lesson.id}`} className="card lesson-row">
                  <span className="tag" style={{ background: level.color }}>
                    {level.badge}
                  </span>
                  <span className="lesson-main">
                    <span className="lesson-title">{lesson.title}</span>
                    <Jp text={lesson.pattern} className="lesson-pattern" />
                  </span>
                  <span className="chev">›</span>
                </Link>
              </li>
            ))}
        </ul>
      ) : (
        <p className="muted">레슨 화면의 ☆ 버튼으로 북마크할 수 있어요.</p>
      )}

      <h2 className="section-title">설정</h2>
      <div className="card toggles col">
        <label className="switch">
          <input type="checkbox" checked={settings.furigana} onChange={(e) => setSettings({ furigana: e.target.checked })} />
          <span className="slider" /> 후리가나 표시
        </label>
        <label className="switch">
          <input type="checkbox" checked={settings.showKo} onChange={(e) => setSettings({ showKo: e.target.checked })} />
          <span className="slider" /> 예문 번역 항상 보기
        </label>
        <button
          className="btn btn-danger"
          onClick={() => {
            if (confirm('모든 학습 기록을 초기화할까요? 되돌릴 수 없어요.')) reset();
          }}
        >
          학습 기록 초기화
        </button>
      </div>
    </div>
  );
}
