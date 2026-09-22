import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE } from '@/constants/api';
import { authHeaders } from './api';

const storageKey = 'ecultivo-push-token';
export const supportsPush = Platform.OS === 'android' && Device.isDevice && Constants.appOwnership !== 'expo';

async function syncToken(token: string, method: 'POST' | 'DELETE') {
  const response = await fetch(`${API_BASE}/notificaciones/push-token`, {
    method, headers: await authHeaders(method), body: JSON.stringify({ token }),
  });
  if (!response.ok) throw new Error('No se pudo registrar la configuración de notificaciones.');
}

let registration: Promise<void> | null = null;
let signingOut = false;

export function registerPush() {
  if (signingOut) return Promise.resolve();
  if (!registration) registration = performRegistration().finally(() => { registration = null; });
  return registration;
}

async function performRegistration() {
  if (!supportsPush) return;
  const projectId = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) { console.warn('Push Android pendiente: falta configurar el projectId de EAS.'); return; }
  const Notifications = await import('expo-notifications');
  await Notifications.setNotificationChannelAsync('cultivo', {
    name: 'Alertas del cultivo', importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250], lightColor: '#228B22', sound: 'default',
  });
  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && permission.canAskAgain) permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) { await removeToken(); return; }
  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
  const oldToken = await AsyncStorage.getItem(storageKey);
  if (oldToken && oldToken !== token) await syncToken(oldToken, 'DELETE');
  await syncToken(token, 'POST');
  await AsyncStorage.setItem(storageKey, token);
}

export async function unregisterPush() {
  signingOut = true;
  try {
    await registration?.catch(() => {});
    await removeToken();
  } finally { signingOut = false; }
}

async function removeToken() {
  const token = await AsyncStorage.getItem(storageKey);
  if (!token) return;
  await syncToken(token, 'DELETE');
  await AsyncStorage.removeItem(storageKey);
}
