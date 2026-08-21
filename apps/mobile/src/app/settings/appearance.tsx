import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, type ThemePreference } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';

const OPTIONS: { value: ThemePreference; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'light', label: 'Modo claro', icon: 'sunny' },
  { value: 'dark', label: 'Modo escuro', icon: 'moon' },
  { value: 'system', label: 'Seguir o sistema', icon: 'phone-portrait' },
];

/** Aparência: tema e tamanho de fonte de leitura. */
export default function AppearanceScreen() {
  const { colors, preference, setPreference, fontScale, setFontScale } = useTheme();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16 }}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Tema</Text>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        {OPTIONS.map((opt, i) => (
          <Pressable
            key={opt.value}
            onPress={() => setPreference(opt.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: preference === opt.value }}
            style={({ pressed }) => [
              styles.row,
              i < OPTIONS.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Ionicons name={opt.icon} size={20} color={colors.primary} />
            <Text style={[styles.rowLabel, { color: colors.text }]}>{opt.label}</Text>
            <Ionicons
              name={preference === opt.value ? 'radio-button-on' : 'radio-button-off'}
              size={20}
              color={preference === opt.value ? colors.primary : colors.textMuted}
            />
          </Pressable>
        ))}
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>Tamanho da fonte</Text>
      <View style={[styles.card, { backgroundColor: colors.surface, padding: 16, gap: 14 }]}>
        <Text style={{ color: colors.text, fontSize: typeScale.body * fontScale, lineHeight: typeScale.body * fontScale * 1.5 }}>
          O aplicativo do Patos Hoje foi feito para uma leitura confortável.
        </Text>
        <View style={styles.fontRow}>
          <Pressable
            onPress={() => setFontScale(fontScale - 0.1)}
            accessibilityRole="button"
            accessibilityLabel="Diminuir fonte"
            style={[styles.fontButton, { backgroundColor: colors.surfaceAlt }]}
          >
            <Text style={[styles.fontButtonText, { color: colors.text, fontSize: 14 }]}>A−</Text>
          </Pressable>
          <Text style={{ color: colors.textMuted, fontWeight: '700' }}>{Math.round(fontScale * 100)}%</Text>
          <Pressable
            onPress={() => setFontScale(fontScale + 0.1)}
            accessibilityRole="button"
            accessibilityLabel="Aumentar fonte"
            style={[styles.fontButton, { backgroundColor: colors.surfaceAlt }]}
          >
            <Text style={[styles.fontButtonText, { color: colors.text, fontSize: 20 }]}>A+</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontWeight: '800', fontSize: typeScale.body, marginBottom: 10 },
  card: { borderRadius: 14, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 15 },
  rowLabel: { flex: 1, fontSize: typeScale.body, fontWeight: '600' },
  fontRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fontButton: { width: 56, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  fontButtonText: { fontWeight: '800' },
});
