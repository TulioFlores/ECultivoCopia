# ECultivo · App Móvil (Expo / React Native)

App Android/iOS de **ECultivo**, plataforma IoT para monitoreo agronómico. Replica las funciones de la aplicación web: autenticación (login + MFA con TOTP), monitoreo en tiempo real vía Socket.io, detalle de planta con sensores y control de riego, análisis con gráficas históricas, notificaciones, perfil (MFA, contraseña, intervalo del ESP32), vinculación del ESP32 por Bluetooth Low Energy (BLE) y chatbot agronómico "EBee".

## Stack

- **Expo SDK 54** + **expo-router** (file-based routing) + **React 19** / **React Native 0.81**
- **NativeWind 4** (Tailwind CSS para RN)
- **react-native-gifted-charts** (gráficas de sensores)
- **Socket.io-client** (tiempo real: mediciones, estado y notificaciones)
- **react-native-ble-plx** (BLE con ESP32), **expo-secure-store** (JWT), **expo-image-picker** (fotos), **react-native-qrcode-svg** (QR de MFA)

## Requisitos

- Node 20+ y npm
- Para **BLE** (vincular planta / cambiar Wi-Fi) se necesita una **build de desarrollo** (no Expo Go):

  ```bash
  npx expo run:android
  ```

  Todas las demás funciones funcionan en Expo Go. Si BLE no está disponible, la app lo detecta y muestra un aviso.

## Configuración

La URL del backend se toma de `EXPO_PUBLIC_API_URL`. Por defecto usa `https://api.ecultivo.xyz`; los perfiles preview y production de EAS también configuran esa dirección explícitamente.

Solo para desarrollo local, crea un archivo `.env` en la raíz de expo-app con la dirección de tu servidor (HTTP puede requerir una compilación de desarrollo que lo permita):

```
EXPO_PUBLIC_API_URL=http://192.168.1.50:3000
```

## Puesta en marcha

```bash
npm install
npx expo start        # o npx expo run:android para build de desarrollo
```

Verificación de calidad:

```bash
npx tsc --noEmit       # tipado
npm run lint           # ESLint
npx expo export --platform android
```

## Backend

La app consume la API REST de `backend/` y registra cambios aditivos ya aplicados:

- `POST /api/auth/login` devuelve `token` (JWT) en el cuerpo; si el usuario tiene MFA activo responde `mfaRequired: true`.
- El middleware de auth acepta tanto cookies como el header `Authorization: Bearer <token>` (`extractToken`).
- El middleware de CSRF no valida peticiones con header `Authorization` (método móvil).

La sesión móvil persiste el JWT en **SecureStore** (el cookie store nativo de Android en React Native solo es en memoria) y envía `Authorization: Bearer` + `X-CSRF-Token`. El socket NO usa JWT (mismo comportamiento que la web): cada cliente entra a su sala con `join-device`.

## Estructura

```
app/
  _layout.tsx                 AuthProvider + NotificationsProvider (SplashScreen)
  index.tsx                   Gate de autenticación
  login.tsx / signup.tsx      Login (con paso MFA) y registro
  forgot-password.tsx         reset-password.tsx
  privacy.tsx / terms.tsx
  (tabs)/                     Inicio (Mis Plantas), Notificaciones, Perfil
  planta/[dispositivoId]/     Detalle de planta y Analítica
  agregar-planta.tsx          Onboarding de 5 pasos con BLE
components/
  brand/                      Logo y abeja (SVG → RN)
  ui/                         Button, Input, PasswordField, Alert, Modal, Spinner, EmptyState, Screen
  planta/                     PlantCard, SensorsGrid, IrrigationPanel, StatusBanner, ChangeWifiModal
  charts/                     SensorChartCard (gifted-charts)
  chatbot/                    ChatbotLauncher (EBee flotante → POST /api/ai/chat)
  notifications/  profile/
lib/
  api.ts                      Cliente REST (Bearer + CSRF)
  auth.tsx / auth-token.ts    Contexto de sesión + persistencia SecureStore
  socket.ts                   Cliente Socket.io
  sensores.ts                 Catálogo de 13 sensores
  ble.ts                      BLE con UUIDs del ESP32 de ECultivo
  notifications.tsx           Proveedor de notificaciones en tiempo real
```

## Vinculación BLE del ESP32

1. Escanea dispositivos cuyo nombre empiece con `ECultivo`.
2. Conecta y lee `MAC` y la lista de redes Wi-Fi (características BLE del servicio `4fafc201-...`).
3. Escribe SSID/contraseña en la característica de configuración.
4. Registra la planta en el backend (`POST /api/dispositivos` con `FormData: alias, especie_nombre, nombre_cientifico, mac_address, photo?`); el ESP32 se reconectará a Wi-Fi y publicará en MQTT (`cultivo/config/<MAC>`).
