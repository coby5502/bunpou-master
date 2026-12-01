import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { lessonMap, quizItems } from '../data';
import { useStore } from '../lib/store';
import { Jp, Rich, canSpeak, speak } from '../lib/text';
import { QuizRunner } from '../components/QuizRunner';
import { Icon } from '../components/Icon';
import { NotFound } from './NotFound';
import { lessonPdf, pdfHref } from '../lib/pdf';
import type { Example, TheoryBlock } from '../types';

type Tab = 'theory' | 'examples' | 'quiz';

export function LessonPage() {
  const { lessonId = '' } = useParams();
  const ref = lessonMap[lessonId];
  const { progress, settings, setSettings, setDone, visit, recordQuiz, toggleBookmark } = useStore();
  const [tab, setTab] = useState<Tab>('theory');
  const [quizRun, setQuizRun] = useState(0);

  // 레슨이 바뀌면 App에서 key로 다시 마운트하므로 탭·퀴즈 상태는 자동 초기화된다
  useEffect(() => {
    if (ref) visit(lessonId);
  }, [lessonId, ref, visit]);

  const items = useMemo(() => (ref ? quizItems([ref.lesson]) : []), [ref]);

  if (!ref) return <NotFound />;
  const { lesson, level, index } = ref;
  const prev = level.lessons[index - 1];
  const next = level.lessons[index + 1];
  const done = !!progress.done[lesson.id];
  const marked = progress.bookmarks.includes(lesson.id);

  const changeTab = (t: Tab) => {
    setTab(t);
    // 탭이 상단에 붙은 상태(본문을 읽던 중)라면, 새 탭 내용의 시작점으로 되돌린다
    const anchor = document.getElementById('lesson-tabs-anchor');
    if (!anchor) return;
    const tabs = document.querySelector('.lesson-tabs') as HTMLElement | null;
    const headerBottom = document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0;
    const sticky = tabs && getComputedStyle(tabs).position === 'sticky';
    const stickTop = sticky ? parseFloat(getComputedStyle(tabs).top) || headerBottom : headerBottom + 8;
    const target = anchor.getBoundingClientRect().top + window.scrollY - stickTop;
    if (window.scrollY > target) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
    }
  };

  return (
    <div className="lesson-page" style={{ ['--accent' as string]: level.color }}>
      <Link to={`/level/${level.id}`} className="back">
        <Icon name="arrowLeft" size={16} /> {level.title}
      </Link>

      <section className="card lesson-hero">
        <div className="row between center-v">
          <span className="tag">
            {level.badge} · {String(index + 1).padStart(2, '0')}
          </span>
          <div className="row gap-s">
          <a className="pdf-chip" href={pdfHref(lessonPdf(level, lesson, index).file)} download={lessonPdf(level, lesson, index).name}>
            <Icon name="download" size={16} /> PDF
          </a>
          <button
            className={`icon-btn ${marked ? 'on' : ''}`}
            onClick={() => toggleBookmark(lesson.id)}
            aria-label={marked ? '북마크 해제' : '북마크'}
            aria-pressed={marked}
            title="북마크"
          >
            <Icon name="star" size={18} filled={marked} />
          </button>
          </div>
        </div>
        <Jp text={lesson.pattern} className="pattern" />
        <h1>{lesson.title}</h1>
        <p className="summary">
          <Rich text={lesson.summary} />
        </p>
      </section>

      <div id="lesson-tabs-anchor" />
      <div className="lesson-tabs" role="tablist">
        {(
          [
            ['theory', '이론', null],
            ['examples', '예문', lesson.examples.length],
            ['quiz', '퀴즈', lesson.quiz.length],
          ] as [Tab, string, number | null][]
        ).map(([t, label, count]) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`ltab ${tab === t ? 'on' : ''}`} onClick={() => changeTab(t)}>
            {label}
            {count !== null && <span className="ltab-count">{count}</span>}
          </button>
        ))}
      </div>

      {tab === 'theory' && (
        <div className="stack">
          <Theory blocks={lesson.theory} />

          {lesson.forms?.map((f, i) => (
            <section className="card" key={i}>
              <h2 className="card-title">{f.title ?? '접속 · 활용'}</h2>
              <div className="form-table">
                {f.rows.map((r, j) => (
                  <div className="form-row" key={j}>
                    <div className="form-label">
                      <Rich text={r.label} />
                    </div>
                    <div className="form-value">
                      <Jp text={r.value} />
                      {r.note && <div className="form-note">{r.note}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}

          {lesson.points && lesson.points.length > 0 && (
            <section className="card points">
              <h2 className="card-title">주의할 점</h2>
              <ul>
                {lesson.points.map((p, i) => (
                  <li key={i}>
                    <Rich text={p} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <button className="btn btn-primary btn-block" onClick={() => changeTab('examples')}>
            예문 보기 <Icon name="arrowRight" size={18} />
          </button>
        </div>
      )}

      {tab === 'examples' && (
        <div className="stack">
          <div className="toggles">
            <label className="switch">
              <input type="checkbox" checked={settings.furigana} onChange={(e) => setSettings({ furigana: e.target.checked })} />
              <span className="slider" /> 후리가나
            </label>
            <label className="switch">
              <input type="checkbox" checked={settings.showKo} onChange={(e) => setSettings({ showKo: e.target.checked })} />
              <span className="slider" /> 번역 보기
            </label>
          </div>
          {lesson.examples.map((ex, i) => (
            <ExampleCard key={`${lesson.id}-${i}`} ex={ex} n={i + 1} showKo={settings.showKo} />
          ))}
          <button className="btn btn-primary btn-block" onClick={() => changeTab('quiz')}>
            퀴즈 풀기 <Icon name="arrowRight" size={18} />
          </button>
        </div>
      )}

      {tab === 'quiz' && (
        <QuizRunner
          key={`${lesson.id}:${quizRun}`}
          items={items}
          onFinish={(r) => recordQuiz(r, lesson.id)}
          onRetry={() => setQuizRun((n) => n + 1)}
        />
      )}

      <div className="card done-bar">
        <label className="check">
          <input type="checkbox" checked={done} onChange={(e) => setDone(lesson.id, e.target.checked)} />
          <span className="box">{done && <Icon name="check" size={16} />}</span>
          {done ? '학습 완료' : '학습 완료로 표시'}
        </label>
        {progress.best[lesson.id] !== undefined && <span className="best">최고 {progress.best[lesson.id]}%</span>}
      </div>

      <nav className="pager">
        {prev ? (
          <Link to={`/lesson/${prev.id}`} className="card pager-btn">
            <small>이전</small>
            <span>{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/lesson/${next.id}`} className="card pager-btn right">
            <small>다음</small>
            <span>{next.title}</span>
          </Link>
        ) : (
          <Link to={`/level/${level.id}`} className="card pager-btn right">
            <small>코스 완주</small>
            <span>목록으로</span>
          </Link>
        )}
      </nav>
    </div>
  );
}

function ExampleCard({ ex, n, showKo }: { ex: Example; n: number; showKo: boolean }) {
  const [reveal, setReveal] = useState(false);
  useEffect(() => {
    setReveal(false);
  }, [showKo]);
  return (
    <div className="card example">
      <div className="example-head">
        <span className="example-no">{n}</span>
        <Jp text={ex.jp} className="example-jp" />
        {canSpeak && (
          <button className="icon-btn speak" onClick={() => speak(ex.jp)} aria-label="읽어주기" title="읽어주기">
            <Icon name="speaker" size={18} />
          </button>
        )}
      </div>
      {showKo || reveal ? (
        <div className="example-ko">{ex.ko}</div>
      ) : (
        <button className="example-ko hidden" onClick={() => setReveal(true)}>
          탭해서 번역 보기
        </button>
      )}
      {ex.note && (showKo || reveal) && (
        <div className="example-note">
          <Rich text={ex.note} />
        </div>
      )}
    </div>
  );
}

/** 이론: 도입 문단 + (소제목 · 불릿) 블록. 예전 형식(문단 배열)도 그대로 표시 */
function Theory({ blocks }: { blocks: TheoryBlock[] }) {
  const lead = blocks.filter((b): b is string => typeof b === 'string');
  const sections = blocks.filter((b): b is Exclude<TheoryBlock, string> => typeof b !== 'string');
  return (
    <section className="card theory">
      {lead.map((p, i) => (
        <p key={i} className={sections.length ? 'theory-lead' : 'theory-p'}>
          <Rich text={p} />
        </p>
      ))}
      {sections.map((s, i) => (
        <div className="theory-sec" key={i}>
          <h3>
            <Rich text={s.h} />
          </h3>
          <ul>
            {s.items.map((it, j) => (
              <li key={j}>
                <Rich text={it} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
