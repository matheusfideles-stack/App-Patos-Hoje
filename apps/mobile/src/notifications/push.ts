import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { api } from '../api/client';

/**
 * Notificações push com Expo Notifications.
 * O token do dispositivo é registrado na API e o painel administrativo
 * dispara os envios (normal, importante, breaking, personalizada).
 */

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  // Push é recurso nativo — no web não há registro de token Expo.
  if (Platform.OS === 'web') return false;
  if (!Device.isDevice) return false;
  const settings = await Notifications.getPermissionsAsync();
  let status = settings.status;
  if (status !== 'granted') {
    const request = await Notifications.requestPermissionsAsync();
    status = request.status;
  }
  return status === 'granted';
}

export async function registerDeviceForPush(): Promise<string | null> {
  try {
    const granted = await requestNotificationPermission();
    if (!granted) return null;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Notícias',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2973A2',
      });
      await Notifications.setNotificationChannelAsync('breaking', {
        name: 'Notícias urgentes',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 400, 200, 400],
        lightColor: '#C62828',
      });
    }

    const tokenData = await Notifications.getExpoPushTokenAsync();
    const token = tokenData.data;
    await api('/notifications/register-device', {
      method: 'POST',
      body: { token, platform: Platform.OS === 'ios' ? 'ios' : 'android' },
    });
    return token;
  } catch (err) {
    console.warn('Falha ao registrar push:', err);
    return null;
  }
}

/** Extrai o id da notícia dos dados da notificação recebida. */
export function newsIdFromNotification(response: Notifications.NotificationResponse): string | null {
  const data = response.notification.request.content.data as { newsId?: string } | undefined;
  return data?.newsId ?? null;
}
