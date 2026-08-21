import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';

export const analyticsRouter = Router();

analyticsRouter.use(authenticate, requireRole('ADMIN', 'EDITOR'));

analyticsRouter.get('/overview', async (_req, res, next) => {
  try {
    const now = new Date();
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const fiveMinAgo = new Date(now.getTime() - 5 * 60 * 1000);

    const [
      totalUsers,
      newUsersToday,
      newUsersMonth,
      activeToday,
      onlineNow,
      mostViewed,
      mostShared,
      mostSaved,
      notifications,
      viewsByCategory,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: dayAgo } } }),
      prisma.user.count({ where: { createdAt: { gte: monthAgo } } }),
      prisma.newsViewEvent
        .groupBy({ by: ['userId'], where: { createdAt: { gte: dayAgo }, userId: { not: null } } })
        .then((g) => g.length),
      prisma.newsViewEvent
        .groupBy({ by: ['userId'], where: { createdAt: { gte: fiveMinAgo } } })
        .then((g) => g.length),
      prisma.news.findMany({
        where: { status: 'PUBLISHED' },
        select: { id: true, title: true, views: true },
        orderBy: { views: 'desc' },
        take: 10,
      }),
      prisma.news.findMany({
        where: { status: 'PUBLISHED' },
        select: { id: true, title: true, shareCount: true },
        orderBy: { shareCount: 'desc' },
        take: 10,
      }),
      prisma.news.findMany({
        where: { status: 'PUBLISHED' },
        select: { id: true, title: true, _count: { select: { savedBy: true } } },
        orderBy: { savedBy: { _count: 'desc' } },
        take: 10,
      }),
      prisma.notification.findMany({
        where: { sentAt: { not: null } },
        select: { id: true, title: true, sentCount: true, openCount: true, sentAt: true },
        orderBy: { sentAt: 'desc' },
        take: 20,
      }),
      prisma.news.groupBy({
        by: ['categoryId'],
        where: { status: 'PUBLISHED' },
        _sum: { views: true },
      }),
    ]);

    const categories = await prisma.category.findMany({ select: { id: true, name: true } });
    const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

    res.json({
      totalUsers,
      newUsersToday,
      newUsersMonth,
      activeToday,
      onlineNow,
      mostViewed,
      mostShared,
      mostSaved: mostSaved.map((n) => ({ id: n.id, title: n.title, saves: n._count.savedBy })),
      notifications,
      viewsByCategory: viewsByCategory
        .map((v) => ({ category: categoryMap.get(v.categoryId) ?? v.categoryId, views: v._sum.views ?? 0 }))
        .sort((a, b) => b.views - a.views),
    });
  } catch (err) {
    next(err);
  }
});

analyticsRouter.get('/daily-views', async (_req, res, next) => {
  try {
    const days = 30;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const events = await prisma.newsViewEvent.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true },
    });
    const byDay = new Map<string, number>();
    for (const e of events) {
      const key = e.createdAt.toISOString().slice(0, 10);
      byDay.set(key, (byDay.get(key) ?? 0) + 1);
    }
    const series = [...byDay.entries()].sort().map(([date, views]) => ({ date, views }));
    res.json({ series });
  } catch (err) {
    next(err);
  }
});
