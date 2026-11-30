import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { LevelPage } from './pages/LevelPage';
import { LessonPage } from './pages/LessonPage';
import { QuizPage } from './pages/QuizPage';
import { SearchPage } from './pages/SearchPage';
import { MePage } from './pages/MePage';
import { NotFound } from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="level/:levelId" element={<LevelPage />} />
        <Route path="lesson/:lessonId" element={<LessonPage />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="me" element={<MePage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
