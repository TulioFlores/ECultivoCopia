import { z } from 'zod';

export const ubicacionSchema = z.object({
  nombre: z.string().trim().min(1).max(120),
  latitud: z.number().finite().min(-90).max(90),
  longitud: z.number().finite().min(-180).max(180),
  zona_horaria: z.string().max(80).default('auto').refine(value => {
    if (value === 'auto') return true;
    try { new Intl.DateTimeFormat('es', { timeZone: value }); return true; } catch { return false; }
  }, 'Zona horaria inválida'),
});

export const configuracionClimaSchema = z.object({
  ubicacion_id: z.string().uuid().nullable(),
  tipo_espacio: z.enum(['exterior', 'interior', 'invernadero']),
  recibe_lluvia: z.boolean(),
}).refine(v => !v.recibe_lluvia || v.tipo_espacio === 'exterior', 'Solo un cultivo exterior puede recibir lluvia directa');
export type ConfiguracionClima = z.infer<typeof configuracionClimaSchema>;

export function parseConfiguracionClima(value: unknown): ConfiguracionClima | undefined {
  if (value === undefined) return undefined;
  return configuracionClimaSchema.parse(typeof value === 'string' ? JSON.parse(value) : value);
}
