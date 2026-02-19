// src/routes/sensor.routes.ts
import { Router } from 'express';
import { getUltimasLecturas, getGraficaPromedios } from '.././controllers/sensor.controller.js';

const router = Router();

// 📍 RUTA 1: Obtener las últimas lecturas en crudo
// GET /api/sensores/:macAddress
router.get('/:macAddress', getUltimasLecturas);

// 📍 RUTA 2: Obtener datos procesados para gráficas
// GET /api/sensores/:macAddress/grafica/:codigoSensor
router.get('/:macAddress/grafica/:codigoSensor', getGraficaPromedios);

export default router;