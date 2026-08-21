import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';

interface MenuItem {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route?: Href;
  url?: string;
}

const SECTIONS: { title: string; items: MenuItem[] }[] = [
  {
    title: 'Conteúdo',
    items: [
      { label: 'Notícias', icon: 'newspaper', route: '/(tabs)/news' },
      { label: 'Categorias', icon: 'grid', route: '/(tabs)/categories' },
      { label: 'Vídeos e PH Play', icon: 'play-circle', route: '/(tabs)/videos' },
      { label: 'Resumo do dia', icon: 'sunny', route: '/daily-summary' },
      { label: 'Colunistas', icon: 'people', route: '/columnists' },
    ],
  },
  {
    title: 'Serviços',
    items: [
      { label: 'Empregos', icon: 'briefcase', route: '/jobs' },
      { label: 'Obituário', icon: 'flower', route: '/obituary' },
      { label: 'Publicações Legais', icon: 'document-text', route: '/legal' },
    ],
  },
  {
    title: 'Minha conta',
    items: [
      { label: 'Salvos', icon: 'bookmark', route: '/saved' },
      { label: 'Histórico', icon: 'time', route: '/history' },
      { label: 'Configurações de aparência', icon: 'contrast', route: '/settings/appearance' },
      { label: 'Preferências de notificação', icon: 'notifications', route: '/settings/notifications' },
    ],
  },
  {
    title: 'Institucional',
    items: [
      { label: 'Sobre o Patos Hoje', icon: 'information-circle', route: '/about' },
      { label: 'Site oficial', icon: 'globe', url: 'https://patoshoje.com.br' },
      { label: 'Fale conosco (WhatsApp)', icon: 'logo-whatsapp', url: 'https://wa.me/5534998752216' },
      { label: 'Instagram', icon: 'logo-instagram', url: 'https://instagram.com/patoshoje' },
      { label: 'Política de Privacidade', icon: 'shield-checkmark', url: 'https://patoshoje.com.br/politica-de-privacidade' },
      { label: 'Termos de Uso', icon: 'reader', url: 'https://patoshoje.com.br/termos-de-uso' },
    ],
  },
];

/** Menu completo do aplicativo. */
export default function MenuScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16 }}>
      {SECTIONS.map((section) => (
        <View key={section.title} style={{ marginBottom: 20 }}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>{section.title.toUpperCase()}</Text>
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            {section.items.map((item, i) => (
              <Pressable
                key={item.label}
                onPress={() => {
                  if (item.route) router.push(item.route);
                  else if (item.url) Linking.openURL(item.url).catch(() => undefined);
                }}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.row,
                  i < section.items.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                  { opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <Ionicons name={item.icon} size={20} color={colors.primary} />
                <Text style={[styles.rowLabel, { color: colors.text }]}>{item.label}</Text>
                <Ionicons name={item.url ? 'open-outline' : 'chevron-forward'} size={16} color={colors.textMuted} />
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: typeScale.small, fontWeight: '800', letterSpacing: 0.8, marginBottom: 8 },
  card: { borderRadius: 14, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  rowLabel: { flex: 1, fontSize: typeScale.body, fontWeight: '600' },
});
