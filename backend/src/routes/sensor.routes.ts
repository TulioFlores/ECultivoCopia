// src/routes/sensor.routes.ts
import { Router } from 'express';
import { obtenerUltimasLecturas, getGraficaPromedios } from '.././controllers/sensor.controller.js';

const router = Router();


// GET /api/mediciones/usuario/:usuario_id/dispositivo/:dispositivo_id/ultimas
router.get(
  '/usuario/:usuario_id/dispositivo/:dispositivo_id/ultimas', 
  obtenerUltimasLecturas
);
// 📍 RUTA 2: Obtener datos procesados para gráficas
// GET /api/sensores/:macAddress/grafica/:codigoSensor
router.get('/:macAddress/grafica/:codigoSensor', getGraficaPromedios);

export default router;