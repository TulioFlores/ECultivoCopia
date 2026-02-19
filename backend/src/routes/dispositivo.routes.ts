import { Router } from 'express';
import { obtenerDetallesDispositivo } from '../controllers/dispositivo.controller.js';

const router = Router();

// Endpoint: GET /api/dispositivos/usuario/:usuario_id/detalle/:id
// Ejemplo de uso: http://127.0.0.1:3000/api/dispositivos/usuario/5/detalle/12
router.get('/usuario/:usuario_id/detalle/:id', obtenerDetallesDispositivo);

export default router;