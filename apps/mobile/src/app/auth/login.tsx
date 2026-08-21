import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';
import { useAuth } from '../../store/auth';
import { PrimaryButton } from '../../components/ui/Basics';

export default function LoginScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const login = useAuth((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoWrap}>
          <Text style={[styles.logoPatos, { color: colors.primaryStrong }]}>PATOS</Text>
          <Text style={[styles.logoHoje, { color: colors.primary }]}>HOJE</Text>
        </View>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Entre para salvar notícias, comentar e personalizar sua experiência.
        </Text>

        <Text style={[styles.label, { color: colors.text }]}>E-mail</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="seuemail@exemplo.com"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
          accessibilityLabel="E-mail"
        />

        <Text style={[styles.label, { color: colors.text }]}>Senha</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Sua senha"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          autoComplete="password"
          style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
          accessibilityLabel="Senha"
        />

        {error ? <Text style={[styles.error, { color: colors.urgent }]}>{error}</Text> : null}

        <View style={{ height: 8 }} />
        <PrimaryButton label="Entrar" onPress={submit} loading={loading} disabled={!email || !password} />

        <Pressable onPress={() => router.replace('/auth/register')} accessibilityRole="button" style={styles.switchLink}>
          <Text style={{ color: colors.textSecondary }}>
            Ainda não tem conta? <Text style={{ color: colors.primary, fontWeight: '700' }}>Criar conta</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 8 },
  logoWrap: { flexDirection: 'row', gap: 6, alignItems: 'baseline', justifyContent: 'center', marginVertical: 16 },
  logoPatos: { fontSize: 30, fontWeight: '900' },
  logoHoje: { fontSize: 30, fontWeight: '300' },
  subtitle: { textAlign: 'center', fontSize: typeScale.caption, lineHeight: 20, marginBottom: 18 },
  label: { fontWeight: '700', fontSize: typeScale.caption, marginTop: 8 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 13, fontSize: typeScale.body },
  error: { fontSize: typeScale.caption, fontWeight: '600', marginTop: 6 },
  switchLink: { alignItems: 'center', paddingVertical: 18 },
});
