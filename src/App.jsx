import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import MateriPage from './pages/MateriPage';
import PlaygroundPage from './pages/PlaygroundPage';
import QuizPage from './pages/QuizPage';
import GamePage from './pages/GamePage';

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/materi" element={<MateriPage />} />
        <Route path="/playground" element={<PlaygroundPage />} />
        <Route path="/kuis" element={<QuizPage />} />
        <Route path="/game" element={<GamePage />} />

        {/* Kompatibilitas tautan .html lama */}
        <Route path="/index.html" element={<Navigate to="/" replace />} />
        <Route path="/dashboard.html" element={<Navigate to="/dashboard" replace />} />
        <Route path="/materi.html" element={<Navigate to="/materi" replace />} />
        <Route path="/playground.html" element={<Navigate to="/playground" replace />} />
        <Route path="/kuis.html" element={<Navigate to="/kuis" replace />} />
        <Route path="/game.html" element={<Navigate to="/game" replace />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
