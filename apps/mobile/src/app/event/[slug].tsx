import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';
import { useEvent } from '../../api/queries';
import { NewsCard } from '../../components/NewsCard';
import { ErrorState, Skeleton, SectionHeader } from '../../components/ui/Basics';

/** Área especial de evento (Fenamilho / Fenapraça): programação + notícias. */
export default function EventScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { colors } = useTheme();
  const event = useEvent(slug);

  if (event.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: 16, gap: 12 }}>
        <Skeleton height={160} radius={16} />
        <Skeleton height={24} width="50%" />
        <Skeleton height={80} radius={14} />
      </View>
    );
  }
  if (event.isError || !event.data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}>
        <ErrorState message="Evento não disponível no momento." onRetry={() => event.refetch()} />
      </View>
    );
  }

  const item = event.data;

  return (
    <>
      <Stack.Screen options={{ title: item.name }} />
      <FlatList
        style={{ flex: 1, backgroundColor: colors.background }}
        data={item.news ?? []}
        keyExtractor={(n) => n.id}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <View style={{ gap: 14, marginBottom: 8 }}>
            {item.imageUrl ? (
              <Image source={item.imageUrl} style={styles.banner} contentFit="cover" accessibilityLabel={`Banner do evento ${item.name}`} />
            ) : null}
            <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
            {item.description ? (
              <Text style={[styles.description, { color: colors.textSecondary }]}>{item.description}</Text>
            ) : null}

            {item.schedule && item.schedule.length > 0 ? (
              <>
                <SectionHeader title="Programação" />
                {item.schedule.map((day) => (
                  <View key={day.day} style={[styles.dayCard, { backgroundColor: colors.surface }]}>
                    <Text style={[styles.dayTitle, { color: colors.primary }]}>{day.day}</Text>
                    {day.items.map((entry) => (
                      <View key={entry} style={styles.scheduleItem}>
                        <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                        <Text style={[styles.scheduleText, { color: colors.textSecondary }]}>{entry}</Text>
                      </View>
                    ))}
                  </View>
                ))}
              </>
            ) : null}

            {(item.news?.length ?? 0) > 0 ? <SectionHeader title="Notícias do evento" /> : null}
          </View>
        }
        renderItem={({ item: n }) => <NewsCard news={n} variant="medium" />}
      />
    </>
  );
}

const styles = StyleSheet.create({
  banner: { width: '100%', height: 170, borderRadius: 16 },
  name: { fontSize: typeScale.hero, fontWeight: '900' },
  description: { fontSize: typeScale.caption, lineHeight: 21 },
  dayCard: { borderRadius: 14, padding: 14, marginBottom: 10, gap: 8 },
  dayTitle: { fontWeight: '800', fontSize: typeScale.body },
  scheduleItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  scheduleText: { fontSize: typeScale.caption },
});
