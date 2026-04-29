import { Router } from 'express';
import { obtenerDetallesDispositivo, activarBomba } from '../controllers/dispositivo.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Endpoint: GET /api/dispositivos/usuario/:usuario_id/detalle/:id
router.get('/usuario/:usuario_id/detalle/:id', authMiddleware, obtenerDetallesDispositivo);

// Endpoint: POST /api/dispositivos/bomba
router.post('/bomba', activarBomba);

export default router;