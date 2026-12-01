import { Link } from 'react-router-dom';
import { levels } from '../data';
import { lessonPdf, pdfHref, usePdfManifest } from '../lib/pdf';
import { LevelBadge } from '../components/LevelCard';
import { LevelPdfLinks } from '../components/PdfLinks';
import { Icon } from '../components/Icon';

export function DownloadsPage() {
  const manifest = usePdfManifest();

  return (
    <div className="downloads-page">
      <h1 className="page-title">자료실</h1>
      <p className="page-desc">A4로 인쇄하기 좋은 PDF 학습지예요. 코스 합본이나 레슨별로 받을 수 있어요.</p>

      <ol className="pdf-flow">
        <li><b>1</b>학습 노트</li>
        <li><b>2</b>예문</li>
        <li><b>3</b>워크시트</li>
        <li><b>4</b>정답과 해설</li>
      </ol>

      {manifest === null && <p className="muted small-note">PDF는 배포된 사이트에서 받을 수 있어요.</p>}

      <div className="pdf-levels">
        {levels.map((level) => (
          <section key={level.id} className="card pdf-level" style={{ ['--accent' as string]: level.color }}>
            <div className="pdf-level-head">
              <LevelBadge level={level} />
              <Link to={`/level/${level.id}`} className="pdf-level-title">
                {level.title}
              </Link>
              <span className="pdf-level-count">레슨 {level.lessons.length}개</span>
            </div>
            <LevelPdfLinks level={level} manifest={manifest} />
            <details className="pdf-lessons">
              <summary>
                레슨별 학습지 <span>{level.lessons.length}</span>
                <Icon name="chevron" size={16} className="pdf-caret" />
              </summary>
              <ul>
                {level.lessons.map((lesson, i) => {
                  const { file, name } = lessonPdf(level, lesson, i);
                  return (
                    <li key={lesson.id}>
                      <a href={pdfHref(file)} download={name} className="pdf-lesson">
                        <span className="pdf-lesson-no">{String(i + 1).padStart(2, '0')}</span>
                        <span className="pdf-lesson-title">{lesson.title}</span>
                        <span className="pdf-lesson-meta">{manifest?.[file] ? `${manifest[file].pages}쪽` : ''}</span>
                        <Icon name="download" size={16} />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </details>
          </section>
        ))}
      </div>
    </div>
  );
}
