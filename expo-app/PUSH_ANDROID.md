# Activar notificaciones Android

La integración está implementada, pero requiere configuración externa y una nueva compilación. Expo Go no admite push Android.

1. Ejecutar `database/migrations/20260922_push.sql` en PostgreSQL y desplegar el backend actualizado. Activar `PUSH_ENABLED=true` después de aplicar la migración.
2. Vincular la app al proyecto propio de Expo con `npx eas-cli init`. Esto añade `extra.eas.projectId` a la configuración. No usar un ID de ejemplo.
3. En Firebase, registrar la aplicación Android con el paquete `com.ecultivo.app`. Descargar `google-services.json`, colocarlo en `expo-app/` y añadir `"googleServicesFile": "./google-services.json"` dentro de `expo.android` en app.json.
4. Configurar credenciales FCM v1 con `npx eas-cli credentials -p android`. Subir la cuenta de servicio a EAS; no incluir su clave privada en la app ni en Git.
5. Ejecutar `npx eas-cli build:configure` y `npx eas-cli build -p android --profile preview` (configurar distribución interna/APK en ese perfil), o compilar con `npx expo run:android` usando el entorno Android local.
6. Instalar la compilación en Android físico, iniciar sesión y aceptar notificaciones. Generar una alerta real del dispositivo y probar con app abierta, en segundo plano y cerrada. Al tocarla debe abrir la planta. Probar también denegar permiso y cerrar sesión.

El token se renueva al abrir la app y se desvincula antes de cerrar sesión. Si no hay conexión, se pide reintentar el cierre para no dejar el teléfono suscrito a la cuenta. Los tokens sin actividad caducan en el servidor después de 30 días.

Se envía como máximo una alerta por planta/título cada 30 minutos. Se revisan recibos a los 15 minutos y se eliminan tokens DeviceNotRegistered. La comprobación de recibos usa un temporizador en memoria: un reinicio del backend pierde esa comprobación. No hay cola durable ni reintento de envíos fallidos; las alertas siguen guardadas en la app.

Si activas seguridad adicional del servicio push de Expo, configura `EXPO_ACCESS_TOKEN` solamente en el backend.

Documentación: https://docs.expo.dev/push-notifications/fcm-credentials/
