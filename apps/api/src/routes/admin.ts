import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import { uniqueSlug, slugify } from '../utils/slug.js';
import { sendPush } from '../services/push.js';

export const adminRouter = Router();

adminRouter.use(authenticate, requireRole('ADMIN', 'EDITOR'));

// ---------- NOTÍCIAS ----------
const newsSchema = z.object({
  title: z.string().min(5).max(200),
  subtitle: z.string().max(300).nullable().optional(),
  summary: z.string().max(500).nullable().optional(),
  content: z.string().min(10),
  imageUrl: z.string().url().nullable().optional(),
  imageCaption: z.string().nullable().optional(),
  videoUrl: z.string().url().nullable().optional(),
  categoryId: z.string(),
  authorId: z.string().nullable().optional(),
  columnistId: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  featured: z.boolean().optional(),
  breaking: z.boolean().optional(),
  newsOfTheDay: z.boolean().optional(),
  status: z.enum(['DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED']).optional(),
  scheduledFor: z.string().datetime().nullable().optional(),
  tags: z.array(z.string()).optional(),
  galleryImages: z.array(z.object({ url: z.string().url(), caption: z.string().optional() })).optional(),
});

async function connectTags(newsId: string, tagNames: string[]): Promise<void> {
  await prisma.newsTag.deleteMany({ where: { newsId } });
  for (const name of tagNames) {
    const tag = await prisma.tag.upsert({
      where: { slug: slugify(name) },
      update: {},
      create: { name, slug: slugify(name) },
    });
    await prisma.newsTag.create({ data: { newsId, tagId: tag.id } });
  }
}

adminRouter.get('/news', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = Math.min(100, Number(req.query.perPage) || 20);
    const where: Record<string, unknown> = {};
    if (req.query.status) where.status = String(req.query.status);
    if (req.query.q) where.title = { contains: String(req.query.q) };
    const [items, total] = await Promise.all([
      prisma.news.findMany({
        where,
        include: { category: true, author: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      prisma.news.count({ where }),
    ]);
    res.json({ items, page, perPage, total });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/news/:id', async (req, res, next) => {
  try {
    const news = await prisma.news.findUnique({
      where: { id: req.params.id },
      include: { tags: { include: { tag: true } }, galleryImages: true, category: true },
    });
    if (!news) throw new HttpError(404, 'Notícia não encontrada.');
    res.json({ ...news, tags: news.tags.map((t) => t.tag) });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/news', async (req, res, next) => {
  try {
    const data = newsSchema.parse(req.body);
    const status = data.status ?? 'DRAFT';
    const news = await prisma.news.create({
      data: {
        title: data.title,
        subtitle: data.subtitle ?? null,
        summary: data.summary ?? null,
        content: data.content,
        imageUrl: data.imageUrl ?? null,
        imageCaption: data.imageCaption ?? null,
        videoUrl: data.videoUrl ?? null,
        categoryId: data.categoryId,
        authorId: data.authorId ?? null,
        columnistId: data.columnistId ?? null,
        location: data.location ?? null,
        featured: data.featured ?? false,
        breaking: data.breaking ?? false,
        newsOfTheDay: data.newsOfTheDay ?? false,
        status,
        slug: uniqueSlug(data.title),
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
        scheduledFor: data.scheduledFor ? new Date(data.scheduledFor) : null,
        galleryImages: data.galleryImages
          ? { create: data.galleryImages.map((g, i) => ({ url: g.url, caption: g.caption, order: i })) }
          : undefined,
      },
    });
    if (data.tags) await connectTags(news.id, data.tags);
    res.status(201).json(news);
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/news/:id', async (req, res, next) => {
  try {
    const data = newsSchema.partial().parse(req.body);
    const existing = await prisma.news.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new HttpError(404, 'Notícia não encontrada.');
    const becomingPublished = data.status === 'PUBLISHED' && existing.status !== 'PUBLISHED';
    const news = await prisma.news.update({
      where: { id: req.params.id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.subtitle !== undefined ? { subtitle: data.subtitle } : {}),
        ...(data.summary !== undefined ? { summary: data.summary } : {}),
        ...(data.content !== undefined ? { content: data.content } : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
        ...(data.imageCaption !== undefined ? { imageCaption: data.imageCaption } : {}),
        ...(data.videoUrl !== undefined ? { videoUrl: data.videoUrl } : {}),
        ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
        ...(data.authorId !== undefined ? { authorId: data.authorId } : {}),
        ...(data.columnistId !== undefined ? { columnistId: data.columnistId } : {}),
        ...(data.location !== undefined ? { location: data.location } : {}),
        ...(data.featured !== undefined ? { featured: data.featured } : {}),
        ...(data.breaking !== undefined ? { breaking: data.breaking } : {}),
        ...(data.newsOfTheDay !== undefined ? { newsOfTheDay: data.newsOfTheDay } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.scheduledFor !== undefined
          ? { scheduledFor: data.scheduledFor ? new Date(data.scheduledFor) : null }
          : {}),
        ...(becomingPublished ? { publishedAt: new Date() } : {}),
      },
    });
    if (data.tags) await connectTags(news.id, data.tags);
    if (data.galleryImages) {
      await prisma.newsImage.deleteMany({ where: { newsId: news.id } });
      await prisma.newsImage.createMany({
        data: data.galleryImages.map((g, i) => ({ newsId: news.id, url: g.url, caption: g.caption, order: i })),
      });
    }
    res.json(news);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/news/:id', async (req, res, next) => {
  try {
    await prisma.news.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---------- CATEGORIAS ----------
adminRouter.post('/categories', async (req, res, next) => {
  try {
    const data = z
      .object({
        name: z.string().min(2),
        description: z.string().optional(),
        color: z.string().optional(),
        order: z.number().optional(),
      })
      .parse(req.body);
    const category = await prisma.category.create({ data: { ...data, slug: slugify(data.name) } });
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/categories/:id', async (req, res, next) => {
  try {
    const data = z
      .object({
        name: z.string().min(2).optional(),
        description: z.string().nullable().optional(),
        color: z.string().nullable().optional(),
        order: z.number().optional(),
        active: z.boolean().optional(),
      })
      .parse(req.body);
    const category = await prisma.category.update({ where: { id: req.params.id }, data });
    res.json(category);
  } catch (err) {
    next(err);
  }
});

// ---------- NOTIFICAÇÕES ----------
adminRouter.post('/notifications/send', requireRole('ADMIN', 'EDITOR'), async (req, res, next) => {
  try {
    const data = z
      .object({
        title: z.string().min(1).max(80),
        body: z.string().min(1).max(200),
        level: z.enum(['NORMAL', 'IMPORTANT', 'BREAKING', 'PERSONALIZED']).default('NORMAL'),
        target: z.enum(['ALL', 'CATEGORY', 'INTERESTED', 'REGION']).default('ALL'),
        targetValue: z.string().nullable().optional(),
        newsId: z.string().nullable().optional(),
        scheduledFor: z.string().datetime().nullable().optional(),
      })
      .parse(req.body);

    const notification = await prisma.notification.create({
      data: {
        title: data.title,
        body: data.body,
        level: data.level,
        target: data.target,
        targetValue: data.targetValue ?? null,
        newsId: data.newsId ?? null,
        scheduledFor: data.scheduledFor ? new Date(data.scheduledFor) : null,
      },
    });

    if (!data.scheduledFor) {
      const { sent } = await sendPush({
        title: data.title,
        body: data.body,
        level: data.level,
        target: data.target,
        targetValue: data.targetValue,
        newsId: data.newsId,
      });
      await prisma.notification.update({
        where: { id: notification.id },
        data: { sentAt: new Date(), sentCount: sent },
      });
      res.status(201).json({ notification: { ...notification, sentAt: new Date(), sentCount: sent } });
      return;
    }
    res.status(201).json({ notification, scheduled: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/notifications', async (_req, res, next) => {
  try {
    const items = await prisma.notification.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

// ---------- COMENTÁRIOS (moderação) ----------
adminRouter.get('/comments', async (req, res, next) => {
  try {
    const status = String(req.query.status ?? 'PENDING');
    const items = await prisma.comment.findMany({
      where: { status },
      include: { user: { select: { id: true, name: true, email: true } }, news: { select: { id: true, title: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/comments/:id', async (req, res, next) => {
  try {
    const { status } = z.object({ status: z.enum(['APPROVED', 'REJECTED', 'PENDING']) }).parse(req.body);
    const comment = await prisma.comment.update({ where: { id: req.params.id }, data: { status } });
    res.json(comment);
  } catch (err) {
    next(err);
  }
});

// ---------- USUÁRIOS ----------
adminRouter.get('/users', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = Math.min(100, Number(req.query.perPage) || 20);
    const [items, total] = await Promise.all([
      prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      prisma.user.count(),
    ]);
    res.json({ items, page, perPage, total });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/users/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const data = z
      .object({ role: z.enum(['READER', 'EDITOR', 'ADMIN']).optional(), active: z.boolean().optional() })
      .parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data,
      select: { id: true, name: true, email: true, role: true, active: true },
    });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// ---------- CRUD genérico: vagas, obituários, colunistas, publicações legais, anúncios, eventos, vídeos, autores ----------
adminRouter.post('/jobs', async (req, res, next) => {
  try {
    const data = z
      .object({
        company: z.string().min(1),
        position: z.string().min(1),
        location: z.string().min(1),
        contractType: z.string().nullable().optional(),
        requirements: z.string().nullable().optional(),
        description: z.string().nullable().optional(),
        howToApply: z.string().nullable().optional(),
        expiresAt: z.string().datetime().nullable().optional(),
      })
      .parse(req.body);
    const job = await prisma.job.create({
      data: { ...data, expiresAt: data.expiresAt ? new Date(data.expiresAt) : null },
    });
    res.status(201).json(job);
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/jobs/:id', async (req, res, next) => {
  try {
    const data = req.body as Record<string, unknown>;
    const job = await prisma.job.update({
      where: { id: req.params.id },
      data: {
        ...(typeof data.company === 'string' ? { company: data.company } : {}),
        ...(typeof data.position === 'string' ? { position: data.position } : {}),
        ...(typeof data.location === 'string' ? { location: data.location } : {}),
        ...(typeof data.contractType === 'string' || data.contractType === null
          ? { contractType: data.contractType as string | null }
          : {}),
        ...(typeof data.requirements === 'string' || data.requirements === null
          ? { requirements: data.requirements as string | null }
          : {}),
        ...(typeof data.description === 'string' || data.description === null
          ? { description: data.description as string | null }
          : {}),
        ...(typeof data.howToApply === 'string' || data.howToApply === null
          ? { howToApply: data.howToApply as string | null }
          : {}),
        ...(typeof data.active === 'boolean' ? { active: data.active } : {}),
      },
    });
    res.json(job);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/jobs/:id', async (req, res, next) => {
  try {
    await prisma.job.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/obituaries', async (req, res, next) => {
  try {
    const data = z
      .object({
        name: z.string().min(1),
        age: z.number().int().nullable().optional(),
        deathDate: z.string(),
        ceremonyInfo: z.string().nullable().optional(),
        location: z.string().nullable().optional(),
        time: z.string().nullable().optional(),
      })
      .parse(req.body);
    const obituary = await prisma.obituary.create({ data: { ...data, deathDate: new Date(data.deathDate) } });
    res.status(201).json(obituary);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/obituaries/:id', async (req, res, next) => {
  try {
    await prisma.obituary.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/columnists', async (req, res, next) => {
  try {
    const data = z
      .object({ name: z.string().min(1), photoUrl: z.string().url().nullable().optional(), bio: z.string().nullable().optional() })
      .parse(req.body);
    const columnist = await prisma.columnist.create({ data });
    res.status(201).json(columnist);
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/columnists/:id', async (req, res, next) => {
  try {
    const data = z
      .object({
        name: z.string().min(1).optional(),
        photoUrl: z.string().url().nullable().optional(),
        bio: z.string().nullable().optional(),
        active: z.boolean().optional(),
      })
      .parse(req.body);
    const columnist = await prisma.columnist.update({ where: { id: req.params.id }, data });
    res.json(columnist);
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/legal-publications', async (req, res, next) => {
  try {
    const data = z
      .object({ title: z.string().min(1), content: z.string().min(1), documentUrl: z.string().url().nullable().optional() })
      .parse(req.body);
    const pub = await prisma.legalPublication.create({ data });
    res.status(201).json(pub);
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/ads', async (req, res, next) => {
  try {
    const data = z
      .object({
        title: z.string().min(1),
        imageUrl: z.string().url(),
        linkUrl: z.string().url().nullable().optional(),
        placement: z.enum(['HOME', 'FEED', 'ARTICLE', 'CATEGORY']).default('HOME'),
        startsAt: z.string().datetime().nullable().optional(),
        endsAt: z.string().datetime().nullable().optional(),
      })
      .parse(req.body);
    const ad = await prisma.advertisement.create({
      data: {
        ...data,
        startsAt: data.startsAt ? new Date(data.startsAt) : null,
        endsAt: data.endsAt ? new Date(data.endsAt) : null,
      },
    });
    res.status(201).json(ad);
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/ads/:id', async (req, res, next) => {
  try {
    const data = z.object({ active: z.boolean().optional(), title: z.string().optional() }).parse(req.body);
    const ad = await prisma.advertisement.update({ where: { id: req.params.id }, data });
    res.json(ad);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/ads/:id', async (req, res, next) => {
  try {
    await prisma.advertisement.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/events', async (req, res, next) => {
  try {
    const data = z
      .object({
        name: z.string().min(1),
        description: z.string().nullable().optional(),
        imageUrl: z.string().url().nullable().optional(),
        active: z.boolean().optional(),
        startsAt: z.string().datetime().nullable().optional(),
        endsAt: z.string().datetime().nullable().optional(),
        schedule: z.unknown().optional(),
      })
      .parse(req.body);
    const event = await prisma.event.create({
      data: {
        name: data.name,
        slug: slugify(data.name),
        description: data.description ?? null,
        imageUrl: data.imageUrl ?? null,
        active: data.active ?? false,
        startsAt: data.startsAt ? new Date(data.startsAt) : null,
        endsAt: data.endsAt ? new Date(data.endsAt) : null,
        schedule: data.schedule ? JSON.stringify(data.schedule) : null,
      },
    });
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/events', async (_req, res, next) => {
  try {
    const items = await prisma.event.findMany({ orderBy: { name: 'asc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/ads', async (_req, res, next) => {
  try {
    const items = await prisma.advertisement.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/events/:id', async (req, res, next) => {
  try {
    const data = z.object({ active: z.boolean().optional() }).parse(req.body);
    const event = await prisma.event.update({ where: { id: req.params.id }, data });
    res.json(event);
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/videos', async (req, res, next) => {
  try {
    const data = z
      .object({
        title: z.string().min(1),
        description: z.string().nullable().optional(),
        kind: z.enum(['VIDEO', 'SHORT', 'PODCAST']).default('VIDEO'),
        program: z.string().nullable().optional(),
        url: z.string().url(),
        thumbnailUrl: z.string().url().nullable().optional(),
        durationSec: z.number().int().nullable().optional(),
      })
      .parse(req.body);
    const video = await prisma.video.create({ data: { ...data, publishedAt: new Date() } });
    res.status(201).json(video);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/videos/:id', async (req, res, next) => {
  try {
    await prisma.video.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/authors', async (req, res, next) => {
  try {
    const data = z
      .object({ name: z.string().min(1), avatarUrl: z.string().url().nullable().optional(), bio: z.string().nullable().optional() })
      .parse(req.body);
    const author = await prisma.author.create({ data });
    res.status(201).json(author);
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/authors', async (_req, res, next) => {
  try {
    const items = await prisma.author.findMany({ orderBy: { name: 'asc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/columnists', async (_req, res, next) => {
  try {
    const items = await prisma.columnist.findMany({ orderBy: { name: 'asc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});
