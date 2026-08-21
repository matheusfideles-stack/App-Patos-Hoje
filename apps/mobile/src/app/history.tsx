import React from 'react';
import { View, FlatList, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '../theme/ThemeContext';
import { useHistory } from '../api/queries';
import { useAuth } from '../store/auth';
import { api } from '../api/client';
import { NewsCard } from '../components/NewsCard';
import { EmptyState, ErrorState, NewsCardSkeleton, PrimaryButton } from '../components/ui/Basics';

/** Histórico de leitura, com opção de limpar. */
export default function HistoryScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuth((s) => s.user);
  const history = useHistory(!!user);

  const clear = () => {
    Alert.alert('Limpar histórico', 'Deseja remover todo o histórico de leitura?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Limpar',
        style: 'destructive',
        onPress: async () => {
          await api('/user/history', { method: 'DELETE' }).catch(() => undefined);
          queryClient.invalidateQueries({ queryKey: ['history'] });
        },
      },
    ]);
  };

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: 24 }}>
        <EmptyState icon="🕐" title="Entre para ver seu histórico" message="Acompanhe as notícias que você já leu e continue de onde parou." />
        <PrimaryButton label="Entrar" onPress={() => router.push('/auth/login')} />
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () =>
            (history.data?.items.length ?? 0) > 0 ? (
              <Pressable onPress={clear} hitSlop={8} accessibilityRole="button">
                <Text style={{ color: colors.urgent, fontWeight: '700' }}>Limpar</Text>
              </Pressable>
            ) : null,
        }}
      />
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {history.isLoading ? (
          <View style={{ padding: 16 }}>
            <NewsCardSkeleton />
            <NewsCardSkeleton />
          </View>
        ) : history.isError ? (
          <ErrorState onRetry={() => history.refetch()} />
        ) : (history.data?.items.length ?? 0) === 0 ? (
          <EmptyState icon="🕐" title="Histórico vazio" message="As notícias que você abrir aparecem aqui." />
        ) : (
          <FlatList
            data={history.data!.items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16 }}
            renderItem={({ item }) => <NewsCard news={item} variant="compact" />}
            refreshing={history.isRefetching}
            onRefresh={() => history.refetch()}
          />
        )}
      </View>
    </>
  );
}
