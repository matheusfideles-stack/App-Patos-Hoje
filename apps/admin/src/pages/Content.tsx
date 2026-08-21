import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';

type Tab = 'videos' | 'columnists' | 'obituaries' | 'legal' | 'events';

interface Video { id: string; title: string; program: string | null; kind: string; views: number }
interface Columnist { id: string; name: string; bio: string | null; active: boolean }
interface Obituary { id: string; name: string; age: number | null; deathDate: string }
interface LegalPub { id: string; title: string; publishedAt: string }
interface EventItem { id: string; name: string; active: boolean }

/** Gestão de conteúdo: vídeos, colunistas, obituário, publicações legais e eventos. */
export function ContentPage() {
  const [tab, setTab] = useState<Tab>('videos');
  const [message, setMessage] = useState<string | null>(null);

  const [videos, setVideos] = useState<Video[]>([]);
  const [columnists, setColumnists] = useState<Columnist[]>([]);
  const [obituaries, setObituaries] = useState<Obituary[]>([]);
  const [legal, setLegal] = useState<LegalPub[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);

  const [videoForm, setVideoForm] = useState({ title: '', url: '', thumbnailUrl: '', kind: 'VIDEO', program: 'PH Play' });
  const [columnistForm, setColumnistForm] = useState({ name: '', bio: '', photoUrl: '' });
  const [obituaryForm, setObituaryForm] = useState({ name: '', age: '', deathDate: '', ceremonyInfo: '', location: '', time: '' });
  const [legalForm, setLegalForm] = useState({ title: '', content: '' });

  const load = useCallback(() => {
    api<{ items: Video[] }>('/videos?perPage=50').then((d) => setVideos(d.items)).catch(() => undefined);
    api<{ items: Columnist[] }>('/admin/columnists').then((d) => setColumnists(d.items)).catch(() => undefined);
    api<{ items: Obituary[] }>('/obituaries?perPage=50').then((d) => setObituaries(d.items)).catch(() => undefined);
    api<{ items: LegalPub[] }>('/legal-publications?perPage=50').then((d) => setLegal(d.items)).catch(() => undefined);
    api<{ items: EventItem[] }>('/admin/events').then((d) => setEvents(d.items)).catch(() => undefined);
  }, []);

  useEffect(load, [load]);

  const ok = (text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(null), 4000);
    load();
  };

  const addVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/admin/videos', {
      method: 'POST',
      body: { ...videoForm, thumbnailUrl: videoForm.thumbnailUrl || null, program: videoForm.program || null },
    }).then(() => {
      setVideoForm({ title: '', url: '', thumbnailUrl: '', kind: 'VIDEO', program: 'PH Play' });
      ok('Vídeo cadastrado.');
    }).catch((err) => setMessage(err.message));
  };

  const addColumnist = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/admin/columnists', {
      method: 'POST',
      body: { name: columnistForm.name, bio: columnistForm.bio || null, photoUrl: columnistForm.photoUrl || null },
    }).then(() => {
      setColumnistForm({ name: '', bio: '', photoUrl: '' });
      ok('Colunista cadastrado.');
    }).catch((err) => setMessage(err.message));
  };

  const addObituary = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/admin/obituaries', {
      method: 'POST',
      body: {
        name: obituaryForm.name,
        age: obituaryForm.age ? Number(obituaryForm.age) : null,
        deathDate: obituaryForm.deathDate,
        ceremonyInfo: obituaryForm.ceremonyInfo || null,
        location: obituaryForm.location || null,
        time: obituaryForm.time || null,
      },
    }).then(() => {
      setObituaryForm({ name: '', age: '', deathDate: '', ceremonyInfo: '', location: '', time: '' });
      ok('Registro adicionado.');
    }).catch((err) => setMessage(err.message));
  };

  const addLegal = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/admin/legal-publications', { method: 'POST', body: legalForm }).then(() => {
      setLegalForm({ title: '', content: '' });
      ok('Publicação adicionada.');
    }).catch((err) => setMessage(err.message));
  };

  const toggleEvent = async (id: string, active: boolean) => {
    await api(`/admin/events/${id}`, { method: 'PUT', body: { active } }).catch(() => undefined);
    load();
  };

  return (
    <>
      <div className="page-header"><h1>Conteúdo</h1></div>
      <div className="toolbar" style={{ marginBottom: 16 }}>
        {(
          [
            ['videos', 'Vídeos'],
            ['columnists', 'Colunistas'],
            ['obituaries', 'Obituário'],
            ['legal', 'Publicações Legais'],
            ['events', 'Eventos'],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button key={key} className={`btn ${tab === key ? '' : 'secondary'}`} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>
      {message ? <p className="success-text" style={{ marginBottom: 10 }}>{message}</p> : null}

      {tab === 'videos' ? (
        <div className="grid cols-2">
          <form className="card" onSubmit={addVideo}>
            <h3>Novo vídeo</h3>
            <label>Título *</label>
            <input value={videoForm.title} onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })} required />
            <label>URL do vídeo (YouTube) *</label>
            <input type="url" value={videoForm.url} onChange={(e) => setVideoForm({ ...videoForm, url: e.target.value })} required />
            <label>Thumbnail (URL)</label>
            <input type="url" value={videoForm.thumbnailUrl} onChange={(e) => setVideoForm({ ...videoForm, thumbnailUrl: e.target.value })} />
            <div className="form-row">
              <div>
                <label>Tipo</label>
                <select value={videoForm.kind} onChange={(e) => setVideoForm({ ...videoForm, kind: e.target.value })}>
                  <option value="VIDEO">Vídeo</option>
                  <option value="SHORT">Vídeo curto</option>
                  <option value="PODCAST">Podcast</option>
                </select>
              </div>
              <div>
                <label>Programa</label>
                <select value={videoForm.program} onChange={(e) => setVideoForm({ ...videoForm, program: e.target.value })}>
                  <option>PH Play</option><option>Na Rede</option><option>Ceviu</option><option>Contraponto</option>
                </select>
              </div>
            </div>
            <button className="btn" style={{ marginTop: 14 }}>Cadastrar</button>
          </form>
          <div className="card">
            <h3 style={{ marginBottom: 10 }}>Vídeos</h3>
            <table>
              <thead><tr><th>Título</th><th>Programa</th><th>Views</th><th /></tr></thead>
              <tbody>
                {videos.map((v) => (
                  <tr key={v.id}>
                    <td>{v.title}</td>
                    <td className="muted">{v.program ?? v.kind}</td>
                    <td>{v.views}</td>
                    <td>
                      <button
                        className="btn danger small"
                        onClick={async () => {
                          if (confirm('Excluir vídeo?')) {
                            await api(`/admin/videos/${v.id}`, { method: 'DELETE' }).catch(() => undefined);
                            load();
                          }
                        }}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === 'columnists' ? (
        <div className="grid cols-2">
          <form className="card" onSubmit={addColumnist}>
            <h3>Novo colunista</h3>
            <label>Nome *</label>
            <input value={columnistForm.name} onChange={(e) => setColumnistForm({ ...columnistForm, name: e.target.value })} required />
            <label>Descrição</label>
            <textarea rows={2} value={columnistForm.bio} onChange={(e) => setColumnistForm({ ...columnistForm, bio: e.target.value })} />
            <label>Foto (URL)</label>
            <input type="url" value={columnistForm.photoUrl} onChange={(e) => setColumnistForm({ ...columnistForm, photoUrl: e.target.value })} />
            <button className="btn" style={{ marginTop: 14 }}>Cadastrar</button>
          </form>
          <div className="card">
            <h3 style={{ marginBottom: 10 }}>Colunistas</h3>
            <table>
              <thead><tr><th>Nome</th><th>Bio</th><th>Status</th></tr></thead>
              <tbody>
                {columnists.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td className="muted">{c.bio}</td>
                    <td><span className={`badge ${c.active ? 'published' : 'draft'}`}>{c.active ? 'Ativo' : 'Inativo'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === 'obituaries' ? (
        <div className="grid cols-2">
          <form className="card" onSubmit={addObituary}>
            <h3>Novo registro</h3>
            <div className="form-row">
              <div><label>Nome *</label><input value={obituaryForm.name} onChange={(e) => setObituaryForm({ ...obituaryForm, name: e.target.value })} required /></div>
              <div><label>Idade</label><input type="number" value={obituaryForm.age} onChange={(e) => setObituaryForm({ ...obituaryForm, age: e.target.value })} /></div>
            </div>
            <div className="form-row">
              <div><label>Data de falecimento *</label><input type="date" value={obituaryForm.deathDate} onChange={(e) => setObituaryForm({ ...obituaryForm, deathDate: e.target.value })} required /></div>
              <div><label>Horário da cerimônia</label><input value={obituaryForm.time} onChange={(e) => setObituaryForm({ ...obituaryForm, time: e.target.value })} placeholder="Ex.: 16h" /></div>
            </div>
            <label>Local</label>
            <input value={obituaryForm.location} onChange={(e) => setObituaryForm({ ...obituaryForm, location: e.target.value })} />
            <label>Informações da cerimônia</label>
            <textarea rows={2} value={obituaryForm.ceremonyInfo} onChange={(e) => setObituaryForm({ ...obituaryForm, ceremonyInfo: e.target.value })} />
            <button className="btn" style={{ marginTop: 14 }}>Adicionar</button>
          </form>
          <div className="card">
            <h3 style={{ marginBottom: 10 }}>Registros</h3>
            <table>
              <thead><tr><th>Nome</th><th>Idade</th><th>Data</th><th /></tr></thead>
              <tbody>
                {obituaries.map((o) => (
                  <tr key={o.id}>
                    <td>{o.name}</td>
                    <td>{o.age ?? '—'}</td>
                    <td className="muted">{new Date(o.deathDate).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <button
                        className="btn danger small"
                        onClick={async () => {
                          if (confirm('Excluir registro?')) {
                            await api(`/admin/obituaries/${o.id}`, { method: 'DELETE' }).catch(() => undefined);
                            load();
                          }
                        }}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === 'legal' ? (
        <div className="grid cols-2">
          <form className="card" onSubmit={addLegal}>
            <h3>Nova publicação legal</h3>
            <label>Título *</label>
            <input value={legalForm.title} onChange={(e) => setLegalForm({ ...legalForm, title: e.target.value })} required />
            <label>Conteúdo *</label>
            <textarea rows={6} value={legalForm.content} onChange={(e) => setLegalForm({ ...legalForm, content: e.target.value })} required />
            <button className="btn" style={{ marginTop: 14 }}>Publicar</button>
          </form>
          <div className="card">
            <h3 style={{ marginBottom: 10 }}>Publicações</h3>
            <table>
              <thead><tr><th>Título</th><th>Data</th></tr></thead>
              <tbody>
                {legal.map((p) => (
                  <tr key={p.id}>
                    <td>{p.title}</td>
                    <td className="muted">{new Date(p.publishedAt).toLocaleDateString('pt-BR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === 'events' ? (
        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Eventos especiais (Fenamilho / Fenapraça)</h3>
          <p className="muted" style={{ marginBottom: 14 }}>
            Ative a área do evento no aplicativo durante o período de realização e desative depois.
          </p>
          <table>
            <thead><tr><th>Evento</th><th>Status no app</th><th style={{ width: 140 }}>Ação</th></tr></thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td>{ev.name}</td>
                  <td><span className={`badge ${ev.active ? 'published' : 'draft'}`}>{ev.active ? 'Visível' : 'Oculto'}</span></td>
                  <td>
                    <button className={`btn small ${ev.active ? 'secondary' : ''}`} onClick={() => toggleEvent(ev.id, !ev.active)}>
                      {ev.active ? 'Desativar' : 'Ativar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}
