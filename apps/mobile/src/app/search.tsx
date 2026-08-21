import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';
import { useSearch, useSearchSuggestions, useCategories } from '../api/queries';
import { useLocalData } from '../store/localData';
import { NewsCard } from '../components/NewsCard';
import { CategoryChip, EmptyState, LoadingFooter, NewsCardSkeleton } from '../components/ui/Basics';

/** Busca completa: instantânea, histórico, sugestões e filtro por categoria. */
export default function SearchScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [term, setTerm] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [category, setCategory] = useState<string | undefined>(undefined);
  const { searchHistory, addSearch, clearSearchHistory } = useLocalData();
  const categories = useCategories();

  const suggestions = useSearchSuggestions(term);
  const results = useSearch(submitted, category);
  const items = results.data?.pages.flatMap((p) => p.items) ?? [];

  const submit = (value?: string) => {
    const finalTerm = (value ?? term).trim();
    if (finalTerm.length < 2) return;
    setTerm(finalTerm);
    setSubmitted(finalTerm);
    addSearch(finalTerm);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={term}
          onChangeText={(t) => {
            setTerm(t);
            if (t.trim().length < 2) setSubmitted('');
          }}
          onSubmitEditing={() => submit()}
          placeholder="Buscar notícias, assuntos, cidades..."
          placeholderTextColor={colors.textMuted}
          autoFocus
          returnKeyType="search"
          style={[styles.input, { color: colors.text }]}
          accessibilityLabel="Campo de busca"
        />
        {term.length > 0 ? (
          <Pressable onPress={() => { setTerm(''); setSubmitted(''); }} hitSlop={8} accessibilityLabel="Limpar busca">
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {submitted ? (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={{ maxHeight: 48 }}>
            <CategoryChip label="Todas" selected={!category} onPress={() => setCategory(undefined)} />
            {(categories.data?.items ?? []).slice(0, 10).map((c) => (
              <CategoryChip key={c.id} label={c.name} color={c.color} selected={category === c.slug} onPress={() => setCategory(c.slug)} />
            ))}
          </ScrollView>
          {results.isLoading ? (
            <View style={{ padding: 16 }}>
              <NewsCardSkeleton />
              <NewsCardSkeleton />
            </View>
          ) : items.length === 0 ? (
            <EmptyState
              icon="🔍"
              title={`Nada encontrado para "${submitted}"`}
              message="Tente outras palavras-chave ou remova os filtros."
            />
          ) : (
            <FlatList
              data={items}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ padding: 16 }}
              renderItem={({ item }) => <NewsCard news={item} variant="medium" />}
              onEndReached={() => {
                if (results.hasNextPage && !results.isFetchingNextPage) results.fetchNextPage();
              }}
              onEndReachedThreshold={0.4}
              ListFooterComponent={<LoadingFooter visible={results.isFetchingNextPage} />}
            />
          )}
        </>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          {(suggestions.data?.items ?? []).map((s) => (
            <Pressable
              key={s.id}
              onPress={() => router.push({ pathname: '/news/[id]', params: { id: s.id } })}
              accessibilityRole="button"
              style={({ pressed }) => [styles.suggestion, { borderBottomColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
            >
              <Ionicons name="arrow-forward-circle-outline" size={17} color={colors.primary} />
              <Text style={[styles.suggestionText, { color: colors.text }]} numberOfLines={1}>
                {s.title}
              </Text>
            </Pressable>
          ))}

          {term.trim().length < 2 && searchHistory.length > 0 ? (
            <>
              <View style={styles.historyHeader}>
                <Text style={[styles.historyTitle, { color: colors.text }]}>Pesquisas recentes</Text>
                <Pressable onPress={clearSearchHistory} accessibilityRole="button" hitSlop={8}>
                  <Text style={{ color: colors.primary, fontSize: typeScale.caption, fontWeight: '600' }}>Limpar</Text>
                </Pressable>
              </View>
              {searchHistory.map((h) => (
                <Pressable
                  key={h}
                  onPress={() => submit(h)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.suggestion, { borderBottomColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
                >
                  <Ionicons name="time-outline" size={17} color={colors.textMuted} />
                  <Text style={[styles.suggestionText, { color: colors.textSecondary }]}>{h}</Text>
                </Pressable>
              ))}
            </>
          ) : null}

          {term.trim().length < 2 && searchHistory.length === 0 ? (
            <EmptyState icon="🔍" title="O que aconteceu em Patos de Minas hoje?" message="Pesquise por título, assunto, categoria ou cidade." />
          ) : null}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    margin: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: typeScale.body },
  chips: { gap: 8, paddingHorizontal: 16, paddingBottom: 8 },
  suggestion: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 13, borderBottomWidth: StyleSheet.hairlineWidth },
  suggestionText: { flex: 1, fontSize: typeScale.body },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, marginBottom: 4 },
  historyTitle: { fontSize: typeScale.body, fontWeight: '800' },
});
