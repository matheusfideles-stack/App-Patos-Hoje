import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { newsListSelect } from './news.js';

export const searchRouter = Router();

// GET /search?q=&category=&from=&to=&page=
searchRouter.get('/', async (req, res, next) => {
  try {
    const q = String(req.query.q ?? '').trim();
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = Math.min(50, Number(req.query.perPage) || 15);

    const where: Record<string, unknown> = { status: 'PUBLISHED', publishedAt: { lte: new Date() } };
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { subtitle: { contains: q } },
        { summary: { contains: q } },
        { content: { contains: q } },
        { location: { contains: q } },
        { tags: { some: { tag: { name: { contains: q } } } } },
      ];
    }
    if (req.query.category) where.category = { slug: String(req.query.category) };
    const publishedAt: Record<string, Date> = { lte: new Date() };
    if (req.query.from) publishedAt.gte = new Date(String(req.query.from));
    if (req.query.to) publishedAt.lte = new Date(String(req.query.to));
    where.publishedAt = publishedAt;

    const [items, total] = await Promise.all([
      prisma.news.findMany({
        where,
        select: newsListSelect,
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      prisma.news.count({ where }),
    ]);
    res.json({ items, page, perPage, total, hasMore: (page - 1) * perPage + items.length < total });
  } catch (err) {
    next(err);
  }
});

// GET /search/suggestions?q= — sugestões instantâneas
searchRouter.get('/suggestions', async (req, res, next) => {
  try {
    const q = String(req.query.q ?? '').trim();
    if (q.length < 2) {
      res.json({ items: [] });
      return;
    }
    const items = await prisma.news.findMany({
      where: { status: 'PUBLISHED', title: { contains: q } },
      select: { id: true, title: true, slug: true },
      orderBy: { publishedAt: 'desc' },
      take: 6,
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});
