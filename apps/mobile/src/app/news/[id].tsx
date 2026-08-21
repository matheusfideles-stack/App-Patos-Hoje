import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '../../theme/ThemeContext';
import { typeScale } from '../../theme/typography';
import { useNewsDetail, useComments } from '../../api/queries';
import { useAuth } from '../../store/auth';
import { useLocalData } from '../../store/localData';
import { api } from '../../api/client';
import { shareNews } from '../../utils/share';
import { fullDate, timeAgo } from '../../utils/format';
import { HtmlContent } from '../../components/HtmlContent';
import { NewsCard } from '../../components/NewsCard';
import { AdBanner } from '../../components/AdBanner';
import { Badge, SectionHeader, Skeleton, ErrorState, PrimaryButton } from '../../components/ui/Basics';

const SITE_URL = process.env.EXPO_PUBLIC_SITE_URL ?? 'https://patoshoje.com.br';

export default function NewsDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, fontScale, setFontScale, isDark, setPreference } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuth((s) => s.user);
  const { savedIds, toggleSavedId } = useLocalData();

  const news = useNewsDetail(id);
  const comments = useComments(id);
  const [commentText, setCommentText] = useState('');
  const [sending, setSending] = useState(false);
  const progressReported = useRef(0);

  const saved = savedIds.includes(id ?? '');

  const toggleSave = useCallback(async () => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (!id) return;
    toggleSavedId(id, !saved);
    try {
      await api(`/news/${id}/save`, { method: saved ? 'DELETE' : 'POST' });
      queryClient.invalidateQueries({ queryKey: ['saved'] });
    } catch {
      toggleSavedId(id, saved); // desfaz em caso de erro
    }
  }, [user, id, saved, toggleSavedId, router, queryClient]);

  const copyLink = useCallback(async () => {
    if (!news.data) return;
    await Clipboard.setStringAsync(`${SITE_URL}/noticia/${news.data.slug}`);
    Alert.alert('Link copiado', 'O link da notícia foi copiado para a área de transferência.');
  }, [news.data]);

  // progresso de leitura ("continuar de onde parou")
  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!user || !id) return;
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      const total = contentSize.height - layoutMeasurement.height;
      if (total <= 0) return;
      const progress = Math.min(1, Math.max(0, contentOffset.y / total));
      if (progress - progressReported.current >= 0.2 || (progress >= 0.98 && progressReported.current < 0.98)) {
        progressReported.current = progress;
        api(`/news/${id}/progress`, { method: 'POST', body: { progress: Math.round(progress * 100) / 100 } }).catch(
          () => undefined
        );
      }
    },
    [user, id]
  );

  const submitComment = useCallback(async () => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (!id || commentText.trim().length < 2) return;
    setSending(true);
    try {
      const result = await api<{ moderation: boolean }>(`/news/${id}/comments`, {
        method: 'POST',
        body: { content: commentText.trim() },
      });
      setCommentText('');
      comments.refetch();
      if (result.moderation) {
        Alert.alert('Comentário enviado', 'Seu comentário passará por moderação antes de ser publicado.');
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível enviar o comentário. Tente novamente.');
    } finally {
      setSending(false);
    }
  }, [user, id, commentText, comments, router]);

  if (news.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: 16, gap: 12 }}>
        <Skeleton height={26} width="40%" />
        <Skeleton height={30} />
        <Skeleton height={30} width="80%" />
        <Skeleton height={220} radius={14} />
        <Skeleton height={16} />
        <Skeleton height={16} />
        <Skeleton height={16} width="60%" />
      </View>
    );
  }

  if (news.isError || !news.data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}>
        <ErrorState
          message={news.error?.message ?? 'Notícia indisponível ou removida.'}
          onRetry={() => news.refetch()}
        />
      </View>
    );
  }

  const article = news.data;

  return (
    <>
      <Stack.Screen
        options={{
          title: article.category.name,
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 18 }}>
              <Pressable onPress={() => setFontScale(fontScale >= 1.5 ? 0.9 : fontScale + 0.15)} hitSlop={8} accessibilityLabel="Ajustar tamanho da fonte">
                <Ionicons name="text" size={21} color={colors.text} />
              </Pressable>
              <Pressable onPress={() => setPreference(isDark ? 'light' : 'dark')} hitSlop={8} accessibilityLabel="Alternar modo escuro">
                <Ionicons name={isDark ? 'sunny' : 'moon'} size={21} color={colors.text} />
              </Pressable>
              <Pressable onPress={() => shareNews(article)} hitSlop={8} accessibilityLabel="Compartilhar notícia">
                <Ionicons name="share-social" size={21} color={colors.text} />
              </Pressable>
              <Pressable onPress={toggleSave} hitSlop={8} accessibilityLabel={saved ? 'Remover dos salvos' : 'Salvar notícia'}>
                <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={21} color={saved ? colors.primary : colors.text} />
              </Pressable>
            </View>
          ),
        }}
      />
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{ paddingBottom: 40 }}
        onScroll={onScroll}
        scrollEventThrottle={400}
      >
        <View style={{ padding: 16 }}>
          <View style={styles.badges}>
            {article.breaking ? <Badge label="Última hora" variant="urgent" /> : null}
            <Text style={[styles.categoryLabel, { color: article.category.color ?? colors.primary }]}>
              {article.category.name.toUpperCase()}
            </Text>
          </View>

          <Text style={[styles.title, { color: colors.text, fontSize: typeScale.hero * fontScale }]}>{article.title}</Text>
          {article.subtitle ? (
            <Text style={[styles.subtitle, { color: colors.textSecondary, fontSize: typeScale.subtitle * fontScale }]}>
              {article.subtitle}
            </Text>
          ) : null}

          <View style={styles.metaRow}>
            {article.author ? (
              <Text style={[styles.metaText, { color: colors.textMuted }]}>Por {article.author.name}</Text>
            ) : null}
            <Text style={[styles.metaText, { color: colors.textMuted }]}>{fullDate(article.publishedAt)}</Text>
          </View>
        </View>

        {article.imageUrl ? (
          <View>
            <Image
              source={article.imageUrl}
              style={styles.mainImage}
              contentFit="cover"
              transition={250}
              accessibilityLabel={article.imageCaption ?? `Imagem da notícia: ${article.title}`}
            />
            {article.imageCaption ? (
              <Text style={[styles.caption, { color: colors.textMuted }]}>{article.imageCaption}</Text>
            ) : null}
          </View>
        ) : null}

        <View style={{ padding: 16 }}>
          <HtmlContent html={article.content} />

          {article.galleryImages.length > 0 ? (
            <View style={{ gap: 10, marginTop: 8 }}>
              {article.galleryImages.map((img) => (
                <View key={img.id}>
                  <Image source={img.url} style={styles.galleryImage} contentFit="cover" accessibilityLabel={img.caption ?? 'Imagem da galeria'} />
                  {img.caption ? <Text style={[styles.caption, { color: colors.textMuted, paddingHorizontal: 0 }]}>{img.caption}</Text> : null}
                </View>
              ))}
            </View>
          ) : null}

          {article.tags.length > 0 ? (
            <View style={styles.tagsRow}>
              {article.tags.map((tag) => (
                <View key={tag.id} style={[styles.tag, { backgroundColor: colors.surfaceAlt }]}>
                  <Text style={[styles.tagText, { color: colors.textSecondary }]}>#{tag.name}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.actionRow}>
            <PrimaryButton label={saved ? 'Salvo ✓' : 'Salvar'} variant="outline" onPress={toggleSave} />
            <PrimaryButton label="Compartilhar" onPress={() => shareNews(article)} />
          </View>
          <Pressable onPress={copyLink} accessibilityRole="button" style={styles.copyLink}>
            <Ionicons name="link" size={15} color={colors.primary} />
            <Text style={{ color: colors.primary, fontWeight: '600', fontSize: typeScale.caption }}>Copiar link da matéria</Text>
          </Pressable>

          <AdBanner placement="ARTICLE" />

          {/* Comentários */}
          <SectionHeader title={`Comentários (${article._count?.comments ?? 0})`} />
          <View style={[styles.commentBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TextInput
              value={commentText}
              onChangeText={setCommentText}
              placeholder={user ? 'Escreva um comentário...' : 'Entre para comentar'}
              placeholderTextColor={colors.textMuted}
              multiline
              maxLength={1000}
              editable={!!user}
              style={[styles.commentInput, { color: colors.text }]}
              accessibilityLabel="Campo de comentário"
            />
            <Pressable
              onPress={user ? submitComment : () => router.push('/auth/login')}
              disabled={sending}
              accessibilityRole="button"
              style={[styles.commentSend, { backgroundColor: colors.primary, opacity: sending ? 0.6 : 1 }]}
            >
              <Ionicons name="send" size={16} color="#FFFFFF" />
            </Pressable>
          </View>

          {(comments.data?.items ?? []).map((c) => (
            <View key={c.id} style={[styles.comment, { borderBottomColor: colors.border }]}>
              <View style={styles.commentHeader}>
                <View style={[styles.commentAvatar, { backgroundColor: colors.primary }]}>
                  <Text style={styles.commentAvatarText}>{c.user.name.charAt(0).toUpperCase()}</Text>
                </View>
                <Text style={[styles.commentAuthor, { color: colors.text }]}>{c.user.name}</Text>
                <Text style={[styles.metaText, { color: colors.textMuted }]}>{timeAgo(c.createdAt)}</Text>
              </View>
              <Text style={[styles.commentContent, { color: colors.textSecondary, fontSize: typeScale.caption * fontScale }]}>
                {c.content}
              </Text>
              {(c.replies ?? []).map((r) => (
                <View key={r.id} style={[styles.reply, { borderLeftColor: colors.border }]}>
                  <Text style={[styles.commentAuthor, { color: colors.text }]}>{r.user.name}</Text>
                  <Text style={[styles.commentContent, { color: colors.textSecondary, fontSize: typeScale.caption * fontScale }]}>
                    {r.content}
                  </Text>
                </View>
              ))}
            </View>
          ))}

          {/* Relacionadas */}
          {article.related.length > 0 ? (
            <>
              <View style={{ height: 20 }} />
              <SectionHeader title="Você também pode gostar" />
              {article.related.map((n) => (
                <NewsCard key={n.id} news={n} variant="compact" />
              ))}
            </>
          ) : null}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  categoryLabel: { fontSize: typeScale.caption, fontWeight: '800', letterSpacing: 0.8 },
  title: { fontWeight: '800', lineHeight: 34, marginBottom: 8 },
  subtitle: { lineHeight: 24, marginBottom: 12 },
  metaRow: { gap: 2 },
  metaText: { fontSize: typeScale.small },
  mainImage: { width: '100%', height: 230 },
  caption: { fontSize: typeScale.small, paddingHorizontal: 16, paddingTop: 6, fontStyle: 'italic' },
  galleryImage: { width: '100%', height: 200, borderRadius: 12 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  tag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14 },
  tagText: { fontSize: typeScale.small, fontWeight: '600' },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 20, justifyContent: 'space-between' },
  copyLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 14 },
  commentBox: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderWidth: 1,
    borderRadius: 14,
    padding: 8,
    gap: 8,
    marginBottom: 16,
  },
  commentInput: { flex: 1, minHeight: 40, maxHeight: 120, paddingHorizontal: 8, fontSize: typeScale.caption },
  commentSend: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  comment: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  commentHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  commentAvatar: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  commentAvatarText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  commentAuthor: { fontWeight: '700', fontSize: typeScale.caption },
  commentContent: { lineHeight: 20 },
  reply: { marginTop: 8, marginLeft: 16, paddingLeft: 10, borderLeftWidth: 2 },
});
