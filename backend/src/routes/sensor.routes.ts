// src/routes/sensor.routes.ts
import { Router } from 'express';
import { obtenerUltimasLecturas, getGraficaPromedios, getGraficasTodas, compararPeriodo } from '../controllers/sensor.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateUuidParam } from '../middlewares/inputSecurity.middleware.js';

const router = Router();

// Todas las rutas de sensores requieren autenticación
router.use(authMiddleware);

// GET /api/sensores/:dispositivoId/ultimas
router.get(
  '/:dispositivoId/ultimas',
  validateUuidParam('dispositivoId'),
  obtenerUltimasLecturas
);
// GET /api/sensores/:dispositivoId/graficas (todos los sensores en una sola petición)
router.get('/:dispositivoId/graficas', validateUuidParam('dispositivoId'), getGraficasTodas);
// GET /api/sensores/:dispositivoId/grafica/:codigoSensor
router.get('/:dispositivoId/grafica/:codigoSensor', validateUuidParam('dispositivoId'), getGraficaPromedios);
// GET /api/sensores/:dispositivoId/comparar?periodo=7d (periodo actual vs anterior)
router.get('/:dispositivoId/comparar', validateUuidParam('dispositivoId'), compararPeriodo);

export default router;
