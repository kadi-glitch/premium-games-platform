import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { LanguageProvider } from './contexts/LanguageContext';
// Import pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BotSelection from './pages/BotSelection';
import AiGame from './pages/AiGame';
import MeetTheCast from './pages/MeetTheCast';
import GlobeGame from './pages/GlobeGame';
import BarraAlSalfa from './pages/BarraAlSalfa';
function App() {
  return (
    <LanguageProvider>
      <Router>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/meet-the-cast" element={<MeetTheCast />} />
          <Route path="/bot-selection" element={<BotSelection />} />
          <Route path="/ai-game/:characterId" element={<AiGame />} />
          <Route path="/ai-game" element={<AiGame />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
          <Route path="/globe" element={<GlobeGame />} />
          <Route path="/barra" element={<BarraAlSalfa />} />
        </Routes>
      </Router>
    </LanguageProvider>
  );
}

export default App;
