import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, useWindowDimensions, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';
import { useLocalData } from '../store/localData';
import { useCategories } from '../api/queries';
import { registerDeviceForPush } from '../notifications/push';
import { PrimaryButton, CategoryChip } from '../components/ui/Basics';

interface Slide {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  kind?: 'notifications' | 'categories';
}

const SLIDES: Slide[] = [
  { icon: 'newspaper', title: 'Notícias de Patos de Minas na palma da sua mão.' },
  { icon: 'flash', title: 'Receba alertas das notícias mais importantes.', kind: 'notifications' },
  { icon: 'pricetags', title: 'Escolha os assuntos que você quer acompanhar.', kind: 'categories' },
  { icon: 'bookmark', title: 'Salve matérias para ler depois.' },
  { icon: 'checkmark-circle', title: 'Fique sempre informado.' },
];

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const listRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);
  const { setOnboardingDone, setLocalCategories, localCategories } = useLocalData();
  const categories = useCategories();

  const finish = () => {
    setOnboardingDone();
    router.replace('/(tabs)');
  };

  const next = () => {
    if (index < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    } else {
      finish();
    }
  };

  const toggleCategory = (slug: string) => {
    setLocalCategories(
      localCategories.includes(slug) ? localCategories.filter((s) => s !== slug) : [...localCategories, slug]
    );
  };

  const askNotifications = async () => {
    await registerDeviceForPush();
    next();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.skipRow}>
        <Pressable onPress={finish} accessibilityRole="button" hitSlop={8}>
          <Text style={{ color: colors.textMuted, fontWeight: '600' }}>Pular</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.title}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={[styles.iconCircle, { backgroundColor: `${colors.primary}1A` }]}>
              <Ionicons name={item.icon} size={54} color={colors.primary} />
            </View>
            <Text style={[styles.slideTitle, { color: colors.text }]}>{item.title}</Text>

            {item.kind === 'notifications' ? (
              <View style={styles.slideExtra}>
                <Text style={[styles.slideText, { color: colors.textSecondary }]}>
                  Não perca as principais notícias de Patos de Minas. Ative as notificações para receber alertas quando
                  uma notícia importante for publicada.
                </Text>
                <PrimaryButton label="Ativar notificações" onPress={askNotifications} />
                <Pressable onPress={next} accessibilityRole="button" style={{ paddingVertical: 12, alignItems: 'center' }}>
                  <Text style={{ color: colors.textMuted, fontWeight: '600' }}>Agora não</Text>
                </Pressable>
              </View>
            ) : null}

            {item.kind === 'categories' ? (
              <View style={[styles.slideExtra, styles.chipsWrap]}>
                {(categories.data?.items ?? []).slice(0, 12).map((c) => (
                  <CategoryChip
                    key={c.id}
                    label={c.name}
                    color={c.color}
                    selected={localCategories.includes(c.slug)}
                    onPress={() => toggleCategory(c.slug)}
                  />
                ))}
              </View>
            ) : null}
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, { backgroundColor: i === index ? colors.primary : colors.border, width: i === index ? 22 : 8 }]}
            />
          ))}
        </View>
        <PrimaryButton label={index === SLIDES.length - 1 ? 'Começar a usar' : 'Continuar'} onPress={next} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  skipRow: { alignItems: 'flex-end', padding: 16 },
  slide: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 24 },
  iconCircle: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center' },
  slideTitle: { fontSize: 24, fontWeight: '800', textAlign: 'center', lineHeight: 32 },
  slideText: { fontSize: typeScale.caption, textAlign: 'center', lineHeight: 20, marginBottom: 12 },
  slideExtra: { alignSelf: 'stretch', gap: 4 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  footer: { padding: 24, gap: 20 },
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center' },
  dot: { height: 8, borderRadius: 4 },
});
