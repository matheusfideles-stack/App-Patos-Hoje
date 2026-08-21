import React, { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';
import { useAuth } from '../store/auth';
import { useLocalData } from '../store/localData';
import { OfflineBanner } from '../components/OfflineBanner';
import { newsIdFromNotification } from '../notifications/push';
import { api } from '../api/client';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 60_000,
      gcTime: 24 * 60 * 60 * 1000,
    },
  },
});

const CACHE_KEY = '@patoshoje/queryCache';

/** Persistência simples do cache do React Query para leitura offline. */
function usePersistedQueryCache() {
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    AsyncStorage.getItem(CACHE_KEY)
      .then((raw) => {
        if (!raw) return;
        const entries = JSON.parse(raw) as { queryKey: unknown[]; data: unknown }[];
        for (const entry of entries) {
          queryClient.setQueryData(entry.queryKey, entry.data);
        }
      })
      .catch(() => undefined);

    const interval = setInterval(() => {
      const entries = queryClient
        .getQueryCache()
        .getAll()
        .filter((q) => q.state.data !== undefined)
        .slice(0, 60)
        .map((q) => ({ queryKey: q.queryKey, data: q.state.data }));
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify(entries)).catch(() => undefined);
    }, 30_000);
    return () => clearInterval(interval);
  }, []);
}

function AppShell() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const initialize = useAuth((s) => s.initialize);
  const hydrate = useLocalData((s) => s.hydrate);
  const [ready, setReady] = useState(false);

  usePersistedQueryCache();

  useEffect(() => {
    Promise.all([initialize(), hydrate()]).finally(() => setReady(true));
  }, [initialize, hydrate]);

  // Notificação tocada → abre diretamente a notícia (deep link).
  // Push é recurso nativo: no web esses métodos não existem.
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const newsId = newsIdFromNotification(response);
      const data = response.notification.request.content.data as { notificationId?: string } | undefined;
      if (data?.notificationId) {
        api(`/notifications/${data.notificationId}/opened`, { method: 'POST' }).catch(() => undefined);
      }
      if (newsId) {
        router.push({ pathname: '/news/[id]', params: { id: newsId } });
      }
    });
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) {
        const newsId = newsIdFromNotification(response);
        if (newsId) router.push({ pathname: '/news/[id]', params: { id: newsId } });
      }
    });
    return () => sub.remove();
  }, [router]);

  if (!ready) return null;

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <OfflineBanner />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
          headerBackButtonDisplayMode: 'minimal',
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="news/[id]" options={{ title: '' }} />
        <Stack.Screen name="category/[slug]" options={{ title: '' }} />
        <Stack.Screen name="search" options={{ title: 'Buscar' }} />
        <Stack.Screen name="notifications" options={{ title: 'Notificações' }} />
        <Stack.Screen name="saved" options={{ title: 'Salvos' }} />
        <Stack.Screen name="history" options={{ title: 'Histórico de leitura' }} />
        <Stack.Screen name="menu" options={{ title: 'Menu' }} />
        <Stack.Screen name="jobs" options={{ title: 'Empregos' }} />
        <Stack.Screen name="job/[id]" options={{ title: 'Vaga' }} />
        <Stack.Screen name="obituary" options={{ title: 'Obituário' }} />
        <Stack.Screen name="columnists" options={{ title: 'Colunistas' }} />
        <Stack.Screen name="columnist/[id]" options={{ title: 'Colunista' }} />
        <Stack.Screen name="legal" options={{ title: 'Publicações Legais' }} />
        <Stack.Screen name="event/[slug]" options={{ title: 'Evento' }} />
        <Stack.Screen name="daily-summary" options={{ title: 'Resumo do dia' }} />
        <Stack.Screen name="auth/login" options={{ title: 'Entrar', presentation: 'modal' }} />
        <Stack.Screen name="auth/register" options={{ title: 'Criar conta', presentation: 'modal' }} />
        <Stack.Screen name="settings/appearance" options={{ title: 'Aparência' }} />
        <Stack.Screen name="settings/notifications" options={{ title: 'Preferências de notificação' }} />
        <Stack.Screen name="settings/categories" options={{ title: 'Meus assuntos' }} />
        <Stack.Screen name="about" options={{ title: 'Sobre o Patos Hoje' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <AppShell />
        </QueryClientProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
