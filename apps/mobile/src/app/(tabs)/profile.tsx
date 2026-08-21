import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';
import { useAuth } from '../../store/auth';
import { PrimaryButton } from '../../components/ui/Basics';

interface MenuRow {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  route?: Href;
  requiresAuth?: boolean;
}

const ROWS: MenuRow[] = [
  { icon: 'bookmark', label: 'Notícias salvas', route: '/saved', requiresAuth: true },
  { icon: 'time', label: 'Histórico de leitura', route: '/history', requiresAuth: true },
  { icon: 'pricetags', label: 'Meus assuntos', route: '/settings/categories' },
  { icon: 'notifications', label: 'Preferências de notificação', route: '/settings/notifications' },
  { icon: 'contrast', label: 'Aparência e leitura', route: '/settings/appearance' },
  { icon: 'menu', label: 'Menu completo', route: '/menu' },
  { icon: 'information-circle', label: 'Sobre o Patos Hoje', route: '/about' },
];

export default function ProfileScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);

  const confirmLogout = () => {
    Alert.alert('Sair da conta', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={[styles.bigAvatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.bigAvatarText}>{user ? user.name.charAt(0).toUpperCase() : '?'}</Text>
          </View>
          {user ? (
            <>
              <Text style={[styles.name, { color: colors.text }]}>{user.name}</Text>
              <Text style={[styles.email, { color: colors.textMuted }]}>{user.email}</Text>
            </>
          ) : (
            <>
              <Text style={[styles.name, { color: colors.text }]}>Bem-vindo(a)!</Text>
              <Text style={[styles.email, { color: colors.textMuted }]}>
                Entre para salvar notícias, personalizar seu feed e sincronizar suas preferências.
              </Text>
              <View style={{ height: 12 }} />
              <PrimaryButton label="Entrar" onPress={() => router.push('/auth/login')} />
              <View style={{ height: 8 }} />
              <PrimaryButton label="Criar conta" variant="outline" onPress={() => router.push('/auth/register')} />
            </>
          )}
        </View>

        <View style={[styles.menuCard, { backgroundColor: colors.surface }]}>
          {ROWS.map((row, i) => (
            <Pressable
              key={row.label}
              accessibilityRole="button"
              onPress={() => {
                if (row.requiresAuth && !user) {
                  router.push('/auth/login');
                  return;
                }
                if (row.route) router.push(row.route);
              }}
              style={({ pressed }) => [
                styles.row,
                i < ROWS.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
                { opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Ionicons name={row.icon} size={20} color={colors.primary} />
              <Text style={[styles.rowLabel, { color: colors.text }]}>{row.label}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>

        {user ? (
          <Pressable onPress={confirmLogout} accessibilityRole="button" style={styles.logout}>
            <Text style={{ color: colors.urgent, fontWeight: '700' }}>Sair da conta</Text>
          </Pressable>
        ) : null}
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 16 },
  bigAvatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  bigAvatarText: { color: '#FFFFFF', fontWeight: '800', fontSize: 26 },
  name: { fontSize: typeScale.title, fontWeight: '800' },
  email: { fontSize: typeScale.caption, marginTop: 4, textAlign: 'center', lineHeight: 19 },
  menuCard: { borderRadius: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 15 },
  rowLabel: { flex: 1, fontSize: typeScale.body, fontWeight: '600' },
  logout: { alignItems: 'center', paddingVertical: 18 },
});
