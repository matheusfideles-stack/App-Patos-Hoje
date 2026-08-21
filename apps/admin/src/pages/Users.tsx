import { useEffect, useState } from 'react';
import { api } from '../api';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
  createdAt: string;
}

const ROLES: Record<string, string> = { READER: 'Leitor', EDITOR: 'Editor', ADMIN: 'Administrador' };

/** Controle de usuários: papel e bloqueio. */
export function UsersPage() {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    api<{ items: AdminUser[] }>('/admin/users?perPage=100').then((d) => setItems(d.items)).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  const update = async (id: string, body: { role?: string; active?: boolean }) => {
    await api(`/admin/users/${id}`, { method: 'PATCH', body }).catch((e) => setError(e.message));
    load();
  };

  return (
    <>
      <div className="page-header"><h1>Usuários</h1></div>
      <div className="card">
        {error ? <p className="error-text">{error}</p> : null}
        <table>
          <thead><tr><th>Nome</th><th>E-mail</th><th>Papel</th><th>Cadastro</th><th>Status</th><th style={{ width: 120 }}>Ações</th></tr></thead>
          <tbody>
            {items.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td className="muted">{u.email}</td>
                <td>
                  <select value={u.role} onChange={(e) => update(u.id, { role: e.target.value })} style={{ width: 150 }}>
                    {Object.entries(ROLES).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </td>
                <td className="muted">{new Date(u.createdAt).toLocaleDateString('pt-BR')}</td>
                <td><span className={`badge ${u.active ? 'published' : 'breaking'}`}>{u.active ? 'Ativo' : 'Bloqueado'}</span></td>
                <td>
                  <button className={`btn small ${u.active ? 'danger' : ''}`} onClick={() => update(u.id, { active: !u.active })}>
                    {u.active ? 'Bloquear' : 'Desbloquear'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
