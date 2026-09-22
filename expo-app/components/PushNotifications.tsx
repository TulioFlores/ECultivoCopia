import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { registerPush, supportsPush } from '@/lib/push';

export default function PushNotifications() {
  const { user, hydrated } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!supportsPush || !hydrated || !user) return;
    let active = true;
    let cleanup = () => {};
    let syncing = false;
    const sync = async () => {
      if (syncing || !active) return;
      syncing = true;
      try { await registerPush(); }
      catch { console.warn('No se pudieron activar las notificaciones push. Se reintentará al volver a la app.'); }
      finally { syncing = false; }
    };
    void import('expo-notifications').then(Notifications => {
      if (!active) return;
      Notifications.setNotificationHandler({ handleNotification: async () => ({
        shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
      }) });
      const open = (response: import('expo-notifications').NotificationResponse | null) => {
        if (!active || !response) return;
        const id = response.notification.request.content.data?.dispositivoId;
        if (typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id)) {
          router.push({ pathname: '/planta/[dispositivoId]', params: { dispositivoId: id } });
        } else router.push('/(tabs)/notificaciones');
        void Notifications.clearLastNotificationResponseAsync();
      };
      const responseListener = Notifications.addNotificationResponseReceivedListener(open);
      const tokenListener = Notifications.addPushTokenListener(() => { void sync(); });
      cleanup = () => { responseListener.remove(); tokenListener.remove(); };
      void Notifications.getLastNotificationResponseAsync().then(open);
      void sync();
    });
    const appListener = AppState.addEventListener('change', state => { if (state === 'active') void sync(); });
    return () => { active = false; cleanup(); appListener.remove(); };
  }, [user, hydrated, router]);
  return null;
}
