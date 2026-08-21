import React from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';
import { useJobs } from '../api/queries';
import { shareJob } from '../utils/share';
import { timeAgo } from '../utils/format';
import { EmptyState, ErrorState, Skeleton, LoadingFooter } from '../components/ui/Basics';

/** Área de empregos — vagas da região. */
export default function JobsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const jobs = useJobs();
  const items = jobs.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {jobs.isLoading ? (
        <View style={{ padding: 16, gap: 10 }}>
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} height={110} radius={14} />
          ))}
        </View>
      ) : jobs.isError ? (
        <ErrorState onRetry={() => jobs.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState icon="💼" title="Nenhuma vaga no momento" message="Novas oportunidades são publicadas com frequência. Volte em breve!" />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              <View style={styles.header}>
                <View style={[styles.companyBadge, { backgroundColor: `${colors.primary}18` }]}>
                  <Ionicons name="business" size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.position, { color: colors.text }]}>{item.position}</Text>
                  <Text style={[styles.company, { color: colors.textSecondary }]}>{item.company}</Text>
                </View>
              </View>
              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Ionicons name="location" size={13} color={colors.textMuted} />
                  <Text style={[styles.metaText, { color: colors.textMuted }]}>{item.location}</Text>
                </View>
                {item.contractType ? (
                  <View style={styles.metaItem}>
                    <Ionicons name="document-text" size={13} color={colors.textMuted} />
                    <Text style={[styles.metaText, { color: colors.textMuted }]}>{item.contractType}</Text>
                  </View>
                ) : null}
                <Text style={[styles.metaText, { color: colors.textMuted }]}>{timeAgo(item.publishedAt)}</Text>
              </View>
              <View style={styles.actions}>
                <Pressable
                  onPress={() => router.push({ pathname: '/job/[id]', params: { id: item.id } })}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.primaryAction, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
                >
                  <Text style={styles.primaryActionText}>Ver vaga</Text>
                </Pressable>
                <Pressable
                  onPress={() => shareJob(item)}
                  accessibilityRole="button"
                  accessibilityLabel="Compartilhar vaga"
                  style={({ pressed }) => [styles.shareAction, { borderColor: colors.primary, opacity: pressed ? 0.7 : 1 }]}
                >
                  <Ionicons name="share-social" size={17} color={colors.primary} />
                </Pressable>
              </View>
            </View>
          )}
          onEndReached={() => {
            if (jobs.hasNextPage && !jobs.isFetchingNextPage) jobs.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={<LoadingFooter visible={jobs.isFetchingNextPage} />}
          refreshing={jobs.isRefetching}
          onRefresh={() => jobs.refetch()}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, padding: 16, marginBottom: 12, gap: 10 },
  header: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  companyBadge: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  position: { fontSize: typeScale.body, fontWeight: '800' },
  company: { fontSize: typeScale.caption, marginTop: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 14, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: typeScale.small },
  actions: { flexDirection: 'row', gap: 10 },
  primaryAction: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  primaryActionText: { color: '#FFFFFF', fontWeight: '700', fontSize: typeScale.caption },
  shareAction: { width: 44, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
