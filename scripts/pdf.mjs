/**
 * 학습 자료 PDF 생성기.
 *
 *   npm run build:pdf            → dist/pdf/ 에 전체 생성 (vite build 이후 실행)
 *   npm run build:pdf -- n5-01   → 일부만 생성 (id 또는 파일명 접두어로 필터)
 *
 * 만드는 파일
 *   pdf/lessons/<lessonId>.pdf   레슨별 학습지 (학습 노트 + 예문 + 워크시트 + 정답)
 *   pdf/<levelId>-full.pdf       코스 전체 합본 (각 레슨 노트·예문·워크시트, 정답은 맨 뒤)
 *   pdf/<levelId>-notes.pdf      학습 노트 모음 (이론·활용표·주의할 점·예문)
 *   pdf/<levelId>-worksheet.pdf  워크시트 모음 (번역 연습 + 퀴즈, 정답은 맨 뒤)
 *   pdf/manifest.json            파일별 쪽수·용량 (다운로드 화면에서 사용)
 */
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { mkdir, writeFile, stat, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'dist', 'pdf');
const filter = process.argv.slice(2);

// ---------- 데이터 불러오기 (TS → 임시 ESM 번들) ----------
const tmp = join(tmpdir(), `bunpou-data-${process.pid}.mjs`);
await build({ entryPoints: [join(root, 'src/data/index.ts')], bundle: true, format: 'esm', outfile: tmp, logLevel: 'error' });
const { levels } = await import(pathToFileURL(tmp).href);

const ACCENT = {
  mint: '#8fe3c8', sky: '#9ccfff', yellow: '#ffdc5e', orange: '#ffb27a',
  lilac: '#c9b2ff', pink: '#ffa3c4', peach: '#ffc9a8',
};
const accentOf = (level) => ACCENT[/--([a-z]+)/.exec(level.color)?.[1]] ?? '#ffdc5e';

// ---------- 텍스트 마크업 ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const RUBY = /\{([^{}|]+)\|([^{}]+)\}/g;
const ruby = (s) => esc(s).replace(RUBY, '<ruby>$1<rt>$2</rt></ruby>');
const rich = (s) => ruby(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const plain = (s) => String(s).replace(RUBY, '$1').replace(/\*\*/g, '');
const jp = (s) => `<span class="jp">${ruby(s)}</span>`;
const pad = (n) => String(n).padStart(2, '0');
const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥'];

// 시드 고정 셔플: 같은 레슨은 항상 같은 순서로 출제
function rng(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353), (h = (h << 13) | (h >>> 19));
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
function shuffled(arr, seed) {
  const r = rng(seed);
  const a = arr.map((v, i) => [v, i]);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 워크시트용 문제 세트 (번역 4 + 퀴즈 전부), 정답 포함 */
function worksheetData(lesson) {
  // 번역 연습: 너무 긴 문장은 빼고 고르게 4개
  const pool = lesson.examples.map((e, i) => ({ e, i })).filter(({ e }) => plain(e.jp).length <= 42);
  const pick = (pool.length >= 4 ? pool : lesson.examples.map((e, i) => ({ e, i })))
    .filter((_, k, all) => all.length <= 4 || k % Math.floor(all.length / 4) === 0)
    .slice(0, 4)
    .map(({ e }) => e);

  const quiz = lesson.quiz.map((q, qi) => {
    const seed = `${lesson.id}#${qi}`;
    if (q.type === 'choice') {
      const order = shuffled(q.choices, seed);
      return { type: 'choice', q: q.q, choices: order.map(([c]) => c), answer: order.findIndex(([, i]) => i === q.answer), explain: q.explain };
    }
    let order = shuffled(q.tokens, seed);
    if (order.every(([, i], k) => i === k)) order = [...order.slice(1), order[0]]; // 정답 순서 그대로 나오지 않게
    return { type: 'order', q: q.q, tokens: order.map(([t]) => t), answer: q.tokens, explain: q.explain };
  });
  return { translate: pick, quiz };
}

// ---------- 마스코트 (오니기리) ----------
function mascot(mood = 'happy', size = 48, cls = '') {
  const eyes =
    mood === 'wow'
      ? '<circle cx="42" cy="55" r="4" fill="#221b17" stroke="none"/><circle cx="68" cy="55" r="4" fill="#221b17" stroke="none"/>'
      : '<path d="M37 56 q5 -6 10 0"/><path d="M63 56 q5 -6 10 0"/>';
  const mouth = mood === 'wow' ? '<ellipse cx="55" cy="68" rx="4" ry="5" fill="#221b17" stroke="none"/>' : '<path d="M49 65 q6 7 12 0" fill="#ff7b7b"/>';
  const spark = mood === 'wow' ? '<path d="M88 20 l4 -8 M96 28 l8 -3 M84 14 l-1 -8" stroke="#ffb27a"/>' : '';
  return `<svg class="mascot ${cls}" width="${size}" height="${size}" viewBox="0 0 110 110" fill="none" stroke="#221b17" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M55 8 C68 8 104 70 100 88 C97 101 80 102 55 102 C30 102 13 101 10 88 C6 70 42 8 55 8 Z" fill="#fff"/><path d="M28 80 h54 v20 c-10 2 -44 2 -54 0 Z" fill="#221b17"/><circle cx="34" cy="65" r="5" fill="#ffa3c4" stroke="none"/><circle cx="76" cy="65" r="5" fill="#ffa3c4" stroke="none"/>${eyes}${mouth}${spark}</svg>`;
}

// ---------- 블록 렌더러 ----------
function lessonHead(level, lesson, index, kind) {
  return `
  <header class="lhead">
    <span class="tape"></span>
    ${mascot(index % 3 === 1 ? 'wow' : 'happy', 54, 'lhead-mascot')}
    <div class="lhead-top">
      <span class="tag">${esc(level.badge)} · ${pad(index + 1)}</span>
      <span class="kind">${kind}</span>
    </div>
    <div class="pattern">${jp(lesson.pattern)}</div>
    <h2 class="ltitle">${esc(lesson.title)}</h2>
    <p class="summary">${rich(lesson.summary)}</p>
  </header>`;
}

function notesBlock(lesson) {
  const lead = lesson.theory.filter((b) => typeof b === 'string');
  const secs = lesson.theory.filter((b) => typeof b !== 'string');
  let h = `<section class="theory">`;
  h += lead.map((p) => `<p class="lead">${rich(p)}</p>`).join('');
  h += secs
    .map((s) => `<div class="tsec"><h4>${rich(s.h)}</h4><ul>${s.items.map((it) => `<li>${rich(it)}</li>`).join('')}</ul></div>`)
    .join('');
  h += `</section>`;

  for (const f of lesson.forms ?? []) {
    h += `<section class="box forms"><h3 class="box-title">${esc(f.title ?? '접속 · 활용')}</h3><table>`;
    h += f.rows
      .map((r) => `<tr><th>${rich(r.label)}</th><td>${jp(r.value)}${r.note ? `<div class="fnote">${rich(r.note)}</div>` : ''}</td></tr>`)
      .join('');
    h += `</table></section>`;
  }
  if (lesson.points?.length) {
    h += `<section class="box points"><h3 class="box-title"><i>!</i>주의할 점</h3><ul>${lesson.points.map((p) => `<li>${rich(p)}</li>`).join('')}</ul></section>`;
  }
  return h;
}

function examplesBlock(lesson) {
  const li = lesson.examples.map(
    (e, i) => `<li class="ex" data-n="${i + 1}">
      <div class="ex-jp">${jp(e.jp)}</div>
      <div class="ex-ko">${esc(e.ko)}${e.note ? `<span class="ex-note">${rich(e.note)}</span>` : ''}</div>
    </li>`,
  );
  // 제목이 페이지 끝에 홀로 남지 않도록 첫 줄(2개)과 묶는다
  return `
  <section class="examples">
    <div class="keep"><h3 class="sec-title"><span>예문</span></h3><ol class="ex-list">${li.slice(0, 2).join('')}</ol></div>
    <ol class="ex-list">${li.slice(2).join('')}</ol>
  </section>`;
}

function worksheetBlock(level, lesson, index, ws) {
  const total = ws.translate.length + ws.quiz.length;
  let h = `
  <section class="ws">
    <div class="ws-head">
      <div class="ws-title">
        <span class="tag">${esc(level.badge)} · ${pad(index + 1)}</span>
        <b>워크시트</b>
        <span class="ws-lesson">${esc(lesson.title)}</span>
      </div>
      <div class="ws-fields"><span>이름<i></i></span><span>날짜<i></i></span></div>
      <div class="ws-score"><i></i><span>/ ${total}</span></div>
    </div>
    <div class="ws-sub">
      <div class="ws-pattern">${jp(lesson.pattern)}</div>
      <div class="ws-cheer"><span class="bubble">がんばって！</span>${mascot('happy', 34)}</div>
    </div>

    <h3 class="sec-title"><span>A</span> 일본어로 써 보기</h3>
    <ol class="tr-list">
      ${ws.translate
        .map((e, i) => `<li class="tr" data-n="${i + 1}"><div class="tr-ko">${esc(e.ko)}</div><div class="write"></div></li>`)
        .join('')}
    </ol>

    <h3 class="sec-title"><span>B</span> 문법 퀴즈</h3>
    <ol class="qz-list" start="${ws.translate.length + 1}">`;
  let n = ws.translate.length;
  for (const q of ws.quiz) {
    n++;
    if (q.type === 'choice') {
      const maxLen = Math.max(...q.choices.map((c) => plain(c).length));
      const cols = maxLen <= 6 ? 4 : maxLen <= 21 ? 2 : 1;
      h += `<li class="qz" data-n="${n}"><div class="qz-q">${rich(q.q)}</div>
        <div class="choices c${cols}">${q.choices.map((c, i) => `<span><em>${CIRCLED[i]}</em><span>${rich(c)}</span></span>`).join('')}</div></li>`;
    } else {
      h += `<li class="qz" data-n="${n}"><div class="qz-q">${rich(q.q)}</div>
        <div class="tokens">${q.tokens.map((t) => `<span>${jp(t)}</span>`).join('')}</div>
        <div class="write"></div></li>`;
    }
  }
  h += `</ol></section>`;
  return h;
}

function answersBlock(level, lesson, index, ws) {
  let n = 0;
  let h = `
  <section class="ans">
    <h4 class="ans-title"><span class="tag">${esc(level.badge)} · ${pad(index + 1)}</span> ${esc(lesson.title)}</h4>
    <ol class="ans-list">`;
  for (const e of ws.translate) h += `<li><b>${++n}</b><div>${jp(e.jp)}</div></li>`;
  for (const q of ws.quiz) {
    const a =
      q.type === 'choice'
        ? `<span class="ans-mark">${CIRCLED[q.answer]}</span> ${rich(q.choices[q.answer])}`
        : jp(q.answer.join(''));
    h += `<li><b>${++n}</b><div>${a}<div class="ans-ex">${rich(q.explain)}</div></div></li>`;
  }
  h += `</ol></section>`;
  return h;
}

function cover(level, kindTitle, kindDesc) {
  return `
  <section class="cover">
    <div class="cover-card">
      <span class="tape tape-l"></span><span class="tape tape-r"></span>
      <div class="cover-brand"><span class="logo">文</span> ぶんぽう<b>MASTER</b></div>
      <div class="cover-main">
        <div class="cover-text">
          <div class="cover-badge">${esc(level.badge)}</div>
          <h1>${esc(level.title)}</h1>
          <div class="cover-sub jp">${esc(level.subtitle)}</div>
        </div>
        <div class="cover-mascot"><span class="bubble">いっしょに<br>がんばろう！</span>${mascot('happy', 120)}</div>
      </div>
      <div class="cover-kind">${kindTitle}</div>
      <p class="cover-desc">${esc(kindDesc)}</p>
    </div>
    <h3 class="sec-title"><span>목차</span></h3>
    <ol class="toc">
      ${level.lessons
        .map((l, i) => `<li><b>${i + 1}</b><span class="toc-t">${esc(l.title)}</span><span class="toc-p">${jp(l.pattern)}</span></li>`)
        .join('')}
    </ol>
  </section>`;
}

const ANS_TITLE = `<h2 class="part-title"><span>정답과 해설</span><span class="part-cheer"><span class="bubble">おつかれさま！</span>${mascot('wow', 38)}</span></h2>`;

const HOWTO = `
  <div class="howto">
    <span><b>1</b> 학습 노트로 규칙 이해</span>
    <span><b>2</b> 예문 소리 내어 읽기</span>
    <span><b>3</b> 워크시트 풀기</span>
    <span><b>4</b> 정답으로 채점</span>
  </div>`;

// ---------- 문서 조립 ----------
// 레슨별 압축 단계 (fit 패스에서 계산): 노트는 2쪽, 워크시트는 1쪽에 맞춘다
const fits = {};
const fitOf = (lesson) => fits[lesson.id] ?? { n: 0, w: 0 };
const notesPage = (level, lesson, index, n, howto = false) =>
  `<div class="page notes-page fit${n}">${lessonHead(level, lesson, index, '학습 노트')}${howto ? HOWTO : ''}${notesBlock(lesson)}${examplesBlock(lesson)}</div>`;
const wsPage = (level, lesson, index, ws, w) => `<div class="page ws-page fit${w}">${worksheetBlock(level, lesson, index, ws)}</div>`;

function docLesson(level, lesson, index) {
  const ws = worksheetData(lesson);
  const f = fitOf(lesson);
  return [
    notesPage(level, lesson, index, f.n, true),
    wsPage(level, lesson, index, ws, f.w),
    `<div class="page">${ANS_TITLE}${answersBlock(level, lesson, index, ws)}</div>`,
  ].join('');
}

function docLevel(level, kind) {
  const meta = {
    full: ['전체 합본', '레슨마다 학습 노트 → 예문 → 워크시트 순서로 이어지고, 정답과 해설은 맨 뒤에 모여 있어요.'],
    notes: ['학습 노트', '이론·활용표·주의할 점·예문만 모은 요약 노트예요. 복습용으로 출력해 두기 좋아요.'],
    worksheet: ['워크시트', '번역 연습과 문법 퀴즈만 모았어요. 정답과 해설은 맨 뒤에 있어요.'],
  }[kind];
  let h = `<div class="page">${cover(level, ...meta)}</div>`;
  const wss = level.lessons.map((l) => worksheetData(l));
  level.lessons.forEach((l, i) => {
    const f = fitOf(l);
    if (kind !== 'worksheet') h += notesPage(level, l, i, f.n);
    if (kind !== 'notes') h += wsPage(level, l, i, wss[i], f.w);
  });
  if (kind !== 'notes') {
    h += `<div class="page answers-all">${ANS_TITLE}${level.lessons.map((l, i) => answersBlock(level, l, i, wss[i])).join('')}</div>`;
  }
  return h;
}

// ---------- HTML 템플릿 ----------
const css = await readFile(join(root, 'scripts', 'pdf.css'), 'utf8');

// 폰트: @fontsource의 고정 굵기(woff2) 파일을 로컬에서 공급 → 네트워크 불필요, PDF에 TrueType으로 임베드
const FONT_HOST = 'http://fonts.local';
const FONTS = { 'noto-sans-kr': [400, 500, 700], 'm-plus-rounded-1c': [400, 500, 700, 800], jua: [400] };
let fontCss = '';
for (const [pkg, weights] of Object.entries(FONTS)) {
  for (const w of weights) {
    const src = await readFile(join(root, 'node_modules/@fontsource', pkg, `${w}.css`), 'utf8');
    fontCss += src.replace(/url\(\.\/files\//g, `url(${FONT_HOST}/${pkg}/files/`).replace(/font-display:\s*swap/g, 'font-display: block');
  }
}
const html = (accent, body) => `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<style>${fontCss}:root{--accent:${accent}}${css}</style></head>
<body>${body}</body></html>`;

const footer = (label) => `
<div style="width:100%;font-family:Helvetica,Arial,sans-serif;font-size:7.5px;color:#6b6058;padding:0 14mm;display:flex;justify-content:space-between;letter-spacing:.06em">
  <span>BUNPOU MASTER</span><span>${label}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span>
</div>`;

// ---------- 작업 목록 ----------
const jobs = [];
for (const level of levels) {
  const tag = level.id.toUpperCase();
  level.lessons.forEach((lesson, i) => {
    jobs.push({ file: `lessons/${lesson.id}.pdf`, accent: accentOf(level), label: `${tag} · ${pad(i + 1)}`, body: () => docLesson(level, lesson, i) });
  });
  for (const kind of ['full', 'notes', 'worksheet']) {
    jobs.push({ file: `${level.id}-${kind}.pdf`, accent: accentOf(level), label: `${tag} · ${kind.toUpperCase()}`, body: () => docLevel(level, kind) });
  }
}
const todo = filter.length ? jobs.filter((j) => filter.some((f) => j.file.includes(f))) : jobs;

// ---------- 출력 ----------
await mkdir(join(outDir, 'lessons'), { recursive: true });
let browser;
try {
  browser = await chromium.launch();
} catch {
  browser = await chromium.launch({ channel: 'chrome' }); // 로컬: 설치된 Chrome 사용
}
const ctx = await browser.newContext();
await ctx.route(`${FONT_HOST}/**`, (route) => {
  const rel = new URL(route.request().url()).pathname;
  return route.fulfill({
    path: join(root, 'node_modules/@fontsource', rel),
    headers: { 'access-control-allow-origin': '*', 'content-type': rel.endsWith('.woff2') ? 'font/woff2' : 'font/woff' },
  });
});
const manifestPath = join(outDir, 'manifest.json');
const manifest = filter.length ? JSON.parse(await readFile(manifestPath, 'utf8').catch(() => '{}')) : {};

const countPages = (buf) => (buf.toString('latin1').match(/\/Type\s*\/Page(?![s\w])/g) || []).length;

async function render(accent, body, label, path) {
  const page = await ctx.newPage();
  await page.setContent(html(accent, body), { waitUntil: 'load' });
  await page.evaluate(async () => {
    document.body.getBoundingClientRect();
    await document.fonts.ready;
  });
  const buf = await page.pdf({
    path,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: footer(label),
    margin: { top: '14mm', bottom: '15mm', left: '14mm', right: '14mm' },
  });
  await page.close();
  return buf;
}

async function run(job) {
  const path = join(outDir, job.file);
  const buf = await render(job.accent, job.body(), job.label, path);
  manifest[job.file] = { pages: countPages(buf), bytes: (await stat(path)).size };
  process.stdout.write(`  ${job.file}  ${manifest[job.file].pages}p\n`);
}

/** 각 레슨의 노트(≤2쪽)·워크시트(≤1쪽)가 넘치면 압축 단계를 올려 가며 맞춘다 */
const MAX_FIT = 3;
async function fitLesson(level, lesson, index) {
  const accent = accentOf(level);
  const ws = worksheetData(lesson);
  let n = 0;
  while (n < MAX_FIT && countPages(await render(accent, notesPage(level, lesson, index, n, true), '')) > 2) n++;
  let w = 0;
  while (w < MAX_FIT && countPages(await render(accent, wsPage(level, lesson, index, ws, w), '')) > 1) w++;
  fits[lesson.id] = { n, w };
  if (n || w) process.stdout.write(`  fit ${lesson.id}: notes ${n} · worksheet ${w}\n`);
}

const fitTargets = levels.flatMap((level) =>
  level.lessons.map((lesson, index) => ({ level, lesson, index })).filter(({ lesson }) =>
    todo.some((j) => j.file === `lessons/${lesson.id}.pdf` || j.file.startsWith(`${level.id}-`)),
  ),
);
{
  const q = [...fitTargets];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (q.length) {
        const t = q.shift();
        await fitLesson(t.level, t.lesson, t.index);
      }
    }),
  );
}

const started = Date.now();
const queue = [...todo];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) await run(queue.shift());
  }),
);
await writeFile(manifestPath, JSON.stringify(manifest));
await browser.close();
console.log(`PDF ${todo.length}개 생성 (${((Date.now() - started) / 1000).toFixed(1)}s) → dist/pdf`);
