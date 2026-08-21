import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

/**
 * Testes de integração da API (rodam sobre o banco de desenvolvimento seedado).
 * Execute antes: npm run prisma:push && npm run seed
 */
const app = createApp();

const uniqueEmail = `teste-${Date.now()}@exemplo.com`;
let accessToken = '';
let refreshToken = '';
let newsId = '';

describe('Saúde e conteúdo público', () => {
  it('GET /health responde ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('GET /news retorna lista paginada', async () => {
    const res = await request(app).get('/news?perPage=5');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
    expect(res.body.items.length).toBeLessThanOrEqual(5);
    expect(res.body.items[0]).toHaveProperty('title');
    expect(res.body.items[0]).toHaveProperty('category');
    newsId = res.body.items[0].id;
  });

  it('GET /news/featured retorna destaques, breaking e notícia do dia', async () => {
    const res = await request(app).get('/news/featured');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.breaking)).toBe(true);
    expect(Array.isArray(res.body.featured)).toBe(true);
  });

  it('GET /news/:id retorna matéria completa com relacionadas', async () => {
    const res = await request(app).get(`/news/${newsId}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('content');
    expect(Array.isArray(res.body.related)).toBe(true);
  });

  it('GET /news/:id retorna 404 para notícia inexistente', async () => {
    const res = await request(app).get('/news/nao-existe-xyz');
    expect(res.status).toBe(404);
  });

  it('GET /categories lista as categorias do portal', async () => {
    const res = await request(app).get('/categories');
    expect(res.status).toBe(200);
    const slugs = res.body.items.map((c: { slug: string }) => c.slug);
    expect(slugs).toContain('cidade');
    expect(slugs).toContain('policiais');
    expect(slugs).toContain('esportes');
  });

  it('GET /categories/:slug/news retorna notícias da categoria', async () => {
    const res = await request(app).get('/categories/cidade/news');
    expect(res.status).toBe(200);
    expect(res.body.category.slug).toBe('cidade');
    expect(res.body.items.length).toBeGreaterThan(0);
  });

  it('GET /search encontra notícias por palavra-chave', async () => {
    const res = await request(app).get('/search?q=Patos');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
  });

  it('GET /search sem resultados retorna lista vazia', async () => {
    const res = await request(app).get('/search?q=zzzznaoexiste123');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(0);
  });

  it('GET /videos retorna vídeos', async () => {
    const res = await request(app).get('/videos');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
  });

  it('GET /jobs retorna vagas ativas', async () => {
    const res = await request(app).get('/jobs');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
    expect(res.body.items[0]).toHaveProperty('company');
  });

  it('GET /obituaries retorna registros', async () => {
    const res = await request(app).get('/obituaries');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
  });

  it('GET /columnists retorna colunistas com contagem de artigos', async () => {
    const res = await request(app).get('/columnists');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
    expect(res.body.items[0]).toHaveProperty('articleCount');
  });
});

describe('Autenticação e conta', () => {
  it('POST /auth/register cria conta e retorna tokens', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ name: 'Usuário de Teste', email: uniqueEmail, password: 'senhaforte123' });
    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.refreshToken).toBeTruthy();
    accessToken = res.body.accessToken;
    refreshToken = res.body.refreshToken;
  });

  it('POST /auth/register rejeita e-mail duplicado', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ name: 'Outro', email: uniqueEmail, password: 'senhaforte123' });
    expect(res.status).toBe(409);
  });

  it('POST /auth/login autentica com credenciais corretas', async () => {
    const res = await request(app).post('/auth/login').send({ email: uniqueEmail, password: 'senhaforte123' });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(uniqueEmail);
  });

  it('POST /auth/login rejeita senha incorreta', async () => {
    const res = await request(app).post('/auth/login').send({ email: uniqueEmail, password: 'errada12345' });
    expect(res.status).toBe(401);
  });

  it('POST /auth/refresh rotaciona o refresh token', async () => {
    const res = await request(app).post('/auth/refresh').send({ refreshToken });
    expect(res.status).toBe(200);
    expect(res.body.refreshToken).not.toBe(refreshToken);
    accessToken = res.body.accessToken;
    refreshToken = res.body.refreshToken;
  });

  it('GET /user/me exige autenticação', async () => {
    const res = await request(app).get('/user/me');
    expect(res.status).toBe(401);
  });

  it('GET /user/me retorna o perfil autenticado', async () => {
    const res = await request(app).get('/user/me').set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe(uniqueEmail);
  });
});

describe('Favoritos e histórico', () => {
  it('POST /news/:id/save salva a notícia', async () => {
    const res = await request(app).post(`/news/${newsId}/save`).set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(201);
  });

  it('GET /user/saved lista a notícia salva', async () => {
    const res = await request(app).get('/user/saved').set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.items.some((n: { id: string }) => n.id === newsId)).toBe(true);
  });

  it('DELETE /news/:id/save remove dos salvos', async () => {
    const res = await request(app).delete(`/news/${newsId}/save`).set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    const saved = await request(app).get('/user/saved').set('Authorization', `Bearer ${accessToken}`);
    expect(saved.body.items.some((n: { id: string }) => n.id === newsId)).toBe(false);
  });

  it('GET /user/history registra a leitura feita', async () => {
    const res = await request(app).get('/user/history').set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
  });

  it('PATCH /user/me/preferences atualiza preferências de notificação', async () => {
    const res = await request(app)
      .patch('/user/me/preferences')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ notificationLevel: 'IMPORTANT_ONLY', notifyCategories: ['cidade', 'esportes'] });
    expect(res.status).toBe(200);
    expect(res.body.notificationLevel).toBe('IMPORTANT_ONLY');
    expect(res.body.notifyCategories).toEqual(['cidade', 'esportes']);
  });
});

describe('Notificações de dispositivo', () => {
  it('POST /notifications/register-device registra token', async () => {
    const res = await request(app)
      .post('/notifications/register-device')
      .send({ token: `ExponentPushToken[teste-${Date.now()}]`, platform: 'android' });
    expect(res.status).toBe(201);
  });
});

describe('Área administrativa', () => {
  it('GET /admin/news bloqueia usuários sem papel de editor/admin', async () => {
    const res = await request(app).get('/admin/news').set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(403);
  });

  it('admin consegue criar, publicar e excluir notícia', async () => {
    const login = await request(app)
      .post('/auth/login')
      .send({ email: process.env.ADMIN_EMAIL ?? 'admin@patoshoje.com.br', password: process.env.ADMIN_PASSWORD ?? 'admin123' });
    expect(login.status).toBe(200);
    const adminToken = login.body.accessToken as string;

    const categories = await request(app).get('/categories');
    const categoryId = categories.body.items[0].id as string;

    const created = await request(app)
      .post('/admin/news')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Notícia de teste automatizado',
        content: '<p>Conteúdo de teste criado pela suíte de testes.</p>',
        categoryId,
        status: 'PUBLISHED',
      });
    expect(created.status).toBe(201);

    const fetched = await request(app).get(`/news/${created.body.id}`);
    expect(fetched.status).toBe(200);

    const deleted = await request(app)
      .delete(`/admin/news/${created.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleted.status).toBe(200);
  });
});
