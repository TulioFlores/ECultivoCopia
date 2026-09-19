import { Request, Response } from 'express';
import { Router } from 'express';
import { z } from 'zod';
import db from '../config/db.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import rateLimit from 'express-rate-limit';
import { configuracionClimaSchema, ubicacionSchema } from '../services/clima.validation.js';
import { obtenerPronostico, resumirClima, avisosClima } from '../services/clima.service.js';

const fail = (res: Response, error: unknown) => {
  const code = (error as { code?: string })?.code;
  if (error instanceof z.ZodError) return res.status(400).json({ success: false, mensaje: 'Revisa los datos de ubicación y exposición.' });
  if (code === '42P01' || code === '42703') return res.status(503).json({ success: false, mensaje: 'La función de clima estará disponible cuando se aplique la migración de ubicaciones.' });
  return res.status(503).json({ success: false, mensaje: 'No se pudo cargar o guardar el clima. Intenta de nuevo.' });
};

export const ubicacionesRouter = Router();
export const climaLimiter = rateLimit({ windowMs: 60_000, limit: 100, standardHeaders: true, legacyHeaders: false,
  message: { success: false, mensaje: 'Demasiadas consultas meteorológicas. Intenta de nuevo en un minuto.' } });
ubicacionesRouter.use(authMiddleware, climaLimiter);
ubicacionesRouter.get('/buscar', async (req, res) => {
  try {
    const nombre = z.string().trim().min(2).max(100).parse(req.query.nombre);
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    url.search = new URLSearchParams({ name: nombre, count: '8', language: 'es', format: 'json' }).toString();
    const response = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!response.ok) throw new Error('Geocoding no disponible');
    const data = z.object({ results: z.array(z.object({ name: z.string(), latitude: z.number(), longitude: z.number(),
      admin1: z.string().optional(), country: z.string().optional(), timezone: z.string().optional() })).optional() }).parse(await response.json());
    return res.json({ success: true, datos: (data.results ?? []).map(l => ({
      nombre: [l.name, l.admin1, l.country].filter(Boolean).join(', ').slice(0, 120),
      latitud: l.latitude, longitud: l.longitude, zona_horaria: l.timezone ?? 'auto',
    })) });
  } catch (error) { return fail(res, error); }
});
ubicacionesRouter.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT id, nombre, latitud, longitud, zona_horaria FROM ubicaciones WHERE usuario_id = $1 ORDER BY nombre', [(req as any).user.id]);
    return res.json({ success: true, datos: result.rows });
  } catch (error) { return fail(res, error); }
});
ubicacionesRouter.post('/', async (req, res) => {
  try {
    const l = ubicacionSchema.parse(req.body);
    const result = await db.query(`INSERT INTO ubicaciones (usuario_id, nombre, latitud, longitud, zona_horaria)
      VALUES ($1, $2, $3, $4, $5) RETURNING id, nombre, latitud, longitud, zona_horaria`,
    [(req as any).user.id, l.nombre, l.latitud, l.longitud, l.zona_horaria]);
    return res.status(201).json({ success: true, datos: result.rows[0] });
  } catch (error) { return fail(res, error); }
});

export async function guardarUbicacionCultivo(req: Request, res: Response) {
  try {
    const c = configuracionClimaSchema.parse(req.body);
    const usuario = (req as any).user.id;
    if (c.ubicacion_id && !(await db.query('SELECT id FROM ubicaciones WHERE id = $1 AND usuario_id = $2', [c.ubicacion_id, usuario])).rowCount)
      return res.status(400).json({ success: false, mensaje: 'La ubicación no está disponible para tu cuenta.' });
    const result = await db.query(`UPDATE dispositivos SET ubicacion_id = $1, tipo_espacio = $2, recibe_lluvia = $3
      WHERE id = $4 AND usuario_id = $5 AND estado_activo = TRUE RETURNING id`,
    [c.ubicacion_id, c.tipo_espacio, c.recibe_lluvia, req.params.id, usuario]);
    if (!result.rowCount) return res.status(404).json({ success: false, mensaje: 'Planta no encontrada.' });
    return res.json({ success: true });
  } catch (error) { return fail(res, error); }
}

export async function climaDelCultivo(id: string, usuario: string, forceRefresh = false) {
  const result = await db.query(`SELECT d.id, d.tipo_espacio, d.recibe_lluvia,
    u.id AS ubicacion_id, u.nombre, u.latitud, u.longitud, u.zona_horaria, pm.hum_tierra, pm.tiempo,
    e.nombre_cientifico AS especie,
    (SELECT ep.valor_optimo FROM especie_parametros ep JOIN catalogo_sensores cs ON cs.id = ep.sensor_id
      WHERE ep.especie_id = d.especie_id AND cs.codigo = 'TEMP_AIRE' LIMIT 1) AS temperatura_aire_optima
    FROM dispositivos d LEFT JOIN ubicaciones u ON u.id = d.ubicacion_id AND u.usuario_id = d.usuario_id
    LEFT JOIN especies e ON e.id = d.especie_id
    LEFT JOIN LATERAL (SELECT hum_tierra, tiempo FROM perfiles_medicion WHERE dispositivo_id = d.id ORDER BY tiempo DESC LIMIT 1) pm ON TRUE
    WHERE d.id = $1 AND d.usuario_id = $2 AND d.estado_activo = TRUE`, [id, usuario]);
  const cultivo = result.rows[0];
  if (!cultivo) return null;
  const configuracion = { ubicacion_id: cultivo.ubicacion_id, tipo_espacio: cultivo.tipo_espacio ?? 'exterior', recibe_lluvia: cultivo.recibe_lluvia ?? false };
  if (!cultivo.ubicacion_id) return { configuracion, ubicacion: null, clima: null, avisos: [] };
  const ubicacion = { id: cultivo.ubicacion_id, nombre: cultivo.nombre, latitud: cultivo.latitud, longitud: cultivo.longitud, zona_horaria: cultivo.zona_horaria };
  try {
    const clima = resumirClima(await obtenerPronostico(ubicacion, forceRefresh));
    return { configuracion, ubicacion, clima, avisos: avisosClima(clima, cultivo) };
  } catch {
    return { configuracion, ubicacion, clima: null, avisos: [], error_clima: 'El proveedor meteorológico no está disponible. Puedes reintentar o cambiar la ubicación.' };
  }
}

export async function obtenerClimaCultivo(req: Request, res: Response) {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const datos = await climaDelCultivo(req.params.id as string, (req as any).user.id, forceRefresh);
    if (!datos) return res.status(404).json({ success: false, mensaje: 'Planta no encontrada.' });
    return res.json({ success: true, datos });
  } catch (error) { return fail(res, error); }
}
