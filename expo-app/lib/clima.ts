import { API_BASE } from '@/constants/api';
import { authHeaders } from './api';

export type Ubicacion = { id?: string; nombre: string; latitud: number; longitud: number; zona_horaria: string };
export type ConfiguracionClima = { ubicacion_id: string | null; tipo_espacio: 'exterior' | 'interior' | 'invernadero'; recibe_lluvia: boolean };
export const configuracionInicial: ConfiguracionClima = { ubicacion_id: null, tipo_espacio: 'exterior', recibe_lluvia: false };
export type ClimaCultivo = {
  configuracion: ConfiguracionClima; ubicacion: Ubicacion | null; error_clima?: string; avisos: string[];
  clima: null | { actualizado_en: string; dato_actualizado_en: string; desactualizado: boolean; zona_horaria: string; fuente: string;
    actual: { tiempo: string; temperatura: number | null; humedad: number | null; viento: number | null; precipitacion: number | null };
    horas: { tiempo: string; temperatura: number | null; precipitacion: number | null; probabilidad_lluvia: number | null }[];
    dias: { tiempo: string; minima: number | null; maxima: number | null; precipitacion: number | null; probabilidad_lluvia: number | null }[];
  };
};
export const valorClima = (value: number | null, unit: string) => value == null ? 'Sin dato' : `${value}${unit}`;
export function fechaClima(value: string, zone: string, hourly = false) {
  return new Intl.DateTimeFormat('es-MX', { timeZone: zone, ...(hourly ? { hour: '2-digit', minute: '2-digit' } as const : { weekday: 'short', day: 'numeric', month: 'short' } as const) }).format(new Date(value));
}

export async function climaRequest<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(API_BASE + path, { method, headers: await authHeaders(method), credentials: 'include',
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.mensaje || 'No se pudo consultar el clima');
  return data.datos as T;
}
