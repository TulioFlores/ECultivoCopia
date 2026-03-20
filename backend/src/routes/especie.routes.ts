import { Router } from 'express';
import { crearEspecie } from '../controllers/especie.controller.js';

const router = Router();

// Endpoint: POST /api/especies
router.post('/', crearEspecie);

export default router;