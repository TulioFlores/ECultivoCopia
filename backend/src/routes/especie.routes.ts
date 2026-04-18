import { Router } from 'express';
import { crearEspecie } from '../controllers/especie.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Endpoint: POST /api/especies
router.post('/', authMiddleware, crearEspecie);

export default router;