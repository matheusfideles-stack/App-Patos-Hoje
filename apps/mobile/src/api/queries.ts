import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { api } from './client';
import type {
  Category,
  NewsListItem,
  NewsDetail,
  Paginated,
  Video,
  Job,
  Obituary,
  Columnist,
  LegalPublication,
  Advertisement,
  EventItem,
  AppNotification,
  CommentItem,
} from '../types/models';

/** Home: destaques, breaking e notícia do dia — atualiza sozinho a cada 60 s. */
export function useFeatured() {
  return useQuery({
    queryKey: ['featured'],
    queryFn: () =>
      api<{ breaking: NewsListItem[]; featured: NewsListItem[]; newsOfTheDay: (NewsListItem & { content: string }) | null }>(
        '/news/featured'
      ),
    refetchInterval: 60_000,
  });
}

export function useLatestNews(category?: string) {
  return useInfiniteQuery({
    queryKey: ['news', category ?? 'all'],
    queryFn: ({ pageParam }) =>
      api<Paginated<NewsListItem>>(
        `/news?page=${pageParam}${category ? `&category=${encodeURIComponent(category)}` : ''}`
      ),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    refetchInterval: 90_000,
  });
}

export function useMostRead(limit = 5) {
  return useQuery({
    queryKey: ['most-read', limit],
    queryFn: () => api<{ items: NewsListItem[] }>(`/news/most-read?limit=${limit}`),
    staleTime: 5 * 60_000,
  });
}

export function useMostCommented(limit = 6) {
  return useQuery({
    queryKey: ['most-commented', limit],
    queryFn: () => api<{ items: NewsListItem[] }>(`/news/most-commented?limit=${limit}`),
    staleTime: 5 * 60_000,
  });
}

export function useDailySummary() {
  return useQuery({
    queryKey: ['daily-summary'],
    queryFn: () => api<{ top: NewsListItem[]; byCategory: NewsListItem[] }>('/news/daily-summary'),
    staleTime: 10 * 60_000,
  });
}

export function useNewsDetail(id: string | undefined) {
  return useQuery({
    queryKey: ['news-detail', id],
    queryFn: () => api<NewsDetail>(`/news/${id}`),
    enabled: !!id,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => api<{ items: Category[] }>('/categories'),
    staleTime: 30 * 60_000,
  });
}

export function useCategoryNews(slug: string | undefined) {
  return useInfiniteQuery({
    queryKey: ['category-news', slug],
    queryFn: ({ pageParam }) =>
      api<Paginated<NewsListItem> & { category: Category; featured: NewsListItem[] }>(
        `/categories/${slug}/news?page=${pageParam}`
      ),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    enabled: !!slug,
  });
}

export function useSearch(q: string, category?: string) {
  return useInfiniteQuery({
    queryKey: ['search', q, category ?? ''],
    queryFn: ({ pageParam }) =>
      api<Paginated<NewsListItem>>(
        `/search?q=${encodeURIComponent(q)}&page=${pageParam}${category ? `&category=${encodeURIComponent(category)}` : ''}`
      ),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    enabled: q.trim().length >= 2,
  });
}

export function useSearchSuggestions(q: string) {
  return useQuery({
    queryKey: ['suggestions', q],
    queryFn: () => api<{ items: { id: string; title: string; slug: string }[] }>(`/search/suggestions?q=${encodeURIComponent(q)}`),
    enabled: q.trim().length >= 2,
    staleTime: 60_000,
  });
}

export function useVideos(kind?: string, order?: 'views') {
  return useInfiniteQuery({
    queryKey: ['videos', kind ?? 'all', order ?? 'recent'],
    queryFn: ({ pageParam }) =>
      api<Paginated<Video>>(
        `/videos?page=${pageParam}${kind ? `&kind=${kind}` : ''}${order ? `&order=${order}` : ''}`
      ),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
  });
}

export function useJobs() {
  return useInfiniteQuery({
    queryKey: ['jobs'],
    queryFn: ({ pageParam }) => api<Paginated<Job>>(`/jobs?page=${pageParam}`),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
  });
}

export function useJob(id: string | undefined) {
  return useQuery({ queryKey: ['job', id], queryFn: () => api<Job>(`/jobs/${id}`), enabled: !!id });
}

export function useObituaries() {
  return useInfiniteQuery({
    queryKey: ['obituaries'],
    queryFn: ({ pageParam }) => api<Paginated<Obituary>>(`/obituaries?page=${pageParam}`),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
  });
}

export function useColumnists() {
  return useQuery({
    queryKey: ['columnists'],
    queryFn: () => api<{ items: Columnist[] }>('/columnists'),
    staleTime: 30 * 60_000,
  });
}

export function useColumnist(id: string | undefined) {
  return useQuery({
    queryKey: ['columnist', id],
    queryFn: () => api<Columnist>(`/columnists/${id}`),
    enabled: !!id,
  });
}

export function useLegalPublications(q: string) {
  return useInfiniteQuery({
    queryKey: ['legal', q],
    queryFn: ({ pageParam }) =>
      api<Paginated<LegalPublication>>(`/legal-publications?page=${pageParam}${q ? `&q=${encodeURIComponent(q)}` : ''}`),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
  });
}

export function useAds(placement: string) {
  return useQuery({
    queryKey: ['ads', placement],
    queryFn: () => api<{ items: Advertisement[] }>(`/ads?placement=${placement}`),
    staleTime: 10 * 60_000,
  });
}

export function useEvents() {
  return useQuery({
    queryKey: ['events'],
    queryFn: () => api<{ items: EventItem[] }>('/events'),
    staleTime: 30 * 60_000,
  });
}

export function useEvent(slug: string | undefined) {
  return useQuery({ queryKey: ['event', slug], queryFn: () => api<EventItem>(`/events/${slug}`), enabled: !!slug });
}

export function useNotificationsFeed() {
  return useInfiniteQuery({
    queryKey: ['notifications-feed'],
    queryFn: ({ pageParam }) => api<Paginated<AppNotification>>(`/notifications?page=${pageParam}`),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
  });
}

export function useComments(newsId: string | undefined) {
  return useQuery({
    queryKey: ['comments', newsId],
    queryFn: () => api<{ items: CommentItem[] }>(`/news/${newsId}/comments`),
    enabled: !!newsId,
  });
}

export function useSaved(enabled: boolean) {
  return useQuery({
    queryKey: ['saved'],
    queryFn: () => api<{ items: (NewsListItem & { savedAt: string })[] }>('/user/saved'),
    enabled,
  });
}

export function useHistory(enabled: boolean) {
  return useQuery({
    queryKey: ['history'],
    queryFn: () => api<{ items: (NewsListItem & { readAt: string; progress: number })[] }>('/user/history'),
    enabled,
  });
}

export function useRecommendations(enabled: boolean) {
  return useQuery({
    queryKey: ['recommendations'],
    queryFn: () => api<{ items: NewsListItem[]; personalized: boolean }>('/user/recommendations'),
    enabled,
    staleTime: 10 * 60_000,
  });
}
