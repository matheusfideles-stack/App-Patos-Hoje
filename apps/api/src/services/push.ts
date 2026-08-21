import { Expo, type ExpoPushMessage } from 'expo-server-sdk';
import { prisma } from '../lib/prisma.js';

const expo = new Expo();

export interface PushOptions {
  title: string;
  body: string;
  level: 'NORMAL' | 'IMPORTANT' | 'BREAKING' | 'PERSONALIZED';
  target: 'ALL' | 'CATEGORY' | 'INTERESTED' | 'REGION';
  targetValue?: string | null;
  newsId?: string | null;
}

/**
 * Seleciona os device tokens conforme o alvo e as preferências do usuário
 * e envia via Expo Push. Tokens inválidos são desativados.
 */
export async function sendPush(options: PushOptions): Promise<{ sent: number }> {
  const tokens = await prisma.deviceToken.findMany({
    where: { active: true },
    include: { user: { include: { preferences: true } } },
  });

  const eligible = tokens.filter((t) => {
    const prefs = t.user?.preferences;
    if (!prefs) return true; // dispositivos anônimos recebem tudo
    if (prefs.notificationLevel === 'NONE') return false;
    if (prefs.notificationLevel === 'IMPORTANT_ONLY' && options.level === 'NORMAL') return false;
    if (options.target === 'CATEGORY' && options.targetValue) {
      const chosen: string[] = JSON.parse(prefs.notifyCategories || '[]');
      if (chosen.length > 0 && !chosen.includes(options.targetValue)) return false;
    }
    return true;
  });

  const messages: ExpoPushMessage[] = eligible
    .filter((t) => Expo.isExpoPushToken(t.token))
    .map((t) => ({
      to: t.token,
      sound: 'default',
      title: options.title,
      body: options.body,
      priority: options.level === 'BREAKING' ? 'high' : 'default',
      data: { newsId: options.newsId ?? null, level: options.level },
    }));

  let sent = 0;
  for (const chunk of expo.chunkPushNotifications(messages)) {
    try {
      const tickets = await expo.sendPushNotificationsAsync(chunk);
      for (const [i, ticket] of tickets.entries()) {
        if (ticket.status === 'ok') {
          sent++;
        } else if (ticket.details?.error === 'DeviceNotRegistered') {
          const failed = chunk[i]?.to;
          if (typeof failed === 'string') {
            await prisma.deviceToken.updateMany({ where: { token: failed }, data: { active: false } });
          }
        }
      }
    } catch (err) {
      console.error('Falha ao enviar chunk de push:', err);
    }
  }
  return { sent };
}
