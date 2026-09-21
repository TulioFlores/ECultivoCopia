import { API_BASE } from "@/constants/api";
import { getStoredToken } from "./auth-token";
import type {
  AuthUser,
  PlantData,
  SensorLectura,
  SensoresGraficas,
  PrediccionPunto,
  BackendNotification,
  NotificacionesResponse,
  PerfilUsuario,
  Especie,
} from "./types";

let csrfToken: string | null = null;

async function fetchCsrf(): Promise<string> {
  if (csrfToken) return csrfToken;
  const res = await fetch(`${API_BASE}/csrf-token`, { credentials: "include" });
  const data = await res.json();
  csrfToken = data.csrfToken ?? null;
  return csrfToken ?? "";
}

export async function authHeaders(method: string): Promise<Record<string, string>> {
  const h: Record<string, string> = {};
  const token = await getStoredToken();
  if (token) {
    h["Authorization"] = `Bearer ${token}`;
  }
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method.toUpperCase())) {
    h["Content-Type"] = "application/json";
    // El CSRF se manda por header; el backend lo omite para Bearer, pero lo incluimos igual
    // para máxima compatibilidad (fallback a cookies si no hay token).
    try {
      const csrf = await fetchCsrf();
      if (csrf) h["X-CSRF-Token"] = csrf;
    } catch {
      /* CSRF endpoint puede fallar en offline */
    }
  }
  return h;
}

async function request<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
  });

  // Si el token CSRF expiró, reintento una vez
  if (res.status === 403) {
    csrfToken = null;
    const retryRes = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: "include",
    });
    if (!retryRes.ok) {
      const err = await retryRes.json().catch(() => ({ mensaje: "Error" }));
      throw new Error(err.mensaje ?? `HTTP ${retryRes.status}`);
    }
    return retryRes.json() as Promise<T>;
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ mensaje: "Error" }));
    throw new Error(err.mensaje ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function login(
  email: string,
  password: string,
  mfaCode?: string
): Promise<{ success: boolean; token?: string; user: AuthUser; mensaje?: string; mfaRequired?: boolean }> {
  const headers = await authHeaders("POST");
  return request("/auth/login", {
    method: "POST",
    headers,
    body: JSON.stringify({ email, password, mfaCode }),
  });
}

export async function logout(): Promise<void> {
  const headers = await authHeaders("POST");
  await request("/auth/logout", { method: "POST", headers });
  csrfToken = null;
}

export async function registrar(
  data: {
    nombre: string;
    apellido_paterno: string;
    apellido_materno: string;
    email: string;
    password_hash: string;
  }
): Promise<{ success: boolean; mensaje: string }> {
  const headers = await authHeaders("POST");
  return request("/usuarios/registro", {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
}

export async function forgotPassword(
  email: string
): Promise<{ success: boolean; mensaje: string }> {
  const headers = await authHeaders("POST");
  return request("/auth/forgot-password", {
    method: "POST",
    headers,
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(
  token: string,
  newPassword: string
): Promise<{ success: boolean; mensaje: string }> {
  const headers = await authHeaders("POST");
  return request("/auth/reset-password", {
    method: "POST",
    headers,
    body: JSON.stringify({ token, newPassword }),
  });
}

// ─── Perfil ──────────────────────────────────────────────────────────────────

export async function getPerfil(): Promise<{ success: boolean; datos: PerfilUsuario }> {
  const headers = await authHeaders("GET");
  return request("/usuarios/perfil", { headers });
}

export async function updatePerfil(data: {
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  email: string;
  password: string;
}): Promise<{ success: boolean; mensaje: string }> {
  const headers = await authHeaders("PUT");
  return request("/usuarios/perfil", {
    method: "PUT",
    headers,
    body: JSON.stringify(data),
  });
}

export async function changePassword(
  password_actual: string,
  password_nuevo: string
): Promise<{ success: boolean; mensaje: string }> {
  const headers = await authHeaders("PUT");
  return request("/usuarios/password", {
    method: "PUT",
    headers,
    body: JSON.stringify({ password_actual, password_nuevo }),
  });
}

// ─── MFA ─────────────────────────────────────────────────────────────────────

export async function mfaStatus(): Promise<{ enabled: boolean }> {
  const headers = await authHeaders("GET");
  return request("/usuarios/mfa/status", { headers });
}

export async function mfaSetup(): Promise<{
  secret: string;
  otpauthUrl: string;
}> {
  const headers = await authHeaders("POST");
  return request("/usuarios/mfa/setup", { method: "POST", headers });
}

export async function mfaVerify(
  code: string
): Promise<{ success: boolean; mensaje: string }> {
  const headers = await authHeaders("POST");
  return request("/usuarios/mfa/verify", {
    method: "POST",
    headers,
    body: JSON.stringify({ code }),
  });
}

export async function mfaDisable(
  password: string,
  code: string
): Promise<{ success: boolean; mensaje: string }> {
  const headers = await authHeaders("POST");
  return request("/usuarios/mfa/disable", {
    method: "POST",
    headers,
    body: JSON.stringify({ password, code }),
  });
}

// ─── Dispositivos / Plantas ──────────────────────────────────────────────────

export async function listarDispositivos(): Promise<{
  success: boolean;
  datos: PlantData[];
}> {
  const headers = await authHeaders("GET");
  return request("/dispositivos", { headers });
}

export async function obtenerDispositivo(
  id: string
): Promise<{ success: boolean; datos: PlantData }> {
  const headers = await authHeaders("GET");
  return request(`/dispositivos/${id}`, { headers });
}

export async function eliminarDispositivo(
  id: string,
  password: string
): Promise<{ success: boolean; mensaje: string }> {
  const headers = await authHeaders("DELETE");
  return request(`/dispositivos/${id}`, {
    method: "DELETE",
    headers,
    body: JSON.stringify({ password }),
  });
}

export async function controlarDispositivo(
  id: string,
  accion: string,
  mililitros?: number,
  bomba?: string
): Promise<{ success: boolean; mensaje: string; duracion_ms?: number }> {
  const headers = await authHeaders("POST");
  return request(`/dispositivos/${id}/control`, {
    method: "POST",
    headers,
    body: JSON.stringify({ accion, mililitros, bomba }),
  });
}

export async function configurarIntervalo(
  dispositivo_id: string,
  intervalo_ms: number
): Promise<{ success: boolean; mensaje: string }> {
  const headers = await authHeaders("POST");
  return request("/dispositivos/intervalo", {
    method: "POST",
    headers,
    body: JSON.stringify({ dispositivo_id, intervalo_ms }),
  });
}

export async function registrarDispositivo(
  formData: FormData
): Promise<{ success: boolean; mensaje: string; dispositivo?: { id: string } }> {
  const token = await getStoredToken();
  const res = await fetch(`${API_BASE}/dispositivos`, {
    method: "POST",
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
    body: formData,
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ mensaje: "Error" }));
    throw new Error(err.mensaje ?? `HTTP ${res.status}`);
  }
  return res.json();
}

export async function actualizarImagen(
  id: string,
  formData: FormData
): Promise<{ success: boolean; imagen_url: string }> {
  const token = await getStoredToken();
  const res = await fetch(`${API_BASE}/dispositivos/${id}/imagen`, {
    method: "PATCH",
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
    body: formData,
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ mensaje: "Error" }));
    throw new Error(err.mensaje ?? `HTTP ${res.status}`);
  }
  return res.json();
}

// ─── Sensores ────────────────────────────────────────────────────────────────

export async function ultimasLecturas(
  dispositivoId: string
): Promise<{
  success: boolean;
  datos: SensorLectura[];
  mac_address: string;
}> {
  const headers = await authHeaders("GET");
  return request(`/sensores/${dispositivoId}/ultimas`, { headers });
}

export async function graficasSensores(
  dispositivoId: string,
  rango: string
): Promise<{ success: boolean; rango: string; sensores: SensoresGraficas }> {
  const headers = await authHeaders("GET");
  return request(`/sensores/${dispositivoId}/graficas?rango=${rango}`, {
    headers,
  });
}

export async function graficaIndividual(
  dispositivoId: string,
  codigoSensor: string,
  rango: string
): Promise<{ success: boolean; sensores: SensoresGraficas }> {
  const headers = await authHeaders("GET");
  return request(
    `/sensores/${dispositivoId}/grafica/${codigoSensor}?rango=${rango}`,
    { headers }
  );
}

export async function compararPeriodo(
  dispositivoId: string,
  periodo: string
): Promise<{ success: boolean; sensores: Record<string, { actual: Array<{ value: number; label: string }>; anterior: Array<{ value: number; label: string }> }> }> {
  const headers = await authHeaders("GET");
  return request(
    `/sensores/${dispositivoId}/comparar?periodo=${periodo}`,
    { headers }
  );
}

// ─── Predicciones ────────────────────────────────────────────────────────────

export async function historialPredicciones(
  id: string,
  limit = 50
): Promise<{ success: boolean; datos: PrediccionPunto[] }> {
  const headers = await authHeaders("GET");
  return request(`/dispositivos/${id}/predicciones?limit=${limit}`, {
    headers,
  });
}

// ─── Notificaciones ──────────────────────────────────────────────────────────

export async function listarNotificaciones(
  page = 1,
  limit = 10,
  days = 7,
  filter = "todas"
): Promise<NotificacionesResponse> {
  const headers = await authHeaders("GET");
  return request(
    `/notificaciones?page=${page}&limit=${limit}&days=${days}&filter=${filter}`,
    { headers }
  );
}

export async function marcarLeida(id: string): Promise<{ success: boolean }> {
  const headers = await authHeaders("PATCH");
  return request(`/notificaciones/${id}/leido`, {
    method: "PATCH",
    headers,
  });
}

export async function marcarTodasLeidas(): Promise<{ success: boolean }> {
  const headers = await authHeaders("PATCH");
  return request("/notificaciones/marcar-todas", {
    method: "PATCH",
    headers,
  });
}

// ─── Especies ────────────────────────────────────────────────────────────────

export async function buscarEspecies(
  nombre: string
): Promise<{ success: boolean; datos: Especie[] }> {
  const headers = await authHeaders("GET");
  return request(`/especies/buscar?nombre=${encodeURIComponent(nombre)}`, {
    headers,
  });
}

// ─── Chat IA ─────────────────────────────────────────────────────────────────

export async function chatAI(
  message: string,
  history: Array<{ role: string; content: string }>,
  pathname = "/home",
  images: Array<{ type: string; data: string }> = []
): Promise<{ response: string }> {
  const headers = await authHeaders("POST");
  return request("/ai/chat", {
    method: "POST",
    headers,
    body: JSON.stringify({ message, context: { pathname }, history, images }),
  });
}

export async function obtenerEstadoBombas(id: string): Promise<Record<string, { encendida: boolean | null; dosificando: boolean }>> {
  const response = await request<{ datos: Record<string, { encendida: boolean | null; dosificando: boolean }> }>(`/dispositivos/${id}/control`, { headers: await authHeaders('GET') });
  return response.datos;
}
