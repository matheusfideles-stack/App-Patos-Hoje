import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';

interface AdminComment {
  id: string;
  content: string;
  status: string;
  createdAt: string;
  user: { name: string; email: string };
  news: { title: string };
}

/** Moderação de comentários. */
export function CommentsPage() {
  const [status, setStatus] = useState('PENDING');
  const [items, setItems] = useState<AdminComment[]>([]);

  const load = useCallback(() => {
    api<{ items: AdminComment[] }>(`/admin/comments?status=${status}`).then((d) => setItems(d.items)).catch(() => undefined);
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const moderate = async (id: string, newStatus: 'APPROVED' | 'REJECTED') => {
    await api(`/admin/comments/${id}`, { method: 'PATCH', body: { status: newStatus } }).catch(() => undefined);
    load();
  };

  return (
    <>
      <div className="page-header">
        <h1>Moderação de comentários</h1>
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: 180 }}>
          <option value="PENDING">Pendentes</option>
          <option value="APPROVED">Aprovados</option>
          <option value="REJECTED">Rejeitados</option>
        </select>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>Comentário</th><th>Usuário</th><th>Notícia</th><th style={{ width: 180 }}>Ações</th></tr></thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id}>
                <td>{c.content}</td>
                <td>
                  {c.user.name}
                  <br />
                  <span className="muted">{c.user.email}</span>
                </td>
                <td className="muted">{c.news.title}</td>
                <td>
                  <div className="actions">
                    {c.status !== 'APPROVED' ? (
                      <button className="btn small" onClick={() => moderate(c.id, 'APPROVED')}>Aprovar</button>
                    ) : null}
                    {c.status !== 'REJECTED' ? (
                      <button className="btn danger small" onClick={() => moderate(c.id, 'REJECTED')}>Rejeitar</button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 ? <p className="muted" style={{ padding: 16 }}>Nenhum comentário nesta lista.</p> : null}
      </div>
    </>
  );
}
