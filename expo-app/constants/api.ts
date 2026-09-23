// Sin configuración local explícita, conectar con el backend público por HTTPS.

function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv?.trim()) return fromEnv.trim().replace(/\/+$/, "");
  return "https://api.ecultivo.xyz";
}

export const API_URL = resolveApiUrl();
export const API_BASE = `${API_URL}/api`;
