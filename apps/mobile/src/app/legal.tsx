import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, StyleSheet, Pressable, Share, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';
import { useLegalPublications } from '../api/queries';
import { shortDate } from '../utils/format';
import { EmptyState, ErrorState, Skeleton, LoadingFooter } from '../components/ui/Basics';

/** Publicações legais com busca e compartilhamento. */
export default function LegalScreen() {
  const { colors } = useTheme();
  const [q, setQ] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const publications = useLegalPublications(q);
  const items = publications.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="search" size={17} color={colors.textMuted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Pesquisar publicações..."
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.text }]}
          accessibilityLabel="Pesquisar publicações legais"
        />
      </View>

      {publications.isLoading ? (
        <View style={{ padding: 16, gap: 10 }}>
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} height={84} radius={14} />
          ))}
        </View>
      ) : publications.isError ? (
        <ErrorState onRetry={() => publications.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState icon="📄" title="Nenhuma publicação encontrada" message={q ? 'Tente outros termos de busca.' : undefined} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingTop: 8 }}
          renderItem={({ item }) => {
            const isOpen = expanded === item.id;
            return (
              <Pressable
                onPress={() => setExpanded(isOpen ? null : item.id)}
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
                style={[styles.card, { backgroundColor: colors.surface }]}
              >
                <View style={styles.cardHeader}>
                  <Ionicons name="document-text" size={20} color={colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
                    <Text style={[styles.date, { color: colors.textMuted }]}>{shortDate(item.publishedAt)}</Text>
                  </View>
                  <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={17} color={colors.textMuted} />
                </View>
                {isOpen ? (
                  <View style={{ gap: 12 }}>
                    <Text style={[styles.content, { color: colors.textSecondary }]}>{item.content}</Text>
                    <View style={styles.actions}>
                      {item.documentUrl ? (
                        <Pressable
                          onPress={() => Linking.openURL(item.documentUrl!).catch(() => undefined)}
                          accessibilityRole="button"
                          style={[styles.actionButton, { backgroundColor: colors.primary }]}
                        >
                          <Text style={styles.actionText}>Abrir documento</Text>
                        </Pressable>
                      ) : null}
                      <Pressable
                        onPress={() =>
                          Share.share({ message: `${item.title}\n\n${item.content}\n\nvia Patos Hoje` }).catch(() => undefined)
                        }
                        accessibilityRole="button"
                        style={[styles.actionButton, { backgroundColor: colors.surfaceAlt }]}
                      >
                        <Text style={[styles.actionText, { color: colors.text }]}>Compartilhar</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}
              </Pressable>
            );
          }}
          onEndReached={() => {
            if (publications.hasNextPage && !publications.isFetchingNextPage) publications.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={<LoadingFooter visible={publications.isFetchingNextPage} />}
        />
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
    borderRadius: 12,
    borderWidth: 1,
  },
  input: { flex: 1, paddingVertical: 11, fontSize: typeScale.caption },
  card: { borderRadius: 14, padding: 16, marginBottom: 10, gap: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: typeScale.caption, fontWeight: '700', lineHeight: 19 },
  date: { fontSize: typeScale.small, marginTop: 2 },
  content: { fontSize: typeScale.caption, lineHeight: 21 },
  actions: { flexDirection: 'row', gap: 10 },
  actionButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  actionText: { color: '#FFFFFF', fontWeight: '700', fontSize: typeScale.small },
});
