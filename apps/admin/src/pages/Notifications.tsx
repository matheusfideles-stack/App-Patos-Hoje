import { useEffect, useState } from 'react';
import { api } from '../api';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  level: string;
  target: string;
  sentAt: string | null;
  scheduledFor: string | null;
  sentCount: number;
  openCount: number;
}

interface Category { id: string; name: string; slug: string }

/** Envio de notificações push: nível, destino e agendamento. */
export function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('Patos Hoje');
  const [body, setBody] = useState('');
  const [level, setLevel] = useState('NORMAL');
  const [target, setTarget] = useState('ALL');
  const [targetValue, setTargetValue] = useState('');
  const [scheduledFor, setScheduledFor] = useState('');
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  const load = () => {
    api<{ items: NotificationItem[] }>('/admin/notifications').then((d) => setItems(d.items)).catch(() => undefined);
  };

  useEffect(() => {
    load();
    api<{ items: Category[] }>('/categories').then((d) => setCategories(d.items)).catch(() => undefined);
  }, []);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSending(true);
    try {
      const result = await api<{ notification: { sentCount?: number }; scheduled?: boolean }>('/admin/notifications/send', {
        method: 'POST',
        body: {
          title,
          body,
          level,
          target,
          targetValue: target === 'CATEGORY' ? targetValue : null,
          scheduledFor: scheduledFor ? new Date(scheduledFor).toISOString() : null,
        },
      });
      setMessage({
        type: 'ok',
        text: result.scheduled
          ? 'Notificação agendada com sucesso.'
          : `Notificação enviada para ${result.notification.sentCount ?? 0} dispositivos.`,
      });
      setBody('');
      setScheduledFor('');
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Falha no envio.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Notificações push</h1>
      </div>

      <div className="grid cols-2">
        <form className="card" onSubmit={send}>
          <h3 style={{ marginBottom: 10 }}>Enviar notificação</h3>
          <label>Título</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} required />
          <label>Mensagem</label>
          <textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} maxLength={200} required placeholder='Ex.: "Nova notícia: Acidente deixa duas pessoas feridas em Patos de Minas."' />
          <div className="form-row">
            <div>
              <label>Nível</label>
              <select value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="NORMAL">Normal</option>
                <option value="IMPORTANT">Importante</option>
                <option value="BREAKING">Breaking news (urgente)</option>
                <option value="PERSONALIZED">Personalizada</option>
              </select>
            </div>
            <div>
              <label>Destino</label>
              <select value={target} onChange={(e) => setTarget(e.target.value)}>
                <option value="ALL">Todos os usuários</option>
                <option value="CATEGORY">Categoria específica</option>
                <option value="INTERESTED">Usuários interessados</option>
              </select>
            </div>
          </div>
          {target === 'CATEGORY' ? (
            <>
              <label>Categoria</label>
              <select value={targetValue} onChange={(e) => setTargetValue(e.target.value)} required>
                <option value="">Selecione...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </>
          ) : null}
          <label>Agendar para (opcional)</label>
          <input type="datetime-local" value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} />
          {message ? (
            <p className={message.type === 'ok' ? 'success-text' : 'error-text'} style={{ marginTop: 12 }}>{message.text}</p>
          ) : null}
          <button className="btn" style={{ marginTop: 16 }} disabled={sending}>
            {sending ? 'Enviando...' : scheduledFor ? 'Agendar notificação' : 'Enviar notificação'}
          </button>
        </form>

        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Histórico</h3>
          <table>
            <thead><tr><th>Mensagem</th><th>Status</th><th>Env./Abertas</th></tr></thead>
            <tbody>
              {items.map((n) => (
                <tr key={n.id}>
                  <td>
                    <b>{n.title}</b>
                    <br />
                    <span className="muted">{n.body}</span>
                  </td>
                  <td>
                    {n.sentAt ? (
                      <span className="badge published">Enviada</span>
                    ) : n.scheduledFor ? (
                      <span className="badge scheduled">Agendada</span>
                    ) : (
                      <span className="badge draft">Pendente</span>
                    )}
                  </td>
                  <td>{n.sentAt ? `${n.sentCount} / ${n.openCount}` : n.scheduledFor ? new Date(n.scheduledFor).toLocaleString('pt-BR') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
