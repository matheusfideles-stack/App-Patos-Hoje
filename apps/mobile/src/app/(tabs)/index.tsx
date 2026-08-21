import React, { useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';
import { useFeatured, useLatestNews, useMostRead, useMostCommented, useRecommendations } from '../../api/queries';
import { useAuth } from '../../store/auth';
import { NewsCard, BreakingCard, RankedCard } from '../../components/NewsCard';
import { AdBanner } from '../../components/AdBanner';
import { SectionHeader, NewsCardSkeleton, ErrorState, PrimaryButton } from '../../components/ui/Basics';

function TopBar() {
  const { colors } = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);

  return (
    <View style={[styles.topBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      <View style={styles.logoWrap}>
        <Text style={[styles.logoPatos, { color: colors.primaryStrong }]}>PATOS</Text>
        <Text style={[styles.logoHoje, { color: colors.primary }]}>HOJE</Text>
      </View>
      <View style={styles.topActions}>
        <Pressable
          onPress={() => router.push('/search')}
          accessibilityRole="button"
          accessibilityLabel="Buscar notícias"
          hitSlop={8}
        >
          <Ionicons name="search" size={23} color={colors.text} />
        </Pressable>
        <Pressable
          onPress={() => router.push('/notifications')}
          accessibilityRole="button"
          accessibilityLabel="Central de notificações"
          hitSlop={8}
        >
          <Ionicons name="notifications-outline" size={23} color={colors.text} />
        </Pressable>
        <Pressable
          onPress={() => router.push(user ? '/(tabs)/profile' : '/auth/login')}
          accessibilityRole="button"
          accessibilityLabel={user ? 'Meu perfil' : 'Entrar'}
          hitSlop={8}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{user ? user.name.charAt(0).toUpperCase() : '?'}</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);

  const featured = useFeatured();
  const latest = useLatestNews();
  const mostRead = useMostRead(5);
  const mostCommented = useMostCommented(4);
  const recommendations = useRecommendations(!!user);

  const refreshing = featured.isRefetching || latest.isRefetching;
  const onRefresh = useCallback(() => {
    featured.refetch();
    latest.refetch();
    mostRead.refetch();
    mostCommented.refetch();
  }, [featured, latest, mostRead, mostCommented]);

  const breaking = featured.data?.breaking ?? [];
  const heroNews = featured.data?.newsOfTheDay ?? featured.data?.featured[0] ?? null;
  const secondaryFeatured = (featured.data?.featured ?? []).filter((n) => n.id !== heroNews?.id).slice(0, 3);
  const latestItems = (latest.data?.pages[0]?.items ?? []).slice(0, 6);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <TopBar />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {featured.isLoading ? (
          <>
            <NewsCardSkeleton />
            <NewsCardSkeleton />
          </>
        ) : featured.isError ? (
          <ErrorState onRetry={() => featured.refetch()} />
        ) : (
          <>
            {breaking.length > 0 ? <BreakingCard news={breaking[0]} /> : null}

            {heroNews ? (
              <>
                {featured.data?.newsOfTheDay ? (
                  <View style={styles.notdHeader}>
                    <Ionicons name="star" size={14} color={colors.primary} />
                    <Text style={[styles.notdLabel, { color: colors.primary }]}>NOTÍCIA DO DIA</Text>
                  </View>
                ) : null}
                <NewsCard news={heroNews} variant="hero" />
              </>
            ) : null}

            <AdBanner placement="HOME" />

            <SectionHeader
              title="Últimas notícias"
              actionLabel="Ver todas"
              onAction={() => router.push('/(tabs)/news')}
            />
            {latestItems.map((n, i) => (
              <React.Fragment key={n.id}>
                <NewsCard news={n} variant="medium" showNewIndicator />
                {i === 2 ? <AdBanner placement="FEED" /> : null}
              </React.Fragment>
            ))}

            <View style={{ height: 8 }} />
            <PrimaryButton label="Resumo do dia — 5 notícias que você precisa saber" variant="outline" onPress={() => router.push('/daily-summary')} />
            <View style={{ height: 20 }} />

            {secondaryFeatured.length > 0 ? (
              <>
                <SectionHeader title="Destaques" />
                {secondaryFeatured.map((n) => (
                  <NewsCard key={n.id} news={n} variant="medium" />
                ))}
              </>
            ) : null}

            {user && (recommendations.data?.items.length ?? 0) > 0 ? (
              <>
                <SectionHeader title="Para você" />
                {recommendations.data!.items.slice(0, 4).map((n) => (
                  <NewsCard key={n.id} news={n} variant="compact" />
                ))}
                <View style={{ height: 16 }} />
              </>
            ) : null}

            {(mostRead.data?.items.length ?? 0) > 0 ? (
              <>
                <SectionHeader title="Mais lidas" />
                <View style={[styles.rankedBox, { backgroundColor: colors.surface }]}>
                  {mostRead.data!.items.map((n, i) => (
                    <RankedCard key={n.id} news={n} rank={i + 1} />
                  ))}
                </View>
              </>
            ) : null}

            {(mostCommented.data?.items.length ?? 0) > 0 ? (
              <>
                <View style={{ height: 20 }} />
                <SectionHeader title="Mais comentadas" />
                {mostCommented.data!.items.map((n) => (
                  <NewsCard key={n.id} news={n} variant="compact" />
                ))}
              </>
            ) : null}

            <View style={{ height: 32 }} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  logoWrap: { flexDirection: 'row', gap: 5, alignItems: 'baseline' },
  logoPatos: { fontSize: 21, fontWeight: '900', letterSpacing: 0.5 },
  logoHoje: { fontSize: 21, fontWeight: '300', letterSpacing: 0.5 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  avatar: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  content: { padding: 16 },
  notdHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  notdLabel: { fontSize: typeScale.small, fontWeight: '900', letterSpacing: 1.2 },
  rankedBox: { borderRadius: 14, paddingHorizontal: 14, paddingVertical: 4 },
});
