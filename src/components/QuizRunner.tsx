import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ChoiceQuiz, OrderQuiz } from '../types';
import { lessonMap, shuffle, type QItem } from '../data';
import { Jp, Rich, plain } from '../lib/text';
import type { QuizResult } from '../lib/store';
import { Mascot } from './Mascot';
import { Icon } from './Icon';
import { LevelBadge } from './LevelCard';

type Props = {
  items: QItem[];
  onFinish: (results: QuizResult[]) => void;
  onRetry?: () => void;
  showSource?: boolean;
};

export function QuizRunner({ items, onFinish, onRetry, showSource }: Props) {
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [finished, setFinished] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const item = items[idx];

  // 답을 고르면 해설이 화면 밖(아래)에 생기기 쉬우므로 보이도록 스크롤
  useEffect(() => {
    if (answered === null) return;
    const el = feedbackRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const visibleBottom = window.innerHeight - bottomInset();
    if (r.bottom > visibleBottom) {
      // 해설 전체가 보이도록 내리되, 해설 머리가 헤더 밑으로 숨지 않게 제한
      const delta = Math.min(r.bottom - visibleBottom, r.top - headerInset());
      // 진행 중인 스크롤 애니메이션과 겹쳐도 목표가 어긋나지 않도록 절대 위치로 이동
      if (delta > 0) window.scrollTo({ top: window.scrollY + delta, behavior: smooth() });
    }
  }, [answered]);

  // 다음 문제·결과 화면으로 넘어가면 문제 머리가 보이도록
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const el = topRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top - headerInset();
    if (top < 0) window.scrollTo({ top: window.scrollY + top, behavior: smooth() });
  }, [idx, finished]);

  const answer = (correct: boolean) => {
    setAnswered(correct);
    setResults((r) => [...r, { key: item.key, correct }]);
  };

  const next = () => {
    if (idx + 1 >= items.length) {
      setFinished(true);
      onFinish(results);
    } else {
      setIdx(idx + 1);
      setAnswered(null);
    }
  };

  if (!items.length) {
    return (
      <div className="card empty">
        <Mascot mood="think" />
        <p>출제할 문제가 없어요.</p>
      </div>
    );
  }

  if (finished) {
    const score = results.filter((r) => r.correct).length;
    const pct = Math.round((score / results.length) * 100);
    const wrongs = results
      .filter((r) => !r.correct)
      .map((r) => items.find((i) => i.key === r.key))
      .filter((x): x is QItem => !!x);
    const mood = pct >= 80 ? 'wow' : pct >= 50 ? 'happy' : 'sad';
    const msg = pct === 100 ? '완벽해요' : pct >= 80 ? '거의 다 맞혔어요' : pct >= 50 ? '조금만 더' : '해설을 보고 다시 도전해요';
    return (
      <div className="quiz-result" ref={topRef}>
        <div className="card result-card">
          <Mascot mood={mood} size={110} />
          <div className="result-score">
            <span className="big">{score}</span>/{results.length}
          </div>
          <div className="result-msg">{msg}</div>
          <div className="result-xp">+{score * 10} XP</div>
          <div className="row gap center wrap">
            {onRetry && (
              <button className="btn btn-primary" onClick={onRetry}>
                <Icon name="retry" size={18} /> 다시 풀기
              </button>
            )}
          </div>
        </div>
        {wrongs.length > 0 && (
          <div className="review">
            <h3 className="section-title">틀린 문제 복습</h3>
            {wrongs.map((w) => (
              <div className="card review-item" key={w.key}>
                <div className="review-q">
                  <Jp text={w.quiz.q} />
                </div>
                <div className="review-a">
                  정답:{' '}
                  <Jp
                    text={w.quiz.type === 'choice' ? w.quiz.choices[w.quiz.answer] : w.quiz.tokens.join('')}
                    className="strong"
                  />
                </div>
                <p className="explain">
                  <Rich text={w.quiz.explain} />
                </p>
                <Link className="link-small" to={`/lesson/${w.lessonId}`}>
                  {lessonMap[w.lessonId]?.lesson.title} 다시 보기 <Icon name="arrowRight" size={14} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const src = lessonMap[item.lessonId];
  return (
    <div className="quiz" ref={topRef}>
      <div className="quiz-head">
        <div className="quiz-count">
          Q{idx + 1}
          <small> / {items.length}</small>
        </div>
        <div className="progress">
          <div className="progress-bar" style={{ width: `${((idx + (answered !== null ? 1 : 0)) / items.length) * 100}%` }} />
        </div>
      </div>
      {showSource && src && (
        <div className="quiz-source">
          <LevelBadge level={src.level} /> {src.lesson.title}
        </div>
      )}
      {item.quiz.type === 'choice' ? (
        <ChoiceQ key={item.key} q={item.quiz} onAnswer={answer} locked={answered !== null} />
      ) : (
        <OrderQ key={item.key} q={item.quiz} onAnswer={answer} locked={answered !== null} />
      )}
      {answered !== null && (
        <div className={`feedback ${answered ? 'ok' : 'ng'}`} ref={feedbackRef} aria-live="polite">
          <div className="feedback-head">
            <span className="feedback-mark">
              <Icon name={answered ? 'check' : 'x'} size={18} />
            </span>
            <b>{answered ? '정답' : '오답'}</b>
          </div>
          {!answered && item.quiz.type === 'order' && (
            <div className="feedback-answer">
              정답: <Jp text={item.quiz.tokens.join('')} className="strong" />
            </div>
          )}
          <p className="explain">
            <Rich text={item.quiz.explain} />
          </p>
          <button className="btn btn-primary btn-block" onClick={next}>
            {idx + 1 >= items.length ? '결과 보기' : '다음 문제'} <Icon name="arrowRight" size={18} />
          </button>
        </div>
      )}
    </div>
  );
}

const smooth = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

/** 하단 탭바(모바일)가 가리는 높이 */
function bottomInset() {
  const bar = document.querySelector('.tabbar');
  if (!bar || getComputedStyle(bar).display === 'none') return 0;
  return window.innerHeight - bar.getBoundingClientRect().top + 8;
}

/** 상단에 고정된 요소(헤더 + 붙어 있는 레슨 탭)가 가리는 높이 */
function headerInset() {
  let h = document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0;
  const tabsEl = document.querySelector('.lesson-tabs');
  const tabs = tabsEl && getComputedStyle(tabsEl).position === 'sticky' ? tabsEl.getBoundingClientRect() : null;
  if (tabs && tabs.top <= h + 16) h = Math.max(h, tabs.bottom);
  return h + 10;
}

function ChoiceQ({ q, onAnswer, locked }: { q: ChoiceQuiz; onAnswer: (c: boolean) => void; locked: boolean }) {
  const order = useMemo(() => shuffle(q.choices.map((_, i) => i)), [q]);
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div>
      <div className="quiz-q card">
        <Jp text={q.q} />
      </div>
      <div className="choices">
        {order.map((ci, n) => {
          const state = !locked ? '' : ci === q.answer ? 'correct' : ci === picked ? 'wrong' : 'dim';
          return (
            <button
              key={ci}
              className={`choice ${state}`}
              disabled={locked}
              onClick={() => {
                setPicked(ci);
                onAnswer(ci === q.answer);
              }}
            >
              <span className="choice-no">{'ABCD'[n] ?? n + 1}</span>
              <Jp text={q.choices[ci]} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function OrderQ({ q, onAnswer, locked }: { q: OrderQuiz; onAnswer: (c: boolean) => void; locked: boolean }) {
  const pool = useMemo(() => {
    let s = shuffle(q.tokens.map((t, i) => ({ t, i })));
    // 이미 정답 순서면 한 번 더 섞기
    if (s.length > 1 && s.every((x, n) => x.i === n)) s = [...s.slice(1), s[0]];
    return s;
  }, [q]);
  const [picked, setPicked] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const complete = picked.length === pool.length;

  const check = () => {
    const ok = picked.map((p) => plain(pool[p].t)).join('') === q.tokens.map(plain).join('');
    setResult(ok);
    onAnswer(ok);
  };

  return (
    <div>
      <div className="quiz-q card">
        <Jp text={q.q} />
      </div>
      <div className={`order-answer ${result === null ? '' : result ? 'correct' : 'wrong'}`}>
        {picked.length === 0 && <span className="placeholder">아래 조각을 순서대로 탭하세요</span>}
        {picked.map((p) => (
          <button
            key={p}
            className="token token-in"
            disabled={locked}
            onClick={() => setPicked(picked.filter((x) => x !== p))}
          >
            <Jp text={pool[p].t} />
          </button>
        ))}
      </div>
      <div className="order-pool">
        {pool.map((x, n) => (
          <button
            key={n}
            className={`token ${picked.includes(n) ? 'used' : ''}`}
            disabled={locked || picked.includes(n)}
            onClick={() => setPicked([...picked, n])}
          >
            <Jp text={x.t} />
          </button>
        ))}
      </div>
      {!locked && (
        <div className="row gap">
          <button className="btn" onClick={() => setPicked([])} disabled={!picked.length}>
            초기화
          </button>
          <button className="btn btn-primary grow" onClick={check} disabled={!complete}>
            정답 확인
          </button>
        </div>
      )}
    </div>
  );
}
