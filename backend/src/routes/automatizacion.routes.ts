import { Router } from 'express';
import db from '../config/db.js';
import { controlBombas } from '../services/controlBombas.instance.js';
import { configurarDemo } from '../services/demo.service.js';
import { getAutomation, setAutomation, disableAutomation, withAutomationLock } from '../services/automationMemory.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateUuidParam } from '../middlewares/inputSecurity.middleware.js';
const router = Router();
router.use('/:id/automatizacion', authMiddleware, validateUuidParam('id'));
function datosAutomatizacion(mac: string) {
  const config = getAutomation(mac);
  return {
    ...config,
    ml_activo: config.riego_automatico && !config.modo_demostracion,
  };
}
router.all('/:id/automatizacion', async (req, res) => {
  if (!['GET','POST'].includes(req.method)) { res.sendStatus(405); return; }
  const { rows } = await db.query('SELECT mac_address FROM dispositivos WHERE id=$1 AND usuario_id=$2 AND estado_activo=TRUE', [req.params.id, (req as any).user.id]);
  const mac = rows[0]?.mac_address;
  if (!mac) { res.status(404).json({ mensaje: 'Planta no encontrada' }); return; }
  if (req.method === 'GET') { res.json({ datos: datosAutomatizacion(mac) }); return; }
  const keys = Object.keys(req.body ?? {});
  const key = keys[0] as 'riego_automatico' | 'fertilizacion_automatica';
  const stop = keys.length === 1 && req.body.detener_todas === true;
  if (!stop && (keys.length !== 1 || !['riego_automatico','fertilizacion_automatica'].includes(key) || typeof req.body[key] !== 'boolean')) {
    res.status(400).json({ mensaje: 'Configuración inválida' }); return;
  }
  try {
    await withAutomationLock(mac, async () => {
      const config = getAutomation(mac);
      if (stop) config.riego_automatico = config.fertilizacion_automatica = false;
      else config[key] = req.body[key];
      // La automatización ML no es el modo demostración. Si se mezclan,
      // ControlBombas rechaza las órdenes de IA aunque el modelo decida regar.
      config.modo_demostracion = false;
      setAutomation(mac, config);
      try {
        // AUTO limpia cualquier pausa manual anterior sin volver a registrar
        // la salida como control manual. También deja todas las bombas apagadas.
        const results = await Promise.allSettled(['B_NORMAL','B1','B2','B3','B4'].map(bomba => controlBombas.ejecutar({ mac, bomba, accion: 'AUTO', origen: 'manual' })));
        if (results.some(r => r.status === 'rejected')) throw new Error('No se enviaron todos los apagados');
        await configurarDemo(mac, { demo_activa: config.modo_demostracion ? 1 : 0,
          demo_riego: config.riego_automatico ? 1 : 0, demo_npk: config.fertilizacion_automatica ? 1 : 0 });
        res.json({ datos: datosAutomatizacion(mac), mensaje: 'Automatización ML actualizada.' });
      } catch (error) {
        disableAutomation(mac);
        await configurarDemo(mac, { demo_activa: 0 }).catch(() => {});
        res.status(503).json({ mensaje: `${error instanceof Error ? error.message : 'Error'}. Verifica las bombas y el intervalo.` });
      }
    });
  } catch (error) { res.status(409).json({ mensaje: error instanceof Error ? error.message : 'Configuración ocupada' }); }
});
export default router;
