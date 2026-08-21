import { useEffect, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { api } from '../api';

interface Overview {
  totalUsers: number;
  newUsersToday: number;
  newUsersMonth: number;
  activeToday: number;
  onlineNow: number;
  mostViewed: { id: string; title: string; views: number }[];
  mostShared: { id: string; title: string; shareCount: number }[];
  mostSaved: { id: string; title: string; saves: number }[];
  notifications: { id: string; title: string; sentCount: number; openCount: number; sentAt: string }[];
  viewsByCategory: { category: string; views: number }[];
}

export function DashboardPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [series, setSeries] = useState<{ date: string; views: number }[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Overview>('/admin/analytics/overview').then(setData).catch((e) => setError(e.message));
    api<{ series: { date: string; views: number }[] }>('/admin/analytics/daily-views')
      .then((d) => setSeries(d.series))
      .catch(() => undefined);
  }, []);

  if (error) return <p className="error-text">{error}</p>;
  if (!data) return <p className="muted">Carregando métricas...</p>;

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>

      <div className="grid cols-4" style={{ marginBottom: 16 }}>
        <div className="card stat"><span className="value">{data.totalUsers}</span><span className="label">Usuários</span></div>
        <div className="card stat"><span className="value">{data.onlineNow}</span><span className="label">Online agora</span></div>
        <div className="card stat"><span className="value">{data.activeToday}</span><span className="label">Ativos hoje</span></div>
        <div className="card stat"><span className="value">+{data.newUsersMonth}</span><span className="label">Novos no mês</span></div>
      </div>

      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Visualizações por dia (30 dias)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={series}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5ebf1" />
              <XAxis dataKey="date" fontSize={11} tickFormatter={(d: string) => d.slice(5)} />
              <YAxis fontSize={11} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="views" stroke="#2973a2" strokeWidth={2.5} dot={false} name="Visualizações" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Categorias mais acessadas</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.viewsByCategory.slice(0, 8)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5ebf1" />
              <XAxis dataKey="category" fontSize={11} interval={0} angle={-25} textAnchor="end" height={60} />
              <YAxis fontSize={11} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="views" fill="#6797c7" radius={[6, 6, 0, 0]} name="Visualizações" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Notícias mais acessadas</h3>
          <table>
            <thead><tr><th>Título</th><th style={{ width: 90 }}>Views</th></tr></thead>
            <tbody>
              {data.mostViewed.slice(0, 8).map((n) => (
                <tr key={n.id}><td>{n.title}</td><td><b>{n.views}</b></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Mais compartilhadas e salvas</h3>
          <table>
            <thead><tr><th>Título</th><th style={{ width: 130 }}>Interações</th></tr></thead>
            <tbody>
              {data.mostShared.slice(0, 4).map((n) => (
                <tr key={n.id}><td>{n.title}</td><td>{n.shareCount} compart.</td></tr>
              ))}
              {data.mostSaved.slice(0, 4).map((n) => (
                <tr key={n.id}><td>{n.title}</td><td>{n.saves} salvas</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Desempenho das notificações</h3>
        <table>
          <thead><tr><th>Notificação</th><th>Enviadas</th><th>Abertas</th><th>Taxa</th></tr></thead>
          <tbody>
            {data.notifications.map((n) => (
              <tr key={n.id}>
                <td>{n.title}</td>
                <td>{n.sentCount}</td>
                <td>{n.openCount}</td>
                <td>{n.sentCount > 0 ? `${Math.round((n.openCount / n.sentCount) * 100)}%` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
