import React from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';
import { useColumnists } from '../api/queries';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Basics';

/** Colunistas do Patos Hoje. */
export default function ColumnistsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const columnists = useColumnists();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {columnists.isLoading ? (
        <View style={{ padding: 16, gap: 10 }}>
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} height={88} radius={14} />
          ))}
        </View>
      ) : columnists.isError ? (
        <ErrorState onRetry={() => columnists.refetch()} />
      ) : (columnists.data?.items.length ?? 0) === 0 ? (
        <EmptyState icon="✍️" title="Nenhum colunista cadastrado" />
      ) : (
        <FlatList
          data={columnists.data!.items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push({ pathname: '/columnist/[id]', params: { id: item.id } })}
              accessibilityRole="button"
              accessibilityLabel={`Colunista ${item.name}`}
              style={({ pressed }) => [styles.card, { backgroundColor: colors.surface, opacity: pressed ? 0.88 : 1 }]}
            >
              <Image
                source={item.photoUrl}
                style={[styles.photo, { backgroundColor: colors.surfaceAlt }]}
                contentFit="cover"
                accessibilityLabel={`Foto de ${item.name}`}
              />
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
                {item.bio ? (
                  <Text style={[styles.bio, { color: colors.textSecondary }]} numberOfLines={2}>
                    {item.bio}
                  </Text>
                ) : null}
                {item.articleCount !== undefined ? (
                  <Text style={[styles.count, { color: colors.textMuted }]}>{item.articleCount} artigos</Text>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 14, padding: 14, marginBottom: 10 },
  photo: { width: 56, height: 56, borderRadius: 28 },
  name: { fontSize: typeScale.body, fontWeight: '800' },
  bio: { fontSize: typeScale.small, lineHeight: 16 },
  count: { fontSize: typeScale.small },
});
