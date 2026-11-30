/**
 * 콘텐츠 스키마.
 *
 * 일본어 문자열에는 후리가나 마크업을 쓸 수 있다: {漢字|かんじ}
 *   예) "{私|わたし}は{学生|がくせい}です。"
 * 해설 문자열에서는 **굵게** 강조를 쓸 수 있다.
 */

export type Example = {
  /** 일본어 예문 (후리가나 마크업 사용) */
  jp: string;
  /** 한국어 번역 */
  ko: string;
  /** 짧은 보충 설명 (선택) */
  note?: string;
};

export type FormRow = {
  /** 왼쪽 열: 구분 (예: "1그룹 동사", "い형용사") */
  label: string;
  /** 오른쪽 열: 형태/예시 (예: "書く → 書いて") */
  value: string;
  note?: string;
};

export type FormTable = {
  title?: string;
  rows: FormRow[];
};

export type ChoiceQuiz = {
  type: 'choice';
  /** 문제. 빈칸은 （　）로 표기 */
  q: string;
  choices: string[];
  /** 정답 인덱스 (0부터) */
  answer: number;
  /** 정답 해설 (한국어) */
  explain: string;
};

export type OrderQuiz = {
  type: 'order';
  /** 문제 지시문 + 한국어 뜻 (예: "올바른 순서로 배열하세요: 나는 학생입니다") */
  q: string;
  /** 정답 순서대로 나열한 조각. 실행 시 섞어서 출제된다 */
  tokens: string[];
  explain: string;
};

export type Quiz = ChoiceQuiz | OrderQuiz;

/**
 * 이론 블록.
 * - 문자열: 짧은 도입 문단 (1~2문장)
 * - { h, items }: 소제목 + 짧은 불릿 목록 (불릿 하나에 한 가지 내용)
 */
export type TheoryBlock = string | { h: string; items: string[] };

export type Lesson = {
  /** 고유 ID, 예: "n5-01", "keigo-03", "biz-05" */
  id: string;
  /** 한국어 제목 */
  title: string;
  /** 일본어 문형 (예: "〜は〜です") */
  pattern: string;
  /** 한 줄 요약 (한국어) */
  summary: string;
  /** 이론 해설 단락들 (한국어, 굵게·후리가나 마크업 가능) */
  theory: TheoryBlock[];
  /** 접속·활용표 */
  forms?: FormTable[];
  /** 주의점·팁·자주 하는 실수 */
  points?: string[];
  /** 예문 (6개 이상 권장) */
  examples: Example[];
  /** 퀴즈 (5개 이상 권장) */
  quiz: Quiz[];
};

export type Level = {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  color: string;
  description: string;
  lessons: Lesson[];
};
