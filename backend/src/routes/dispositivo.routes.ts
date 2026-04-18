import { Router } from 'express';
import { obtenerDetallesDispositivo } from '../controllers/dispositivo.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Endpoint: GET /api/dispositivos/usuario/:usuario_id/detalle/:id
router.get('/usuario/:usuario_id/detalle/:id', authMiddleware, obtenerDetallesDispositivo);

export default router;