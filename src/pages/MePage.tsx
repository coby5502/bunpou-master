import { Link } from 'react-router-dom';
import { allLessons, lessonMap, levels } from '../data';
import { useStore } from '../lib/store';
import { LevelBadge, levelProgress } from '../components/LevelCard';
import { Icon } from '../components/Icon';
import { Jp } from '../lib/text';

export function MePage() {
  const { progress, settings, setSettings, reset } = useStore();
  const doneCount = Object.keys(progress.done).length;
  const rank =
    progress.xp >= 5000 ? '文法の神' : progress.xp >= 2000 ? '師範' : progress.xp >= 800 ? '中級者' : progress.xp >= 200 ? '見習い' : 'たまご';

  return (
    <div className="me-page">
      <h1 className="page-title">마이</h1>

      <div className="stats">
        <div className="card stat">
          <span>등급</span>
          <b className="jp">{rank}</b>
        </div>
        <div className="card stat">
          <span>완료 레슨</span>
          <b>
            {doneCount}
            <small>/{allLessons.length}</small>
          </b>
        </div>
        <div className="card stat">
          <span>경험치</span>
          <b>
            {progress.xp}
            <small>XP</small>
          </b>
        </div>
        <div className="card stat">
          <span>연속 학습</span>
          <b>
            {progress.streak.count}
            <small>일</small>
          </b>
        </div>
      </div>

      <Link to="/quiz" className="card wrong-link">
        <span>
          오답 노트 <b>{progress.wrong.length}</b>문제
        </span>
        <Icon name="chevron" size={18} />
      </Link>

      <h2 className="section-title">코스별 진도</h2>
      <div className="card">
        {levels.map((l) => {
          const p = levelProgress(l, progress.done);
          return (
            <Link to={`/level/${l.id}`} key={l.id} className="bar-row">
              <span className="bar-label">{l.title}</span>
              <div className="progress small grow" style={{ ['--accent' as string]: l.color }}>
                <div className="progress-bar" style={{ width: `${p.pct}%` }} />
              </div>
              <span className="bar-pct">{p.pct}%</span>
            </Link>
          );
        })}
      </div>

      <h2 className="section-title">북마크</h2>
      {progress.bookmarks.length ? (
        <ul className="lesson-list">
          {progress.bookmarks
            .map((id) => lessonMap[id])
            .filter(Boolean)
            .map(({ lesson, level }) => (
              <li key={lesson.id}>
                <Link to={`/lesson/${lesson.id}`} className="card lesson-row">
                  <LevelBadge level={level} />
                  <span className="lesson-main">
                    <span className="lesson-title">{lesson.title}</span>
                    <Jp text={lesson.pattern} className="lesson-pattern" />
                  </span>
                  <Icon name="chevron" size={18} className="chev" />
                </Link>
              </li>
            ))}
        </ul>
      ) : (
        <p className="muted">레슨 화면의 별 버튼으로 북마크할 수 있어요.</p>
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
