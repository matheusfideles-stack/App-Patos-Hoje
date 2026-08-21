import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';
import { useJob } from '../../api/queries';
import { shareJob } from '../../utils/share';
import { shortDate } from '../../utils/format';
import { ErrorState, Skeleton, PrimaryButton } from '../../components/ui/Basics';

function Section({ title, content }: { title: string; content?: string | null }) {
  const { colors, fontScale } = useTheme();
  if (!content) return null;
  return (
    <View style={{ gap: 6 }}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      <Text style={{ color: colors.textSecondary, fontSize: typeScale.caption * fontScale, lineHeight: 21 }}>{content}</Text>
    </View>
  );
}

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const job = useJob(id);

  if (job.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: 16, gap: 12 }}>
        <Skeleton height={28} width="70%" />
        <Skeleton height={18} width="40%" />
        <Skeleton height={120} radius={14} />
      </View>
    );
  }
  if (job.isError || !job.data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}>
        <ErrorState message="Vaga não encontrada ou encerrada." onRetry={() => job.refetch()} />
      </View>
    );
  }

  const item = job.data;

  return (
    <>
      <Stack.Screen options={{ title: item.position }} />
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16, gap: 18 }}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.position, { color: colors.text }]}>{item.position}</Text>
          <Text style={[styles.company, { color: colors.primary }]}>{item.company}</Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="location" size={14} color={colors.textMuted} />
              <Text style={[styles.metaText, { color: colors.textMuted }]}>{item.location}</Text>
            </View>
            {item.contractType ? (
              <View style={styles.metaItem}>
                <Ionicons name="document-text" size={14} color={colors.textMuted} />
                <Text style={[styles.metaText, { color: colors.textMuted }]}>{item.contractType}</Text>
              </View>
            ) : null}
            <View style={styles.metaItem}>
              <Ionicons name="calendar" size={14} color={colors.textMuted} />
              <Text style={[styles.metaText, { color: colors.textMuted }]}>{shortDate(item.publishedAt)}</Text>
            </View>
          </View>
        </View>

        <Section title="Descrição da vaga" content={item.description} />
        <Section title="Requisitos" content={item.requirements} />
        <Section title="Como se candidatar" content={item.howToApply} />

        <PrimaryButton label="Compartilhar vaga" onPress={() => shareJob(item)} />
        <View style={{ height: 16 }} />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 18, gap: 6 },
  position: { fontSize: typeScale.title, fontWeight: '900' },
  company: { fontSize: typeScale.body, fontWeight: '700' },
  metaRow: { flexDirection: 'row', gap: 14, flexWrap: 'wrap', marginTop: 6 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: typeScale.caption },
  sectionTitle: { fontSize: typeScale.body, fontWeight: '800' },
});
