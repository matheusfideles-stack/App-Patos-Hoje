import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';
import { useDailySummary } from '../api/queries';
import { NewsCard, RankedCard } from '../components/NewsCard';
import { ErrorState, EmptyState, NewsCardSkeleton, SectionHeader } from '../components/ui/Basics';

/** "Resumo do dia" — as notícias que você precisa saber hoje. */
export default function DailySummaryScreen() {
  const { colors } = useTheme();
  const summary = useDailySummary();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16 }}>
      {summary.isLoading ? (
        <>
          <NewsCardSkeleton />
          <NewsCardSkeleton />
        </>
      ) : summary.isError ? (
        <ErrorState onRetry={() => summary.refetch()} />
      ) : (summary.data?.top.length ?? 0) === 0 ? (
        <EmptyState icon="☀️" title="O dia está só começando" message="Assim que as principais notícias do dia forem publicadas, o resumo aparece aqui." />
      ) : (
        <>
          <Text style={[styles.headline, { color: colors.text }]}>
            {summary.data!.top.length} notícias que você precisa saber hoje
          </Text>
          <Text style={[styles.date, { color: colors.textMuted }]}>
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </Text>
          <View style={[styles.rankedBox, { backgroundColor: colors.surface }]}>
            {summary.data!.top.map((n, i) => (
              <RankedCard key={n.id} news={n} rank={i + 1} />
            ))}
          </View>

          {summary.data!.byCategory.length > 0 ? (
            <>
              <View style={{ height: 20 }} />
              <SectionHeader title="Principais por editoria" />
              {summary.data!.byCategory.map((n) => (
                <NewsCard key={n.id} news={n} variant="compact" />
              ))}
            </>
          ) : null}
          <View style={{ height: 24 }} />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headline: { fontSize: typeScale.hero, fontWeight: '900', lineHeight: 33 },
  date: { fontSize: typeScale.caption, marginTop: 4, marginBottom: 16, textTransform: 'capitalize' },
  rankedBox: { borderRadius: 14, paddingHorizontal: 14, paddingVertical: 4 },
});
