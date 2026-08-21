import { Share } from 'react-native';
import { api } from '../api/client';
import type { NewsListItem } from '../types/models';

const SITE_URL = process.env.EXPO_PUBLIC_SITE_URL ?? 'https://patoshoje.com.br';

/** Compartilhamento nativo com título, link e crédito ao Patos Hoje. */
export async function shareNews(news: Pick<NewsListItem, 'id' | 'title' | 'slug'>): Promise<void> {
  const url = `${SITE_URL}/noticia/${news.slug}`;
  try {
    await Share.share(
      {
        title: news.title,
        message: `${news.title}\n\n${url}\n\nvia Patos Hoje`,
      },
      { dialogTitle: 'Compartilhar notícia' }
    );
    api(`/news/${news.id}/share`, { method: 'POST' }).catch(() => undefined);
  } catch {
    // usuário cancelou o compartilhamento
  }
}

export async function shareJob(job: { company: string; position: string; location: string }): Promise<void> {
  try {
    await Share.share({
      message: `Vaga: ${job.position} — ${job.company} (${job.location})\n\nVeja mais vagas no app Patos Hoje.`,
    });
  } catch {
    // usuário cancelou
  }
}
