import db from '../config/db.js';
import axios from 'axios';

const headers = () => process.env.EXPO_ACCESS_TOKEN
  ? { Authorization: `Bearer ${process.env.EXPO_ACCESS_TOKEN}` } : {};

// Los fallos push nunca deben interrumpir la medición ni el guardado de alertas.
export async function sendAlertPush(alert: { id: string; dispositivo_id: string; titulo?: string; mensaje: string; severidad: string }) {
  if (process.env.PUSH_ENABLED !== 'true') return;
  try {
    const { rows } = await db.query(
      `SELECT p.token FROM push_tokens p JOIN dispositivos d ON d.usuario_id=p.usuario_id
       WHERE d.id=$1 AND p.updated_at > NOW() - INTERVAL '30 days'`, [alert.dispositivo_id]);
    if (!rows.length) return;
    const title = alert.titulo || 'ECultivo · Alerta de tu planta';
    const gate = await db.query(`INSERT INTO push_cooldowns(dispositivo_id,titulo) VALUES ($1,$2)
      ON CONFLICT (dispositivo_id,titulo) DO UPDATE SET enviado_en=NOW()
      WHERE push_cooldowns.enviado_en < NOW() - INTERVAL '30 minutes' RETURNING dispositivo_id`,
    [alert.dispositivo_id, title]);
    if (!gate.rowCount) return;
    for (let i = 0; i < rows.length; i += 100) {
      const tokens = rows.slice(i, i + 100).map(row => row.token as string);
      const response = await axios.post('https://exp.host/--/api/v2/push/send', tokens.map(to => ({
        to, title: title.slice(0, 150), body: alert.mensaje.slice(0, 700), sound: 'default',
        channelId: 'cultivo', priority: alert.severidad === 'critica' ? 'high' : 'default',
        data: { dispositivoId: alert.dispositivo_id, notificationId: alert.id },
      })), { headers: headers(), timeout: 10000 });
      const receipts: Record<string, string> = {};
      for (const [index, ticket] of (response.data.data ?? []).entries()) {
        if (ticket.status === 'ok' && ticket.id) receipts[ticket.id] = tokens[index]!;
        else if (ticket.details?.error === 'DeviceNotRegistered') await db.query('DELETE FROM push_tokens WHERE token=$1', [tokens[index]]);
        else console.warn('Push rechazado:', ticket.details?.error ?? 'Error de Expo');
      }
      if (Object.keys(receipts).length) {
        const timer = setTimeout(async () => {
          try {
            const result = await axios.post('https://exp.host/--/api/v2/push/getReceipts', { ids: Object.keys(receipts) }, { headers: headers(), timeout: 10000 });
            for (const [id, receipt] of Object.entries(result.data.data ?? {}) as [string, any][]) {
              if (receipt.details?.error === 'DeviceNotRegistered') await db.query('DELETE FROM push_tokens WHERE token=$1', [receipts[id]]);
              else if (receipt.status === 'error') console.warn('Entrega push fallida:', receipt.details?.error);
            }
          } catch { console.warn('No se pudieron consultar los recibos push.'); }
        }, 15 * 60_000);
        timer.unref();
      }
    }
  } catch { console.warn('No se pudo enviar la notificación push.'); }
}
