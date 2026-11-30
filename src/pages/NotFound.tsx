import { Link } from 'react-router-dom';
import { Mascot } from '../components/Mascot';

export function NotFound() {
  return (
    <div className="card empty">
      <Mascot mood="sad" />
      <p>페이지를 찾을 수 없어요.</p>
      <Link className="btn btn-primary" to="/">
        홈으로
      </Link>
    </div>
  );
}
