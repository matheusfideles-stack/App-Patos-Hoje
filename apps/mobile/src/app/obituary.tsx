import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';
import { useObituaries } from '../api/queries';
import { shortDate } from '../utils/format';
import { EmptyState, ErrorState, Skeleton, LoadingFooter } from '../components/ui/Basics';

/** Obituário — apresentação sóbria e respeitosa. */
export default function ObituaryScreen() {
  const { colors } = useTheme();
  const obituaries = useObituaries();
  const items = obituaries.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {obituaries.isLoading ? (
        <View style={{ padding: 16, gap: 10 }}>
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} height={100} radius={14} />
          ))}
        </View>
      ) : obituaries.isError ? (
        <ErrorState onRetry={() => obituaries.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState icon="🕊️" title="Nenhum registro" message="Não há registros de obituário no momento." />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <View style={[styles.card, { backgroundColor: colors.surface, borderLeftColor: colors.primaryStrong }]}>
              <Text style={[styles.name, { color: colors.text }]}>
                {item.name}
                {item.age ? <Text style={[styles.age, { color: colors.textMuted }]}>  ·  {item.age} anos</Text> : null}
              </Text>
              <Text style={[styles.date, { color: colors.textMuted }]}>Falecimento: {shortDate(item.deathDate)}</Text>
              {item.ceremonyInfo ? (
                <Text style={[styles.info, { color: colors.textSecondary }]}>{item.ceremonyInfo}</Text>
              ) : null}
              <View style={styles.metaRow}>
                {item.location ? (
                  <View style={styles.metaItem}>
                    <Ionicons name="location" size={13} color={colors.textMuted} />
                    <Text style={[styles.meta, { color: colors.textMuted }]}>{item.location}</Text>
                  </View>
                ) : null}
                {item.time ? (
                  <View style={styles.metaItem}>
                    <Ionicons name="time" size={13} color={colors.textMuted} />
                    <Text style={[styles.meta, { color: colors.textMuted }]}>{item.time}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          )}
          onEndReached={() => {
            if (obituaries.hasNextPage && !obituaries.isFetchingNextPage) obituaries.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={<LoadingFooter visible={obituaries.isFetchingNextPage} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, borderLeftWidth: 3, padding: 16, marginBottom: 12, gap: 5 },
  name: { fontSize: typeScale.body, fontWeight: '800' },
  age: { fontSize: typeScale.caption, fontWeight: '400' },
  date: { fontSize: typeScale.small },
  info: { fontSize: typeScale.caption, lineHeight: 20, marginTop: 4 },
  metaRow: { flexDirection: 'row', gap: 14, marginTop: 4 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meta: { fontSize: typeScale.small },
});
