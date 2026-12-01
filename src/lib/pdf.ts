import { useEffect, useState } from 'react';
import type { Lesson, Level } from '../types';

/** scripts/pdf.mjs 가 만드는 파일 종류 */
export type PdfKind = 'full' | 'notes' | 'worksheet';

export const PDF_KINDS: { kind: PdfKind; label: string; desc: string }[] = [
  { kind: 'full', label: '전체 합본', desc: '학습 노트 · 예문 · 워크시트 · 정답' },
  { kind: 'notes', label: '학습 노트', desc: '이론 · 활용표 · 주의할 점 · 예문' },
  { kind: 'worksheet', label: '워크시트', desc: '번역 연습 · 퀴즈 · 정답' },
];

const KIND_NAME: Record<PdfKind, string> = { full: '전체합본', notes: '학습노트', worksheet: '워크시트' };
const safe = (s: string) => s.replace(/[\\/:*?"<>|~〜]+/g, ' ').replace(/\s+/g, ' ').trim();

export const levelPdf = (level: Level, kind: PdfKind) => ({
  file: `${level.id}-${kind}.pdf`,
  name: `ぶんぽう_${level.badge}_${safe(level.title)}_${KIND_NAME[kind]}.pdf`,
});

export const lessonPdf = (level: Level, lesson: Lesson, index: number) => ({
  file: `lessons/${lesson.id}.pdf`,
  name: `ぶんぽう_${level.badge}-${String(index + 1).padStart(2, '0')}_${safe(lesson.title)}.pdf`,
});

export const pdfHref = (file: string) => `pdf/${file}`;

export type PdfManifest = Record<string, { pages: number; bytes: number }>;

let cache: Promise<PdfManifest | null> | null = null;
function loadManifest() {
  cache ??= fetch(pdfHref('manifest.json'))
    .then((r) => (r.ok ? (r.json() as Promise<PdfManifest>) : null))
    .catch(() => null);
  return cache;
}

/** 파일별 쪽수·용량. 아직 불러오는 중이면 undefined, 없으면 null */
export function usePdfManifest() {
  const [m, setM] = useState<PdfManifest | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    loadManifest().then((v) => {
      if (alive) setM(v);
    });
    return () => {
      alive = false;
    };
  }, []);
  return m;
}

export function pdfMeta(m: PdfManifest | null | undefined, file: string) {
  const e = m?.[file];
  if (!e) return '';
  const size = e.bytes >= 1e6 ? `${(e.bytes / 1e6).toFixed(1)}MB` : `${Math.round(e.bytes / 1e3)}KB`;
  return `${e.pages}쪽 · ${size}`;
}
