# Patos Hoje — Aplicativo Mobile

Aplicativo oficial de notícias do portal [Patos Hoje](https://patoshoje.com.br) (Patos de Minas/MG), com backend, painel administrativo e sistema de notificações push.

**Prioridade do produto: NOTÍCIA + VELOCIDADE + NOTIFICAÇÃO + EXPERIÊNCIA MOBILE.**

## Estrutura do projeto

```
APP PatosHoje/
├── apps/
│   ├── api/       Backend REST — Node.js + Express + TypeScript + Prisma (SQLite dev / PostgreSQL prod)
│   ├── mobile/    Aplicativo — React Native + Expo SDK 57 + TypeScript + expo-router
│   └── admin/     Painel administrativo web — React + Vite + TypeScript
└── README.md
```

## Funcionalidades

### Aplicativo (Android e iOS)
- **Home** com breaking news, notícia do dia, últimas notícias, mais lidas, mais comentadas e recomendações personalizadas
- **Notificações push** (Expo Notifications) com níveis: normal, importante, breaking e personalizada — tocar na notificação abre a notícia (deep link)
- **Atualização em tempo real** por polling inteligente (React Query com `refetchInterval`)
- **Tela de notícia** com modo de leitura: fonte ajustável, modo escuro, compartilhar, salvar, copiar link, comentários e relacionadas
- **Categorias** (todas as editorias do portal), busca com histórico/sugestões/filtros, resumo do dia
- **Áreas especiais**: PH Play (vídeos, shorts, podcasts — Na Rede, Ceviu, Contraponto), Empregos, Obituário, Colunistas, Publicações Legais, eventos (Fenamilho/Fenapraça, ativáveis pelo painel)
- **Conta de usuário**: cadastro/login (JWT + refresh token), favoritos, histórico de leitura com progresso, preferências de notificação e de assuntos
- **Onboarding** de 5 telas com pedido contextualizado de permissão de notificações
- **Modo escuro** projetado (não é inversão), acessibilidade (labels, áreas de toque, fontes ajustáveis)
- **Offline**: cache persistido do React Query + banner de offline; conteúdo já carregado continua acessível
- **Publicidade** claramente identificada (Home, feed, notícia, categoria)
- **Estados profissionais**: skeleton loading, vazio, erro com "Tentar novamente", busca sem resultado

### Painel administrativo (web)
- CRUD completo de notícias com editor, agendamento, destaque, breaking news e notícia do dia
- Envio de notificações push (nível, destino: todos/categoria/interessados; imediato ou agendado) com confirmação
- Moderação de comentários (aprovar/rejeitar; filtro automático de termos bloqueados)
- Gestão de vagas, vídeos, colunistas, obituário, publicações legais, eventos e anúncios
- Controle de usuários (papéis Leitor/Editor/Admin, bloqueio)
- Analytics: usuários ativos/online, visualizações por dia (gráfico), categorias mais acessadas, mais vistas/compartilhadas/salvas, taxa de abertura de notificações

### API
- REST completa (ver rotas em `apps/api/src/routes/`)
- Segurança: JWT + refresh token rotativo, bcrypt, Zod (validação), Helmet, rate limiting, CORS configurável, controle de papéis
- Agendador interno: publica notícias agendadas e dispara notificações agendadas a cada minuto

## Como rodar (desenvolvimento)

Pré-requisitos: **Node.js 20+** (instalado: v24).

### 1. API

```bash
cd apps/api
npm install
cp .env.example .env       # ajuste os valores
npm run prisma:push        # cria o banco SQLite
npm run seed               # dados de desenvolvimento
npm run dev                # http://localhost:3333
```

Credenciais criadas pelo seed (defina no `.env` antes de rodar):
- Admin: `ADMIN_EMAIL` / `ADMIN_PASSWORD` (padrão dev: `admin@patoshoje.com.br` / `admin123`)
- Leitor de teste: `leitor@exemplo.com` / `leitor123`

### 2. Painel administrativo

```bash
cd apps/admin
npm install
cp .env.example .env
npm run dev                # http://localhost:5173
```

### 3. Aplicativo mobile

```bash
cd apps/mobile
npm install
cp .env.example .env       # configure EXPO_PUBLIC_API_URL
npx expo start
```

- **Emulador Android**: a API local é acessada em `http://10.0.2.2:3333` (padrão automático).
- **Dispositivo físico** (Expo Go): use o IP da sua máquina na rede, ex.: `EXPO_PUBLIC_API_URL=http://192.168.0.10:3333`.

## Variáveis de ambiente

Cada app tem um `.env.example` documentado. **Nunca** commit e credenciais reais; use segredos fortes em produção (`openssl rand -hex 32` para os JWT).

## Banco de dados

- Dev: SQLite (`apps/api/prisma/dev.db`), zero configuração.
- Produção: PostgreSQL — em `apps/api/prisma/schema.prisma` troque `provider = "sqlite"` por `"postgresql"`, configure `DATABASE_URL` e rode `npx prisma migrate deploy`.
- Entidades: User, News, Category, Author, Tag, Comment (+likes/reports), Video, Job, Obituary, Columnist, LegalPublication, Notification, DeviceToken, SavedNews, ReadingHistory, Advertisement, Event, UserPreference, RefreshToken, NewsImage, NewsViewEvent.

## Notificações push

1. O app pede permissão no onboarding (com contexto) e registra o token Expo em `POST /notifications/register-device`.
2. O painel dispara `POST /admin/notifications/send` — a API filtra os dispositivos conforme as preferências de cada usuário (nível/categorias) e envia via Expo Push Service.
3. Para builds de produção é necessário um projeto EAS (`extra.eas.projectId` no `app.json`) e, no Android, credenciais FCM configuradas no EAS.

## Testes

```bash
cd apps/api
npm run prisma:push && npm run seed   # banco de teste
npm test                              # 28 testes (vitest + supertest)
```

Verificação de tipos: `npx tsc --noEmit` em `apps/mobile` e `apps/admin` (ambos sem erros).

## Builds de produção (mobile)

Instale o EAS CLI: `npm i -g eas-cli && eas login`.

```bash
cd apps/mobile
eas build:configure          # cria eas.json e o projectId

# Android
eas build -p android --profile preview      # APK para testes
eas build -p android --profile production   # AAB para a Play Store

# iOS (requer conta Apple Developer)
eas build -p ios --profile production
```

Publicação:
- **Play Store**: `eas submit -p android` (ou upload manual do AAB no Play Console). Preencha ficha da loja, política de privacidade e classificação.
- **App Store**: `eas submit -p ios` (ou via Transporter/App Store Connect).

Identificadores já configurados: `br.com.patoshoje.app` (Android e iOS), scheme de deep link `patoshoje://` e app links `https://patoshoje.com.br/noticia/*`.

## Integração com o portal

O conteúdo do app vem 100% da API deste repositório (camada de integração própria — sem scraping). Para produção, conecte o painel/API ao fluxo editorial oficial do Patos Hoje: o painel administrativo já cobre o ciclo completo (rascunho → agendamento → publicação → notificação), e a API pode ser alimentada pelo CMS existente via `POST /admin/news` autorizada por token de editor/admin.

## Deploy do backend + painel

- API: qualquer host Node (Railway, Render, Fly.io, VPS). `npm run build && npm start`, com `DATABASE_URL` PostgreSQL e segredos JWT em variáveis de ambiente.
- Painel: `npm run build` gera estáticos em `apps/admin/dist` (Netlify, Vercel, nginx). Configure `VITE_API_URL` para a URL pública da API e inclua a origem no `CORS_ORIGINS` da API.
