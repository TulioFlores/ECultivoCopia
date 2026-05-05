import { Router } from 'express';
import { obtenerDetallesDispositivo, activarBomba, registrarDispositivo, listarDispositivos, controlarLed } from '../controllers/dispositivo.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const router = Router();

// Endpoint: GET /api/dispositivos/usuario/:usuario_id/detalle/:id
router.get('/usuario/:usuario_id/detalle/:id', authMiddleware, obtenerDetallesDispositivo);
router.get('/usuario/:usuario_id', authMiddleware, listarDispositivos);

// Endpoints de Control Remoto
router.post('/bomba', activarBomba);
router.post('/led', controlarLed);

// Endpoint: POST /api/dispositivos (Registro con imagen)
router.post('/', authMiddleware, upload.single('photo'), registrarDispositivo);

export default router;