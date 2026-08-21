import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';
import { useCategories } from '../../api/queries';
import { useAuth } from '../../store/auth';
import { useLocalData } from '../../store/localData';
import { api } from '../../api/client';
import { CategoryChip, Skeleton } from '../../components/ui/Basics';

/** "Quais assuntos você deseja acompanhar?" — personaliza Home e notificações. */
export default function MyCategoriesScreen() {
  const { colors } = useTheme();
  const user = useAuth((s) => s.user);
  const { localCategories, setLocalCategories } = useLocalData();
  const categories = useCategories();

  const toggle = (slug: string) => {
    const next = localCategories.includes(slug)
      ? localCategories.filter((s) => s !== slug)
      : [...localCategories, slug];
    setLocalCategories(next);
    if (user) {
      api('/user/me/preferences', { method: 'PATCH', body: { favoriteCategories: next } }).catch(() => undefined);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16 }}>
      <Text style={[styles.title, { color: colors.text }]}>Quais assuntos você deseja acompanhar?</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Suas escolhas personalizam a Home e as recomendações. Você pode mudar quando quiser.
      </Text>
      {categories.isLoading ? (
        <View style={{ gap: 10 }}>
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} height={40} radius={20} />
          ))}
        </View>
      ) : (
        <View style={styles.chipsWrap}>
          {(categories.data?.items ?? []).map((c) => (
            <CategoryChip
              key={c.id}
              label={c.name}
              color={c.color}
              selected={localCategories.includes(c.slug)}
              onPress={() => toggle(c.slug)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: typeScale.title, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: typeScale.caption, lineHeight: 20, marginBottom: 20 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
