import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Pressable, ActivityIndicator } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';

/** Badge de destaque — "URGENTE", "AO VIVO", "PUBLICIDADE" etc. */
export function Badge({ label, variant = 'primary' }: { label: string; variant?: 'primary' | 'urgent' | 'muted' }) {
  const { colors } = useTheme();
  const bg = variant === 'urgent' ? colors.urgent : variant === 'muted' ? colors.adBadge : colors.primary;
  const fg = variant === 'urgent' ? colors.onUrgent : '#FFFFFF';
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: fg }]}>{label.toUpperCase()}</Text>
    </View>
  );
}

/** Chip de categoria com a cor da editoria. */
export function CategoryChip({
  label,
  color,
  selected,
  onPress,
}: {
  label: string;
  color?: string | null;
  selected?: boolean;
  onPress?: () => void;
}) {
  const { colors, isDark } = useTheme();
  const base = color ?? colors.primary;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? base : isDark ? colors.surfaceAlt : `${base}18`,
          borderColor: selected ? base : colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text style={[styles.chipText, { color: selected ? '#FFFFFF' : isDark ? colors.text : base }]}>{label}</Text>
    </Pressable>
  );
}

/** Cabeçalho de seção com ação opcional ("Ver tudo"). */
export function SectionHeader({ title, actionLabel, onAction }: { title: string; actionLabel?: string; onAction?: () => void }) {
  const { colors, fontScale } = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <View style={[styles.sectionAccent, { backgroundColor: colors.primary }]} />
      <Text style={[styles.sectionTitle, { color: colors.text, fontSize: typeScale.title * fontScale }]}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={8}>
          <Text style={[styles.sectionAction, { color: colors.primary }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Skeleton com animação de pulso. */
export function Skeleton({ width, height, radius = 8, style }: { width?: number | `${number}%`; height: number; radius?: number; style?: object }) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return (
    <Animated.View
      style={[{ width: width ?? '100%', height, borderRadius: radius, backgroundColor: colors.skeleton, opacity }, style]}
    />
  );
}

export function NewsCardSkeleton() {
  return (
    <View style={{ marginBottom: 16 }}>
      <Skeleton height={180} radius={14} />
      <View style={{ height: 10 }} />
      <Skeleton height={14} width="30%" />
      <View style={{ height: 8 }} />
      <Skeleton height={18} />
      <View style={{ height: 6 }} />
      <Skeleton height={18} width="70%" />
    </View>
  );
}

/** Estado vazio ilustrado com mensagem. */
export function EmptyState({ icon = '📰', title, message }: { icon?: string; title: string; message?: string }) {
  const { colors, fontScale } = useTheme();
  return (
    <View style={styles.stateContainer}>
      <Text style={styles.stateIcon}>{icon}</Text>
      <Text style={[styles.stateTitle, { color: colors.text, fontSize: typeScale.subtitle * fontScale }]}>{title}</Text>
      {message ? <Text style={[styles.stateMessage, { color: colors.textMuted }]}>{message}</Text> : null}
    </View>
  );
}

/** Estado de erro com botão "Tentar novamente". */
export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={styles.stateContainer}>
      <Text style={styles.stateIcon}>📡</Text>
      <Text style={[styles.stateTitle, { color: colors.text }]}>
        {message ?? 'Não foi possível carregar as notícias.'}
      </Text>
      {onRetry ? (
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          style={({ pressed }) => [styles.retryButton, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
        >
          <Text style={styles.retryText}>Tentar novamente</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function LoadingFooter({ visible }: { visible: boolean }) {
  const { colors } = useTheme();
  if (!visible) return null;
  return (
    <View style={{ paddingVertical: 20 }}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

/** Botão primário padronizado. */
export function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  loading,
  disabled,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'urgent';
  loading?: boolean;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  const bg = variant === 'primary' ? colors.primary : variant === 'urgent' ? colors.urgent : 'transparent';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderWidth: variant === 'outline' ? 1.5 : 0,
          borderColor: colors.primary,
          opacity: pressed || disabled ? 0.7 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? colors.primary : '#FFFFFF'} />
      ) : (
        <Text style={[styles.buttonText, { color: variant === 'outline' ? colors.primary : '#FFFFFF' }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 5 },
  badgeText: { fontSize: typeScale.small, fontWeight: '800', letterSpacing: 0.8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: typeScale.caption, fontWeight: '600' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, marginTop: 4 },
  sectionAccent: { width: 4, height: 20, borderRadius: 2 },
  sectionTitle: { fontWeight: '800', flex: 1 },
  sectionAction: { fontSize: typeScale.caption, fontWeight: '600' },
  stateContainer: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 32, gap: 8 },
  stateIcon: { fontSize: 42 },
  stateTitle: { fontWeight: '700', textAlign: 'center' },
  stateMessage: { fontSize: typeScale.caption, textAlign: 'center', lineHeight: 19 },
  retryButton: { marginTop: 12, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  retryText: { color: '#FFFFFF', fontWeight: '700' },
  button: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontWeight: '700', fontSize: typeScale.body },
});
