import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Progress = {
  /** lessonId -> 완료 시각 */
  done: Record<string, number>;
  /** lessonId -> 최고 정답률(0~100) */
  best: Record<string, number>;
  /** 오답 문제 키 `${lessonId}#${index}` */
  wrong: string[];
  bookmarks: string[];
  xp: number;
  streak: { last: string; count: number };
  lastLesson?: string;
};

export type Settings = {
  furigana: boolean;
  showKo: boolean;
};

const PKEY = 'bunpou:progress:v1';
const SKEY = 'bunpou:settings:v1';

const emptyProgress: Progress = {
  done: {},
  best: {},
  wrong: [],
  bookmarks: [],
  xp: 0,
  streak: { last: '', count: 0 },
};
const defaultSettings: Settings = { furigana: true, showKo: true };

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 저장 불가 환경은 무시 */
  }
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

function bumpStreak(s: Progress['streak']): Progress['streak'] {
  const today = dayKey(new Date());
  if (s.last === today) return s;
  const y = new Date();
  y.setDate(y.getDate() - 1);
  return { last: today, count: s.last === dayKey(y) ? s.count + 1 : 1 };
}

export type QuizResult = { key: string; correct: boolean };

type Store = {
  progress: Progress;
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
  setDone: (lessonId: string, done: boolean) => void;
  visit: (lessonId: string) => void;
  recordQuiz: (results: QuizResult[], lessonId?: string) => void;
  toggleBookmark: (lessonId: string) => void;
  reset: () => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(() => load(PKEY, emptyProgress));
  const [settings, setSettingsState] = useState<Settings>(() => load(SKEY, defaultSettings));

  useEffect(() => {
    save(PKEY, progress);
  }, [progress]);
  useEffect(() => {
    save(SKEY, settings);
    document.documentElement.classList.toggle('no-furi', !settings.furigana);
  }, [settings]);

  const setSettings = useCallback((patch: Partial<Settings>) => setSettingsState((s) => ({ ...s, ...patch })), []);

  const setDone = useCallback((lessonId: string, done: boolean) => {
    setProgress((p) => {
      const next = { ...p.done };
      if (done) next[lessonId] = Date.now();
      else delete next[lessonId];
      return { ...p, done: next, streak: done ? bumpStreak(p.streak) : p.streak };
    });
  }, []);

  const visit = useCallback((lessonId: string) => {
    setProgress((p) => (p.lastLesson === lessonId ? p : { ...p, lastLesson: lessonId }));
  }, []);

  const recordQuiz = useCallback((results: QuizResult[], lessonId?: string) => {
    setProgress((p) => {
      const wrong = new Set(p.wrong);
      let xp = p.xp;
      for (const r of results) {
        if (r.correct) {
          xp += 10;
          wrong.delete(r.key);
        } else wrong.add(r.key);
      }
      const next: Progress = { ...p, xp, wrong: [...wrong], streak: bumpStreak(p.streak) };
      if (lessonId && results.length) {
        const pct = Math.round((results.filter((r) => r.correct).length / results.length) * 100);
        next.best = { ...p.best, [lessonId]: Math.max(p.best[lessonId] ?? 0, pct) };
        if (pct >= 60 && !p.done[lessonId]) next.done = { ...p.done, [lessonId]: Date.now() };
      }
      return next;
    });
  }, []);

  const toggleBookmark = useCallback((lessonId: string) => {
    setProgress((p) => ({
      ...p,
      bookmarks: p.bookmarks.includes(lessonId)
        ? p.bookmarks.filter((b) => b !== lessonId)
        : [...p.bookmarks, lessonId],
    }));
  }, []);

  const reset = useCallback(() => setProgress(emptyProgress), []);

  const value = useMemo(
    () => ({ progress, settings, setSettings, setDone, visit, recordQuiz, toggleBookmark, reset }),
    [progress, settings, setSettings, setDone, visit, recordQuiz, toggleBookmark, reset],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}
