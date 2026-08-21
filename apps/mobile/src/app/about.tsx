import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';

const CONTACTS = [
  { icon: 'location' as const, text: 'Rua Doutor Adélio Maciel, 110, Centro — Patos de Minas/MG' },
  { icon: 'call' as const, text: '(34) 3825-2216', url: 'tel:+553438252216' },
  { icon: 'logo-whatsapp' as const, text: '(34) 99875-2216', url: 'https://wa.me/5534998752216' },
  { icon: 'mail' as const, text: 'patoshoje@patoshoje.com.br', url: 'mailto:patoshoje@patoshoje.com.br' },
];

const SOCIALS = [
  { icon: 'logo-instagram' as const, url: 'https://instagram.com/patoshoje' },
  { icon: 'logo-facebook' as const, url: 'https://facebook.com/patoshoje' },
  { icon: 'logo-youtube' as const, url: 'https://youtube.com/@patoshoje' },
  { icon: 'logo-twitter' as const, url: 'https://x.com/patoshoje' },
];

export default function AboutScreen() {
  const { colors } = useTheme();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 24 }}>
      <View style={styles.logoWrap}>
        <Text style={[styles.logoPatos, { color: colors.primaryStrong }]}>PATOS</Text>
        <Text style={[styles.logoHoje, { color: colors.primary }]}>HOJE</Text>
      </View>

      <Text style={[styles.text, { color: colors.textSecondary }]}>
        O Patos Hoje é o portal de notícias de Patos de Minas e região do Alto Paranaíba. Jornalismo com
        credibilidade, velocidade e compromisso com a informação — agora também no seu celular, com
        notificações em tempo real das notícias que importam para você.
      </Text>

      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        {CONTACTS.map((c) => (
          <Pressable
            key={c.text}
            onPress={() => (c.url ? Linking.openURL(c.url).catch(() => undefined) : undefined)}
            accessibilityRole={c.url ? 'button' : 'text'}
            style={styles.contactRow}
          >
            <Ionicons name={c.icon} size={18} color={colors.primary} />
            <Text style={[styles.contactText, { color: colors.text }]}>{c.text}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.socials}>
        {SOCIALS.map((s) => (
          <Pressable
            key={s.icon}
            onPress={() => Linking.openURL(s.url).catch(() => undefined)}
            accessibilityRole="button"
            accessibilityLabel={`Abrir ${s.icon.replace('logo-', '')}`}
            style={[styles.socialButton, { backgroundColor: colors.surface }]}
          >
            <Ionicons name={s.icon} size={22} color={colors.primary} />
          </Pressable>
        ))}
      </View>

      <Text style={[styles.version, { color: colors.textMuted }]}>Aplicativo Patos Hoje · versão 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  logoWrap: { flexDirection: 'row', gap: 6, alignItems: 'baseline', justifyContent: 'center', marginBottom: 20 },
  logoPatos: { fontSize: 32, fontWeight: '900' },
  logoHoje: { fontSize: 32, fontWeight: '300' },
  text: { fontSize: typeScale.body, lineHeight: 24, textAlign: 'center', marginBottom: 24 },
  card: { borderRadius: 16, padding: 18, gap: 16, marginBottom: 24 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  contactText: { flex: 1, fontSize: typeScale.caption, lineHeight: 19 },
  socials: { flexDirection: 'row', gap: 14, justifyContent: 'center', marginBottom: 24 },
  socialButton: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  version: { textAlign: 'center', fontSize: typeScale.small },
});
