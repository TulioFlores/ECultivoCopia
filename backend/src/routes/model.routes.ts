import { Router } from 'express';
import { listarMetricas, obtenerMetricaVersion } from '../controllers/model.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/metrics', listarMetricas);
router.get('/metrics/:version', obtenerMetricaVersion);

export default router;
