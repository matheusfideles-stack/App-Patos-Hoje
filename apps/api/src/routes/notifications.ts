import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { optionalAuth } from '../middleware/auth.js';

export const notificationsRouter = Router();

// POST /notifications/register-device — registra token de push do dispositivo
notificationsRouter.post('/register-device', optionalAuth, async (req, res, next) => {
  try {
    const { token, platform } = z
      .object({ token: z.string().min(10), platform: z.enum(['android', 'ios']).optional() })
      .parse(req.body);
    await prisma.deviceToken.upsert({
      where: { token },
      update: { active: true, platform: platform ?? null, userId: req.user?.sub ?? null },
      create: { token, platform: platform ?? null, userId: req.user?.sub ?? null },
    });
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// POST /notifications/unregister-device
notificationsRouter.post('/unregister-device', async (req, res, next) => {
  try {
    const { token } = z.object({ token: z.string() }).parse(req.body);
    await prisma.deviceToken.updateMany({ where: { token }, data: { active: false } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// GET /notifications — central de notificações (histórico enviado)
notificationsRouter.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = Math.min(50, Number(req.query.perPage) || 30);
    const [items, total] = await Promise.all([
      prisma.notification.findMany({
        where: { sentAt: { not: null } },
        orderBy: { sentAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      prisma.notification.count({ where: { sentAt: { not: null } } }),
    ]);
    res.json({ items, page, perPage, total, hasMore: (page - 1) * perPage + items.length < total });
  } catch (err) {
    next(err);
  }
});

// POST /notifications/:id/opened — métrica de abertura
notificationsRouter.post('/:id/opened', async (req, res, next) => {
  try {
    await prisma.notification.update({ where: { id: req.params.id }, data: { openCount: { increment: 1 } } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
