import React, { useState } from 'react';
import { View, FlatList, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useLatestNews, useCategories } from '../../api/queries';
import { NewsCard } from '../../components/NewsCard';
import { AdBanner } from '../../components/AdBanner';
import { CategoryChip, NewsCardSkeleton, ErrorState, EmptyState, LoadingFooter, SectionHeader } from '../../components/ui/Basics';
import type { NewsListItem } from '../../types/models';

/** Feed de últimas notícias com filtro por categoria e infinite scroll. */
export default function NewsFeedScreen() {
  const { colors } = useTheme();
  const [category, setCategory] = useState<string | undefined>(undefined);
  const categories = useCategories();
  const news = useLatestNews(category);

  const items: NewsListItem[] = news.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <View style={styles.header}>
        <SectionHeader title="Últimas notícias" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <CategoryChip label="Todas" selected={!category} onPress={() => setCategory(undefined)} />
          {(categories.data?.items ?? []).map((c) => (
            <CategoryChip
              key={c.id}
              label={c.name}
              color={c.color}
              selected={category === c.slug}
              onPress={() => setCategory(c.slug)}
            />
          ))}
        </ScrollView>
      </View>

      {news.isLoading ? (
        <View style={{ padding: 16 }}>
          <NewsCardSkeleton />
          <NewsCardSkeleton />
          <NewsCardSkeleton />
        </View>
      ) : news.isError ? (
        <ErrorState onRetry={() => news.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState title="Nenhuma notícia por aqui ainda" message="Volte em instantes — novas matérias são publicadas o dia todo." />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingTop: 4 }}
          renderItem={({ item, index }) => (
            <>
              <NewsCard news={item} variant="medium" showNewIndicator />
              {index > 0 && index % 8 === 0 ? <AdBanner placement="FEED" /> : null}
            </>
          )}
          onEndReached={() => {
            if (news.hasNextPage && !news.isFetchingNextPage) news.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={<LoadingFooter visible={news.isFetchingNextPage} />}
          refreshing={news.isRefetching}
          onRefresh={() => news.refetch()}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 10 },
  chips: { gap: 8, paddingBottom: 12 },
});
