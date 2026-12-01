import { Route, Routes, useParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { LevelPage } from './pages/LevelPage';
import { LessonPage } from './pages/LessonPage';
import { QuizPage } from './pages/QuizPage';
import { SearchPage } from './pages/SearchPage';
import { MePage } from './pages/MePage';
import { DownloadsPage } from './pages/DownloadsPage';
import { NotFound } from './pages/NotFound';

/** 레슨이 바뀌면 탭·퀴즈 상태를 통째로 초기화하도록 레슨 ID로 다시 마운트 */
function LessonRoute() {
  const { lessonId } = useParams();
  return <LessonPage key={lessonId} />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="level/:levelId" element={<LevelPage />} />
        <Route path="lesson/:lessonId" element={<LessonRoute />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="me" element={<MePage />} />
        <Route path="downloads" element={<DownloadsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
