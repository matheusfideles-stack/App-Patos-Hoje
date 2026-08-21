import { useEffect, useState } from 'react';
import { api } from '../api';

interface Job {
  id: string;
  company: string;
  position: string;
  location: string;
  contractType: string | null;
  active: boolean;
  publishedAt: string;
}

const EMPTY = { company: '', position: '', location: '', contractType: 'CLT', requirements: '', description: '', howToApply: '' };

/** Gestão de vagas de emprego. */
export function JobsPage() {
  const [items, setItems] = useState<Job[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState<string | null>(null);

  const load = () => {
    api<{ items: Job[] }>('/jobs?perPage=50').then((d) => setItems(d.items)).catch(() => undefined);
  };
  useEffect(load, []);

  const set = (key: keyof typeof EMPTY, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      await api('/admin/jobs', { method: 'POST', body: { ...form, contractType: form.contractType || null } });
      setForm(EMPTY);
      setMessage('Vaga publicada com sucesso.');
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Erro ao salvar.');
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Excluir esta vaga?')) return;
    await api(`/admin/jobs/${id}`, { method: 'DELETE' }).catch(() => undefined);
    load();
  };

  return (
    <>
      <div className="page-header"><h1>Empregos</h1></div>
      <div className="grid cols-2">
        <form className="card" onSubmit={submit}>
          <h3 style={{ marginBottom: 10 }}>Nova vaga</h3>
          <div className="form-row">
            <div><label>Empresa *</label><input value={form.company} onChange={(e) => set('company', e.target.value)} required /></div>
            <div><label>Cargo *</label><input value={form.position} onChange={(e) => set('position', e.target.value)} required /></div>
          </div>
          <div className="form-row">
            <div><label>Localização *</label><input value={form.location} onChange={(e) => set('location', e.target.value)} required /></div>
            <div>
              <label>Contratação</label>
              <select value={form.contractType} onChange={(e) => set('contractType', e.target.value)}>
                <option>CLT</option><option>PJ</option><option>Estágio</option><option>Temporário</option>
              </select>
            </div>
          </div>
          <label>Requisitos</label>
          <textarea rows={2} value={form.requirements} onChange={(e) => set('requirements', e.target.value)} />
          <label>Descrição</label>
          <textarea rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} />
          <label>Como se candidatar</label>
          <textarea rows={2} value={form.howToApply} onChange={(e) => set('howToApply', e.target.value)} />
          {message ? <p className="success-text" style={{ marginTop: 10 }}>{message}</p> : null}
          <button className="btn" style={{ marginTop: 14 }}>Publicar vaga</button>
        </form>

        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Vagas ativas</h3>
          <table>
            <thead><tr><th>Cargo</th><th>Empresa</th><th>Local</th><th style={{ width: 90 }}>Ações</th></tr></thead>
            <tbody>
              {items.map((j) => (
                <tr key={j.id}>
                  <td>{j.position}</td>
                  <td>{j.company}</td>
                  <td className="muted">{j.location}</td>
                  <td><button className="btn danger small" onClick={() => remove(j.id)}>Excluir</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
