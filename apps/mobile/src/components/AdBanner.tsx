import React from 'react';
import { View, Text, StyleSheet, Pressable, Linking } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';
import { useAds } from '../api/queries';
import { api } from '../api/client';

/**
 * Banner publicitário claramente identificado, conforme exigido:
 * publicidade nunca se confunde com conteúdo jornalístico.
 */
export function AdBanner({ placement }: { placement: 'HOME' | 'FEED' | 'ARTICLE' | 'CATEGORY' }) {
  const { colors } = useTheme();
  const { data } = useAds(placement);
  const ad = data?.items[0];
  if (!ad) return null;

  const open = () => {
    api(`/ads/${ad.id}/click`, { method: 'POST' }).catch(() => undefined);
    if (ad.linkUrl) Linking.openURL(ad.linkUrl).catch(() => undefined);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.adBadge }]}>PUBLICIDADE</Text>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`Publicidade: ${ad.title}`}
        style={({ pressed }) => [styles.banner, { borderColor: colors.border, opacity: pressed ? 0.9 : 1 }]}
      >
        <Image source={ad.imageUrl} style={styles.image} contentFit="cover" transition={200} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginVertical: 12, gap: 4 },
  label: { fontSize: typeScale.small, fontWeight: '700', letterSpacing: 1, textAlign: 'center' },
  banner: { borderRadius: 10, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth },
  image: { width: '100%', height: 90 },
});
