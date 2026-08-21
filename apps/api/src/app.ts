import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { errorHandler } from './middleware/error.js';
import { authRouter } from './routes/auth.js';
import { newsRouter } from './routes/news.js';
import { categoriesRouter } from './routes/categories.js';
import { searchRouter } from './routes/search.js';
import { contentRouter } from './routes/content.js';
import { userRouter } from './routes/user.js';
import { notificationsRouter } from './routes/notifications.js';
import { adminRouter } from './routes/admin.js';
import { analyticsRouter } from './routes/analytics.js';

export function createApp(): express.Express {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.corsOrigins.length > 0 ? config.corsOrigins : true,
    })
  );
  app.use(express.json({ limit: '2mb' }));

  // rate limit global — protege contra abuso sem atrapalhar uso normal
  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      limit: 300,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.get('/health', (_req, res) => res.json({ ok: true, service: 'patoshoje-api' }));

  app.use('/auth', authRouter);
  app.use('/news', newsRouter);
  app.use('/categories', categoriesRouter);
  app.use('/search', searchRouter);
  app.use('/', contentRouter);
  app.use('/user', userRouter);
  app.use('/notifications', notificationsRouter);
  app.use('/admin', adminRouter);
  app.use('/admin/analytics', analyticsRouter);

  app.use((_req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));
  app.use(errorHandler);

  return app;
}
