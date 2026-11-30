import { Fragment, type ReactNode } from 'react';

const RUBY = /\{([^{}|]+)\|([^{}]+)\}/g;

/** 후리가나 마크업 → <ruby> 요소 */
function renderRuby(text: string, keyPrefix = ''): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  RUBY.lastIndex = 0;
  let i = 0;
  while ((m = RUBY.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <ruby key={`${keyPrefix}r${i++}`}>
        {m[1]}
        <rp>(</rp>
        <rt>{m[2]}</rt>
        <rp>)</rp>
      </ruby>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** 일본어 문장 (후리가나 지원) */
export function Jp({ text, className = '' }: { text: string; className?: string }) {
  return <span className={`jp ${className}`}>{renderRuby(text)}</span>;
}

/** 해설용 리치 텍스트: **굵게** + 후리가나 */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? <strong key={i}>{renderRuby(p, `b${i}`)}</strong> : <Fragment key={i}>{renderRuby(p, `t${i}`)}</Fragment>,
      )}
    </>
  );
}

/** 마크업 제거 (한자만 남김) */
export const plain = (text: string) => text.replace(RUBY, '$1').replace(/\*\*/g, '');

/** 읽기(가나)로 치환 — TTS용 */
export const kana = (text: string) => text.replace(RUBY, '$2').replace(/\*\*/g, '');

let jaVoice: SpeechSynthesisVoice | null | undefined;
function pickVoice() {
  if (jaVoice !== undefined && jaVoice !== null) return jaVoice;
  const voices = window.speechSynthesis?.getVoices() ?? [];
  jaVoice = voices.find((v) => v.lang === 'ja-JP' && /Kyoko|O-ren|Google/.test(v.name)) ?? voices.find((v) => v.lang.startsWith('ja')) ?? null;
  return jaVoice;
}

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

export function speak(text: string) {
  if (!canSpeak) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(plain(text));
  u.lang = 'ja-JP';
  u.rate = 0.92;
  const v = pickVoice();
  if (v) u.voice = v;
  synth.speak(u);
}
