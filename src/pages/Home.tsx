import { Link } from 'react-router-dom';
import { allLessons, lessonMap, levels } from '../data';
import { useStore } from '../lib/store';
import { Mascot } from '../components/Mascot';
import { LevelCard } from '../components/LevelCard';
import { Jp } from '../lib/text';

const tips = [
  '「は」는 주제, 「が」는 주어! 새 정보에는 が를 써요.',
  '경어의 핵심은 「누구를 높이고, 누구를 낮추는가」예요.',
  'ビジネス에서 「了解しました」보다 「承知しました」가 안전해요.',
  '예문은 소리 내어 따라 읽으면 3배 오래 기억돼요 🔊',
  '틀린 문제는 오답노트에 자동 저장돼요. 마이 탭에서 복습!',
];

export function Home() {
  const { progress } = useStore();
  const doneCount = Object.keys(progress.done).length;
  const total = allLessons.length;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;

  const resume =
    (progress.lastLesson && !progress.done[progress.lastLesson] && lessonMap[progress.lastLesson]) ||
    allLessons.find((r) => !progress.done[r.lesson.id]);

  const tip = tips[new Date().getDate() % tips.length];
  const grammar = levels.filter((l) => l.id.startsWith('n'));
  const pro = levels.filter((l) => !l.id.startsWith('n'));

  return (
    <div className="home">
      <section className="hero card">
        <div className="hero-text">
          <span className="hero-kicker">기초부터 비즈니스 경어까지</span>
          <h1>
            일본어 문법,
            <br />
            <span className="hl">ぜんぶ</span> 마스터!
          </h1>
          <p>
            {levels.length}개 코스 · {total}개 문법 · 이론, 예문, 퀴즈로 완벽 정리
          </p>
          <div className="hero-progress">
            <div className="progress">
              <div className="progress-bar" style={{ width: `${pct}%` }} />
            </div>
            <span>
              {doneCount}/{total} 완료
            </span>
          </div>
        </div>
        <div className="hero-mascot">
          <div className="bubble">{doneCount ? 'おかえり！' : 'はじめよう！'}</div>
          <Mascot mood={doneCount ? 'happy' : 'wow'} size={120} />
        </div>
      </section>

      {resume && (
        <Link to={`/lesson/${resume.lesson.id}`} className="card resume">
          <div className="resume-label">{progress.lastLesson === resume.lesson.id ? '이어서 학습' : '다음 학습'} ▶</div>
          <div className="resume-body">
            <span className="tag" style={{ background: resume.level.color }}>
              {resume.level.badge}
            </span>
            <div>
              <div className="resume-title">{resume.lesson.title}</div>
              <Jp text={resume.lesson.pattern} className="resume-pattern" />
            </div>
          </div>
        </Link>
      )}

      <div className="tip card">
        <span className="tip-badge">💡 오늘의 팁</span>
        <span>{tip}</span>
      </div>

      <h2 className="section-title">
        <span className="dot" style={{ background: 'var(--mint)' }} /> 문법 로드맵 <small>N5 → N1</small>
      </h2>
      <div className="level-grid">
        {grammar.map((l) => (
          <LevelCard key={l.id} level={l} />
        ))}
      </div>

      <h2 className="section-title">
        <span className="dot" style={{ background: 'var(--pink)' }} /> 경어 · 비즈니스
      </h2>
      <div className="level-grid two">
        {pro.map((l) => (
          <LevelCard key={l.id} level={l} />
        ))}
      </div>
    </div>
  );
}
