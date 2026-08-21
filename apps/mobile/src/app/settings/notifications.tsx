import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';
import { useCategories } from '../../api/queries';
import { useAuth } from '../../store/auth';
import { api } from '../../api/client';
import { registerDeviceForPush } from '../../notifications/push';
import { CategoryChip } from '../../components/ui/Basics';
import type { UserPreferences } from '../../types/models';

type Level = 'ALL' | 'IMPORTANT_ONLY' | 'NONE';

const LEVELS: { value: Level; label: string; description: string }[] = [
  { value: 'ALL', label: 'Receber todas as notícias', description: 'Você fica sabendo de tudo o que é publicado.' },
  { value: 'IMPORTANT_ONLY', label: 'Somente notícias importantes', description: 'Apenas alertas importantes e urgentes.' },
  { value: 'NONE', label: 'Não receber notificações', description: 'Nenhuma notificação será enviada.' },
];

/** Preferências de notificação: nível e categorias de interesse. */
export default function NotificationSettingsScreen() {
  const { colors } = useTheme();
  const user = useAuth((s) => s.user);
  const categories = useCategories();
  const [level, setLevel] = useState<Level>('ALL');
  const [selected, setSelected] = useState<string[]>([]);
  const [pushEnabled, setPushEnabled] = useState(false);

  useEffect(() => {
    const prefs = user?.preferences as UserPreferences | null | undefined;
    if (prefs) {
      setLevel(prefs.notificationLevel);
      setSelected(prefs.notifyCategories ?? []);
    }
  }, [user]);

  const persist = (nextLevel: Level, nextSelected: string[]) => {
    if (!user) return;
    api('/user/me/preferences', {
      method: 'PATCH',
      body: { notificationLevel: nextLevel, notifyCategories: nextSelected },
    }).catch(() => undefined);
  };

  const changeLevel = (value: Level) => {
    setLevel(value);
    persist(value, selected);
  };

  const toggleCategory = (slug: string) => {
    const next = selected.includes(slug) ? selected.filter((s) => s !== slug) : [...selected, slug];
    setSelected(next);
    persist(level, next);
  };

  const enablePush = async (value: boolean) => {
    setPushEnabled(value);
    if (value) {
      const token = await registerDeviceForPush();
      if (!token) setPushEnabled(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16 }}>
      <View style={[styles.card, { backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 }]}>
        <Ionicons name="notifications" size={22} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>Notificações neste aparelho</Text>
          <Text style={[styles.description, { color: colors.textMuted }]}>
            Ative para receber alertas quando uma notícia importante for publicada.
          </Text>
        </View>
        <Switch value={pushEnabled} onValueChange={enablePush} trackColor={{ true: colors.primary }} />
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>O que você quer receber?</Text>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        {LEVELS.map((opt, i) => (
          <Pressable
            key={opt.value}
            onPress={() => changeLevel(opt.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: level === opt.value }}
            style={({ pressed }) => [
              styles.row,
              i < LEVELS.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>{opt.label}</Text>
              <Text style={[styles.description, { color: colors.textMuted }]}>{opt.description}</Text>
            </View>
            <Ionicons
              name={level === opt.value ? 'radio-button-on' : 'radio-button-off'}
              size={20}
              color={level === opt.value ? colors.primary : colors.textMuted}
            />
          </Pressable>
        ))}
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Categorias de interesse</Text>
      <Text style={[styles.description, { color: colors.textMuted, marginBottom: 12 }]}>
        {user
          ? 'Sem seleção, você recebe alertas de todas as categorias. Selecionando, você recebe apenas das escolhidas.'
          : 'Entre na sua conta para sincronizar suas categorias de interesse.'}
      </Text>
      <View style={styles.chipsWrap}>
        {(categories.data?.items ?? []).map((c) => (
          <CategoryChip
            key={c.id}
            label={c.name}
            color={c.color}
            selected={selected.includes(c.slug)}
            onPress={() => (user ? toggleCategory(c.slug) : undefined)}
          />
        ))}
      </View>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontWeight: '800', fontSize: typeScale.body, marginTop: 20, marginBottom: 10 },
  card: { borderRadius: 14, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  rowLabel: { fontSize: typeScale.body, fontWeight: '600' },
  description: { fontSize: typeScale.small, lineHeight: 17, marginTop: 2 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
