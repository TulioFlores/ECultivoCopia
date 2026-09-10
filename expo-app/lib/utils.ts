import type { BackendNotification, Notificacion, NotificacionSeveridad } from "./types";

// ─── Formato de fechas ───────────────────────────────────────────────────────

export function formatoFechaEs(input?: string | null): string {
  if (!input) return "—";
  const d = new Date(input);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-MX", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatoFechaHoraEs(input?: string | null): string {
  if (!input) return "—";
  const d = new Date(input);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatoTiempoEs(input?: string | null): string {
  if (!input) return "—";
  const d = new Date(input);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

// ─── MAC / utilidades de dispositivo ─────────────────────────────────────────

export function enmascararMac(mac: string): string {
  const parts = (mac || "").split(":");
  if (parts.length < 3) return mac;
  return `${parts[0]}:${parts[1]}:${parts[2]}:XX:XX:XX`;
}

export function esDispositivoEnLinea(ultimaConexion?: string | null): boolean {
  if (!ultimaConexion) return false;
  const d = new Date(ultimaConexion);
  if (isNaN(d.getTime())) return false;
  return Date.now() - d.getTime() < 20 * 60 * 1000;
}

// ─── Notificaciones ──────────────────────────────────────────────────────────

export function mapNotificacion(n: BackendNotification): Notificacion {
  let severidad: NotificacionSeveridad = "informacion";
  if (n.severidad === "critica") severidad = "critico";
  else if (n.severidad === "media") severidad = "advertencia";
  else if (
    n.severidad === "baja" &&
    n.mensaje?.toLowerCase().includes("óptimo")
  )
    severidad = "normal";
  return { ...n, severidad };
}

// ─── Validación de contraseña (espejo del backend) ───────────────────────────

export interface PasswordRequirements {
  length: boolean;
  upper: boolean;
  lower: boolean;
  number: boolean;
  symbol: boolean;
  noRepeat: boolean;
}

export function checkPassword(password: string): PasswordRequirements {
  return {
    length: password.length >= 10,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
    noRepeat: !/(.)\1{3,}/.test(password),
  };
}

export function passwordOk(pw: string): boolean {
  const r = checkPassword(pw);
  return Object.values(r).every(Boolean);
}

export const PASSWORD_REQUISITOS: Array<{ key: keyof PasswordRequirements; label: string }> = [
  { key: "length", label: "Mínimo 10 caracteres" },
  { key: "upper", label: "Una mayúscula" },
  { key: "lower", label: "Una minúscula" },
  { key: "number", label: "Un número" },
  { key: "symbol", label: "Un carácter especial" },
  { key: "noRepeat", label: "Sin 4 repeticiones seguidas" },
];

export function validarNombre(value: string): boolean {
  return /^[a-zA-ZÀ-ÿ\s]+$/.test(value);
}

// ─── Extractor de token para restablecer contraseña ─────────────────────────

export function extraerTokenRestablecimiento(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    if (trimmed.includes("://") || trimmed.startsWith("www.")) {
      const url = new URL(trimmed);
      const t = url.searchParams.get("token");
      return t;
    }
  } catch {
    // no es URL
  }
  return trimmed;
}