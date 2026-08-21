import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom';
import { isLoggedIn, setTokens, api } from './api';
import { LoginPage } from './pages/Login';
import { DashboardPage } from './pages/Dashboard';
import { NewsListPage } from './pages/NewsList';
import { NewsFormPage } from './pages/NewsForm';
import { NotificationsPage } from './pages/Notifications';
import { CommentsPage } from './pages/Comments';
import { JobsPage } from './pages/Jobs';
import { ContentPage } from './pages/Content';
import { AdsPage } from './pages/Ads';
import { UsersPage } from './pages/Users';

function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();

  const logout = () => {
    setTokens(null, null);
    navigate('/login');
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="logo">
          <b>PATOS</b> <span>HOJE</span>
        </div>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/news">Notícias</NavLink>
          <NavLink to="/notifications">Notificações</NavLink>
          <NavLink to="/comments">Comentários</NavLink>
          <NavLink to="/jobs">Empregos</NavLink>
          <NavLink to="/content">Conteúdo</NavLink>
          <NavLink to="/ads">Publicidade</NavLink>
          <NavLink to="/users">Usuários</NavLink>
        </nav>
        <button className="logout" onClick={logout}>Sair</button>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}

function Protected({ children }: { children: React.ReactNode }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export function App() {
  const [, setTick] = useState(0);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={() => setTick((t) => t + 1)} />} />
        <Route path="/" element={<Protected><DashboardPage /></Protected>} />
        <Route path="/news" element={<Protected><NewsListPage /></Protected>} />
        <Route path="/news/new" element={<Protected><NewsFormPage /></Protected>} />
        <Route path="/news/:id" element={<Protected><NewsFormPage /></Protected>} />
        <Route path="/notifications" element={<Protected><NotificationsPage /></Protected>} />
        <Route path="/comments" element={<Protected><CommentsPage /></Protected>} />
        <Route path="/jobs" element={<Protected><JobsPage /></Protected>} />
        <Route path="/content" element={<Protected><ContentPage /></Protected>} />
        <Route path="/ads" element={<Protected><AdsPage /></Protected>} />
        <Route path="/users" element={<Protected><UsersPage /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export { api };
