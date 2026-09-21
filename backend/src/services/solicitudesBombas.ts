import { createHmac, timingSafeEqual } from 'node:crypto';
import db from '../config/db.js';
import { controlBombas } from './controlBombas.instance.js';
const recibidas = new Map<string, number>();
export async function recibirSolicitudIA(raw: string) {
  const secret = process.env.ACTUATOR_REQUEST_SECRET;
  if (!secret) throw new Error('Falta ACTUATOR_REQUEST_SECRET');
  const envelope = JSON.parse(raw);
  if (typeof envelope.body !== 'string' || typeof envelope.firma !== 'string') throw new Error('Solicitud invalida');
  const esperada = createHmac('sha256', secret).update(envelope.body).digest();
  const firma = Buffer.from(envelope.firma, 'hex');
  if (firma.length !== esperada.length || !timingSafeEqual(firma, esperada)) throw new Error('Firma invalida');
  const o = JSON.parse(envelope.body);
  const ahora = Date.now();
  if (!Number.isFinite(o.timestamp) || Math.abs(ahora - o.timestamp * 1000) > 60000 || typeof o.id !== 'string') throw new Error('Solicitud caducada');
  for (const [id, fecha] of recibidas) if (ahora - fecha > 120000) recibidas.delete(id);
  if (recibidas.has(o.id)) return;
  recibidas.set(o.id, ahora);
  const result = await db.query('SELECT mac_address FROM dispositivos WHERE id = $1 AND estado_activo = TRUE', [o.dispositivo_id]);
  if (!result.rows.length || result.rows[0].mac_address !== o.mac) throw new Error('Dispositivo invalido');
  const canales: Record<string, string> = { FERTILIZAR_N: 'B1', FERTILIZAR_P: 'B2', FERTILIZAR_K: 'B3' };
  const bomba = canales[o.accion];
  if (bomba) {
    const ml = Number(o.parametros?.dosis_ml);
    const caudal = Number(process.env[`DOSIFICACION_${bomba}_ML_POR_SEGUNDO`] ?? (200 / 26));
    if (!Number.isFinite(ml) || ml < 1 || ml > 1000 || !Number.isFinite(caudal) || caudal <= 0) throw new Error('Dosis o caudal invalido');
    await controlBombas.ejecutar({ mac: o.mac, bomba, accion: 'DOSIS', duracion: Math.round(ml / caudal * 1000), origen: 'ia' });
  } else if (['ACTIVAR_RIEGO', 'DETENER_RIEGO'].includes(o.accion)) {
    await controlBombas.ejecutar({ mac: o.mac, bomba: 'B_NORMAL', accion: o.accion === 'ACTIVAR_RIEGO' ? 'ON' : 'OFF', origen: 'ia' });
  } else throw new Error('Accion IA invalida');
}
