import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../middleware/error.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';

export const newsRouter = Router();

export const newsListSelect = {
  id: true,
  title: true,
  subtitle: true,
  slug: true,
  summary: true,
  imageUrl: true,
  videoUrl: true,
  featured: true,
  breaking: true,
  newsOfTheDay: true,
  location: true,
  views: true,
  publishedAt: true,
  category: { select: { id: true, name: true, slug: true, color: true } },
  author: { select: { id: true, name: true } },
  _count: { select: { comments: { where: { status: 'APPROVED' } } } },
} as const;

function published() {
  return { status: 'PUBLISHED', publishedAt: { lte: new Date() } };
}

function pagination(query: Record<string, unknown>) {
  const page = Math.max(1, Number(query.page) || 1);
  const perPage = Math.min(50, Math.max(1, Number(query.perPage) || 15));
  return { page, perPage, skip: (page - 1) * perPage, take: perPage };
}

// GET /news — lista paginada (últimas notícias)
newsRouter.get('/', async (req, res, next) => {
  try {
    const { page, perPage, skip, take } = pagination(req.query);
    const where: Record<string, unknown> = { ...published() };
    if (req.query.category) {
      where.category = { slug: String(req.query.category) };
    }
    const [items, total] = await Promise.all([
      prisma.news.findMany({
        where,
        select: newsListSelect,
        orderBy: { publishedAt: 'desc' },
        skip,
        take,
      }),
      prisma.news.count({ where }),
    ]);
    res.json({ items, page, perPage, total, hasMore: skip + items.length < total });
  } catch (err) {
    next(err);
  }
});

// GET /news/featured — destaques + breaking + notícia do dia
newsRouter.get('/featured', async (_req, res, next) => {
  try {
    const [breaking, featured, newsOfTheDay] = await Promise.all([
      prisma.news.findMany({
        where: { ...published(), breaking: true },
        select: newsListSelect,
        orderBy: { publishedAt: 'desc' },
        take: 3,
      }),
      prisma.news.findMany({
        where: { ...published(), featured: true },
        select: newsListSelect,
        orderBy: { publishedAt: 'desc' },
        take: 6,
      }),
      prisma.news.findFirst({
        where: { ...published(), newsOfTheDay: true },
        select: { ...newsListSelect, content: true },
        orderBy: { publishedAt: 'desc' },
      }),
    ]);
    res.json({ breaking, featured, newsOfTheDay });
  } catch (err) {
    next(err);
  }
});

// GET /news/most-read
newsRouter.get('/most-read', async (req, res, next) => {
  try {
    const take = Math.min(20, Number(req.query.limit) || 5);
    const items = await prisma.news.findMany({
      where: published(),
      select: newsListSelect,
      orderBy: { views: 'desc' },
      take,
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

// GET /news/most-commented
newsRouter.get('/most-commented', async (req, res, next) => {
  try {
    const take = Math.min(20, Number(req.query.limit) || 6);
    const items = await prisma.news.findMany({
      where: published(),
      select: newsListSelect,
      orderBy: { comments: { _count: 'desc' } },
      take,
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

// GET /news/daily-summary — "5 notícias que você precisa saber hoje"
newsRouter.get('/daily-summary', async (_req, res, next) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayWhere = { status: 'PUBLISHED', publishedAt: { gte: startOfDay, lte: new Date() } };
    const top = await prisma.news.findMany({
      where: todayWhere,
      select: newsListSelect,
      orderBy: [{ breaking: 'desc' }, { featured: 'desc' }, { views: 'desc' }],
      take: 5,
    });
    const byCategory = await prisma.news.findMany({
      where: { ...todayWhere, category: { slug: { in: ['cidade', 'policiais', 'esportes', 'regionais'] } } },
      select: newsListSelect,
      orderBy: { views: 'desc' },
      take: 8,
    });
    res.json({ top, byCategory });
  } catch (err) {
    next(err);
  }
});

// GET /news/:id — matéria completa (aceita id ou slug)
newsRouter.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const idOrSlug = req.params.id;
    const news = await prisma.news.findFirst({
      where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }], ...published() },
      include: {
        category: { select: { id: true, name: true, slug: true, color: true } },
        author: { select: { id: true, name: true, avatarUrl: true } },
        columnist: { select: { id: true, name: true, photoUrl: true } },
        galleryImages: { orderBy: { order: 'asc' } },
        tags: { include: { tag: true } },
        _count: { select: { comments: { where: { status: 'APPROVED' } } } },
      },
    });
    if (!news) throw new HttpError(404, 'Notícia não encontrada ou removida.');

    // registra visualização (não bloqueia a resposta)
    prisma
      .$transaction([
        prisma.news.update({ where: { id: news.id }, data: { views: { increment: 1 } } }),
        prisma.newsViewEvent.create({ data: { newsId: news.id, userId: req.user?.sub ?? null } }),
      ])
      .catch(() => undefined);

    // histórico de leitura para usuários logados
    if (req.user) {
      prisma.readingHistory
        .upsert({
          where: { userId_newsId: { userId: req.user.sub, newsId: news.id } },
          update: { readAt: new Date() },
          create: { userId: req.user.sub, newsId: news.id },
        })
        .catch(() => undefined);
    }

    const related = await prisma.news.findMany({
      where: {
        ...published(),
        id: { not: news.id },
        OR: [
          { categoryId: news.categoryId },
          { tags: { some: { tagId: { in: news.tags.map((t) => t.tagId) } } } },
        ],
      },
      select: newsListSelect,
      orderBy: { publishedAt: 'desc' },
      take: 5,
    });

    res.json({ ...news, tags: news.tags.map((t) => t.tag), related });
  } catch (err) {
    next(err);
  }
});

// POST /news/:id/share — contagem de compartilhamentos
newsRouter.post('/:id/share', async (req, res, next) => {
  try {
    await prisma.news.update({ where: { id: req.params.id }, data: { shareCount: { increment: 1 } } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// POST /news/:id/save | DELETE /news/:id/save
newsRouter.post('/:id/save', authenticate, async (req, res, next) => {
  try {
    const news = await prisma.news.findUnique({ where: { id: req.params.id } });
    if (!news) throw new HttpError(404, 'Notícia não encontrada.');
    await prisma.savedNews.upsert({
      where: { userId_newsId: { userId: req.user!.sub, newsId: news.id } },
      update: {},
      create: { userId: req.user!.sub, newsId: news.id },
    });
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

newsRouter.delete('/:id/save', authenticate, async (req, res, next) => {
  try {
    await prisma.savedNews.deleteMany({ where: { userId: req.user!.sub, newsId: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// POST /news/:id/progress — continuar lendo de onde parou
newsRouter.post('/:id/progress', authenticate, async (req, res, next) => {
  try {
    const { progress } = z.object({ progress: z.number().min(0).max(1) }).parse(req.body);
    await prisma.readingHistory.upsert({
      where: { userId_newsId: { userId: req.user!.sub, newsId: req.params.id } },
      update: { progress, readAt: new Date() },
      create: { userId: req.user!.sub, newsId: req.params.id, progress },
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// GET /news/:id/comments  |  POST /news/:id/comments
newsRouter.get('/:id/comments', async (req, res, next) => {
  try {
    const comments = await prisma.comment.findMany({
      where: { newsId: req.params.id, status: 'APPROVED', parentId: null },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        replies: {
          where: { status: 'APPROVED' },
          include: { user: { select: { id: true, name: true, avatarUrl: true } }, _count: { select: { likes: true } } },
          orderBy: { createdAt: 'asc' },
        },
        _count: { select: { likes: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ items: comments });
  } catch (err) {
    next(err);
  }
});

const BLOCKED_WORDS = ['merda', 'porra', 'caralho', 'puta', 'fdp', 'viado', 'idiota', 'imbecil'];

newsRouter.post('/:id/comments', authenticate, async (req, res, next) => {
  try {
    const { content, parentId } = z
      .object({ content: z.string().min(2).max(1000), parentId: z.string().optional() })
      .parse(req.body);
    const lower = content.toLowerCase();
    const flagged = BLOCKED_WORDS.some((w) => lower.includes(w));
    const comment = await prisma.comment.create({
      data: {
        content,
        newsId: req.params.id,
        userId: req.user!.sub,
        parentId: parentId ?? null,
        // comentários com termos bloqueados ficam pendentes de moderação
        status: flagged ? 'PENDING' : 'APPROVED',
      },
    });
    res.status(201).json({ comment, moderation: flagged });
  } catch (err) {
    next(err);
  }
});
