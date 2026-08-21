import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';
import { timeAgo } from '../utils/format';
import { Badge } from './ui/Basics';
import type { NewsListItem } from '../types/models';

const blurhash = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';

interface CardProps {
  news: NewsListItem;
  variant?: 'hero' | 'medium' | 'compact';
  showNewIndicator?: boolean;
}

function CategoryLabel({ news }: { news: NewsListItem }) {
  const { colors, isDark } = useTheme();
  const color = isDark ? colors.primary : (news.category.color ?? colors.primary);
  return (
    <Text style={[styles.categoryLabel, { color }]} numberOfLines={1}>
      {news.category.name.toUpperCase()}
    </Text>
  );
}

/** Card de notícia — variantes grande (hero), média e compacta. */
export function NewsCard({ news, variant = 'medium', showNewIndicator }: CardProps) {
  const { colors, fontScale } = useTheme();
  const router = useRouter();
  const isNew = showNewIndicator && news.publishedAt && Date.now() - new Date(news.publishedAt).getTime() < 2 * 60 * 60 * 1000;

  const open = () => router.push({ pathname: '/news/[id]', params: { id: news.id } });

  if (variant === 'hero') {
    return (
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`Ler notícia: ${news.title}`}
        style={({ pressed }) => [styles.heroCard, { backgroundColor: colors.surface, opacity: pressed ? 0.92 : 1 }]}
      >
        <Image
          source={news.imageUrl}
          style={styles.heroImage}
          placeholder={{ blurhash }}
          contentFit="cover"
          transition={250}
          accessibilityLabel={`Imagem da notícia: ${news.title}`}
        />
        <View style={styles.heroBody}>
          <View style={styles.rowGap}>
            {news.breaking ? <Badge label="Última hora" variant="urgent" /> : null}
            {news.videoUrl ? <Badge label="▶ Vídeo" /> : null}
            <CategoryLabel news={news} />
          </View>
          <Text style={[styles.heroTitle, { color: colors.text, fontSize: typeScale.hero * fontScale }]} numberOfLines={3}>
            {news.title}
          </Text>
          {news.summary ? (
            <Text
              style={[styles.summary, { color: colors.textSecondary, fontSize: typeScale.caption * fontScale }]}
              numberOfLines={2}
            >
              {news.summary}
            </Text>
          ) : null}
          <Text style={[styles.meta, { color: colors.textMuted }]}>{timeAgo(news.publishedAt)}</Text>
        </View>
      </Pressable>
    );
  }

  if (variant === 'compact') {
    return (
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`Ler notícia: ${news.title}`}
        style={({ pressed }) => [styles.compactCard, { borderBottomColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
      >
        <View style={{ flex: 1, gap: 4 }}>
          <CategoryLabel news={news} />
          <Text style={[styles.compactTitle, { color: colors.text, fontSize: typeScale.body * fontScale }]} numberOfLines={2}>
            {news.title}
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>{timeAgo(news.publishedAt)}</Text>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel={`Ler notícia: ${news.title}`}
      style={({ pressed }) => [styles.mediumCard, { backgroundColor: colors.surface, opacity: pressed ? 0.92 : 1 }]}
    >
      <Image
        source={news.imageUrl}
        style={styles.mediumImage}
        placeholder={{ blurhash }}
        contentFit="cover"
        transition={200}
        accessibilityLabel={`Imagem da notícia: ${news.title}`}
      />
      <View style={styles.mediumBody}>
        <View style={styles.rowGap}>
          {isNew ? <View style={[styles.newDot, { backgroundColor: colors.urgent }]} /> : null}
          <CategoryLabel news={news} />
          {news.videoUrl ? <Text style={{ fontSize: 11 }}>▶</Text> : null}
        </View>
        <Text style={[styles.mediumTitle, { color: colors.text, fontSize: (typeScale.body + 1) * fontScale }]} numberOfLines={3}>
          {news.title}
        </Text>
        {news.summary ? (
          <Text
            style={[styles.summary, { color: colors.textSecondary, fontSize: typeScale.caption * fontScale }]}
            numberOfLines={2}
          >
            {news.summary}
          </Text>
        ) : null}
        <Text style={[styles.meta, { color: colors.textMuted }]}>{timeAgo(news.publishedAt)}</Text>
      </View>
    </Pressable>
  );
}

/** Card de breaking news com destaque forte no topo da Home. */
export function BreakingCard({ news }: { news: NewsListItem }) {
  const { colors, fontScale } = useTheme();
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/news/[id]', params: { id: news.id } })}
      accessibilityRole="button"
      accessibilityLabel={`Notícia urgente: ${news.title}`}
      style={({ pressed }) => [styles.breakingCard, { backgroundColor: colors.urgent, opacity: pressed ? 0.92 : 1 }]}
    >
      <View style={styles.breakingHeader}>
        <View style={styles.liveDot} />
        <Text style={styles.breakingLabel}>URGENTE</Text>
      </View>
      <Text style={[styles.breakingTitle, { fontSize: typeScale.subtitle * fontScale }]} numberOfLines={3}>
        {news.title}
      </Text>
      <Text style={styles.breakingAction}>Ler agora →</Text>
    </Pressable>
  );
}

/** Ranking numerado — "Mais lidas". */
export function RankedCard({ news, rank }: { news: NewsListItem; rank: number }) {
  const { colors, fontScale } = useTheme();
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/news/[id]', params: { id: news.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${rank}ª mais lida: ${news.title}`}
      style={({ pressed }) => [styles.rankedCard, { borderBottomColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
    >
      <Text style={[styles.rankNumber, { color: colors.primary }]}>{rank}</Text>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[styles.compactTitle, { color: colors.text, fontSize: typeScale.body * fontScale }]} numberOfLines={2}>
          {news.title}
        </Text>
        <Text style={[styles.meta, { color: colors.textMuted }]}>
          {news.category.name} · {timeAgo(news.publishedAt)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  categoryLabel: { fontSize: typeScale.small, fontWeight: '800', letterSpacing: 0.6 },
  meta: { fontSize: typeScale.small },
  summary: { lineHeight: 18 },
  heroCard: { borderRadius: 16, overflow: 'hidden', marginBottom: 16 },
  heroImage: { width: '100%', height: 210 },
  heroBody: { padding: 16, gap: 8 },
  heroTitle: { fontWeight: '800', lineHeight: 32 },
  mediumCard: { flexDirection: 'row', borderRadius: 14, overflow: 'hidden', marginBottom: 12 },
  mediumImage: { width: 118, height: '100%', minHeight: 118 },
  mediumBody: { flex: 1, padding: 12, gap: 5 },
  mediumTitle: { fontWeight: '700', lineHeight: 22 },
  compactCard: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  compactTitle: { fontWeight: '600', lineHeight: 21 },
  newDot: { width: 8, height: 8, borderRadius: 4 },
  breakingCard: { borderRadius: 14, padding: 16, marginBottom: 16, gap: 8 },
  breakingHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  liveDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#FFFFFF' },
  breakingLabel: { color: '#FFFFFF', fontWeight: '900', fontSize: typeScale.small, letterSpacing: 1.5 },
  breakingTitle: { color: '#FFFFFF', fontWeight: '800', lineHeight: 24 },
  breakingAction: { color: 'rgba(255,255,255,0.9)', fontWeight: '700', fontSize: typeScale.caption },
  rankedCard: { flexDirection: 'row', gap: 14, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  rankNumber: { fontSize: 30, fontWeight: '900', width: 30, textAlign: 'center' },
});
