// URL del backend: usa EXPO_PUBLIC_API_URL (ej. http://192.168.1.100:3000 para dispositivo físico,
// http://10.0.2.2:3000 para emulador Android). Sin variable, se asume emulador Android.
import { Platform } from "react-native";

function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");

  if (Platform.OS === "android") {
    // 10.0.2.2 = localhost del host desde el emulador de Android
    return "http://10.0.2.2:3000";
  }
  return "http://localhost:3000";
}

export const API_URL = resolveApiUrl();
export const API_BASE = `${API_URL}/api`;
