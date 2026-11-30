import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { levels, levelMap, quizItemByKey, quizItems, shuffle, type QItem } from '../data';
import { useStore } from '../lib/store';
import { QuizRunner } from '../components/QuizRunner';
import { Mascot } from '../components/Mascot';

const COUNTS = [10, 20, 30];

export function QuizPage() {
  const [params, setParams] = useSearchParams();
  const { progress, recordQuiz } = useStore();
  const [count, setCount] = useState(10);
  const [run, setRun] = useState<{ items: QItem[]; id: number } | null>(null);

  const preset = params.get('level');
  const [scope, setScope] = useState<string>(preset && levelMap[preset] ? preset : 'all');

  const pool = useMemo(() => {
    if (scope === 'wrong') return progress.wrong.map(quizItemByKey).filter((x): x is QItem => !!x);
    if (scope === 'all') return quizItems(levels.flatMap((l) => l.lessons));
    if (scope === 'done') return quizItems(levels.flatMap((l) => l.lessons.filter((x) => progress.done[x.id])));
    return quizItems(levelMap[scope]?.lessons ?? []);
  }, [scope, progress.wrong, progress.done]);

  const start = () => setRun({ items: shuffle(pool).slice(0, count), id: Date.now() });

  if (run) {
    return (
      <div className="quiz-page">
        <button
          className="back"
          onClick={() => {
            setRun(null);
            setParams({});
          }}
        >
          ← 퀴즈 설정
        </button>
        <QuizRunner key={run.id} items={run.items} showSource onFinish={(r) => recordQuiz(r)} onRetry={start} />
      </div>
    );
  }

  const options: { id: string; label: string; emoji: string; color: string }[] = [
    { id: 'all', label: '전체 랜덤', emoji: '🎲', color: 'var(--yellow)' },
    { id: 'done', label: '완료한 레슨', emoji: '✅', color: 'var(--mint)' },
    { id: 'wrong', label: `오답 노트 (${progress.wrong.length})`, emoji: '📕', color: 'var(--red)' },
    ...levels.map((l) => ({ id: l.id, label: `${l.badge} ${l.title}`, emoji: l.emoji, color: l.color })),
  ];

  return (
    <div className="quiz-page">
      <section className="card hero small-hero">
        <div className="hero-text">
          <h1>퀴즈 도장 🥋</h1>
          <p>범위를 고르고 랜덤 문제로 실력을 점검해요. 틀린 문제는 오답 노트에 쌓여요.</p>
        </div>
        <div className="hero-mascot">
          <Mascot mood="think" size={90} />
        </div>
      </section>

      <h2 className="section-title">출제 범위</h2>
      <div className="scope-grid">
        {options.map((o) => (
          <button
            key={o.id}
            className={`card scope ${scope === o.id ? 'on' : ''}`}
            style={{ ['--accent' as string]: o.color }}
            onClick={() => setScope(o.id)}
          >
            <span className="scope-emoji">{o.emoji}</span>
            <span>{o.label}</span>
          </button>
        ))}
      </div>

      <h2 className="section-title">문제 수</h2>
      <div className="row gap wrap">
        {COUNTS.map((c) => (
          <button key={c} className={`pill ${count === c ? 'on' : ''}`} onClick={() => setCount(c)}>
            {c}문제
          </button>
        ))}
      </div>

      <div className="start-bar">
        <span className="muted">출제 가능한 문제 {pool.length}개</span>
        <button className="btn btn-primary btn-big" disabled={!pool.length} onClick={start}>
          {pool.length ? 'スタート！ 🚀' : scope === 'wrong' ? '오답이 없어요 🎉' : '문제가 없어요'}
        </button>
      </div>
    </div>
  );
}
