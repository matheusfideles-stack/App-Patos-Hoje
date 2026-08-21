import { useEffect, useState } from 'react';
import { api } from '../api';

interface Ad {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string | null;
  placement: string;
  active: boolean;
  clicks: number;
}

const PLACEMENTS: Record<string, string> = {
  HOME: 'Home',
  FEED: 'Entre notícias',
  ARTICLE: 'Tela de notícia',
  CATEGORY: 'Categoria',
};

/** Gestão de publicidade do aplicativo. */
export function AdsPage() {
  const [items, setItems] = useState<Ad[]>([]);
  const [form, setForm] = useState({ title: '', imageUrl: '', linkUrl: '', placement: 'HOME' });
  const [message, setMessage] = useState<string | null>(null);

  const load = () => {
    api<{ items: Ad[] }>('/admin/ads').then((d) => setItems(d.items)).catch(() => undefined);
  };
  useEffect(load, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      await api('/admin/ads', {
        method: 'POST',
        body: { ...form, linkUrl: form.linkUrl || null },
      });
      setForm({ title: '', imageUrl: '', linkUrl: '', placement: 'HOME' });
      setMessage('Anúncio cadastrado.');
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Erro ao salvar.');
    }
  };

  const toggle = async (ad: Ad) => {
    await api(`/admin/ads/${ad.id}`, { method: 'PUT', body: { active: !ad.active } }).catch(() => undefined);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('Excluir este anúncio?')) return;
    await api(`/admin/ads/${id}`, { method: 'DELETE' }).catch(() => undefined);
    load();
  };

  return (
    <>
      <div className="page-header"><h1>Publicidade</h1></div>
      <div className="grid cols-2">
        <form className="card" onSubmit={submit}>
          <h3>Novo anúncio</h3>
          <p className="muted" style={{ marginBottom: 6 }}>
            A publicidade é sempre exibida com identificação clara no aplicativo.
          </p>
          <label>Título (anunciante) *</label>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <label>Imagem do banner (URL) *</label>
          <input type="url" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} required />
          <label>Link de destino</label>
          <input type="url" value={form.linkUrl} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} />
          <label>Posição</label>
          <select value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })}>
            {Object.entries(PLACEMENTS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          {message ? <p className="success-text" style={{ marginTop: 10 }}>{message}</p> : null}
          <button className="btn" style={{ marginTop: 14 }}>Cadastrar anúncio</button>
        </form>

        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Anúncios</h3>
          <table>
            <thead><tr><th>Anunciante</th><th>Posição</th><th>Cliques</th><th>Status</th><th style={{ width: 150 }}>Ações</th></tr></thead>
            <tbody>
              {items.map((ad) => (
                <tr key={ad.id}>
                  <td>{ad.title}</td>
                  <td className="muted">{PLACEMENTS[ad.placement] ?? ad.placement}</td>
                  <td>{ad.clicks}</td>
                  <td><span className={`badge ${ad.active ? 'published' : 'draft'}`}>{ad.active ? 'Ativo' : 'Pausado'}</span></td>
                  <td>
                    <div className="actions">
                      <button className="btn secondary small" onClick={() => toggle(ad)}>{ad.active ? 'Pausar' : 'Ativar'}</button>
                      <button className="btn danger small" onClick={() => remove(ad.id)}>Excluir</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
