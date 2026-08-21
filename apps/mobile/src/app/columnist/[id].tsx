import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';
import { useColumnist } from '../../api/queries';
import { NewsCard } from '../../components/NewsCard';
import { ErrorState, Skeleton, SectionHeader, EmptyState } from '../../components/ui/Basics';

/** Página individual do colunista: perfil + artigos. */
export default function ColumnistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const columnist = useColumnist(id);

  if (columnist.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: 16, gap: 12, alignItems: 'center' }}>
        <Skeleton height={88} width={88} radius={44} />
        <Skeleton height={22} width="50%" />
        <Skeleton height={14} width="80%" />
      </View>
    );
  }
  if (columnist.isError || !columnist.data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}>
        <ErrorState message="Colunista não encontrado." onRetry={() => columnist.refetch()} />
      </View>
    );
  }

  const person = columnist.data;

  return (
    <>
      <Stack.Screen options={{ title: person.name }} />
      <FlatList
        style={{ flex: 1, backgroundColor: colors.background }}
        data={person.articles ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <View style={styles.profile}>
            <Image
              source={person.photoUrl}
              style={[styles.photo, { backgroundColor: colors.surfaceAlt }]}
              contentFit="cover"
              accessibilityLabel={`Foto de ${person.name}`}
            />
            <Text style={[styles.name, { color: colors.text }]}>{person.name}</Text>
            {person.bio ? <Text style={[styles.bio, { color: colors.textSecondary }]}>{person.bio}</Text> : null}
            <View style={{ height: 16 }} />
            <SectionHeader title="Artigos publicados" />
          </View>
        }
        renderItem={({ item }) => <NewsCard news={item} variant="medium" />}
        ListEmptyComponent={<EmptyState icon="✍️" title="Nenhum artigo publicado ainda" />}
      />
    </>
  );
}

const styles = StyleSheet.create({
  profile: { alignItems: 'center', gap: 8, marginBottom: 8 },
  photo: { width: 88, height: 88, borderRadius: 44 },
  name: { fontSize: typeScale.title, fontWeight: '900' },
  bio: { fontSize: typeScale.caption, textAlign: 'center', lineHeight: 20, paddingHorizontal: 16 },
});
