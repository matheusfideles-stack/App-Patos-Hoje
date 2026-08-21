import { prisma } from '../lib/prisma.js';
import { sendPush } from './push.js';

/**
 * Agendador simples: a cada minuto publica notícias agendadas
 * e dispara notificações agendadas cujo horário chegou.
 */
export function startScheduler(): NodeJS.Timeout {
  return setInterval(async () => {
    const now = new Date();
    try {
      // publica notícias agendadas
      const due = await prisma.news.findMany({
        where: { status: 'SCHEDULED', scheduledFor: { lte: now } },
      });
      for (const news of due) {
        await prisma.news.update({
          where: { id: news.id },
          data: { status: 'PUBLISHED', publishedAt: now },
        });
        console.log(`[scheduler] Notícia publicada: ${news.title}`);
      }

      // dispara notificações agendadas
      const dueNotifications = await prisma.notification.findMany({
        where: { sentAt: null, scheduledFor: { lte: now, not: null } },
      });
      for (const n of dueNotifications) {
        const { sent } = await sendPush({
          title: n.title,
          body: n.body,
          level: n.level as 'NORMAL' | 'IMPORTANT' | 'BREAKING' | 'PERSONALIZED',
          target: n.target as 'ALL' | 'CATEGORY' | 'INTERESTED' | 'REGION',
          targetValue: n.targetValue,
          newsId: n.newsId,
        });
        await prisma.notification.update({
          where: { id: n.id },
          data: { sentAt: now, sentCount: sent },
        });
        console.log(`[scheduler] Notificação enviada: ${n.title} (${sent} dispositivos)`);
      }
    } catch (err) {
      console.error('[scheduler] erro:', err);
    }
  }, 60 * 1000);
}
