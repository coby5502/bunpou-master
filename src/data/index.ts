import type { Lesson, Level, Quiz } from '../types';
import { lessons as n5 } from './n5';
import { lessons as n4 } from './n4';
import { lessons as n3 } from './n3';
import { lessons as n2 } from './n2';
import { lessons as n1 } from './n1';
import { lessons as keigo } from './keigo';
import { lessons as business } from './business';

export const levels: Level[] = [
  {
    id: 'n5',
    title: '입문',
    subtitle: 'はじめの一歩',
    badge: 'N5',
    emoji: '🐣',
    color: 'var(--mint)',
    description: '명사문, 조사, 동사 ます형, 형용사, て형까지. 일본어 문장의 뼈대를 세워요.',
    lessons: n5,
  },
  {
    id: 'n4',
    title: '초급',
    subtitle: 'ことばをつなぐ',
    badge: 'N4',
    emoji: '🌱',
    color: 'var(--sky)',
    description: '보통체, 가능·의지·수동형, 조건 표현, 수수동사로 일상 회화를 완성해요.',
    lessons: n4,
  },
  {
    id: 'n3',
    title: '중급',
    subtitle: 'きもちを伝える',
    badge: 'N3',
    emoji: '🍡',
    color: 'var(--yellow)',
    description: '사역·사역수동, 추측과 이유, 목적 표현으로 뉘앙스를 섬세하게 표현해요.',
    lessons: n3,
  },
  {
    id: 'n2',
    title: '상급',
    subtitle: 'ニュースも読める',
    badge: 'N2',
    emoji: '🍜',
    color: 'var(--orange)',
    description: '논리적 접속, 문어적 표현, 유사 문형 구분으로 뉴스와 글을 읽어요.',
    lessons: n2,
  },
  {
    id: 'n1',
    title: '심화',
    subtitle: 'ネイティブの域へ',
    badge: 'N1',
    emoji: '🗻',
    color: 'var(--lilac)',
    description: '격식 있는 문어체와 고급 문형까지. 원어민 수준의 독해·작문을 목표로.',
    lessons: n1,
  },
  {
    id: 'keigo',
    title: '경어 마스터',
    subtitle: '敬語',
    badge: '敬語',
    emoji: '🙇',
    color: 'var(--pink)',
    description: '존경어·겸양어·정중어 체계부터 틀리기 쉬운 경어, ウチ・ソト까지 완벽 정리.',
    lessons: keigo,
  },
  {
    id: 'business',
    title: '비즈니스 일본어',
    subtitle: 'ビジネス',
    badge: 'BIZ',
    emoji: '💼',
    color: 'var(--peach)',
    description: '전화·메일·회의·사과·거절까지. 일본 회사에서 바로 쓰는 실전 표현.',
    lessons: business,
  },
];

export type LessonRef = { lesson: Lesson; level: Level; index: number };

export const lessonMap: Record<string, LessonRef> = {};
for (const level of levels) {
  level.lessons.forEach((lesson, index) => {
    lessonMap[lesson.id] = { lesson, level, index };
  });
}

export const allLessons: LessonRef[] = Object.values(lessonMap);

export const levelMap: Record<string, Level> = Object.fromEntries(levels.map((l) => [l.id, l]));

export type QItem = { key: string; lessonId: string; quiz: Quiz };

export function quizItems(lessons: Lesson[]): QItem[] {
  return lessons.flatMap((l) =>
    l.quiz.map((quiz, i) => ({ key: `${l.id}#${i}`, lessonId: l.id, quiz })),
  );
}

export function quizItemByKey(key: string): QItem | null {
  const [lessonId, idx] = key.split('#');
  const quiz = lessonMap[lessonId]?.lesson.quiz[Number(idx)];
  return quiz ? { key, lessonId, quiz } : null;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
