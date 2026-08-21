import React, { useState } from 'react';
import { View, FlatList, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useVideos } from '../../api/queries';
import { VideoCard } from '../../components/VideoCard';
import { CategoryChip, SectionHeader, Skeleton, ErrorState, EmptyState, LoadingFooter } from '../../components/ui/Basics';

const FILTERS = [
  { label: 'Recentes', kind: undefined, order: undefined },
  { label: 'Mais assistidos', kind: undefined, order: 'views' as const },
  { label: 'Vídeos curtos', kind: 'SHORT', order: undefined },
  { label: 'Podcasts', kind: 'PODCAST', order: undefined },
];

/** Área de vídeos — PH Play, Na Rede, Ceviu, Contraponto e podcasts. */
export default function VideosScreen() {
  const { colors } = useTheme();
  const [filter, setFilter] = useState(0);
  const current = FILTERS[filter];
  const videos = useVideos(current.kind, current.order);
  const shorts = useVideos('SHORT');

  const items = videos.data?.pages.flatMap((p) => p.items) ?? [];
  const shortItems = shorts.data?.pages[0]?.items ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <View style={styles.header}>
        <SectionHeader title="PH Play" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {FILTERS.map((f, i) => (
            <CategoryChip key={f.label} label={f.label} selected={filter === i} onPress={() => setFilter(i)} />
          ))}
        </ScrollView>
      </View>

      {videos.isLoading ? (
        <View style={{ padding: 16, gap: 14 }}>
          <Skeleton height={190} radius={14} />
          <Skeleton height={190} radius={14} />
        </View>
      ) : videos.isError ? (
        <ErrorState onRetry={() => videos.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState icon="🎬" title="Nenhum vídeo encontrado" message="Os novos conteúdos do PH Play aparecem aqui." />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingTop: 4 }}
          renderItem={({ item }) => <VideoCard video={item} />}
          ListHeaderComponent={
            filter === 0 && shortItems.length > 0 ? (
              <View style={{ marginBottom: 16 }}>
                <SectionHeader title="Vídeos curtos" />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                  {shortItems.map((v) => (
                    <VideoCard key={v.id} video={v} size="small" />
                  ))}
                </ScrollView>
              </View>
            ) : null
          }
          onEndReached={() => {
            if (videos.hasNextPage && !videos.isFetchingNextPage) videos.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={<LoadingFooter visible={videos.isFetchingNextPage} />}
          refreshing={videos.isRefetching}
          onRefresh={() => videos.refetch()}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 10 },
  chips: { gap: 8, paddingBottom: 12 },
});
