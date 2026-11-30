type Mood = 'happy' | 'wow' | 'sad' | 'think';

/** 오니기리 마스코트 「おにぎりくん」 */
export function Mascot({ mood = 'happy', size = 96 }: { mood?: Mood; size?: number }) {
  const eyes =
    mood === 'happy' ? (
      <>
        <path d="M37 56 q5 -6 10 0" />
        <path d="M63 56 q5 -6 10 0" />
      </>
    ) : mood === 'sad' ? (
      <>
        <path d="M37 54 q5 5 10 0" />
        <path d="M63 54 q5 5 10 0" />
      </>
    ) : (
      <>
        <circle cx="42" cy="55" r="4" fill="var(--ink)" stroke="none" />
        <circle cx="68" cy="55" r="4" fill="var(--ink)" stroke="none" />
      </>
    );
  const mouth =
    mood === 'wow' ? (
      <ellipse cx="55" cy="68" rx="4" ry="5" fill="var(--ink)" stroke="none" />
    ) : mood === 'sad' ? (
      <path d="M50 70 q5 -4 10 0" />
    ) : mood === 'think' ? (
      <path d="M50 68 h10" />
    ) : (
      <path d="M49 65 q6 7 12 0" fill="var(--red)" />
    );
  return (
    <svg
      className={`mascot mascot-${mood}`}
      width={size}
      height={size}
      viewBox="0 0 110 110"
      fill="none"
      stroke="var(--ink)"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M55 8 C68 8 104 70 100 88 C97 101 80 102 55 102 C30 102 13 101 10 88 C6 70 42 8 55 8 Z" fill="#fff" />
      <path d="M28 80 h54 v20 c-10 2 -44 2 -54 0 Z" fill="var(--ink)" />
      <circle cx="34" cy="65" r="5" fill="var(--pink)" stroke="none" opacity=".8" />
      <circle cx="76" cy="65" r="5" fill="var(--pink)" stroke="none" opacity=".8" />
      {eyes}
      {mouth}
      {mood === 'wow' && <path d="M88 20 l4 -8 M96 28 l8 -3 M84 14 l-1 -8" stroke="var(--orange)" />}
    </svg>
  );
}
