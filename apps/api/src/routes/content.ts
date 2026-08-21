import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../middleware/error.js';
import { newsListSelect } from './news.js';

// Rotas de conteúdo: vídeos, empregos, obituário, colunistas, publicações legais, anúncios, eventos
export const contentRouter = Router();

// ---- VÍDEOS ----
contentRouter.get('/videos', async (req, res, next) => {
  try {
    const kind = req.query.kind ? String(req.query.kind) : undefined; // VIDEO | SHORT | PODCAST
    const program = req.query.program ? String(req.query.program) : undefined;
    const order = req.query.order === 'views' ? { views: 'desc' as const } : { publishedAt: 'desc' as const };
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = Math.min(50, Number(req.query.perPage) || 20);
    const where = { ...(kind ? { kind } : {}), ...(program ? { program } : {}) };
    const [items, total] = await Promise.all([
      prisma.video.findMany({ where, orderBy: order, skip: (page - 1) * perPage, take: perPage }),
      prisma.video.count({ where }),
    ]);
    res.json({ items, page, perPage, total, hasMore: (page - 1) * perPage + items.length < total });
  } catch (err) {
    next(err);
  }
});

contentRouter.post('/videos/:id/view', async (req, res, next) => {
  try {
    await prisma.video.update({ where: { id: req.params.id }, data: { views: { increment: 1 } } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---- EMPREGOS ----
contentRouter.get('/jobs', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = Math.min(50, Number(req.query.perPage) || 20);
    const where = {
      active: true,
      OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
    };
    const [items, total] = await Promise.all([
      prisma.job.findMany({ where, orderBy: { publishedAt: 'desc' }, skip: (page - 1) * perPage, take: perPage }),
      prisma.job.count({ where }),
    ]);
    res.json({ items, page, perPage, total, hasMore: (page - 1) * perPage + items.length < total });
  } catch (err) {
    next(err);
  }
});

contentRouter.get('/jobs/:id', async (req, res, next) => {
  try {
    const job = await prisma.job.findUnique({ where: { id: req.params.id } });
    if (!job) throw new HttpError(404, 'Vaga não encontrada.');
    res.json(job);
  } catch (err) {
    next(err);
  }
});

// ---- OBITUÁRIO ----
contentRouter.get('/obituaries', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = Math.min(50, Number(req.query.perPage) || 20);
    const [items, total] = await Promise.all([
      prisma.obituary.findMany({ orderBy: { deathDate: 'desc' }, skip: (page - 1) * perPage, take: perPage }),
      prisma.obituary.count(),
    ]);
    res.json({ items, page, perPage, total, hasMore: (page - 1) * perPage + items.length < total });
  } catch (err) {
    next(err);
  }
});

// ---- COLUNISTAS ----
contentRouter.get('/columnists', async (_req, res, next) => {
  try {
    const items = await prisma.columnist.findMany({
      where: { active: true },
      include: { _count: { select: { news: { where: { status: 'PUBLISHED' } } } } },
      orderBy: { name: 'asc' },
    });
    res.json({
      items: items.map((c) => ({
        id: c.id,
        name: c.name,
        photoUrl: c.photoUrl,
        bio: c.bio,
        articleCount: c._count.news,
      })),
    });
  } catch (err) {
    next(err);
  }
});

contentRouter.get('/columnists/:id', async (req, res, next) => {
  try {
    const columnist = await prisma.columnist.findUnique({ where: { id: req.params.id } });
    if (!columnist) throw new HttpError(404, 'Colunista não encontrado.');
    const articles = await prisma.news.findMany({
      where: { columnistId: columnist.id, status: 'PUBLISHED' },
      select: newsListSelect,
      orderBy: { publishedAt: 'desc' },
      take: 30,
    });
    res.json({ ...columnist, articles });
  } catch (err) {
    next(err);
  }
});

// ---- PUBLICAÇÕES LEGAIS ----
contentRouter.get('/legal-publications', async (req, res, next) => {
  try {
    const q = req.query.q ? String(req.query.q) : undefined;
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = Math.min(50, Number(req.query.perPage) || 20);
    const where: Record<string, unknown> = {};
    if (q) where.OR = [{ title: { contains: q } }, { content: { contains: q } }];
    if (req.query.from || req.query.to) {
      where.publishedAt = {
        ...(req.query.from ? { gte: new Date(String(req.query.from)) } : {}),
        ...(req.query.to ? { lte: new Date(String(req.query.to)) } : {}),
      };
    }
    const [items, total] = await Promise.all([
      prisma.legalPublication.findMany({
        where,
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      prisma.legalPublication.count({ where }),
    ]);
    res.json({ items, page, perPage, total, hasMore: (page - 1) * perPage + items.length < total });
  } catch (err) {
    next(err);
  }
});

// ---- PUBLICIDADE ----
contentRouter.get('/ads', async (req, res, next) => {
  try {
    const placement = req.query.placement ? String(req.query.placement) : undefined;
    const now = new Date();
    const items = await prisma.advertisement.findMany({
      where: {
        active: true,
        ...(placement ? { placement } : {}),
        OR: [{ startsAt: null }, { startsAt: { lte: now } }],
        AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

contentRouter.post('/ads/:id/click', async (req, res, next) => {
  try {
    await prisma.advertisement.update({ where: { id: req.params.id }, data: { clicks: { increment: 1 } } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---- EVENTOS (Fenamilho / Fenapraça) ----
contentRouter.get('/events', async (_req, res, next) => {
  try {
    const items = await prisma.event.findMany({ where: { active: true }, orderBy: { startsAt: 'asc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

contentRouter.get('/events/:slug', async (req, res, next) => {
  try {
    const event = await prisma.event.findUnique({ where: { slug: req.params.slug } });
    if (!event || !event.active) throw new HttpError(404, 'Evento não disponível.');
    const news = await prisma.news.findMany({
      where: { status: 'PUBLISHED', category: { slug: event.slug } },
      select: newsListSelect,
      orderBy: { publishedAt: 'desc' },
      take: 20,
    });
    res.json({ ...event, schedule: event.schedule ? JSON.parse(event.schedule) : null, news });
  } catch (err) {
    next(err);
  }
});
