import React from 'react';
import { View, Text, StyleSheet, Pressable, Linking } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';
import { timeAgo, formatDuration, formatViews } from '../utils/format';
import { api } from '../api/client';
import type { Video } from '../types/models';

/** Card de vídeo com thumbnail e botão play. Abre o player nativo/YouTube. */
export function VideoCard({ video, size = 'large' }: { video: Video; size?: 'large' | 'small' }) {
  const { colors, fontScale } = useTheme();

  const open = () => {
    api(`/videos/${video.id}/view`, { method: 'POST' }).catch(() => undefined);
    Linking.openURL(video.url).catch(() => undefined);
  };

  if (size === 'small') {
    return (
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`Assistir: ${video.title}`}
        style={({ pressed }) => [styles.smallCard, { opacity: pressed ? 0.85 : 1 }]}
      >
        <View style={styles.smallThumbWrap}>
          <Image source={video.thumbnailUrl} style={styles.smallThumb} contentFit="cover" transition={200} />
          <View style={styles.playBadgeSmall}>
            <Text style={styles.playIconSmall}>▶</Text>
          </View>
        </View>
        <Text style={[styles.smallTitle, { color: colors.text, fontSize: typeScale.caption * fontScale }]} numberOfLines={2}>
          {video.title}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel={`Assistir: ${video.title}`}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.surface, opacity: pressed ? 0.92 : 1 }]}
    >
      <View>
        <Image source={video.thumbnailUrl} style={styles.thumb} contentFit="cover" transition={200} />
        <View style={styles.playBadge}>
          <Text style={styles.playIcon}>▶</Text>
        </View>
        {video.durationSec ? (
          <View style={styles.duration}>
            <Text style={styles.durationText}>{formatDuration(video.durationSec)}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.body}>
        {video.program ? <Text style={[styles.program, { color: colors.primary }]}>{video.program.toUpperCase()}</Text> : null}
        <Text style={[styles.title, { color: colors.text, fontSize: typeScale.body * fontScale }]} numberOfLines={2}>
          {video.title}
        </Text>
        <Text style={[styles.meta, { color: colors.textMuted }]}>
          {formatViews(video.views)} visualizações · {timeAgo(video.publishedAt)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, overflow: 'hidden', marginBottom: 14 },
  thumb: { width: '100%', height: 190 },
  playBadge: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -24,
    marginTop: -24,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 65, 112, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: { color: '#FFFFFF', fontSize: 18, marginLeft: 3 },
  duration: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: { color: '#FFFFFF', fontSize: typeScale.small, fontWeight: '600' },
  body: { padding: 12, gap: 4 },
  program: { fontSize: typeScale.small, fontWeight: '800', letterSpacing: 0.6 },
  title: { fontWeight: '700', lineHeight: 21 },
  meta: { fontSize: typeScale.small },
  smallCard: { width: 150, gap: 6 },
  smallThumbWrap: { borderRadius: 10, overflow: 'hidden' },
  smallThumb: { width: 150, height: 210 },
  playBadgeSmall: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -16,
    marginTop: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 65, 112, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIconSmall: { color: '#FFFFFF', fontSize: 12, marginLeft: 2 },
  smallTitle: { fontWeight: '600', lineHeight: 17 },
});
