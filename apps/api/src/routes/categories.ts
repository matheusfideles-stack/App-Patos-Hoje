import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../middleware/error.js';
import { newsListSelect } from './news.js';

export const categoriesRouter = Router();

categoriesRouter.get('/', async (_req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
      include: { _count: { select: { news: { where: { status: 'PUBLISHED' } } } } },
    });
    res.json({
      items: categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        color: c.color,
        newsCount: c._count.news,
      })),
    });
  } catch (err) {
    next(err);
  }
});

categoriesRouter.get('/:slug/news', async (req, res, next) => {
  try {
    const category = await prisma.category.findUnique({ where: { slug: req.params.slug } });
    if (!category) throw new HttpError(404, 'Categoria não encontrada.');
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = Math.min(50, Number(req.query.perPage) || 15);
    const where = { categoryId: category.id, status: 'PUBLISHED', publishedAt: { lte: new Date() } };
    const [featured, items, total] = await Promise.all([
      page === 1
        ? prisma.news.findMany({
            where: { ...where, featured: true },
            select: newsListSelect,
            orderBy: { publishedAt: 'desc' },
            take: 3,
          })
        : Promise.resolve([]),
      prisma.news.findMany({
        where,
        select: newsListSelect,
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      prisma.news.count({ where }),
    ]);
    res.json({
      category: {
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        color: category.color,
      },
      featured,
      items,
      page,
      perPage,
      total,
      hasMore: (page - 1) * perPage + items.length < total,
    });
  } catch (err) {
    next(err);
  }
});
