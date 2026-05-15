// src/routes/sensor.routes.ts
import { Router } from 'express';
import { obtenerUltimasLecturas, getGraficaPromedios } from '../controllers/sensor.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas las rutas de sensores requieren autenticación
router.use(authMiddleware);

// GET /api/sensores/usuario/:usuario_id/dispositivo/:dispositivo_id/ultimas
router.get(
  '/usuario/:usuario_id/dispositivo/:dispositivo_id/ultimas',
  obtenerUltimasLecturas
);
// GET /api/sensores/:dispositivoId/grafica/:codigoSensor
router.get('/:dispositivoId/grafica/:codigoSensor', getGraficaPromedios);

export default router;