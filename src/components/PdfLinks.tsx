import type { Level } from '../types';
import { PDF_KINDS, levelPdf, pdfHref, pdfMeta, usePdfManifest, type PdfManifest } from '../lib/pdf';
import { Icon } from './Icon';

/** 코스 단위 PDF 3종 다운로드 버튼 */
export function LevelPdfLinks({ level, manifest }: { level: Level; manifest?: PdfManifest | null }) {
  const own = usePdfManifest();
  const m = manifest === undefined ? own : manifest;
  return (
    <div className="pdf-links">
      {PDF_KINDS.map(({ kind, label, desc }) => {
        const { file, name } = levelPdf(level, kind);
        return (
          <a key={kind} className={`pdf-link ${kind === 'full' ? 'main' : ''}`} href={pdfHref(file)} download={name}>
            <span className="pdf-link-text">
              <b>{label}</b>
              <small>{desc}</small>
            </span>
            <span className="pdf-link-meta">{pdfMeta(m, file)}</span>
            <Icon name="download" size={18} />
          </a>
        );
      })}
    </div>
  );
}
