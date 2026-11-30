import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { allLessons } from '../data';
import { Jp, kana, plain } from '../lib/text';
import { Mascot } from '../components/Mascot';
import { Icon } from '../components/Icon';
import { LevelBadge } from '../components/LevelCard';

const index = allLessons.map((r) => ({
  ref: r,
  hay: [r.lesson.title, r.lesson.pattern, r.lesson.summary, r.level.title, r.level.badge]
    .flatMap((s) => [plain(s), kana(s)])
    .join(' ')
    .toLowerCase(),
}));

export function SearchPage() {
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    const terms = q.trim().toLowerCase().replace(/[〜~]/g, '').split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return index.filter((x) => terms.every((t) => x.hay.replace(/[〜~]/g, '').includes(t))).map((x) => x.ref);
  }, [q]);

  return (
    <div className="search-page">
      <h1 className="page-title">검색</h1>
      <input
        className="search-input"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="문법 검색"
        autoFocus={window.matchMedia('(hover: hover)').matches}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
        }}
        placeholder="예: ている, 수동, 존경어, メール…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {q && !results.length && (
        <div className="card empty">
          <Mascot mood="think" size={80} />
          <p>검색 결과가 없어요. 다른 키워드로 찾아볼까요?</p>
        </div>
      )}
      <ul className="lesson-list">
        {results.map(({ lesson, level }) => (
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
      {!q && (
        <div className="suggest">
          {['です', 'て形', '수동', '조건', '경어', 'させていただく', '메일', '전화', 'わけ', 'ように'].map((s) => (
            <button key={s} className="pill" onClick={() => setQ(s)}>
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
