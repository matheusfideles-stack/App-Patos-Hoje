import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { hashPassword, verifyPassword } from '../utils/auth.js';
import { HttpError } from '../middleware/error.js';
import { newsListSelect } from './news.js';

export const userRouter = Router();

userRouter.use(authenticate);

userRouter.get('/me', async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      select: { id: true, name: true, email: true, avatarUrl: true, role: true, preferences: true },
    });
    if (!user) throw new HttpError(404, 'Usuário não encontrado.');
    res.json({
      ...user,
      preferences: user.preferences
        ? {
            ...user.preferences,
            favoriteCategories: JSON.parse(user.preferences.favoriteCategories),
            notifyCategories: JSON.parse(user.preferences.notifyCategories),
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
});

userRouter.patch('/me', async (req, res, next) => {
  try {
    const data = z
      .object({ name: z.string().min(2).max(80).optional(), avatarUrl: z.string().url().nullable().optional() })
      .parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.user!.sub },
      data,
      select: { id: true, name: true, email: true, avatarUrl: true, role: true },
    });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

userRouter.post('/me/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = z
      .object({ currentPassword: z.string(), newPassword: z.string().min(8).max(100) })
      .parse(req.body);
    const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
    if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) {
      throw new HttpError(401, 'Senha atual incorreta.');
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(newPassword) },
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

userRouter.patch('/me/preferences', async (req, res, next) => {
  try {
    const data = z
      .object({
        favoriteCategories: z.array(z.string()).optional(),
        notificationLevel: z.enum(['ALL', 'IMPORTANT_ONLY', 'NONE']).optional(),
        notifyCategories: z.array(z.string()).optional(),
        personalizationOn: z.boolean().optional(),
        theme: z.enum(['light', 'dark', 'system']).optional(),
        fontScale: z.number().min(0.8).max(1.6).optional(),
      })
      .parse(req.body);
    const update = {
      ...(data.favoriteCategories ? { favoriteCategories: JSON.stringify(data.favoriteCategories) } : {}),
      ...(data.notifyCategories ? { notifyCategories: JSON.stringify(data.notifyCategories) } : {}),
      ...(data.notificationLevel ? { notificationLevel: data.notificationLevel } : {}),
      ...(data.personalizationOn !== undefined ? { personalizationOn: data.personalizationOn } : {}),
      ...(data.theme ? { theme: data.theme } : {}),
      ...(data.fontScale !== undefined ? { fontScale: data.fontScale } : {}),
    };
    const prefs = await prisma.userPreference.upsert({
      where: { userId: req.user!.sub },
      update,
      create: { userId: req.user!.sub, ...update },
    });
    res.json({
      ...prefs,
      favoriteCategories: JSON.parse(prefs.favoriteCategories),
      notifyCategories: JSON.parse(prefs.notifyCategories),
    });
  } catch (err) {
    next(err);
  }
});

userRouter.get('/saved', async (req, res, next) => {
  try {
    const saved = await prisma.savedNews.findMany({
      where: { userId: req.user!.sub },
      include: { news: { select: newsListSelect } },
      orderBy: { savedAt: 'desc' },
    });
    res.json({ items: saved.map((s) => ({ savedAt: s.savedAt, ...s.news })) });
  } catch (err) {
    next(err);
  }
});

userRouter.get('/history', async (req, res, next) => {
  try {
    const history = await prisma.readingHistory.findMany({
      where: { userId: req.user!.sub },
      include: { news: { select: newsListSelect } },
      orderBy: { readAt: 'desc' },
      take: 100,
    });
    res.json({ items: history.map((h) => ({ readAt: h.readAt, progress: h.progress, ...h.news })) });
  } catch (err) {
    next(err);
  }
});

userRouter.delete('/history', async (req, res, next) => {
  try {
    await prisma.readingHistory.deleteMany({ where: { userId: req.user!.sub } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Recomendações simples baseadas no histórico e nos salvos
userRouter.get('/recommendations', async (req, res, next) => {
  try {
    const prefs = await prisma.userPreference.findUnique({ where: { userId: req.user!.sub } });
    if (prefs && !prefs.personalizationOn) {
      res.json({ items: [], personalized: false });
      return;
    }
    const [history, saved] = await Promise.all([
      prisma.readingHistory.findMany({
        where: { userId: req.user!.sub },
        include: { news: { select: { categoryId: true } } },
        take: 50,
        orderBy: { readAt: 'desc' },
      }),
      prisma.savedNews.findMany({
        where: { userId: req.user!.sub },
        include: { news: { select: { categoryId: true } } },
        take: 50,
      }),
    ]);
    const score = new Map<string, number>();
    for (const h of history) score.set(h.news.categoryId, (score.get(h.news.categoryId) ?? 0) + 1);
    for (const s of saved) score.set(s.news.categoryId, (score.get(s.news.categoryId) ?? 0) + 2);
    const topCategories = [...score.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id]) => id);
    const readIds = history.map((h) => h.newsId);
    const items = await prisma.news.findMany({
      where: {
        status: 'PUBLISHED',
        publishedAt: { lte: new Date() },
        categoryId: { in: topCategories.length ? topCategories : undefined },
        id: { notIn: readIds.length ? readIds : undefined },
      },
      select: newsListSelect,
      orderBy: { publishedAt: 'desc' },
      take: 10,
    });
    res.json({ items, personalized: true });
  } catch (err) {
    next(err);
  }
});
