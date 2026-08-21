/**
 * Seed de DESENVOLVIMENTO do Patos Hoje.
 * Conteúdo demonstrativo escrito para desenvolvimento — em produção o conteúdo
 * virá do painel administrativo ou da integração oficial com o CMS do portal.
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: 'Cidade', slug: 'cidade', color: '#2973a2', description: 'Confira as principais notícias de Patos de Minas.' },
  { name: 'Policiais', slug: 'policiais', color: '#b23b3b', description: 'Ocorrências e segurança pública na região.' },
  { name: 'Política', slug: 'politica', color: '#6b4fa0', description: 'Política de Patos de Minas, região e Brasil.' },
  { name: 'Economia', slug: 'economia', color: '#2e7d5b', description: 'Economia, comércio e negócios da região.' },
  { name: 'Educação', slug: 'educacao', color: '#c47f17', description: 'Escolas, universidades e oportunidades.' },
  { name: 'Esportes', slug: 'esportes', color: '#1f7a3d', description: 'O esporte de Patos de Minas e região.' },
  { name: 'Saúde', slug: 'saude', color: '#0f8a8a', description: 'Saúde pública e bem-estar.' },
  { name: 'Cultura', slug: 'cultura', color: '#a04f7d', description: 'Cultura, lazer e entretenimento.' },
  { name: 'Agronegócio', slug: 'agronegocio', color: '#5b7a1f', description: 'Mercado, pecuária, agricultura e eventos do agro.' },
  { name: 'Gerais', slug: 'gerais', color: '#556070', description: 'Brasil e mundo.' },
  { name: 'Regionais', slug: 'regionais', color: '#3d6b8f', description: 'Notícias das cidades da região do Alto Paranaíba.' },
  { name: 'Fenamilho', slug: 'fenamilho', color: '#c4a017', description: 'Tudo sobre a Festa Nacional do Milho.' },
  { name: 'Fenapraça', slug: 'fenapraca', color: '#c46a17', description: 'Cobertura completa da Fenapraça.' },
  { name: 'Matéria em vídeo', slug: 'materia-em-video', color: '#004170', description: 'Reportagens em vídeo do Patos Hoje.' },
  { name: 'Matéria publicitária', slug: 'materia-publicitaria', color: '#8a8a8a', description: 'Conteúdo publicitário identificado.' },
];

function img(seed: string, w = 1200, h = 675): string {
  return `https://picsum.photos/seed/${seed}/${w}/${h}`;
}

function hoursAgo(h: number): Date {
  return new Date(Date.now() - h * 60 * 60 * 1000);
}

const LOREM_BODY = (topic: string) => `
<p><strong>Patos de Minas</strong> — ${topic}</p>
<p>A informação foi confirmada na manhã desta quarta-feira (20) e deve impactar diretamente a rotina dos moradores da cidade e da região. Equipes estiveram no local para acompanhar a situação e apurar os detalhes junto às autoridades responsáveis.</p>
<p>De acordo com as primeiras informações, o caso segue em acompanhamento e novas atualizações serão publicadas assim que forem confirmadas oficialmente. A reportagem do Patos Hoje segue apurando os desdobramentos.</p>
<h3>O que se sabe até agora</h3>
<ul>
<li>O fato ocorreu na região central de Patos de Minas;</li>
<li>Órgãos competentes foram acionados e acompanham o caso;</li>
<li>Não há registro de outras ocorrências relacionadas até o momento.</li>
</ul>
<p>Em caso de novas informações, esta matéria será atualizada. Acompanhe o Patos Hoje para receber as notícias em primeira mão.</p>
`;

interface SeedNews {
  title: string;
  subtitle?: string;
  summary: string;
  category: string;
  hoursAgo: number;
  featured?: boolean;
  breaking?: boolean;
  newsOfTheDay?: boolean;
  location?: string;
  views: number;
  tags?: string[];
  videoUrl?: string;
}

const NEWS: SeedNews[] = [
  {
    title: 'Acidente interdita trecho da BR-365 em Patos de Minas',
    subtitle: 'Batida entre carreta e caminhonete deixa trânsito lento no km 420; equipes trabalham no local',
    summary: 'Colisão na manhã desta quarta-feira interdita parcialmente a rodovia; PRF orienta desvio pelo anel viário.',
    category: 'cidade',
    hoursAgo: 1,
    breaking: true,
    featured: true,
    location: 'Patos de Minas',
    views: 4820,
    tags: ['trânsito', 'BR-365', 'acidente'],
  },
  {
    title: 'Conversões à esquerda serão proibidas em três cruzamentos da rua Major Gote',
    subtitle: 'Mudança começa a valer na próxima segunda-feira e busca reduzir acidentes no corredor central',
    summary: 'Settrans anuncia alteração no trânsito em três cruzamentos movimentados; sinalização já está sendo instalada.',
    category: 'cidade',
    hoursAgo: 3,
    featured: true,
    newsOfTheDay: true,
    location: 'Patos de Minas',
    views: 3910,
    tags: ['trânsito', 'Major Gote', 'Settrans'],
  },
  {
    title: 'Homem é preso suspeito de furtar residências no bairro Caiçaras',
    summary: 'Polícia Militar prendeu o suspeito em flagrante após denúncia de moradores; objetos foram recuperados.',
    category: 'policiais',
    hoursAgo: 2,
    location: 'Patos de Minas',
    views: 3520,
    tags: ['PM', 'furto'],
  },
  {
    title: 'Câmara aprova projeto que amplia iluminação de LED em bairros da zona sul',
    summary: 'Projeto prevê modernização da iluminação pública em doze bairros até o fim do ano.',
    category: 'politica',
    hoursAgo: 5,
    featured: true,
    location: 'Patos de Minas',
    views: 1830,
    tags: ['câmara municipal', 'iluminação'],
  },
  {
    title: 'Comércio de Patos de Minas espera alta de 8% nas vendas do Dia dos Pais',
    summary: 'CDL projeta melhor resultado dos últimos cinco anos; lojas ampliam horário de funcionamento.',
    category: 'economia',
    hoursAgo: 7,
    views: 1240,
    tags: ['comércio', 'CDL'],
  },
  {
    title: 'UFU abre inscrições para cursos gratuitos de qualificação no campus Patos de Minas',
    summary: 'São 240 vagas em cursos de tecnologia e gestão; inscrições vão até o fim do mês.',
    category: 'educacao',
    hoursAgo: 9,
    featured: true,
    views: 2110,
    tags: ['UFU', 'cursos'],
  },
  {
    title: 'URT anuncia reforço para a sequência do Campeonato Mineiro',
    summary: 'Atacante chega para a disputa do módulo II; apresentação acontece nesta semana no estádio Zama Maciel.',
    category: 'esportes',
    hoursAgo: 4,
    featured: true,
    views: 2760,
    tags: ['URT', 'futebol', 'Campeonato Mineiro'],
  },
  {
    title: 'Campanha de vacinação contra a gripe é prorrogada em Patos de Minas',
    summary: 'Secretaria de Saúde amplia prazo até o fim do mês; doses estão disponíveis em todas as UBSs.',
    category: 'saude',
    hoursAgo: 11,
    views: 1980,
    tags: ['vacinação', 'saúde pública'],
  },
  {
    title: 'Festival de inverno movimenta o centro cultural neste fim de semana',
    summary: 'Programação gratuita inclui shows, teatro e feira gastronômica na praça do Fórum.',
    category: 'cultura',
    hoursAgo: 13,
    views: 1450,
    tags: ['festival', 'cultura'],
  },
  {
    title: 'Preço do milho sobe e anima produtores do Alto Paranaíba',
    summary: 'Saca do milho registra alta de 6% na semana; expectativa é de boa safra na região.',
    category: 'agronegocio',
    hoursAgo: 8,
    featured: true,
    views: 1670,
    tags: ['milho', 'safra', 'mercado'],
  },
  {
    title: 'Maracanã será palco da abertura da Copa do Mundo Feminina',
    summary: 'FIFA confirma estádio para o jogo de estreia; ingressos começam a ser vendidos em setembro.',
    category: 'gerais',
    hoursAgo: 6,
    views: 890,
    tags: ['futebol', 'Copa do Mundo'],
  },
  {
    title: 'Presidente Olegário inaugura nova unidade de saúde no centro',
    summary: 'Unidade amplia atendimento básico para mais de cinco mil moradores da cidade e da zona rural.',
    category: 'regionais',
    hoursAgo: 15,
    location: 'Presidente Olegário',
    views: 760,
    tags: ['saúde', 'região'],
  },
  {
    title: 'Lagoa Formosa recebe etapa regional de ciclismo no próximo domingo',
    summary: 'Competição deve reunir mais de 200 atletas de todo o estado; trânsito terá esquema especial.',
    category: 'regionais',
    hoursAgo: 20,
    location: 'Lagoa Formosa',
    views: 540,
    tags: ['ciclismo', 'esporte'],
  },
  {
    title: 'Fenamilho 2027 já tem data confirmada; veja o que esperar da festa',
    summary: 'Organização confirma datas e promete novidades na programação de shows e no parque de exposições.',
    category: 'fenamilho',
    hoursAgo: 30,
    views: 2340,
    tags: ['Fenamilho', 'eventos'],
  },
  {
    title: 'Obras de recapeamento avançam em cinco bairros nesta semana',
    summary: 'Cronograma da prefeitura prevê 12 km de vias recuperadas até o fim do mês.',
    category: 'cidade',
    hoursAgo: 26,
    views: 980,
    tags: ['obras', 'prefeitura'],
  },
  {
    title: 'Operação da PC desarticula grupo suspeito de aplicar golpes virtuais',
    summary: 'Mandados foram cumpridos em três cidades da região; celulares e computadores foram apreendidos.',
    category: 'policiais',
    hoursAgo: 28,
    views: 2890,
    tags: ['polícia civil', 'golpes'],
  },
  {
    title: 'Programa municipal oferece castração gratuita para cães e gatos',
    summary: 'Agendamento começa na segunda-feira pelo aplicativo da prefeitura; são 400 vagas mensais.',
    category: 'cidade',
    hoursAgo: 34,
    views: 1120,
    tags: ['bem-estar animal'],
  },
  {
    title: 'Produtores de café da região comemoram qualidade da colheita',
    summary: 'Cafés especiais do Alto Paranaíba devem alcançar preços recordes no mercado internacional.',
    category: 'agronegocio',
    hoursAgo: 40,
    views: 830,
    tags: ['café', 'exportação'],
  },
  {
    title: 'Time feminino de vôlei se classifica para a final do regional',
    summary: 'Equipe patense vence por 3 sets a 1 e decide o título em casa no próximo sábado.',
    category: 'esportes',
    hoursAgo: 44,
    views: 690,
    tags: ['vôlei', 'regional'],
  },
  {
    title: 'Hospital Regional amplia mutirão de cirurgias eletivas',
    summary: 'Mais 300 procedimentos serão realizados até outubro; fila deve cair pela metade.',
    category: 'saude',
    hoursAgo: 50,
    views: 1540,
    tags: ['hospital regional', 'cirurgias'],
  },
];

async function main(): Promise<void> {
  console.log('Limpando banco de desenvolvimento...');
  await prisma.$transaction([
    prisma.newsViewEvent.deleteMany(),
    prisma.commentReport.deleteMany(),
    prisma.commentLike.deleteMany(),
    prisma.comment.deleteMany(),
    prisma.savedNews.deleteMany(),
    prisma.readingHistory.deleteMany(),
    prisma.newsTag.deleteMany(),
    prisma.newsImage.deleteMany(),
    prisma.news.deleteMany(),
    prisma.tag.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.deviceToken.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.userPreference.deleteMany(),
    prisma.user.deleteMany(),
    prisma.video.deleteMany(),
    prisma.job.deleteMany(),
    prisma.obituary.deleteMany(),
    prisma.columnist.deleteMany(),
    prisma.legalPublication.deleteMany(),
    prisma.advertisement.deleteMany(),
    prisma.event.deleteMany(),
    prisma.author.deleteMany(),
    prisma.category.deleteMany(),
  ]);

  console.log('Criando categorias...');
  const categoryMap = new Map<string, string>();
  for (const [i, c] of CATEGORIES.entries()) {
    const created = await prisma.category.create({ data: { ...c, order: i } });
    categoryMap.set(c.slug, created.id);
  }

  console.log('Criando usuários...');
  const admin = await prisma.user.create({
    data: {
      name: 'Administrador Patos Hoje',
      email: (process.env.ADMIN_EMAIL ?? 'admin@patoshoje.com.br').toLowerCase(),
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD ?? 'admin123', 10),
      role: 'ADMIN',
      preferences: { create: {} },
    },
  });
  await prisma.user.create({
    data: {
      name: 'Leitor de Teste',
      email: 'leitor@exemplo.com',
      passwordHash: await bcrypt.hash('leitor123', 10),
      role: 'READER',
      preferences: { create: { favoriteCategories: JSON.stringify(['cidade', 'esportes']) } },
    },
  });

  console.log('Criando autores e colunistas...');
  const authors = await Promise.all(
    ['Redação Patos Hoje', 'João Pereira', 'Mariana Costa'].map((name, i) =>
      prisma.author.create({ data: { name, avatarUrl: img(`author-${i}`, 200, 200) } })
    )
  );
  const columnists = await Promise.all(
    [
      { name: 'Carlos Andrade', bio: 'Análise política de Patos de Minas e região.' },
      { name: 'Fernanda Lima', bio: 'Comportamento, cidade e cotidiano.' },
      { name: 'Roberto Nunes', bio: 'Esporte regional sem rodeios.' },
    ].map((c, i) => prisma.columnist.create({ data: { ...c, photoUrl: img(`columnist-${i}`, 200, 200) } }))
  );

  console.log('Criando notícias...');
  for (const [i, n] of NEWS.entries()) {
    const created = await prisma.news.create({
      data: {
        title: n.title,
        subtitle: n.subtitle ?? null,
        slug: `${n.category}-${i}-${n.title
          .toLowerCase()
          .normalize('NFD')
          .replace(/[̀-ͯ]/g, '')
          .replace(/[^a-z0-9\s-]/g, '')
          .trim()
          .replace(/\s+/g, '-')
          .slice(0, 60)}`,
        summary: n.summary,
        content: LOREM_BODY(n.summary),
        imageUrl: img(`news-${i}`),
        imageCaption: 'Foto: Patos Hoje (imagem ilustrativa de desenvolvimento)',
        videoUrl: n.videoUrl ?? null,
        status: 'PUBLISHED',
        featured: n.featured ?? false,
        breaking: n.breaking ?? false,
        newsOfTheDay: n.newsOfTheDay ?? false,
        location: n.location ?? null,
        views: n.views,
        publishedAt: hoursAgo(n.hoursAgo),
        categoryId: categoryMap.get(n.category)!,
        authorId: authors[i % authors.length].id,
      },
    });
    if (n.tags) {
      for (const tagName of n.tags) {
        const slug = tagName
          .toLowerCase()
          .normalize('NFD')
          .replace(/[̀-ͯ]/g, '')
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-');
        const tag = await prisma.tag.upsert({
          where: { slug },
          update: {},
          create: { name: tagName, slug },
        });
        await prisma.newsTag.create({ data: { newsId: created.id, tagId: tag.id } });
      }
    }
  }

  console.log('Criando artigos de colunistas...');
  const colTopics = [
    { title: 'O que o novo plano diretor significa para Patos de Minas', columnist: 0, cat: 'politica' },
    { title: 'A cidade que queremos: mobilidade urbana em debate', columnist: 1, cat: 'cidade' },
    { title: 'URT: o que esperar da reta final do campeonato', columnist: 2, cat: 'esportes' },
  ];
  for (const [i, t] of colTopics.entries()) {
    await prisma.news.create({
      data: {
        title: t.title,
        slug: `coluna-${i}-${Date.now().toString(36)}`,
        summary: 'Artigo de opinião do colunista do Patos Hoje.',
        content: LOREM_BODY(t.title),
        imageUrl: img(`col-news-${i}`),
        status: 'PUBLISHED',
        publishedAt: hoursAgo(12 + i * 10),
        categoryId: categoryMap.get(t.cat)!,
        columnistId: columnists[t.columnist].id,
        views: 420 + i * 113,
      },
    });
  }

  console.log('Criando vídeos...');
  const videos = [
    { title: 'Contraponto — O debate da semana', program: 'Contraponto', kind: 'PODCAST' },
    { title: 'Na Rede — Os assuntos mais comentados', program: 'Na Rede', kind: 'VIDEO' },
    { title: 'Ceviu — Entrevista especial', program: 'Ceviu', kind: 'VIDEO' },
    { title: 'PH Play — Resumo do dia em 60 segundos', program: 'PH Play', kind: 'SHORT' },
    { title: 'Reportagem: obras do anel viário', program: 'PH Play', kind: 'VIDEO' },
    { title: 'Podcast Patos Hoje — Episódio 42', program: 'PH Play', kind: 'PODCAST' },
  ];
  for (const [i, v] of videos.entries()) {
    await prisma.video.create({
      data: {
        title: v.title,
        description: 'Conteúdo em vídeo do Patos Hoje (demonstração de desenvolvimento).',
        kind: v.kind,
        program: v.program,
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnailUrl: img(`video-${i}`, 800, 450),
        durationSec: 60 + i * 240,
        views: 5000 - i * 700,
        publishedAt: hoursAgo(4 + i * 9),
      },
    });
  }

  console.log('Criando vagas de emprego...');
  const jobs = [
    { company: 'Supermercado Central', position: 'Operador(a) de Caixa', location: 'Patos de Minas', contractType: 'CLT' },
    { company: 'Clínica Vida', position: 'Recepcionista', location: 'Patos de Minas', contractType: 'CLT' },
    { company: 'AgroForte', position: 'Técnico(a) Agrícola', location: 'Lagoa Formosa', contractType: 'CLT' },
    { company: 'TechPatos', position: 'Desenvolvedor(a) Júnior', location: 'Patos de Minas (híbrido)', contractType: 'PJ' },
    { company: 'Construtora Alto Paranaíba', position: 'Auxiliar de Obras', location: 'Patos de Minas', contractType: 'CLT' },
    { company: 'Farmácia Popular', position: 'Farmacêutico(a)', location: 'Presidente Olegário', contractType: 'CLT' },
  ];
  for (const j of jobs) {
    await prisma.job.create({
      data: {
        ...j,
        requirements: 'Ensino médio completo; experiência na função será um diferencial.',
        description: `Vaga para ${j.position} em ${j.location}. Empresa oferece salário compatível com o mercado e benefícios.`,
        howToApply: 'Envie seu currículo para rh@empresa.com.br com o nome da vaga no assunto.',
      },
    });
  }

  console.log('Criando obituário...');
  const obituaries = [
    { name: 'José Maria da Silva', age: 82, location: 'Velório Municipal de Patos de Minas', time: '16h' },
    { name: 'Maria Aparecida Ferreira', age: 75, location: 'Cemitério Parque da Colina', time: '10h' },
    { name: 'Antônio Carlos Souza', age: 68, location: 'Velório da Paz — Lagoa Formosa', time: '14h' },
  ];
  for (const [i, o] of obituaries.entries()) {
    await prisma.obituary.create({
      data: {
        ...o,
        deathDate: hoursAgo(10 + i * 14),
        ceremonyInfo: 'A família comunica o falecimento e convida para as cerimônias de despedida.',
      },
    });
  }

  console.log('Criando publicações legais...');
  for (let i = 1; i <= 4; i++) {
    await prisma.legalPublication.create({
      data: {
        title: `Edital de convocação nº ${i}/2026`,
        content:
          'A empresa comunica aos interessados, nos termos da legislação vigente, a realização de assembleia geral ordinária. O documento completo está disponível para consulta.',
        publishedAt: hoursAgo(i * 20),
      },
    });
  }

  console.log('Criando publicidade...');
  const ads = [
    { title: 'Loja Center Modas — Liquidação de inverno', placement: 'HOME' },
    { title: 'Auto Peças Patos — Tudo para seu carro', placement: 'FEED' },
    { title: 'Faculdade Atenas — Vestibular aberto', placement: 'ARTICLE' },
  ];
  for (const [i, a] of ads.entries()) {
    await prisma.advertisement.create({
      data: { ...a, imageUrl: img(`ad-${i}`, 800, 200), linkUrl: 'https://patoshoje.com.br' },
    });
  }

  console.log('Criando eventos...');
  await prisma.event.create({
    data: {
      name: 'Fenamilho',
      slug: 'fenamilho',
      description: 'Festa Nacional do Milho — a maior festa de Patos de Minas.',
      imageUrl: img('fenamilho', 1200, 500),
      active: true,
      schedule: JSON.stringify([
        { day: 'Sexta-feira', items: ['20h — Abertura oficial', '22h — Show nacional'] },
        { day: 'Sábado', items: ['10h — Exposição agropecuária', '21h — Show regional'] },
        { day: 'Domingo', items: ['09h — Desfile de carros de boi', '20h — Encerramento'] },
      ]),
    },
  });
  await prisma.event.create({
    data: {
      name: 'Fenapraça',
      slug: 'fenapraca',
      description: 'Feira de negócios e cultura na praça central.',
      imageUrl: img('fenapraca', 1200, 500),
      active: false,
    },
  });

  console.log(`Seed concluído. Admin: ${admin.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
