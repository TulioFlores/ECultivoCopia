import { Router } from 'express';
import { registrarMediciones } from '../controllers/mediciones.controller.js';

const router = Router();

// Endpoint: POST /api/mediciones
router.post('/', registrarMediciones);

export default router;
