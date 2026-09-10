import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "ecultivo_token";
const USER_KEY = "ecultivo_user";

// SecureStore no existe en web: se usa localStorage como respaldo.
const webStorage = Platform.OS === "web" ? globalThis.localStorage : null;

async function secureGet(key: string): Promise<string | null> {
  if (webStorage) return webStorage.getItem(key);
  return SecureStore.getItemAsync(key);
}

async function secureSet(key: string, value: string): Promise<void> {
  if (webStorage) {
    webStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function secureDelete(key: string): Promise<void> {
  if (webStorage) {
    webStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function setStoredToken(token: string): Promise<void> {
  await secureSet(TOKEN_KEY, token);
}

export async function getStoredToken(): Promise<string | null> {
  return secureGet(TOKEN_KEY);
}

export async function clearStoredToken(): Promise<void> {
  await secureDelete(TOKEN_KEY);
}

export async function setStoredUser(
  user: { id: string; nombre: string; email: string; dispositivoId: string | null } | null
): Promise<void> {
  if (!user) {
    await secureDelete(USER_KEY);
    return;
  }
  await secureSet(USER_KEY, JSON.stringify(user));
}

export async function getStoredUser(): Promise<{
  id: string;
  nombre: string;
  email: string;
  dispositivoId: string | null;
} | null> {
  const raw = await secureGet(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}