import React from 'react';
import { View, Text, SectionList, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';
import { useNotificationsFeed } from '../api/queries';
import { timeAgo } from '../utils/format';
import { Badge, EmptyState, ErrorState, Skeleton } from '../components/ui/Basics';
import type { AppNotification } from '../types/models';

function groupByDay(items: AppNotification[]) {
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const groups = new Map<string, AppNotification[]>();
  for (const n of items) {
    const day = new Date(n.sentAt).toDateString();
    const label = day === today ? 'Hoje' : day === yesterday ? 'Ontem' : new Date(n.sentAt).toLocaleDateString('pt-BR');
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label)!.push(n);
  }
  return [...groups.entries()].map(([title, data]) => ({ title, data }));
}

/** Central de notificações agrupada por dia. */
export default function NotificationsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const feed = useNotificationsFeed();
  const items = feed.data?.pages.flatMap((p) => p.items) ?? [];

  if (feed.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: 16, gap: 10 }}>
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} height={72} radius={14} />
        ))}
      </View>
    );
  }
  if (feed.isError) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}>
        <ErrorState onRetry={() => feed.refetch()} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {items.length === 0 ? (
        <EmptyState icon="🔔" title="Nenhuma notificação ainda" message="Quando uma notícia importante for publicada, você fica sabendo aqui." />
      ) : (
        <SectionList
          sections={groupByDay(items)}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderSectionHeader={({ section }) => (
            <Text style={[styles.day, { color: colors.textMuted }]}>{section.title}</Text>
          )}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                if (item.newsId) router.push({ pathname: '/news/[id]', params: { id: item.newsId } });
              }}
              accessibilityRole="button"
              style={({ pressed }) => [styles.item, { backgroundColor: colors.surface, opacity: pressed ? 0.88 : 1 }]}
            >
              <View style={styles.itemHeader}>
                {item.level === 'BREAKING' ? (
                  <Badge label="Urgente" variant="urgent" />
                ) : item.level === 'IMPORTANT' ? (
                  <Badge label="Importante" />
                ) : null}
                <Text style={[styles.time, { color: colors.textMuted }]}>{timeAgo(item.sentAt)}</Text>
              </View>
              <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.body, { color: colors.textSecondary }]} numberOfLines={2}>
                {item.body}
              </Text>
            </Pressable>
          )}
          onEndReached={() => {
            if (feed.hasNextPage && !feed.isFetchingNextPage) feed.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  day: { fontSize: typeScale.caption, fontWeight: '800', marginTop: 10, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  item: { borderRadius: 14, padding: 14, marginBottom: 10, gap: 4 },
  itemHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  time: { fontSize: typeScale.small },
  title: { fontWeight: '700', fontSize: typeScale.body },
  body: { fontSize: typeScale.caption, lineHeight: 19 },
});
