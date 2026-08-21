import React from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';
import { useCategories, useEvents } from '../../api/queries';
import { SectionHeader, Skeleton, ErrorState } from '../../components/ui/Basics';

const CATEGORY_ICONS: Record<string, string> = {
  cidade: 'business',
  policiais: 'shield',
  politica: 'megaphone',
  economia: 'trending-up',
  educacao: 'school',
  esportes: 'football',
  saude: 'medkit',
  cultura: 'color-palette',
  agronegocio: 'leaf',
  gerais: 'globe',
  regionais: 'map',
  fenamilho: 'sunny',
  fenapraca: 'storefront',
  'materia-em-video': 'videocam',
  'materia-publicitaria': 'pricetag',
};

/** Tela exclusiva de categorias + áreas especiais e eventos ativos. */
export default function CategoriesScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const categories = useCategories();
  const events = useEvents();

  const specials = [
    { label: 'Empregos', icon: 'briefcase', route: '/jobs' as const },
    { label: 'Obituário', icon: 'flower', route: '/obituary' as const },
    { label: 'Colunistas', icon: 'people', route: '/columnists' as const },
    { label: 'Publicações Legais', icon: 'document-text', route: '/legal' as const },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      {categories.isLoading ? (
        <View style={{ padding: 16, gap: 10 }}>
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} height={64} radius={14} />
          ))}
        </View>
      ) : categories.isError ? (
        <ErrorState onRetry={() => categories.refetch()} />
      ) : (
        <FlatList
          data={categories.data?.items ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          ListHeaderComponent={
            <>
              <SectionHeader title="Categorias" />
              {(events.data?.items ?? []).map((event) => (
                <Pressable
                  key={event.id}
                  onPress={() => router.push({ pathname: '/event/[slug]', params: { slug: event.slug } })}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.eventCard,
                    { backgroundColor: colors.primaryStrong, opacity: pressed ? 0.9 : 1 },
                  ]}
                >
                  <Ionicons name="sparkles" size={20} color="#FFD97A" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.eventName}>{event.name}</Text>
                    <Text style={styles.eventDesc} numberOfLines={1}>
                      {event.description ?? 'Cobertura especial'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
                </Pressable>
              ))}
            </>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push({ pathname: '/category/[slug]', params: { slug: item.slug } })}
              accessibilityRole="button"
              accessibilityLabel={`Categoria ${item.name}`}
              style={({ pressed }) => [
                styles.categoryCard,
                { backgroundColor: colors.surface, opacity: pressed ? 0.88 : 1 },
              ]}
            >
              <View style={[styles.iconWrap, { backgroundColor: `${item.color ?? colors.primary}22` }]}>
                <Ionicons
                  name={(CATEGORY_ICONS[item.slug] ?? 'newspaper') as keyof typeof Ionicons.glyphMap}
                  size={20}
                  color={item.color ?? colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.categoryName, { color: colors.text }]}>{item.name}</Text>
                {item.newsCount !== undefined ? (
                  <Text style={[styles.categoryCount, { color: colors.textMuted }]}>{item.newsCount} notícias</Text>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Pressable>
          )}
          ListFooterComponent={
            <>
              <View style={{ height: 12 }} />
              <SectionHeader title="Áreas especiais" />
              {specials.map((s) => (
                <Pressable
                  key={s.label}
                  onPress={() => router.push(s.route)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.categoryCard,
                    { backgroundColor: colors.surface, opacity: pressed ? 0.88 : 1 },
                  ]}
                >
                  <View style={[styles.iconWrap, { backgroundColor: colors.surfaceAlt }]}>
                    <Ionicons name={s.icon as keyof typeof Ionicons.glyphMap} size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.categoryName, { color: colors.text, flex: 1 }]}>{s.label}</Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Pressable>
              ))}
              <View style={{ height: 24 }} />
            </>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  iconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  categoryName: { fontSize: typeScale.body, fontWeight: '700' },
  categoryCount: { fontSize: typeScale.small, marginTop: 2 },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  eventName: { color: '#FFFFFF', fontWeight: '800', fontSize: typeScale.body },
  eventDesc: { color: 'rgba(255,255,255,0.8)', fontSize: typeScale.caption, marginTop: 2 },
});
