import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

interface AdminNews {
  id: string;
  title: string;
  status: string;
  featured: boolean;
  breaking: boolean;
  views: number;
  publishedAt: string | null;
  scheduledFor: string | null;
  category: { name: string };
}

const STATUS_LABEL: Record<string, string> = {
  PUBLISHED: 'Publicada',
  DRAFT: 'Rascunho',
  SCHEDULED: 'Agendada',
  ARCHIVED: 'Arquivada',
};

export function NewsListPage() {
  const [items, setItems] = useState<AdminNews[]>([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const params = new URLSearchParams({ perPage: '50' });
    if (q) params.set('q', q);
    if (status) params.set('status', status);
    api<{ items: AdminNews[] }>(`/admin/news?${params}`).then((d) => setItems(d.items)).catch((e) => setError(e.message));
  }, [q, status]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id: string) => {
    if (!confirm('Excluir esta notícia definitivamente?')) return;
    try {
      await api(`/admin/news/${id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Erro ao excluir.');
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Notícias</h1>
        <Link to="/news/new" className="btn">+ Nova notícia</Link>
      </div>

      <div className="card">
        <div className="toolbar" style={{ marginBottom: 14 }}>
          <input placeholder="Buscar por título..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: 180 }}>
            <option value="">Todos os status</option>
            <option value="PUBLISHED">Publicadas</option>
            <option value="DRAFT">Rascunhos</option>
            <option value="SCHEDULED">Agendadas</option>
            <option value="ARCHIVED">Arquivadas</option>
          </select>
        </div>
        {error ? <p className="error-text">{error}</p> : null}
        <table>
          <thead>
            <tr>
              <th>Título</th><th>Categoria</th><th>Status</th><th>Views</th><th>Publicação</th><th style={{ width: 150 }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {items.map((n) => (
              <tr key={n.id}>
                <td>
                  {n.title}{' '}
                  {n.breaking ? <span className="badge breaking">URGENTE</span> : null}{' '}
                  {n.featured ? <span className="badge scheduled">Destaque</span> : null}
                </td>
                <td>{n.category?.name}</td>
                <td><span className={`badge ${n.status.toLowerCase()}`}>{STATUS_LABEL[n.status] ?? n.status}</span></td>
                <td>{n.views}</td>
                <td className="muted">
                  {n.status === 'SCHEDULED' && n.scheduledFor
                    ? new Date(n.scheduledFor).toLocaleString('pt-BR')
                    : n.publishedAt
                      ? new Date(n.publishedAt).toLocaleString('pt-BR')
                      : '—'}
                </td>
                <td>
                  <div className="actions">
                    <Link to={`/news/${n.id}`} className="btn secondary small">Editar</Link>
                    <button className="btn danger small" onClick={() => remove(n.id)}>Excluir</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 ? <p className="muted" style={{ padding: 16 }}>Nenhuma notícia encontrada.</p> : null}
      </div>
    </>
  );
}
