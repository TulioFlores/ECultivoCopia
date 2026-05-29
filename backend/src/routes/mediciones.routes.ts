import { Router } from 'express';
import { registrarMediciones } from '../controllers/mediciones.controller.js';
import { measurementIntegrityMiddleware } from '../middlewares/measurementIntegrity.middleware.js';

const router = Router();

// Endpoint: POST /api/mediciones
router.post('/', measurementIntegrityMiddleware, registrarMediciones);

export default router;
