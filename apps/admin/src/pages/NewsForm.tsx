import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';

interface Category { id: string; name: string; slug: string }
interface Author { id: string; name: string }

interface FormState {
  title: string;
  subtitle: string;
  summary: string;
  content: string;
  imageUrl: string;
  imageCaption: string;
  videoUrl: string;
  categoryId: string;
  authorId: string;
  location: string;
  tags: string;
  featured: boolean;
  breaking: boolean;
  newsOfTheDay: boolean;
  status: string;
  scheduledFor: string;
  sendNotification: boolean;
  notificationLevel: string;
}

const EMPTY: FormState = {
  title: '', subtitle: '', summary: '', content: '', imageUrl: '', imageCaption: '', videoUrl: '',
  categoryId: '', authorId: '', location: '', tags: '', featured: false, breaking: false,
  newsOfTheDay: false, status: 'DRAFT', scheduledFor: '', sendNotification: false, notificationLevel: 'NORMAL',
};

/** Editor de notícia com publicação, agendamento e disparo de notificação. */
export function NewsFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    api<{ items: Category[] }>('/categories').then((d) => setCategories(d.items)).catch(() => undefined);
    api<{ items: Author[] }>('/admin/authors').then((d) => setAuthors(d.items)).catch(() => undefined);
    if (id) {
      api<Record<string, unknown> & { tags: { name: string }[] }>(`/admin/news/${id}`)
        .then((n) =>
          setForm({
            title: (n.title as string) ?? '',
            subtitle: (n.subtitle as string) ?? '',
            summary: (n.summary as string) ?? '',
            content: (n.content as string) ?? '',
            imageUrl: (n.imageUrl as string) ?? '',
            imageCaption: (n.imageCaption as string) ?? '',
            videoUrl: (n.videoUrl as string) ?? '',
            categoryId: (n.categoryId as string) ?? '',
            authorId: (n.authorId as string) ?? '',
            location: (n.location as string) ?? '',
            tags: n.tags.map((t) => t.name).join(', '),
            featured: Boolean(n.featured),
            breaking: Boolean(n.breaking),
            newsOfTheDay: Boolean(n.newsOfTheDay),
            status: (n.status as string) ?? 'DRAFT',
            scheduledFor: n.scheduledFor ? new Date(n.scheduledFor as string).toISOString().slice(0, 16) : '',
            sendNotification: false,
            notificationLevel: 'NORMAL',
          })
        )
        .catch((e) => setError(e.message));
    }
  }, [id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        subtitle: form.subtitle || null,
        summary: form.summary || null,
        content: form.content,
        imageUrl: form.imageUrl || null,
        imageCaption: form.imageCaption || null,
        videoUrl: form.videoUrl || null,
        categoryId: form.categoryId,
        authorId: form.authorId || null,
        location: form.location || null,
        featured: form.featured,
        breaking: form.breaking,
        newsOfTheDay: form.newsOfTheDay,
        status: form.status,
        scheduledFor: form.scheduledFor ? new Date(form.scheduledFor).toISOString() : null,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      };
      const saved = id
        ? await api<{ id: string }>(`/admin/news/${id}`, { method: 'PUT', body: payload })
        : await api<{ id: string }>('/admin/news', { method: 'POST', body: payload });

      if (form.sendNotification && form.status === 'PUBLISHED') {
        await api('/admin/notifications/send', {
          method: 'POST',
          body: {
            title: 'Patos Hoje',
            body: `${form.breaking ? 'URGENTE: ' : 'Nova notícia: '}${form.title}`,
            level: form.breaking ? 'BREAKING' : form.notificationLevel,
            target: 'ALL',
            newsId: saved.id,
          },
        });
      }
      navigate('/news');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>{id ? 'Editar notícia' : 'Nova notícia'}</h1>
      </div>
      <form className="card" onSubmit={submit} style={{ maxWidth: 900 }}>
        <label>Título *</label>
        <input value={form.title} onChange={(e) => set('title', e.target.value)} required minLength={5} />

        <label>Subtítulo</label>
        <input value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} />

        <label>Resumo (aparece nos cards do aplicativo)</label>
        <textarea rows={2} value={form.summary} onChange={(e) => set('summary', e.target.value)} />

        <label>Conteúdo * (HTML: &lt;p&gt;, &lt;h3&gt;, &lt;ul&gt;/&lt;li&gt;, &lt;strong&gt;, &lt;blockquote&gt;)</label>
        <textarea rows={12} value={form.content} onChange={(e) => set('content', e.target.value)} required style={{ fontFamily: 'monospace' }} />

        <div className="form-row">
          <div>
            <label>Categoria *</label>
            <select value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)} required>
              <option value="">Selecione...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Autor</label>
            <select value={form.authorId} onChange={(e) => set('authorId', e.target.value)}>
              <option value="">Sem autor</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div>
            <label>Imagem principal (URL)</label>
            <input type="url" value={form.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} />
          </div>
          <div>
            <label>Legenda da imagem</label>
            <input value={form.imageCaption} onChange={(e) => set('imageCaption', e.target.value)} />
          </div>
        </div>

        <div className="form-row">
          <div>
            <label>Vídeo (URL)</label>
            <input type="url" value={form.videoUrl} onChange={(e) => set('videoUrl', e.target.value)} />
          </div>
          <div>
            <label>Localização</label>
            <input value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="Ex.: Patos de Minas" />
          </div>
        </div>

        <label>Tags (separadas por vírgula)</label>
        <input value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="trânsito, BR-365, prefeitura" />

        <div className="checkbox-row">
          <label><input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} /> Destaque</label>
          <label><input type="checkbox" checked={form.breaking} onChange={(e) => set('breaking', e.target.checked)} /> Breaking news</label>
          <label><input type="checkbox" checked={form.newsOfTheDay} onChange={(e) => set('newsOfTheDay', e.target.checked)} /> Notícia do dia</label>
        </div>

        <div className="form-row">
          <div>
            <label>Status</label>
            <select value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="DRAFT">Rascunho</option>
              <option value="PUBLISHED">Publicar agora</option>
              <option value="SCHEDULED">Agendar publicação</option>
              <option value="ARCHIVED">Arquivada</option>
            </select>
          </div>
          {form.status === 'SCHEDULED' ? (
            <div>
              <label>Publicar em</label>
              <input type="datetime-local" value={form.scheduledFor} onChange={(e) => set('scheduledFor', e.target.value)} required />
            </div>
          ) : null}
        </div>

        {form.status === 'PUBLISHED' ? (
          <div className="checkbox-row">
            <label>
              <input type="checkbox" checked={form.sendNotification} onChange={(e) => set('sendNotification', e.target.checked)} />
              Enviar notificação push ao salvar
            </label>
            {form.sendNotification && !form.breaking ? (
              <select value={form.notificationLevel} onChange={(e) => set('notificationLevel', e.target.value)} style={{ width: 220 }}>
                <option value="NORMAL">Notificação normal</option>
                <option value="IMPORTANT">Notificação importante</option>
              </select>
            ) : null}
          </div>
        ) : null}

        {error ? <p className="error-text" style={{ marginTop: 12 }}>{error}</p> : null}
        <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
          <button className="btn" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</button>
          <button type="button" className="btn secondary" onClick={() => navigate('/news')}>Cancelar</button>
        </div>
      </form>
    </>
  );
}
