import { Router } from 'express';
import { listarAlertas, marcarLeida, marcarTodasLeidas } from '../controllers/alerta.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateUuidParam } from '../middlewares/inputSecurity.middleware.js';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// GET /api/notificaciones
router.get('/', listarAlertas);

// PATCH /api/notificaciones/:id/leido
router.patch('/:id/leido', validateUuidParam('id'), marcarLeida);

// PATCH /api/notificaciones/marcar-todas
router.patch('/marcar-todas', marcarTodasLeidas);

export default router;
