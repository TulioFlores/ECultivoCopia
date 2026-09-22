import { Router } from 'express';
import { listarAlertas, marcarLeida, marcarTodasLeidas } from '../controllers/alerta.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateUuidParam } from '../middlewares/inputSecurity.middleware.js';
import db from '../config/db.js';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

for (const method of ['post', 'delete'] as const) {
  router[method]('/push-token', async (req, res) => {
    const token = req.body?.token;
    if (typeof token !== 'string' || token.length > 250 || !/^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]+\]$/.test(token)) {
      res.status(400).json({ mensaje: 'Token push inválido' }); return;
    }
    const userId = (req as any).user.id;
    if (method === 'post') {
      await db.query(`INSERT INTO push_tokens(token,usuario_id) VALUES ($1,$2)
        ON CONFLICT(token) DO UPDATE SET usuario_id=EXCLUDED.usuario_id, updated_at=NOW()`, [token, userId]);
    } else {
      await db.query('DELETE FROM push_tokens WHERE token=$1 AND usuario_id=$2', [token, userId]);
    }
    res.json({ success: true });
  });
}

// GET /api/notificaciones
router.get('/', listarAlertas);

// PATCH /api/notificaciones/:id/leido
router.patch('/:id/leido', validateUuidParam('id'), marcarLeida);

// PATCH /api/notificaciones/marcar-todas
router.patch('/marcar-todas', marcarTodasLeidas);

export default router;
