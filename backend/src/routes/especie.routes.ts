import { Router } from 'express';
import { crearEspecie, buscarEspecie } from '../controllers/especie.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Endpoint: GET /api/especies/buscar
router.get('/buscar', authMiddleware, buscarEspecie);

// Endpoint: POST /api/especies
router.post('/', authMiddleware, crearEspecie);

export default router;