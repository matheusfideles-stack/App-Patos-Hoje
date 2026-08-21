import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';
import { useCategoryNews } from '../../api/queries';
import { NewsCard } from '../../components/NewsCard';
import { AdBanner } from '../../components/AdBanner';
import { NewsCardSkeleton, ErrorState, EmptyState, LoadingFooter, SectionHeader } from '../../components/ui/Basics';

/** Página de categoria: destaque + últimas com infinite scroll. */
export default function CategoryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { colors } = useTheme();
  const query = useCategoryNews(slug);

  const first = query.data?.pages[0];
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];
  const featured = first?.featured ?? [];

  return (
    <>
      <Stack.Screen options={{ title: first?.category.name ?? '' }} />
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {query.isLoading ? (
          <View style={{ padding: 16 }}>
            <NewsCardSkeleton />
            <NewsCardSkeleton />
          </View>
        ) : query.isError ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState title="Categoria sem notícias" message="Assim que novas matérias forem publicadas, elas aparecem aqui." />
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16 }}
            ListHeaderComponent={
              <>
                {first?.category ? (
                  <View style={[styles.header, { borderLeftColor: first.category.color ?? colors.primary }]}>
                    <Text style={[styles.categoryName, { color: colors.text }]}>{first.category.name}</Text>
                    {first.category.description ? (
                      <Text style={[styles.description, { color: colors.textSecondary }]}>{first.category.description}</Text>
                    ) : null}
                  </View>
                ) : null}
                {featured.length > 0 ? (
                  <>
                    <NewsCard news={featured[0]} variant="hero" />
                    <AdBanner placement="CATEGORY" />
                    <SectionHeader title="Últimas da categoria" />
                  </>
                ) : null}
              </>
            }
            renderItem={({ item }) => <NewsCard news={item} variant="medium" />}
            onEndReached={() => {
              if (query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
            }}
            onEndReachedThreshold={0.4}
            ListFooterComponent={<LoadingFooter visible={query.isFetchingNextPage} />}
            refreshing={query.isRefetching}
            onRefresh={() => query.refetch()}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  header: { borderLeftWidth: 4, paddingLeft: 12, marginBottom: 16 },
  categoryName: { fontSize: typeScale.hero, fontWeight: '900' },
  description: { fontSize: typeScale.caption, marginTop: 4, lineHeight: 19 },
});
