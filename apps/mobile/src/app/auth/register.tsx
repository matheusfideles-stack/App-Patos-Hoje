import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';
import { useAuth } from '../../store/auth';
import { PrimaryButton } from '../../components/ui/Basics';

export default function RegisterScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const register = useAuth((s) => s.register);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    if (password.length < 8) {
      setError('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar a conta.');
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
        <Text style={[styles.title, { color: colors.text }]}>Criar conta</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          É rápido e gratuito. Salve notícias, comente e receba alertas personalizados.
        </Text>

        <Text style={[styles.label, { color: colors.text }]}>Nome</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Seu nome"
          placeholderTextColor={colors.textMuted}
          autoComplete="name"
          style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
          accessibilityLabel="Nome"
        />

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
          placeholder="Mínimo de 8 caracteres"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          autoComplete="new-password"
          style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
          accessibilityLabel="Senha"
        />

        {error ? <Text style={[styles.error, { color: colors.urgent }]}>{error}</Text> : null}

        <View style={{ height: 8 }} />
        <PrimaryButton label="Criar conta" onPress={submit} loading={loading} disabled={!name || !email || !password} />

        <Pressable onPress={() => router.replace('/auth/login')} accessibilityRole="button" style={styles.switchLink}>
          <Text style={{ color: colors.textSecondary }}>
            Já tem conta? <Text style={{ color: colors.primary, fontWeight: '700' }}>Entrar</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 8 },
  title: { fontSize: 26, fontWeight: '900', textAlign: 'center', marginTop: 10 },
  subtitle: { textAlign: 'center', fontSize: typeScale.caption, lineHeight: 20, marginBottom: 18 },
  label: { fontWeight: '700', fontSize: typeScale.caption, marginTop: 8 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 13, fontSize: typeScale.body },
  error: { fontSize: typeScale.caption, fontWeight: '600', marginTop: 6 },
  switchLink: { alignItems: 'center', paddingVertical: 18 },
});
