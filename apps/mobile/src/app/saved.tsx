import React from 'react';
import { View } from 'react-native';
import { FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../theme/ThemeContext';
import { useSaved } from '../api/queries';
import { useAuth } from '../store/auth';
import { NewsCard } from '../components/NewsCard';
import { EmptyState, ErrorState, NewsCardSkeleton, PrimaryButton } from '../components/ui/Basics';

/** Página "Salvos" — matérias guardadas para ler depois. */
export default function SavedScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const saved = useSaved(!!user);

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: 24 }}>
        <EmptyState icon="🔖" title="Entre para ver suas notícias salvas" message="Crie uma conta gratuita para guardar matérias e ler quando quiser." />
        <PrimaryButton label="Entrar" onPress={() => router.push('/auth/login')} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {saved.isLoading ? (
        <View style={{ padding: 16 }}>
          <NewsCardSkeleton />
          <NewsCardSkeleton />
        </View>
      ) : saved.isError ? (
        <ErrorState onRetry={() => saved.refetch()} />
      ) : (saved.data?.items.length ?? 0) === 0 ? (
        <EmptyState icon="🔖" title="Nada salvo por enquanto" message="Toque no ícone de marcador em qualquer notícia para salvá-la aqui." />
      ) : (
        <FlatList
          data={saved.data!.items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => <NewsCard news={item} variant="medium" />}
          refreshing={saved.isRefetching}
          onRefresh={() => saved.refetch()}
        />
      )}
    </View>
  );
}
