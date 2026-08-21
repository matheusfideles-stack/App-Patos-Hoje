export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  color?: string | null;
  newsCount?: number;
}

export interface NewsListItem {
  id: string;
  title: string;
  subtitle?: string | null;
  slug: string;
  summary?: string | null;
  imageUrl?: string | null;
  videoUrl?: string | null;
  featured: boolean;
  breaking: boolean;
  newsOfTheDay: boolean;
  location?: string | null;
  views: number;
  publishedAt: string | null;
  category: { id: string; name: string; slug: string; color?: string | null };
  author?: { id: string; name: string } | null;
  _count?: { comments: number };
}

export interface NewsDetail extends NewsListItem {
  content: string;
  imageCaption?: string | null;
  galleryImages: { id: string; url: string; caption?: string | null }[];
  tags: { id: string; name: string; slug: string }[];
  columnist?: { id: string; name: string; photoUrl?: string | null } | null;
  related: NewsListItem[];
}

export interface Paginated<T> {
  items: T[];
  page: number;
  perPage: number;
  total: number;
  hasMore: boolean;
}

export interface Video {
  id: string;
  title: string;
  description?: string | null;
  kind: 'VIDEO' | 'SHORT' | 'PODCAST';
  program?: string | null;
  url: string;
  thumbnailUrl?: string | null;
  durationSec?: number | null;
  views: number;
  publishedAt?: string | null;
}

export interface Job {
  id: string;
  company: string;
  position: string;
  location: string;
  contractType?: string | null;
  requirements?: string | null;
  description?: string | null;
  howToApply?: string | null;
  publishedAt: string;
}

export interface Obituary {
  id: string;
  name: string;
  age?: number | null;
  deathDate: string;
  ceremonyInfo?: string | null;
  location?: string | null;
  time?: string | null;
}

export interface Columnist {
  id: string;
  name: string;
  photoUrl?: string | null;
  bio?: string | null;
  articleCount?: number;
  articles?: NewsListItem[];
}

export interface LegalPublication {
  id: string;
  title: string;
  content: string;
  documentUrl?: string | null;
  publishedAt: string;
}

export interface Advertisement {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl?: string | null;
  placement: string;
}

export interface EventItem {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  schedule?: { day: string; items: string[] }[] | null;
  news?: NewsListItem[];
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  level: 'NORMAL' | 'IMPORTANT' | 'BREAKING' | 'PERSONALIZED';
  newsId?: string | null;
  sentAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  role: string;
  preferences?: UserPreferences | null;
}

export interface UserPreferences {
  favoriteCategories: string[];
  notificationLevel: 'ALL' | 'IMPORTANT_ONLY' | 'NONE';
  notifyCategories: string[];
  personalizationOn: boolean;
  theme: 'light' | 'dark' | 'system';
  fontScale: number;
}

export interface CommentItem {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; name: string; avatarUrl?: string | null };
  replies?: CommentItem[];
  _count?: { likes: number };
}
