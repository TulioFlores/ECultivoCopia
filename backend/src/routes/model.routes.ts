import { Router } from 'express';
import { listarMetricas, obtenerMetricaVersion, reiniciarModelo } from '../controllers/model.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { retrainLimiter } from '../middlewares/rateLimit.middleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/metrics', listarMetricas);
router.get('/metrics/:version', obtenerMetricaVersion);
router.post('/retrain', retrainLimiter, reiniciarModelo);

export default router;
